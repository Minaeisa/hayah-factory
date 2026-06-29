import React, { useState, useEffect, useRef } from 'react'
import { ShoppingCart, Truck, Plus, Trash2, CheckCircle, Search, User, Package, DollarSign, ChevronDown, Printer, Banknote, Building2, Wallet } from 'lucide-react'

const PAYMENT_METHODS = [
    { id: 'cash',   label: 'خزنة نقدية',     Icon: Banknote,  active: 'border-accent   bg-accent/10   text-accent' },
    { id: 'bank',   label: 'تحويل بنكي',     Icon: Building2, active: 'border-primary  bg-primary/10  text-primary' },
    { id: 'wallet', label: 'محفظة إلكترونية', Icon: Wallet,    active: 'border-warning  bg-warning/10  text-warning' },
]

const TransactionForm = ({ type, people, products, onSubmit, onPrint, showToast }) => {
    const [personId, setPersonId] = useState('')
    const [personSearch, setPersonSearch] = useState('')
    const [showPersonDropdown, setShowPersonDropdown] = useState(false)
    const [items, setItems] = useState([{ productId: '', quantity: '', price: 0 }])
    const [paymentMode, setPaymentMode] = useState('credit')
    const [paidNow, setPaidNow] = useState('')
    const [paymentMethod, setPaymentMethod] = useState('cash')
    const dropdownRef = useRef(null)

    const filteredPeople = people.filter(p =>
        p.name.toLowerCase().includes(personSearch.toLowerCase()) ||
        p.phone?.includes(personSearch)
    )

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setShowPersonDropdown(false)
            }
        }
        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [])

    const addItem = () => {
        setItems([...items, { productId: '', quantity: '', price: 0 }])
    }

    const removeItem = (index) => {
        setItems(items.filter((_, i) => i !== index))
    }

    const updateItem = (index, field, value) => {
        const newItems = [...items]
        newItems[index][field] = value

        if (field === 'productId') {
            const product = products.find(p => p.id === parseInt(value))
            if (product) newItems[index].price = product.price
        }

        setItems(newItems)
    }

    const total = items.reduce((sum, item) => sum + (parseFloat(item.quantity || 0) * (item.price || 0)), 0)

    const handleFormSubmit = async (e, shouldPrint = false) => {
        e.preventDefault()
        if (!personId || items.some(item => !item.productId)) {
            showToast('بالرجاء اختيار العميل والأصناف', 'error')
            return
        }

        const isPartial = paymentMode === 'partial'
        const isCreditMode = paymentMode === 'credit'
        const parsedPaidNow = parseFloat(paidNow) || 0

        if (isPartial && parsedPaidNow > total) {
            showToast('المبلغ المدفوع لا يمكن أن يتجاوز إجمالي الفاتورة', 'error')
            return
        }

        const transactionData = {
            type,
            personId: personId === 'walk-in' ? 'walk-in' : parseInt(personId),
            items: items.map(it => ({ ...it, quantity: parseFloat(it.quantity) })),
            total,
            isCredit: isCreditMode,
            partialPay: isPartial,
            paidNow: isPartial ? parsedPaidNow : undefined,
            paymentMethod: isCreditMode ? 'credit' : paymentMethod,
        }

        const result = await onSubmit(transactionData)

        if (shouldPrint && result) {
            onPrint(result)
            setTimeout(() => {
                window.print()
                onPrint(null)
            }, 500)
        }

        setPersonId('')
        setPersonSearch('')
        setItems([{ productId: '', quantity: '', price: 0 }])
        setPaymentMethod('cash')
        setPaymentMode('credit')
        setPaidNow('')
        if (!shouldPrint) showToast('تم تسجيل الفاتورة بنجاح!', 'success')
    }

    return (
        <div className="w-full max-w-5xl mx-auto animate-in pb-10 no-print" dir="rtl">
            <div className="glass shadow-2xl border border-white/5 overflow-hidden rounded-xl">
                <div className="bg-white/5 p-6 flex items-center justify-between border-b border-white/5 mb-6">
                    <div className="flex items-center gap-4">
                        <div className={`w-14 h-14 rounded-xl flex items-center justify-center shadow-lg ${type === 'sale' ? 'bg-primary/20 text-primary' : 'bg-danger/10 text-danger'}`}>
                            {type === 'sale' ? <ShoppingCart size={28} /> : <Truck size={28} />}
                        </div>
                        <div className="text-right">
                            <h3 className="text-2xl font-bold text-text-main tracking-tight">
                                {type === 'sale' ? 'فاتورة مبيعات جديدة' : 'فاتورة مشتريات جديدة'}
                            </h3>
                            <p className="text-base text-text-dim font-bold opacity-40">شركة خير الحياة - تسجيل عملية {type === 'sale' ? 'بيع' : 'شراء'}</p>
                        </div>
                    </div>
                </div>

                <form className="p-6 pt-0 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Searchable Person Selector */}
                        <div className="space-y-3 relative" ref={dropdownRef}>
                            <label className="text-base font-bold text-text-dim uppercase tracking-wider flex items-center gap-2">
                                <User size={16} className="text-primary" /> {type === 'sale' ? 'اختيار العميل' : 'اختيار المورد'}
                            </label>
                            <div className="relative">
                                <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-text-dim" size={18} />
                                <input
                                    type="text"
                                    placeholder="ابحث بالاسم أو رقم الهاتف..."
                                    value={personSearch}
                                    onFocus={() => setShowPersonDropdown(true)}
                                    onChange={(e) => {
                                        setPersonSearch(e.target.value)
                                        setShowPersonDropdown(true)
                                    }}
                                    className="w-full bg-white/5 border-2 border-white/20 rounded-xl py-3 pr-12 pl-4 focus:border-primary outline-none transition-all text-base font-bold shadow-lg text-right placeholder:text-text-dim/50 h-12 leading-none"
                                />
                                <ChevronDown className={`absolute left-4 top-1/2 -translate-y-1/2 text-text-dim transition-transform ${showPersonDropdown ? 'rotate-180' : ''}`} size={18} />
                            </div>

                            {showPersonDropdown && (
                                <div className="absolute z-50 top-full right-0 mt-2 bg-[#0d1b3e] border-2 border-white/20 rounded-xl overflow-hidden shadow-2xl max-h-96 overflow-y-auto" style={{minWidth: '100%', width: 'max-content', maxWidth: '600px'}}>
                                    {filteredPeople.length > 0 ? (
                                        filteredPeople.map(p => (
                                            <button
                                                key={p.id}
                                                type="button"
                                                onClick={() => {
                                                    setPersonId(p.id)
                                                    setPersonSearch(p.name)
                                                    setShowPersonDropdown(false)
                                                }}
                                                className="w-full text-right px-4 py-3 hover:bg-primary/30 transition-all border-b border-white/10 flex items-center justify-between gap-4"
                                            >
                                                <span className="font-black text-lg text-white">{p.name}</span>
                                                <span className="text-sm text-text-dim font-bold" dir="ltr">{p.phone || ''}</span>
                                            </button>
                                        ))
                                    ) : (
                                        <div className="py-4 text-center text-text-dim font-bold text-sm">لا يوجد نتائج...</div>
                                    )}
                                </div>
                            )}

                            {type === 'sale' && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setPersonId('walk-in')
                                        setPersonSearch('عميل كاش مباشر (بيع حر)')
                                        setShowPersonDropdown(false)
                                        setPaymentMode('cash')
                                    }}
                                    className="mt-2 w-full bg-accent text-white rounded-xl h-11 transition-all flex items-center justify-center gap-2 font-bold text-base shadow-lg hover:bg-accent/90"
                                >
                                    <User size={20} />
                                    عميل كاش مباشر (بيع حر / طياري)
                                </button>
                            )}
                        </div>

                        {/* Payment Type */}
                        <div className="space-y-3">
                            <label className="text-base font-bold text-text-dim uppercase tracking-wider">طريقة السداد</label>
                            <div className="flex gap-3 h-11">
                                {personId !== 'walk-in' && (
                                    <button
                                        type="button"
                                        onClick={() => setPaymentMode('credit')}
                                        className={`flex-1 rounded-xl border-2 transition-all flex items-center justify-center gap-2 font-black text-base shadow-sm ${paymentMode === 'credit' ? 'border-primary bg-primary/10 text-primary scale-[1.02]' : 'border-white/10 bg-white/5 text-text-dim hover:bg-white/10'}`}
                                    >
                                        آجل (شكك)
                                    </button>
                                )}
                                <button
                                    type="button"
                                    onClick={() => setPaymentMode('cash')}
                                    className={`flex-1 rounded-xl border-2 transition-all flex items-center justify-center gap-2 font-black text-base shadow-sm ${paymentMode === 'cash' ? 'border-accent bg-accent/10 text-accent scale-[1.02]' : 'border-white/10 bg-white/5 text-text-dim hover:bg-white/10'}`}
                                >
                                    كاش (نقدي)
                                </button>
                                {personId !== 'walk-in' && (
                                    <button
                                        type="button"
                                        onClick={() => setPaymentMode('partial')}
                                        className={`flex-1 rounded-xl border-2 transition-all flex items-center justify-center gap-2 font-black text-base shadow-sm ${paymentMode === 'partial' ? 'border-warning bg-warning/10 text-warning scale-[1.02]' : 'border-white/10 bg-white/5 text-text-dim hover:bg-white/10'}`}
                                    >
                                        جزئي (دفعة)
                                    </button>
                                )}
                            </div>

                            {/* Partial amount input */}
                            {paymentMode === 'partial' && (
                                <div className="space-y-2 pt-2">
                                    <label className="text-sm font-bold text-warning uppercase tracking-wider">المبلغ المدفوع الآن</label>
                                    <input
                                        type="number"
                                        step="0.5"
                                        min="0"
                                        value={paidNow}
                                        onChange={e => setPaidNow(e.target.value)}
                                        placeholder="0"
                                        className="w-full bg-warning/10 border-2 border-warning/40 rounded-xl px-4 h-11 outline-none focus:border-warning font-black text-xl text-center text-warning transition-all"
                                    />
                                    {total > 0 && (
                                        <div className="flex justify-between text-base font-bold px-1">
                                            <span className="text-danger">على الحساب: {Math.max(0, total - (parseFloat(paidNow) || 0)).toLocaleString()} ج.م</span>
                                            <span className="text-accent">الإجمالي: {total.toLocaleString()} ج.م</span>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Payment method — when cash or partial */}
                            {(paymentMode === 'cash' || paymentMode === 'partial') && (
                                <div className="space-y-3 pt-2">
                                    <label className="text-lg font-bold text-text-dim uppercase tracking-wider">الفلوس دخلت / خرجت من</label>
                                    <div className="grid grid-cols-3 gap-3">
                                        {PAYMENT_METHODS.map(({ id, label, Icon, active }) => (
                                            <button
                                                key={id}
                                                type="button"
                                                onClick={() => setPaymentMethod(id)}
                                                className={`flex flex-col items-center gap-1.5 py-2.5 rounded-xl border-2 font-bold text-sm transition-all ${paymentMethod === id ? active + ' scale-[1.03]' : 'border-white/10 bg-white/5 text-text-dim hover:bg-white/10'}`}
                                            >
                                                <Icon size={22} />
                                                <span>{label}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Items List */}
                    <div className="space-y-4">
                        <div className="flex items-center justify-between border-b border-white/5 pb-3">
                            <label className="text-xl font-bold text-text-main flex items-center gap-2">
                                <Package size={20} className="text-secondary" /> تفاصيل الأصناف
                            </label>
                            <button
                                type="button"
                                onClick={addItem}
                                className="bg-primary/10 hover:bg-primary/20 text-primary px-4 py-2 rounded-xl text-base font-bold flex items-center gap-2 transition-all"
                            >
                                <Plus size={16} /> إضافة صنف
                            </button>
                        </div>

                        <div className="space-y-3">
                            {items.map((item, index) => (
                                <div key={index} className="grid grid-cols-12 gap-3 bg-white/5 p-4 rounded-xl border border-white/10 animate-in items-end">
                                    <div className="col-span-5 space-y-1">
                                        <label className="text-sm font-bold text-text-dim text-right block uppercase tracking-wider px-1">الصنف</label>
                                        <select
                                            value={item.productId}
                                            onChange={(e) => updateItem(index, 'productId', e.target.value)}
                                            className="w-full bg-black/40 border-2 border-white/20 rounded-xl px-3 outline-none focus:border-primary transition-all font-bold text-lg cursor-pointer text-right h-12 hover:border-white/40"
                                            required
                                        >
                                            <option value="" disabled>--- اختر صنف ---</option>
                                            {products.map(p => (
                                                <option key={p.id} value={p.id}>{p.name} ({p.unit})</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="col-span-3 space-y-1">
                                        <label className="text-sm font-bold text-text-dim text-center block uppercase tracking-wider">الكمية</label>
                                        <input
                                            type="number"
                                            step="0.1"
                                            min="0.1"
                                            value={item.quantity}
                                            onChange={(e) => updateItem(index, 'quantity', e.target.value)}
                                            className="w-full bg-black/40 border-2 border-white/20 rounded-xl px-3 outline-none focus:border-primary transition-all font-bold text-xl text-center h-12 hover:border-white/40"
                                            placeholder="0"
                                            required
                                        />
                                    </div>
                                    <div className="col-span-3 space-y-1">
                                        <label className="text-sm font-bold text-text-dim text-center block uppercase tracking-wider">السعر</label>
                                        <input
                                            type="number"
                                            min="0"
                                            step="0.5"
                                            value={item.price}
                                            onChange={(e) => updateItem(index, 'price', parseFloat(e.target.value))}
                                            className="w-full bg-black/40 border-2 border-white/20 rounded-xl px-3 outline-none focus:border-primary transition-all font-bold text-xl text-center text-primary h-12 hover:border-white/40"
                                            placeholder="0"
                                            required
                                        />
                                    </div>
                                    <div className="col-span-1 flex items-end justify-center h-12">
                                        {items.length > 1 && (
                                            <button
                                                type="button"
                                                onClick={() => removeItem(index)}
                                                className="w-full h-full bg-danger/10 text-danger hover:bg-danger hover:text-white rounded-xl transition-all flex items-center justify-center"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="border-t border-white/10 pt-5 flex items-center justify-between gap-6">
                        <div className="text-right space-y-1">
                            <p className="text-base text-text-dim font-bold uppercase tracking-widest flex items-center gap-2 justify-end">
                                <DollarSign size={16} className="text-primary" /> إجمالي مطلوب سداده
                            </p>
                            <p className="text-3xl font-bold text-white leading-none tracking-tighter">
                                {total.toLocaleString()} <span className="text-lg font-bold opacity-30">ج.م</span>
                            </p>
                        </div>
                        <div className="flex gap-3">
                            <button
                                type="button"
                                onClick={(e) => handleFormSubmit(e, false)}
                                className="bg-white/5 hover:bg-white/10 text-text-main font-bold py-3 px-6 rounded-xl transition-all flex items-center justify-center gap-2 text-lg border border-white/10 shadow-sm"
                            >
                                <CheckCircle size={18} />
                                <span>حفظ فقط</span>
                            </button>
                            <button
                                type="button"
                                onClick={(e) => handleFormSubmit(e, true)}
                                className="bg-primary hover:bg-primary/90 text-white font-bold py-3 px-8 rounded-xl transition-all flex items-center justify-center gap-2 text-lg shadow-md shadow-primary/20"
                            >
                                <Printer size={20} />
                                <span>حفظ وطباعة</span>
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    )
}

export default TransactionForm
