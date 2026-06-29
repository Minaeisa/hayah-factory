const path = require('path');
const fs = require('fs');

const LOG = path.join(require('os').homedir(), 'hayah_main_log.txt');
function log(msg) {
    try { fs.appendFileSync(LOG, new Date().toISOString() + ' ' + msg + '\n'); } catch(_) {}
}

log('main.cjs started');

let _electronApi = null;

async function getElectron() {
    if (_electronApi) return _electronApi;
    const raw = require('electron');
    log('require(electron) type=' + typeof raw);
    if (typeof raw === 'object' && raw !== null && typeof raw.app !== 'undefined') {
        log('using require(electron) directly, app type=' + typeof raw.app);
        _electronApi = raw;
    } else {
        log('fallback to import(electron/main)');
        const mod = await import('electron/main');
        log('import keys=' + Object.keys(mod).join(','));
        _electronApi = mod['module.exports'] || mod.default || mod;
        log('_electronApi type=' + typeof _electronApi + ' app=' + typeof _electronApi?.app);
    }
    return _electronApi;
}

// ── SQLite Database ──────────────────────────────────────────────────────────
function setupDatabase(dbPath, ipcMain) {
    let db;
    try {
        const Database = require('better-sqlite3');
        db = new Database(dbPath);
        log('SQLite opened: ' + dbPath);
    } catch (err) {
        log('ERROR opening SQLite: ' + err.message);
        return;
    }

    db.exec(`
        CREATE TABLE IF NOT EXISTS kv (
            key   TEXT PRIMARY KEY,
            value TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS transactions_store (
            id   INTEGER PRIMARY KEY,
            data TEXT NOT NULL
        );
    `);
    log('SQLite tables ready');

    // Load everything in one IPC call on startup
    ipcMain.handle('db:loadAll', () => {
        try {
            const get = (key) => {
                const row = db.prepare('SELECT value FROM kv WHERE key = ?').get(key);
                return row ? JSON.parse(row.value) : null;
            };
            const txRows = db.prepare(
                'SELECT data FROM transactions_store ORDER BY id DESC'
            ).all();
            return {
                products:      get('products'),
                customers:     get('customers'),
                suppliers:     get('suppliers'),
                employees:     get('employees'),
                safeBalance:   get('safeBalance'),
                bankBalance:   get('bankBalance'),
                walletBalance: get('walletBalance'),
                transactions:  txRows.map(r => JSON.parse(r.data)),
            };
        } catch (err) {
            log('ERROR in db:loadAll: ' + err.message);
            return {};
        }
    });

    // Save a key-value pair (products, customers, suppliers, employees, balances)
    ipcMain.handle('db:save', (_, key, value) => {
        try {
            db.prepare(
                'INSERT OR REPLACE INTO kv (key, value) VALUES (?, ?)'
            ).run(key, JSON.stringify(value));
        } catch (err) {
            log('ERROR in db:save(' + key + '): ' + err.message);
        }
    });

    // Append a single transaction (fast path)
    ipcMain.handle('db:addTransaction', (_, tx) => {
        try {
            db.prepare(
                'INSERT OR REPLACE INTO transactions_store (id, data) VALUES (?, ?)'
            ).run(tx.id, JSON.stringify(tx));
        } catch (err) {
            log('ERROR in db:addTransaction: ' + err.message);
        }
    });

    // Append multiple transactions in one atomic write (e.g. manufacturing waste + production)
    ipcMain.handle('db:addTransactions', (_, txs) => {
        try {
            const stmt = db.prepare(
                'INSERT OR REPLACE INTO transactions_store (id, data) VALUES (?, ?)'
            );
            db.transaction(() => {
                txs.forEach(tx => stmt.run(tx.id, JSON.stringify(tx)));
            })();
        } catch (err) {
            log('ERROR in db:addTransactions: ' + err.message);
        }
    });

    // Replace ALL data atomically (used by Restore backup)
    ipcMain.handle('db:saveAll', (_, data) => {
        try {
            const setKV = db.prepare('INSERT OR REPLACE INTO kv (key, value) VALUES (?, ?)');
            const delTx = db.prepare('DELETE FROM transactions_store');
            const addTx = db.prepare(
                'INSERT OR REPLACE INTO transactions_store (id, data) VALUES (?, ?)'
            );
            db.transaction(() => {
                if (data.products)                 setKV.run('products',     JSON.stringify(data.products));
                if (data.customers)                setKV.run('customers',    JSON.stringify(data.customers));
                if (data.suppliers)                setKV.run('suppliers',    JSON.stringify(data.suppliers));
                if (data.employees)                setKV.run('employees',    JSON.stringify(data.employees));
                if (data.safeBalance   !== undefined) setKV.run('safeBalance',   JSON.stringify(data.safeBalance));
                if (data.bankBalance   !== undefined) setKV.run('bankBalance',   JSON.stringify(data.bankBalance));
                if (data.walletBalance !== undefined) setKV.run('walletBalance', JSON.stringify(data.walletBalance));
                if (Array.isArray(data.transactions)) {
                    delTx.run();
                    data.transactions.forEach(tx => addTx.run(tx.id, JSON.stringify(tx)));
                }
            })();
        } catch (err) {
            log('ERROR in db:saveAll: ' + err.message);
        }
    });

    log('SQLite IPC handlers registered');
}

// ── Window ───────────────────────────────────────────────────────────────────
async function createWindow(app, BrowserWindow) {
    const isDev = !app.isPackaged;
    log('createWindow isDev=' + isDev + ' isPackaged=' + app.isPackaged);

    const win = new BrowserWindow({
        width: 1400,
        height: 900,
        minWidth: 1024,
        minHeight: 700,
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            sandbox: false,
            preload: path.join(__dirname, 'preload.cjs'),
        },
        title: 'شركة خير الحياة لإدارة المصانع',
        show: true,
    });

    win.setMenuBarVisibility(false);
    win.webContents.setZoomFactor(1.35);
    win.webContents.on('did-finish-load', () => {
        win.webContents.setZoomFactor(1.35);
    });

    win.webContents.on('did-fail-load', (e, code, desc, url) => {
        log('did-fail-load: ' + code + ' ' + desc + ' url=' + url);
    });

    if (isDev) {
        log('loading dev URL http://localhost:5173');
        win.loadURL('http://localhost:5173');
    } else {
        const indexPath = path.join(__dirname, '../dist/web/index.html');
        log('loading file: ' + indexPath);
        win.loadFile(indexPath);
    }
}

// ── Boot ─────────────────────────────────────────────────────────────────────
log('calling getElectron...');
getElectron().then((electronApi) => {
    const { app, BrowserWindow, ipcMain } = electronApi;
    log('got app type=' + typeof app + ' BrowserWindow=' + typeof BrowserWindow);

    if (!app || !BrowserWindow) {
        log('ERROR: app or BrowserWindow is undefined!');
        return;
    }

    app.whenReady().then(() => {
        log('app is ready, setting up DB and window...');
        const dbPath = path.join(app.getPath('userData'), 'hayat.db');
        setupDatabase(dbPath, ipcMain);
        createWindow(app, BrowserWindow);
    });

    app.on('window-all-closed', () => {
        log('window-all-closed event');
        try {
            const dbPath     = path.join(app.getPath('userData'), 'hayat.db');
            const backupDir  = path.join(app.getPath('documents'), 'Hayah Factory Backup');
            if (!fs.existsSync(backupDir)) fs.mkdirSync(backupDir, { recursive: true });
            if (fs.existsSync(dbPath)) {
                fs.copyFileSync(dbPath, path.join(backupDir, 'hayat_backup.db'));
                log('DB backup updated at: ' + backupDir);
            }
        } catch (err) {
            log('ERROR backup: ' + err.message);
        }
        if (process.platform !== 'darwin') app.quit();
    });

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) createWindow(app, BrowserWindow);
    });
}).catch(err => {
    log('ERROR in getElectron: ' + err.message + '\n' + err.stack);
    process.exit(1);
});
