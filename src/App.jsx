import React, { useState, useEffect, useMemo } from 'react'
import {
  LayoutDashboard,
  Package,
  Users,
  Truck,
  ShoppingCart,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Factory,
  Settings,
  X,
  Plus,
  Calendar,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  Info,
  Check,
  LogOut,
  Banknote,
  Building2,
  Wallet,
  ArrowLeftRight,
  PlusCircle,
  ChevronDown,
} from 'lucide-react'

const PAYMENT_METHODS = [
  { id: 'cash',   label: 'خزنة نقدية',     Icon: Banknote,  active: 'border-accent  bg-accent/10  text-accent' },
  { id: 'bank',   label: 'تحويل بنكي',     Icon: Building2, active: 'border-primary bg-primary/10 text-primary' },
  { id: 'wallet', label: 'محفظة إلكترونية', Icon: Wallet,    active: 'border-warning bg-warning/10 text-warning' },
]
import Inventory from './components/Inventory'
import Manufacturing from './components/Manufacturing'
import People from './components/People'
import TransactionForm from './components/TransactionForm'
import Reports from './components/Reports'
import PrintableInvoice from './components/PrintableInvoice'
import Statement from './components/Statement'
import DailyLog from './components/DailyLog'
import TransactionHistory from './components/TransactionHistory'
import Employees from './components/Employees'
import Login from './components/Login'
import DashboardCharts from './components/DashboardCharts'
import SmartAlerts from './components/SmartAlerts'
import { initialProducts, initialTransactions, initialCustomers, initialSuppliers } from './data/mockData'

import sugarImg from './assets/images/سكر.png'
import riceRedImg from './assets/images/رز احمر.png'
import riceBlueImg from './assets/images/رز ازرق.png'
import flourImg from './assets/images/دقيق.png'

// Explicit color class maps — avoids dynamic Tailwind string purging
const STAT_STYLES = {
  accent:  { bg: 'bg-accent/20',   text: 'text-accent' },
  primary: { bg: 'bg-primary/20',  text: 'text-primary' },
  warning: { bg: 'bg-warning/20',  text: 'text-warning' },
  danger:  { bg: 'bg-danger/20',   text: 'text-danger' },
}

const TX_ICON_STYLES = {
  sale:       'bg-primary/10 text-primary',
  purchase:   'bg-danger/10 text-danger',
  expense:    'bg-warning/10 text-warning',
  payment:    'bg-accent/10 text-accent',
  production: 'bg-white/10 text-white',
}

const TX_AMOUNT_STYLES = {
  sale:       'text-primary',
  purchase:   'text-danger',
  expense:    'text-danger',
  payment:    'text-accent',
  production: 'text-white',
}

const TX_TYPE_LABELS = {
  sale:       'مبيعات',
  purchase:   'مشتريات',
  expense:    'مصروفات',
  payment:    'دفعة نقدية',
  production: 'تصنيع',
}

const HASH_KEY = 'hayat_admin_hash'

async function hashPassword(plain) {
  const enc = new TextEncoder()
  const buf = await crypto.subtle.digest('SHA-256', enc.encode(plain))
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('')
}

const App = () => {
  const [userRole, setUserRole] = useState(null)
  const [activeTab, setActiveTab] = useState('dashboard')

  // ── State ────────────────────────────────────────────────────────────────
  const [isLoading, setIsLoading]       = useState(true)
  const [products, setProducts]         = useState([])
  const [transactions, setTransactions] = useState([])
  const [customers, setCustomers]       = useState([])
  const [suppliers, setSuppliers]       = useState([])
  const [safeBalance, setSafeBalance]   = useState(0)
  const [bankBalance, setBankBalance]   = useState(0)
  const [walletBalance, setWalletBalance] = useState(0)
  const [employees, setEmployees]       = useState([])
  const [lowStockThreshold, setLowStockThreshold] = useState(
    () => parseInt(localStorage.getItem('hayat_lowStockThreshold')) || 10
  )

  // Expense form controlled state
  const [expenseReason, setExpenseReason] = useState('')
  const [expenseAmount, setExpenseAmount] = useState('')
  const [expensePaymentMethod, setExpensePaymentMethod] = useState('cash')

  // Deposit / Transfer form state
  const [depositFrom, setDepositFrom]   = useState('external')
  const [depositTo,   setDepositTo]     = useState('cash')
  const [depositAmt,  setDepositAmt]    = useState('')
  const [depositNote, setDepositNote]   = useState('')
  const [depositFromOpen, setDepositFromOpen] = useState(false)
  const [depositToOpen,   setDepositToOpen]   = useState(false)

  // ── Load from SQLite on startup ───────────────────────────────────────────
  useEffect(() => {
    window.electronAPI.loadAll().then(data => {
      setProducts(data.products?.length     ? data.products     : initialProducts)
      setTransactions(data.transactions     || [])
      setCustomers(data.customers           || [])
      setSuppliers(data.suppliers           || [])
      setSafeBalance(data.safeBalance       ?? 0)
      setBankBalance(data.bankBalance       ?? 0)
      setWalletBalance(data.walletBalance   ?? 0)
      setEmployees(data.employees           || [])
      setIsLoading(false)
    }).catch(() => {
      setProducts(initialProducts)
      setIsLoading(false)
    })
  }, [])

  // ── Persist to SQLite (small tables — full sync on change) ───────────────
  useEffect(() => { if (!isLoading) window.electronAPI.save('products',      products)      }, [products,      isLoading])
  useEffect(() => { if (!isLoading) window.electronAPI.save('customers',     customers)     }, [customers,     isLoading])
  useEffect(() => { if (!isLoading) window.electronAPI.save('suppliers',     suppliers)     }, [suppliers,     isLoading])
  useEffect(() => { if (!isLoading) window.electronAPI.save('employees',     employees)     }, [employees,     isLoading])
  useEffect(() => { if (!isLoading) window.electronAPI.save('safeBalance',   safeBalance)   }, [safeBalance,   isLoading])
  useEffect(() => { if (!isLoading) window.electronAPI.save('bankBalance',   bankBalance)   }, [bankBalance,   isLoading])
  useEffect(() => { if (!isLoading) window.electronAPI.save('walletBalance', walletBalance) }, [walletBalance, isLoading])
  useEffect(() => { localStorage.setItem('hayat_lowStockThreshold', String(lowStockThreshold)) }, [lowStockThreshold])
  // Transactions use append-only pattern (see persistTx / persistTxs helpers below)

  // ── Notifications ─────────────────────────────────────────────────────────
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' })
  const [confirmDialog, setConfirmDialog] = useState({ show: false, message: '', onConfirm: null })

  // ── Password change modal ─────────────────────────────────────────────────
  const [pwModal,   setPwModal]   = useState(false)
  const [pwNew,     setPwNew]     = useState('')
  const [pwConfirm, setPwConfirm] = useState('')
  const [pwError,   setPwError]   = useState('')

  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type })
    setTimeout(() => setToast({ show: false, message: '', type }), 3000)
  }

  const showConfirm = (message, onConfirm) => {
    setConfirmDialog({ show: true, message, onConfirm })
  }

  // ── Computed stats (memoized) ─────────────────────────────────────────────
  const totalSales   = useMemo(() => transactions.filter(t => t.type === 'sale').reduce((a, t) => a + t.amount, 0), [transactions])
  const totalCredits = useMemo(() => customers.reduce((a, c) => a + c.balance, 0), [customers])
  const totalDebts   = useMemo(() => suppliers.reduce((a, s) => a + s.balance, 0), [suppliers])

  // ── Print state ───────────────────────────────────────────────────────────
  const [printingTransaction, setPrintingTransaction] = useState(null)

  // ── SQLite transaction helpers ────────────────────────────────────────────
  const persistTx  = (tx)  => window.electronAPI.addTransaction(tx)
  const persistTxs = (txs) => window.electronAPI.addTransactions(txs)

  // ── Transaction handler ───────────────────────────────────────────────────
  const applyBalanceDelta = (delta, paymentMethod) => {
    if (paymentMethod === 'bank')        setBankBalance(prev => prev + delta)
    else if (paymentMethod === 'wallet') setWalletBalance(prev => prev + delta)
    else                                 setSafeBalance(prev => prev + delta)
  }

  const getPaymentBalance = (method) => {
    if (method === 'bank')   return bankBalance
    if (method === 'wallet') return walletBalance
    return safeBalance
  }

  const getPaymentLabel = (method) => {
    if (method === 'bank')   return 'حساب البنك'
    if (method === 'wallet') return 'المحفظة الإلكترونية'
    return 'الخزنة النقدية'
  }

  const handleTransaction = ({ type, personId, items, total, isCredit, partialPay, paidNow, paymentMethod = 'cash' }) => {
    // Validate stock for sales
    if (type === 'sale') {
      for (const item of items) {
        const prod = products.find(p => p.id === parseInt(item.productId))
        if (prod && parseFloat(item.quantity) > prod.stock) {
          showToast(`الكمية المطلوبة (${item.quantity}) أكبر من الرصيد المتاح (${prod.stock}) للصنف: ${prod.name}`, 'error')
          return null
        }
      }
    }

    const mappedItems = items.map(item => {
      const prod = products.find(p => p.id === parseInt(item.productId))
      return { ...item, productName: prod?.name || 'صنف غير معروف', unit: prod?.unit || 'كيس' }
    })

    setProducts(prev => prev.map(p => {
      const lineItem = items.find(item => parseInt(item.productId) === p.id)
      if (lineItem) {
        const qtyChange = type === 'sale' ? -lineItem.quantity : lineItem.quantity
        return { ...p, stock: p.stock + qtyChange }
      }
      return p
    }))

    // Validate balance for cash purchases (or partial purchases)
    if (type === 'purchase' && !isCredit) {
      const cashNeeded = partialPay ? (paidNow || 0) : total
      const available = getPaymentBalance(paymentMethod)
      if (cashNeeded > available) {
        showToast(`لا يوجد رصيد كافٍ في ${getPaymentLabel(paymentMethod)} — المتاح: ${available.toLocaleString()} ج.م والمطلوب: ${cashNeeded.toLocaleString()} ج.م`, 'error')
        return null
      }
    }

    if (partialPay) {
      const remainder = total - (paidNow || 0)
      if (type === 'sale') {
        if (remainder > 0) setCustomers(prev => prev.map(c => c.id === personId ? { ...c, balance: c.balance + remainder } : c))
        applyBalanceDelta(paidNow || 0, paymentMethod)
      } else {
        if (remainder > 0) setSuppliers(prev => prev.map(s => s.id === personId ? { ...s, balance: s.balance + remainder } : s))
        applyBalanceDelta(-(paidNow || 0), paymentMethod)
      }
    } else if (isCredit) {
      if (type === 'sale') {
        setCustomers(prev => prev.map(c => c.id === personId ? { ...c, balance: c.balance + total } : c))
      } else {
        setSuppliers(prev => prev.map(s => s.id === personId ? { ...s, balance: s.balance + total } : s))
      }
    } else {
      applyBalanceDelta(type === 'sale' ? total : -total, paymentMethod)
    }

    let personName = 'غير محدد'
    if (personId === 'walk-in') {
      personName = 'عميل كاش مباشر (بيع حر)'
    } else {
      const list = type === 'sale' ? customers : suppliers
      personName = list.find(p => p.id === personId)?.name || personName
    }

    const newTransaction = {
      id: Date.now(),
      type,
      amount: total,
      items: mappedItems,
      date: new Date().toLocaleString('ar-EG'),
      entity: `${type === 'sale' ? 'بيع لـ' : 'شراء من'}: ${personName}`,
      isCredit: !partialPay && isCredit,
      partialPay: partialPay || false,
      paidNow: partialPay ? (paidNow || 0) : undefined,
      personId,
      paymentMethod: (isCredit && !partialPay) ? null : paymentMethod,
    }

    setTransactions(prev => [newTransaction, ...prev])
    persistTx(newTransaction)
    setActiveTab(type === 'sale' ? 'sales' : 'purchases')
    return newTransaction
  }

  // ── Manufacturing handler ─────────────────────────────────────────────────
  const handleProduce = ({ sourceId, targetId, sourceQty, targetQty, wasteQtyKg, packWeight }) => {
    setProducts(prev => prev.map(p => {
      if (p.id === sourceId) return { ...p, stock: p.stock - sourceQty }
      if (p.id === targetId) return { ...p, stock: p.stock + targetQty }
      return p
    }))

    const sourceName = products.find(p => p.id === sourceId)?.name
    const targetName = products.find(p => p.id === targetId)?.name

    const toAdd = []

    if (wasteQtyKg && wasteQtyKg > 0) {
      toAdd.push({
        id: Date.now() + 1,
        type: 'expense',
        amount: 0,
        date: new Date().toLocaleString('ar-EG'),
        entity: `هدر تصنيع: ${wasteQtyKg} كجم من ${sourceName}`,
        note: `هدر أثناء تعبئة ${targetName}`,
        isCredit: false,
      })
    }

    toAdd.push({
      id: Date.now(),
      type: 'production',
      amount: 0,
      date: new Date().toLocaleString('ar-EG'),
      entity: `تصنيع: تم تعبئة ${targetQty} لفة من ${sourceName} (${targetQty * packWeight} كجم)`,
    })

    setTransactions(prev => [...toAdd, ...prev])
    persistTxs(toAdd)
  }

  // ── Product handlers ──────────────────────────────────────────────────────
  const onAddProduct = (newProduct) => setProducts(prev => [...prev, { ...newProduct, id: Date.now() }])
  const onUpdateProduct = (updated)  => setProducts(prev => prev.map(p => p.id === updated.id ? updated : p))
  const onDeleteProduct = (id) => {
    showConfirm('هل تريد حذف هذا الصنف نهائياً؟', () => setProducts(prev => prev.filter(p => p.id !== id)))
  }
  const onResetProducts = () => {
    showConfirm('هل تريد إعادة تعيين المخزن للأصناف الأربعة الأساسية؟ سيتم مسح أي أصناف إضافية.', () => setProducts(initialProducts))
  }

  // ── Customer/Supplier handlers ────────────────────────────────────────────
  const onAddCustomer    = (c)  => setCustomers(prev => [...prev, { ...c, id: Date.now() }])
  const onUpdateCustomer = (c)  => setCustomers(prev => prev.map(x => x.id === c.id ? c : x))
  const onDeleteCustomer = (id) => {
    showConfirm('هل تريد حذف هذا العميل نهائياً؟', () => setCustomers(prev => prev.filter(c => c.id !== id)))
  }

  const onAddSupplier    = (s)  => setSuppliers(prev => [...prev, { ...s, id: Date.now() }])
  const onUpdateSupplier = (s)  => setSuppliers(prev => prev.map(x => x.id === s.id ? s : x))
  const onDeleteSupplier = (id) => {
    showConfirm('هل تريد حذف هذا المورد نهائياً؟', () => setSuppliers(prev => prev.filter(s => s.id !== id)))
  }

  // ── Payment handler ───────────────────────────────────────────────────────
  const handlePayment = ({ personId, amount, note, type, paymentMethod = 'cash' }) => {
    const isCustomer = type === 'sale'

    // Paying a supplier deducts from our balance — validate first
    if (!isCustomer) {
      const available = getPaymentBalance(paymentMethod)
      if (amount > available) {
        showToast(`لا يوجد رصيد كافٍ في ${getPaymentLabel(paymentMethod)} — المتاح: ${available.toLocaleString()} ج.م والمطلوب: ${amount.toLocaleString()} ج.م`, 'error')
        return
      }
    }

    const setter = isCustomer ? setCustomers : setSuppliers
    setter(prev => prev.map(p => p.id === personId ? { ...p, balance: p.balance - amount } : p))
    applyBalanceDelta(isCustomer ? amount : -amount, paymentMethod)

    const list   = isCustomer ? customers : suppliers
    const person = list.find(p => p.id === personId)

    const paymentTx = {
      id: Date.now(),
      type: 'payment',
      amount,
      date: new Date().toLocaleString('ar-EG'),
      entity: `دفعة نقدية: ${person?.name}`,
      note,
      personId,
      paymentMethod,
    }
    setTransactions(prev => [paymentTx, ...prev])
    persistTx(paymentTx)
  }

  // ── Expense handler (controlled form) ────────────────────────────────────
  const handleExpenseSubmit = (e) => {
    e.preventDefault()
    const amount = parseFloat(expenseAmount)
    if (!amount || amount <= 0 || !expenseReason.trim()) return

    const available = getPaymentBalance(expensePaymentMethod)
    if (amount > available) {
      showToast(`لا يوجد رصيد كافٍ في ${getPaymentLabel(expensePaymentMethod)} — المتاح: ${available.toLocaleString()} ج.م`, 'error')
      return
    }

    applyBalanceDelta(-amount, expensePaymentMethod)
    const expenseTx = {
      id: Date.now(),
      type: 'expense',
      amount,
      date: new Date().toLocaleString('ar-EG'),
      entity: `مصروفات: ${expenseReason}`,
      note: expenseReason,
      isCredit: false,
      paymentMethod: expensePaymentMethod,
    }
    setTransactions(prev => [expenseTx, ...prev])
    persistTx(expenseTx)

    setExpenseReason('')
    setExpenseAmount('')
    setExpensePaymentMethod('cash')
    showToast('تم تسجيل المصروفات بنجاح!', 'success')
  }

  // ── Employee handlers ─────────────────────────────────────────────────────
  const handleAddEmployee    = (emp) => setEmployees(prev => [...prev, { ...emp, id: Date.now(), balance: 0 }])
  const handleUpdateEmployee = (emp) => setEmployees(prev => prev.map(e => e.id === emp.id ? emp : e))
  const handleDeleteEmployee = (id)  => {
    showConfirm('هل تريد حذف هذا العامل نهائياً؟', () => setEmployees(prev => prev.filter(e => e.id !== id)))
  }

  const handleAddSalary = (employee) => {
    if (!employee || !employee.salary) return
    showConfirm(
      `هل أنت متأكد من تنزيل راتب الشهر (${employee.salary} ج.م) للعامل ${employee.name} في حسابه؟ (لن يتم خصمه من الخزنة حتى يتم صرفه فعلياً)`,
      () => {
        setEmployees(prev => prev.map(e => e.id === employee.id ? { ...e, balance: e.balance + e.salary } : e))
        showToast(`تم تنزيل راتب ${employee.name} بنجاح.`, 'success')
      }
    )
  }

  const handleTakeAdvance = ({ employeeId, amount, note, paymentMethod = 'cash' }) => {
    const employee = employees.find(e => e.id === employeeId)
    if (!employee) return

    const available = getPaymentBalance(paymentMethod)
    if (amount > available) {
      showToast(`لا يوجد رصيد كافٍ في ${getPaymentLabel(paymentMethod)} — المتاح: ${available.toLocaleString()} ج.م والمطلوب: ${amount.toLocaleString()} ج.م`, 'error')
      return
    }

    setEmployees(prev => prev.map(e => e.id === employeeId ? { ...e, balance: e.balance - amount } : e))
    applyBalanceDelta(-amount, paymentMethod)

    const advanceTx = {
      id: Date.now(),
      type: 'expense',
      amount,
      date: new Date().toLocaleString('ar-EG'),
      entity: `صرف رواتب/سلف: ${employee.name}`,
      note,
      isCredit: false,
      paymentMethod,
    }
    setTransactions(prev => [advanceTx, ...prev])
    persistTx(advanceTx)
    showToast(`تم صرف ${amount.toLocaleString()} ج.م من ${getPaymentLabel(paymentMethod)} لحساب ${employee.name}.`, 'success')
  }

  // ── Password change ───────────────────────────────────────────────────────
  const handlePasswordChange = async (e) => {
    e.preventDefault()
    setPwError('')
    if (pwNew.length < 4) { setPwError('كلمة المرور يجب أن تكون 4 أحرف على الأقل'); return }
    if (pwNew !== pwConfirm) { setPwError('كلمتا المرور غير متطابقتين'); return }
    const hash = await hashPassword(pwNew)
    localStorage.setItem(HASH_KEY, hash)
    setPwModal(false); setPwNew(''); setPwConfirm('')
    showToast('تم تغيير كلمة المرور بنجاح!', 'success')
  }

  // ── Backup & Restore ──────────────────────────────────────────────────────
  const handleBackup = () => {
    const data = { products, transactions, customers, suppliers, safeBalance, bankBalance, walletBalance, employees }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url  = URL.createObjectURL(blob)
    const a    = document.createElement('a')
    a.href = url
    a.download = `hayat_backup_${new Date().toISOString().split('T')[0]}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  const handleRestore = (e) => {
    const file = e.target.files[0]
    if (!file) return
    showConfirm('تحذير: استعادة النسخة الاحتياطية ستمسح البيانات الحالية. هل أنت متأكد؟', () => {
      const reader = new FileReader()
      reader.onload = (event) => {
        try {
          const data = JSON.parse(event.target.result)
          if (!data || typeof data !== 'object') throw new Error('invalid')
          if (Array.isArray(data.products))     setProducts(data.products)
          if (Array.isArray(data.transactions)) setTransactions(data.transactions)
          if (Array.isArray(data.customers))    setCustomers(data.customers)
          if (Array.isArray(data.suppliers))    setSuppliers(data.suppliers)
          if (typeof data.safeBalance   === 'number') setSafeBalance(data.safeBalance)
          if (typeof data.bankBalance   === 'number') setBankBalance(data.bankBalance)
          if (typeof data.walletBalance === 'number') setWalletBalance(data.walletBalance)
          if (Array.isArray(data.employees))    setEmployees(data.employees)
          window.electronAPI.saveAll(data)
          showToast('تم استعادة البيانات بنجاح!', 'success')
        } catch {
          showToast('خطأ: الملف غير صالح أو تالف.', 'error')
        }
      }
      reader.readAsText(file)
    })
    e.target.value = ''
  }

  // ── Deposit / Transfer between pockets ───────────────────────────────────
  const handleDeposit = ({ from, to, amount, note }) => {
    const available = getPaymentBalance(from)
    if (from !== 'external' && amount > available) {
      showToast(`لا يوجد رصيد كافٍ في ${getPaymentLabel(from)} — المتاح: ${available.toLocaleString()} ج.م`, 'error')
      return
    }
    if (from !== 'external') applyBalanceDelta(-amount, from)
    applyBalanceDelta(amount, to)
    const label = from === 'external' ? `إيداع خارجي إلى ${getPaymentLabel(to)}` : `تحويل من ${getPaymentLabel(from)} إلى ${getPaymentLabel(to)}`
    const depositTx = {
      id: Date.now(), type: 'payment', amount,
      date: new Date().toLocaleString('ar-EG'),
      entity: label, note: note || label,
      isCredit: false, paymentMethod: to,
    }
    setTransactions(prev => [depositTx, ...prev])
    persistTx(depositTx)
    showToast(`${label} — ${amount.toLocaleString()} ج.م ✓`, 'success')
  }

  // ── Logout ────────────────────────────────────────────────────────────────
  const handleLogout = () => {
    showConfirm('هل تريد تسجيل الخروج؟', () => setUserRole(null))
  }

  // ── Navigation ────────────────────────────────────────────────────────────
  const menuItems = [
    { id: 'dashboard',     label: 'لوحة التحكم',       icon: LayoutDashboard },
    { id: 'dailylog',      label: 'اليومية',            icon: Calendar,    restricted: true },
    { id: 'inventory',     label: 'المخزن والأصناف',    icon: Package },
    { id: 'customers',     label: 'العملاء',            icon: Users },
    { id: 'suppliers',     label: 'الموردين',           icon: Truck },
    { id: 'employees',     label: 'العمالة',            icon: Settings,    restricted: true },
    { id: 'manufacturing', label: 'التصنيع والتعبئة',  icon: Factory },
    { id: 'sales',         label: 'المبيعات',           icon: ShoppingCart },
    { id: 'purchases',     label: 'المشتريات',          icon: Truck },
    { id: 'reports',       label: 'التقارير المالية',   icon: TrendingUp,  restricted: true },
  ]

  const visibleMenuItems = menuItems.filter(item => !(item.restricted && userRole !== 'admin'))

  const [selectedStatement, setSelectedStatement] = useState(null)
  const [salesView, setSalesView] = useState('new')
  const [purchasesView, setPurchasesView] = useState('new')

  const getStatementPerson = () => {
    if (!selectedStatement) return null
    const list = selectedStatement.type === 'customers' ? customers : suppliers
    return { ...list.find(p => p.id === selectedStatement.id), type: selectedStatement.type === 'customers' ? 'customer' : 'supplier' }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center" dir="rtl">
        <div className="text-center space-y-6">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xl font-bold text-text-dim">جاري تحميل البيانات...</p>
        </div>
      </div>
    )
  }

  if (!userRole) {
    return <Login onLogin={setUserRole} />
  }

  return (
    <div className="flex flex-col min-h-screen" dir="rtl">
      {/* Navigation */}
      <nav className="glass border-0 rounded-none w-full sticky top-0 z-50 p-0 shadow-2xl flex flex-col no-print">
        {/* Header row */}
        <div className="border-b border-white/5 bg-bg-main">
          <div className="flex items-center px-6 py-3">
            <div className="w-11 flex-none" />
            <div className="flex-1 flex flex-col items-center justify-center">
              <div className="flex items-center gap-3">
                <svg width="40" height="40" viewBox="0 0 56 56" fill="none" xmlns="http://www.w3.org/2000/svg" style={{flexShrink: 0}}>
                  <circle cx="28" cy="28" r="27" stroke="#6366f1" strokeWidth="1.5" fill="rgba(99,102,241,0.12)"/>
                  <line x1="21" y1="42" x2="21" y2="28" stroke="#10b981" strokeWidth="2" strokeLinecap="round"/>
                  <ellipse cx="21" cy="24" rx="3.2" ry="5" fill="#10b981" opacity="0.9" transform="rotate(-12 21 24)"/>
                  <line x1="28" y1="42" x2="28" y2="20" stroke="#10b981" strokeWidth="2.2" strokeLinecap="round"/>
                  <ellipse cx="28" cy="15.5" rx="3.5" ry="5.5" fill="#10b981"/>
                  <line x1="35" y1="42" x2="35" y2="28" stroke="#10b981" strokeWidth="2" strokeLinecap="round"/>
                  <ellipse cx="35" cy="24" rx="3.2" ry="5" fill="#10b981" opacity="0.9" transform="rotate(12 35 24)"/>
                  <path d="M15 42 Q28 45 41 42" stroke="#6366f1" strokeWidth="2" fill="none" strokeLinecap="round"/>
                  <path d="M28 33 Q22 30 21 26" stroke="#10b981" strokeWidth="1.2" fill="none" strokeLinecap="round" opacity="0.6"/>
                  <path d="M28 33 Q34 30 35 26" stroke="#10b981" strokeWidth="1.2" fill="none" strokeLinecap="round" opacity="0.6"/>
                </svg>
                <h1 className="text-2xl font-bold text-white tracking-tight">شركة خير الحياة للتعبئة والتغليف</h1>
              </div>
              <div className="text-xs font-medium text-primary tracking-[0.3em] uppercase mt-1">Khair Al-Hayat Foodstuffs Packaging</div>
            </div>
            <button
              onClick={handleLogout}
              title="تسجيل الخروج"
              className="flex-none w-11 h-11 rounded-xl bg-white/5 hover:bg-danger/20 text-text-dim hover:text-danger border border-white/10 hover:border-danger/30 flex items-center justify-center transition-all"
            >
              <LogOut size={20} />
            </button>
          </div>
        </div>

        {/* Tab bar */}
        <div className="w-full border-b border-white/5 bg-black/40 overflow-x-auto no-scrollbar">
          <div className="flex w-full min-w-max divide-x divide-white/5 divide-x-reverse justify-center">
            {visibleMenuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center justify-center py-3 px-4 transition-all duration-300 relative group flex-1 min-w-[90px] ${
                  activeTab === item.id
                    ? 'bg-primary/20 text-white border-b-[3px] border-b-primary shadow-inner z-10'
                    : 'text-text-dim hover:bg-white/5 hover:text-white'
                }`}
              >
                <item.icon
                  size={20}
                  className={`mb-1 transition-all duration-300 group-hover:scale-110 ${
                    activeTab === item.id ? 'text-primary' : 'opacity-40 group-hover:opacity-100 group-hover:text-primary'
                  }`}
                />
                <span className="text-xs font-semibold whitespace-nowrap">{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 w-full px-10 py-4">
        <div className="p-4 min-h-[500px]">
          {selectedStatement ? (
            <Statement
              person={getStatementPerson()}
              transactions={transactions}
              onBack={() => setSelectedStatement(null)}
              onPayment={handlePayment}
            />
          ) : (
            <>
              {/* ── DASHBOARD ── */}
              {activeTab === 'dashboard' && (
                <div className="space-y-20 animate-in pb-20">
                  <SmartAlerts products={products} customers={customers} userRole={userRole} lowStockThreshold={lowStockThreshold} />

                  {/* Financial Resources + Deposit — grouped */}
                  {userRole === 'admin' && (
                    <div className="space-y-3">
                      {/* Financial Resources */}
                      <div className="space-y-4">
                        <h3 className="text-xl font-bold text-text-dim uppercase tracking-widest opacity-50 flex items-center gap-3">
                          <DollarSign size={20} /> الموارد المالية المتاحة
                        </h3>
                        <div className="grid grid-cols-3 gap-4">
                          {[
                            { label: 'الخزنة النقدية',      value: safeBalance,   Icon: Banknote,  border: 'border-accent/30',  text: 'text-accent' },
                            { label: 'حساب البنك',          value: bankBalance,   Icon: Building2, border: 'border-primary/30', text: 'text-primary' },
                            { label: 'المحفظة الإلكترونية', value: walletBalance, Icon: Wallet,    border: 'border-warning/30', text: 'text-warning' },
                          ].map(({ label, value, Icon, border, text }) => (
                            <div key={label} className={`glass p-4 rounded-xl border ${border} shadow-xl flex flex-col items-center text-center`}>
                              <div className={`flex items-center gap-2 mb-2 ${text}`}>
                                <Icon size={20} />
                                <p className="text-sm font-bold text-text-dim">{label}</p>
                              </div>
                              <h3 className={`text-2xl font-black ${text} tracking-tight`}>
                                {value.toLocaleString()} <span className="text-sm opacity-40 font-bold">ج.م</span>
                              </h3>
                            </div>
                          ))}
                        </div>
                      </div>
                      {/* Deposit / Transfer */}
                      <div className="glass p-6 rounded-xl border border-white/10 shadow-xl space-y-4" dir="rtl">
                        <h4 className="text-lg font-bold text-white flex items-center gap-3">
                          <ArrowLeftRight size={20} className="text-primary" /> إيداع أو تحويل بين الحسابات
                        </h4>
                        {(depositFromOpen || depositToOpen) && (
                          <div className="fixed inset-0 z-40" onClick={() => { setDepositFromOpen(false); setDepositToOpen(false) }} />
                        )}
                        <div className="flex flex-wrap gap-4 items-end">
                          {/* From — custom dark dropdown */}
                          <div className="space-y-1.5 flex-1 relative">
                            <label className="text-base font-bold text-text-dim px-1">من</label>
                            <button
                              type="button"
                              onClick={() => { setDepositFromOpen(o => !o); setDepositToOpen(false) }}
                              className="w-full bg-white/5 border-2 border-white/20 rounded-xl px-3 h-11 outline-none focus:border-primary font-bold text-sm flex items-center justify-between cursor-pointer text-white hover:border-white/40 transition-all"
                            >
                              <span>
                                {depositFrom === 'external' ? '💵 مصدر خارجي (إيداع)' :
                                 depositFrom === 'cash'     ? '🏦 الخزنة النقدية' :
                                 depositFrom === 'bank'     ? '🏛 حساب البنك' : '📱 المحفظة الإلكترونية'}
                              </span>
                              <ChevronDown size={16} className={`shrink-0 transition-transform ${depositFromOpen ? 'rotate-180' : ''}`} />
                            </button>
                            {depositFromOpen && (
                              <div className="absolute top-full mt-1 w-full bg-[#141428] border-2 border-white/20 rounded-xl overflow-hidden z-50 shadow-2xl">
                                {[
                                  { value: 'external', label: '💵 مصدر خارجي (إيداع)' },
                                  { value: 'cash',     label: '🏦 الخزنة النقدية' },
                                  { value: 'bank',     label: '🏛 حساب البنك' },
                                  { value: 'wallet',   label: '📱 المحفظة الإلكترونية' },
                                ].map(opt => (
                                  <button key={opt.value} type="button"
                                    onClick={() => { setDepositFrom(opt.value); setDepositFromOpen(false) }}
                                    className={`w-full px-4 py-3 text-sm font-bold text-right hover:bg-white/10 transition-all ${depositFrom === opt.value ? 'bg-primary/20 text-primary' : 'text-white'}`}>
                                    {opt.label}
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                          {/* To — custom dark dropdown */}
                          <div className="space-y-1.5 flex-1 relative">
                            <label className="text-base font-bold text-text-dim px-1">إلى</label>
                            <button
                              type="button"
                              onClick={() => { setDepositToOpen(o => !o); setDepositFromOpen(false) }}
                              className="w-full bg-white/5 border-2 border-white/20 rounded-xl px-3 h-11 outline-none focus:border-primary font-bold text-sm flex items-center justify-between cursor-pointer text-white hover:border-white/40 transition-all"
                            >
                              <span>
                                {depositTo === 'cash'   ? '🏦 الخزنة النقدية' :
                                 depositTo === 'bank'   ? '🏛 حساب البنك' : '📱 المحفظة الإلكترونية'}
                              </span>
                              <ChevronDown size={16} className={`shrink-0 transition-transform ${depositToOpen ? 'rotate-180' : ''}`} />
                            </button>
                            {depositToOpen && (
                              <div className="absolute top-full mt-1 w-full bg-[#141428] border-2 border-white/20 rounded-xl overflow-hidden z-50 shadow-2xl">
                                {[
                                  { value: 'cash',   label: '🏦 الخزنة النقدية' },
                                  { value: 'bank',   label: '🏛 حساب البنك' },
                                  { value: 'wallet', label: '📱 المحفظة الإلكترونية' },
                                ].map(opt => (
                                  <button key={opt.value} type="button"
                                    onClick={() => { setDepositTo(opt.value); setDepositToOpen(false) }}
                                    className={`w-full px-4 py-3 text-sm font-bold text-right hover:bg-white/10 transition-all ${depositTo === opt.value ? 'bg-primary/20 text-primary' : 'text-white'}`}>
                                    {opt.label}
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                          {/* Amount */}
                          <div className="space-y-1.5 flex-1">
                            <label className="text-base font-bold text-primary px-1">المبلغ (ج.م)</label>
                            <input type="number" min="1" placeholder="0"
                              value={depositAmt} onChange={e => setDepositAmt(e.target.value)}
                              className="w-full bg-white/5 border-2 border-white/20 rounded-xl px-4 h-11 outline-none focus:border-primary font-bold text-xl text-center text-primary" />
                          </div>
                          {/* Button */}
                          <button
                            onClick={() => {
                              const amt = parseFloat(depositAmt)
                              if (!amt || amt <= 0) { showToast('أدخل مبلغاً صحيحاً', 'error'); return }
                              if (depositFrom === depositTo) { showToast('المصدر والوجهة متطابقان', 'error'); return }
                              handleDeposit({ from: depositFrom, to: depositTo, amount: amt, note: depositNote })
                              setDepositAmt(''); setDepositNote('')
                            }}
                            className="flex-1 h-11 bg-primary hover:bg-primary/90 text-white rounded-xl font-black text-lg flex items-center justify-center gap-2 transition-all shadow-lg shadow-primary/20 self-end">
                            <PlusCircle size={20} />
                            {depositFrom === 'external' ? 'إيداع' : 'تحويل'}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Inventory Analysis */}
                  <div className="glass p-8 rounded-xl border border-white/10 shadow-2xl space-y-6 text-right">
                    <h3 className="text-2xl font-bold text-text-main flex items-center gap-3 border-b border-white/5 pb-4">
                      <Package className="text-primary" size={24} /> تحليل المخزون
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                      {[...products].sort((a, b) => b.stock - a.stock).slice(0, 6).map(p => {
                        const maxStock = Math.max(...products.map(x => x.stock), 1)
                        return (
                          <div key={p.id} className="space-y-2">
                            <div className="flex justify-between text-base font-bold">
                              <span className="text-text-main">{p.name}</span>
                              <span className="text-text-dim">{p.stock} {p.unit}</span>
                            </div>
                            <div className="h-3 bg-white/5 rounded-full overflow-hidden border border-white/5">
                              <div
                                className="h-full bg-gradient-to-r from-primary to-secondary transition-all duration-1000"
                                style={{ width: `${Math.min(100, (p.stock / maxStock) * 100)}%` }}
                              />
                            </div>
                          </div>
                        )
                      })}
                      {products.length === 0 && <p className="text-text-dim opacity-40 text-center py-6 col-span-3">لا توجد أصناف مسجلة</p>}
                    </div>
                  </div>

                  {/* Product Showcase */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
                    {[
                      { name: 'سكر',      img: sugarImg,   desc: 'إنتاج فاخر معبأ بعناية' },
                      { name: 'ارز احمر', img: riceRedImg, desc: 'أرز مصري درجة أولى' },
                      { name: 'ارز ازرق', img: riceBlueImg,desc: 'أرز فاخر ممتاز' },
                      { name: 'دقيق',     img: flourImg,   desc: 'دقيق فاخر لجميع الأغراض' },
                    ].map((item, i) => (
                      <div key={i} className="glass relative h-72 rounded-xl overflow-hidden group border border-white/10 shadow-xl">
                        <img src={item.img} alt={item.name} className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>
                        <div className="absolute bottom-6 right-6 space-y-2">
                          <h4 className="font-bold text-3xl text-white tracking-tight">{item.name}</h4>
                          <p className="text-lg text-white/50 font-bold">{item.desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Charts + Recent Transactions */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="glass-card h-96 overflow-hidden flex flex-col lg:col-span-3">
                      <h4 className="font-bold mb-6 text-xl border-b border-white/5 pb-4">آخر العمليات</h4>
                      <div className="space-y-4 overflow-y-auto no-scrollbar flex-1 pr-1">
                        {transactions.slice(0, 10).map((t) => (
                          <div key={t.id} className="flex items-center justify-between p-4 rounded-xl hover:bg-white/5 transition-colors border border-white/5">
                            <div className="flex items-center gap-4">
                              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${TX_ICON_STYLES[t.type] || TX_ICON_STYLES.production}`}>
                                {t.type === 'sale'       ? <ShoppingCart size={22} /> :
                                 t.type === 'purchase'   ? <Truck size={22} /> :
                                 t.type === 'expense'    ? <DollarSign size={22} /> :
                                 t.type === 'payment'    ? <DollarSign size={22} /> :
                                                           <Factory size={22} />}
                              </div>
                              <div>
                                <p className="text-lg font-bold text-text-main">{t.entity}</p>
                                <p className="text-[10px] text-text-dim mt-1 font-mono">{t.date}</p>
                              </div>
                            </div>
                            <p className={`text-lg font-black ${TX_AMOUNT_STYLES[t.type] || 'text-white'}`}>
                              {t.type === 'sale' ? '+' : (t.type === 'purchase' || t.type === 'expense') ? '-' : ''}
                              {t.amount > 0 ? t.amount.toLocaleString() + ' ج.م' : ''}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* System Settings — admin only */}
                  {userRole === 'admin' && (
                    <div className="glass p-6 rounded-xl border border-white/10 shadow-xl">
                      <h4 className="font-bold text-xl text-white mb-5 border-b border-white/5 pb-3 flex items-center gap-3">
                        <Settings size={22} className="text-primary" /> إعدادات النظام
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Low stock threshold */}
                        <div className="bg-white/5 p-5 rounded-xl border border-white/5 space-y-3">
                          <p className="font-bold text-text-dim">حد تنبيه المخزون المنخفض</p>
                          <p className="text-sm text-text-dim opacity-50">سيصدر تنبيه عند وصول أي صنف لهذه الكمية أو أقل</p>
                          <div className="flex items-center gap-3">
                            <input
                              type="number"
                              min="1"
                              value={lowStockThreshold}
                              onChange={e => setLowStockThreshold(Math.max(1, parseInt(e.target.value) || 1))}
                              className="w-24 bg-black/40 border-2 border-warning/30 rounded-xl h-11 text-center font-black text-2xl text-warning focus:border-warning outline-none"
                            />
                            <span className="text-text-dim font-bold">وحدة</span>
                            <span className="text-accent text-sm font-bold">(يحفظ تلقائياً)</span>
                          </div>
                        </div>
                        {/* Password change */}
                        <div className="bg-white/5 p-5 rounded-xl border border-white/5 space-y-3">
                          <p className="font-bold text-text-dim">كلمة مرور الإدارة</p>
                          <p className="text-sm text-text-dim opacity-50">تغيير كلمة مرور حساب الإدارة</p>
                          <button
                            onClick={() => setPwModal(true)}
                            className="h-11 px-6 bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20 rounded-xl font-bold transition-all"
                          >
                            تغيير كلمة المرور
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Backup & Restore — admin only */}
                  {userRole === 'admin' && (
                    <div className="glass p-5 rounded-xl border border-white/10 mt-6">
                      <h4 className="font-bold text-lg text-white mb-4 border-b border-white/10 pb-3 flex items-center gap-2">
                        <Settings size={20} className="text-primary" />
                        النسخ الاحتياطي وحماية البيانات
                      </h4>
                      <p className="text-text-dim mb-4 text-sm">
                        بإمكانك تنزيل نسخة احتياطية من جميع بيانات المتجر لضمان عدم ضياعها. ويمكنك الرجوع لتلك النسخة في أي وقت.
                      </p>
                      <div className="flex flex-col sm:flex-row gap-3 flex-wrap">
                        <button onClick={handleBackup} className="flex-1 min-w-[200px] bg-primary hover:bg-primary/90 text-white p-3 rounded-xl font-bold text-base flex items-center justify-center gap-2 shadow-xl transition-all">
                          <Package size={18} /> تحميل نسخة احتياطية
                        </button>
                        <label className="flex-1 min-w-[200px] bg-warning hover:bg-warning/90 text-white p-3 rounded-xl font-bold text-base flex items-center justify-center gap-2 shadow-xl cursor-pointer transition-all">
                          <Plus size={18} /> استعادة من ملف
                          <input type="file" accept=".json" onChange={handleRestore} className="hidden" />
                        </label>
                        <button
                          onClick={() => {
                            showConfirm('تحذير نهائي: هل أنت متأكد من مسح جميع البيانات نهائياً؟ هذا الإجراء لا يمكن التراجع عنه.', () => {
                              localStorage.clear()
                              setProducts(initialProducts)
                              setTransactions([])
                              setCustomers([])
                              setSuppliers([])
                              setSafeBalance(0)
                              setBankBalance(0)
                              setWalletBalance(0)
                              setEmployees([])
                              showToast('تم تهيئة النظام بنجاح ومسح جميع البيانات.', 'success')
                            })
                          }}
                          className="flex-1 min-w-[200px] bg-danger hover:bg-danger/90 text-white p-3 rounded-xl font-bold text-base flex items-center justify-center gap-2 shadow-xl transition-all"
                        >
                          <AlertTriangle size={18} /> تفريغ كافة البيانات للبدء
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* ── INVENTORY ── */}
              {activeTab === 'inventory' && (
                <Inventory
                  products={products}
                  images={{ sugarImg, riceRedImg, riceBlueImg, flourImg }}
                  onAdd={onAddProduct}
                  onUpdate={onUpdateProduct}
                  onDelete={onDeleteProduct}
                  onReset={onResetProducts}
                />
              )}

              {/* ── MANUFACTURING ── */}
              {activeTab === 'manufacturing' && (
                <Manufacturing products={products} onProduce={handleProduce} images={{ sugarImg, riceRedImg, riceBlueImg, flourImg }} showToast={showToast} />
              )}

              {/* ── CUSTOMERS ── */}
              {activeTab === 'customers' && (
                <People
                  type="customers"
                  data={customers}
                  transactions={transactions}
                  onAdd={onAddCustomer}
                  onUpdate={onUpdateCustomer}
                  onDelete={onDeleteCustomer}
                  onPayment={handlePayment}
                  onViewStatement={(id) => setSelectedStatement({ id, type: 'customers' })}
                />
              )}

              {/* ── SUPPLIERS ── */}
              {activeTab === 'suppliers' && (
                <People
                  type="suppliers"
                  data={suppliers}
                  transactions={transactions}
                  onAdd={onAddSupplier}
                  onUpdate={onUpdateSupplier}
                  onDelete={onDeleteSupplier}
                  onPayment={handlePayment}
                  onViewStatement={(id) => setSelectedStatement({ id, type: 'suppliers' })}
                />
              )}

              {/* ── EMPLOYEES ── */}
              {activeTab === 'employees' && (
                <Employees
                  employees={employees}
                  onAdd={handleAddEmployee}
                  onUpdate={handleUpdateEmployee}
                  onDelete={handleDeleteEmployee}
                  onAddSalary={handleAddSalary}
                  onTakeAdvance={handleTakeAdvance}
                />
              )}

              {/* ── DAILY LOG ── */}
              {activeTab === 'dailylog' && <DailyLog transactions={transactions} />}

              {/* ── SALES ── */}
              {activeTab === 'sales' && (
                <div className="space-y-6">
                  <div className="flex gap-4 mb-8 bg-white/5 p-2 rounded-xl w-fit mx-auto no-print">
                    <button onClick={() => setSalesView('new')}
                      className={`px-8 py-3 rounded-xl font-black transition-all ${salesView === 'new' ? 'bg-primary text-white shadow-lg' : 'text-text-dim hover:bg-white/5'}`}>
                      فاتورة جديدة
                    </button>
                    <button onClick={() => setSalesView('archive')}
                      className={`px-8 py-3 rounded-xl font-black transition-all ${salesView === 'archive' ? 'bg-primary text-white shadow-lg' : 'text-text-dim hover:bg-white/5'}`}>
                      أرشيف المبيعات
                    </button>
                  </div>
                  {salesView === 'new' ? (
                    <TransactionForm type="sale" people={customers} products={products} onSubmit={handleTransaction} onPrint={setPrintingTransaction} showToast={showToast} />
                  ) : (
                    <TransactionHistory type="sale" transactions={transactions} customers={customers} suppliers={suppliers} onPrint={setPrintingTransaction} />
                  )}
                </div>
              )}

              {/* ── PURCHASES ── */}
              {activeTab === 'purchases' && (
                <div className="space-y-6">
                  <div className="flex gap-4 mb-8 bg-white/5 p-2 rounded-xl w-fit mx-auto no-print">
                    <button onClick={() => setPurchasesView('new')}
                      className={`px-8 py-3 rounded-xl font-black transition-all ${purchasesView === 'new' ? 'bg-danger text-white shadow-lg' : 'text-text-dim hover:bg-white/5'}`}>
                      فاتورة جديدة
                    </button>
                    <button onClick={() => setPurchasesView('archive')}
                      className={`px-8 py-3 rounded-xl font-black transition-all ${purchasesView === 'archive' ? 'bg-danger text-white shadow-lg' : 'text-text-dim hover:bg-white/5'}`}>
                      أرشيف المشتريات
                    </button>
                    <button onClick={() => setPurchasesView('expense')}
                      className={`px-8 py-3 rounded-xl font-black transition-all ${purchasesView === 'expense' ? 'bg-warning text-gray-900 shadow-lg' : 'text-text-dim hover:bg-white/5'}`}>
                      تسجيل مصروفات
                    </button>
                  </div>

                  {purchasesView === 'new' ? (
                    <TransactionForm type="purchase" people={suppliers} products={products} onSubmit={handleTransaction} onPrint={setPrintingTransaction} showToast={showToast} />
                  ) : purchasesView === 'archive' ? (
                    <TransactionHistory type="purchase" transactions={transactions} customers={customers} suppliers={suppliers} onPrint={setPrintingTransaction} />
                  ) : (
                    <div className="max-w-2xl mx-auto glass p-6 rounded-xl shadow-2xl border border-white/5 animate-in">
                      <h3 className="text-2xl font-bold text-text-main mb-6 text-center text-warning flex items-center justify-center gap-3">
                        <DollarSign size={28} />
                        تسجيل مصروفات عامة أو شخصية
                      </h3>
                      <form onSubmit={handleExpenseSubmit} className="space-y-5">
                        <div className="space-y-2">
                          <label className="text-lg font-bold text-text-dim px-1 uppercase block text-right">وصف المصروفات (السبب)</label>
                          <input
                            type="text"
                            value={expenseReason}
                            onChange={e => setExpenseReason(e.target.value)}
                            required
                            placeholder="مثلاً: مصاريف شخصية، إيجار، كهرباء..."
                            className="w-full bg-white/5 border-2 border-white/20 rounded-xl py-3 px-4 text-xl font-bold text-white focus:border-warning outline-none transition-all placeholder:text-white/20 text-right h-14"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-lg font-bold text-text-dim px-1 uppercase block text-right">المبلغ (ج.م)</label>
                          <input
                            type="number"
                            step="0.5"
                            min="0.5"
                            value={expenseAmount}
                            onChange={e => setExpenseAmount(e.target.value)}
                            required
                            placeholder="0"
                            className="w-full bg-white/5 border-2 border-white/20 rounded-xl py-3 px-4 text-2xl font-bold text-warning focus:border-warning outline-none transition-all text-center h-14"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-lg font-bold text-text-dim px-1 uppercase block text-right">المصروفات دفعتها من</label>
                          <div className="grid grid-cols-3 gap-3">
                            {PAYMENT_METHODS.map(({ id, label, Icon, active }) => (
                              <button
                                key={id}
                                type="button"
                                onClick={() => setExpensePaymentMethod(id)}
                                className={`flex flex-col items-center gap-2 py-3 rounded-xl border-2 font-bold text-base transition-all ${expensePaymentMethod === id ? active + ' scale-[1.03]' : 'border-white/10 bg-white/5 text-text-dim hover:bg-white/10'}`}
                              >
                                <Icon size={22} />
                                <span>{label}</span>
                              </button>
                            ))}
                          </div>
                        </div>
                        <button type="submit" className="w-full bg-warning hover:bg-warning/90 text-gray-900 font-bold py-3 rounded-xl text-xl shadow-xl shadow-warning/20 transition-all flex items-center justify-center gap-3">
                          خصم وحفظ
                        </button>
                      </form>
                    </div>
                  )}
                </div>
              )}

              {/* ── REPORTS ── */}
              {activeTab === 'reports' && (
                <Reports transactions={transactions} products={products} customers={customers} suppliers={suppliers} />
              )}
            </>
          )}
        </div>
      </main>

      {/* Printable Invoice */}
      {printingTransaction && (() => {
        const isCustomer = printingTransaction.type === 'sale'
        let person = null
        if (printingTransaction.personId !== 'walk-in') {
          const personList = isCustomer ? customers : suppliers
          person = personList.find(p => p.id === printingTransaction.personId)
        } else {
          person = { name: 'عميل كاش مباشر (بيع حر)', phone: '-', balance: 0 }
        }
        const prevBal = (person?.balance || 0) - (
          printingTransaction.isCredit
            ? printingTransaction.amount
            : printingTransaction.partialPay
              ? (printingTransaction.amount - (printingTransaction.paidNow || 0))
              : 0
        )
        return (
          <PrintableInvoice
            transaction={printingTransaction}
            customer={person}
            previousBalance={prevBal}
          />
        )
      })()}

      {/* Password Change Modal */}
      {pwModal && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="glass p-8 rounded-2xl shadow-2xl border border-white/10 max-w-md w-full text-right" dir="rtl">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-white">تغيير كلمة مرور الإدارة</h3>
              <button
                onClick={() => { setPwModal(false); setPwNew(''); setPwConfirm(''); setPwError('') }}
                className="text-text-dim hover:text-white p-2 bg-white/5 rounded-xl transition-colors"
              >
                <X size={22} />
              </button>
            </div>
            <form onSubmit={handlePasswordChange} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-bold text-text-dim">كلمة المرور الجديدة</label>
                <input
                  type="password"
                  value={pwNew}
                  onChange={e => { setPwNew(e.target.value); setPwError('') }}
                  autoFocus
                  placeholder="أدخل كلمة المرور الجديدة..."
                  className="w-full bg-black/40 border border-white/10 rounded-xl py-3 px-4 text-white font-bold tracking-widest focus:border-primary outline-none transition-all h-12"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-text-dim">تأكيد كلمة المرور</label>
                <input
                  type="password"
                  value={pwConfirm}
                  onChange={e => { setPwConfirm(e.target.value); setPwError('') }}
                  placeholder="أعد إدخال كلمة المرور..."
                  className="w-full bg-black/40 border border-white/10 rounded-xl py-3 px-4 text-white font-bold tracking-widest focus:border-primary outline-none transition-all h-12"
                />
              </div>
              {pwError && <p className="text-danger text-sm font-bold">{pwError}</p>}
              <button
                type="submit"
                className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-3 rounded-xl text-lg shadow-xl transition-all h-12 flex items-center justify-center gap-2"
              >
                <Check size={20} /> حفظ كلمة المرور الجديدة
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast.show && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[100] animate-in slide-in-from-top-4 fade-in duration-300">
          <div className={`glass flex items-center gap-3 px-6 py-4 rounded-xl shadow-2xl border ${
            toast.type === 'success' ? 'border-primary/50' : toast.type === 'error' ? 'border-danger/50' : 'border-warning/50'
          }`}>
            {toast.type === 'success' ? <CheckCircle2 className="text-primary" size={28} /> :
             toast.type === 'error'   ? <AlertCircle  className="text-danger"  size={28} /> :
                                        <Info         className="text-warning" size={28} />}
            <span className="font-bold text-xl text-white">{toast.message}</span>
          </div>
        </div>
      )}

      {/* Confirm Dialog */}
      {confirmDialog.show && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="glass p-8 rounded-2xl shadow-2xl border border-white/10 max-w-lg w-full text-right" dir="rtl">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 rounded-full bg-warning/20 flex items-center justify-center shrink-0">
                <AlertTriangle size={32} className="text-warning" />
              </div>
              <h3 className="text-3xl font-bold text-white">تأكيد الإجراء</h3>
            </div>
            <p className="text-xl text-text-dim mb-10 font-bold leading-relaxed">{confirmDialog.message}</p>
            <div className="flex gap-4">
              <button
                onClick={() => {
                  confirmDialog.onConfirm?.()
                  setConfirmDialog({ show: false, message: '', onConfirm: null })
                }}
                className="flex-1 bg-primary hover:bg-primary/90 text-white h-16 rounded-xl font-bold text-2xl transition-all shadow-lg flex items-center justify-center gap-3"
              >
                <Check size={24} /> تأكيد
              </button>
              <button
                onClick={() => setConfirmDialog({ show: false, message: '', onConfirm: null })}
                className="flex-1 bg-white/5 hover:bg-white/10 text-white h-16 rounded-xl font-bold text-2xl transition-all border border-white/10 flex items-center justify-center gap-3"
              >
                <X size={24} /> إلغاء
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
