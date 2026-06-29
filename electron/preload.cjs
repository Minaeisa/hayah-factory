const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
    // Load everything from SQLite on startup
    loadAll: () => ipcRenderer.invoke('db:loadAll'),

    // Save a key-value table (products, customers, suppliers, employees, balances)
    save: (key, value) => ipcRenderer.invoke('db:save', key, value),

    // Append one transaction (most common case)
    addTransaction: (tx) => ipcRenderer.invoke('db:addTransaction', tx),

    // Append multiple transactions atomically (e.g. manufacturing waste + production)
    addTransactions: (txs) => ipcRenderer.invoke('db:addTransactions', txs),

    // Replace ALL data at once (used by backup restore)
    saveAll: (data) => ipcRenderer.invoke('db:saveAll', data),
});
