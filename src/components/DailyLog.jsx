import React, { useState, useMemo, useRef } from 'react'
import { Calendar, TrendingUp, TrendingDown, Wallet, ShoppingCart, Truck, Factory, ArrowDownCircle, Package } from 'lucide-react'

const DailyLog = ({ transactions }) => {
    const today = new Date()
    const datePickerRef = useRef(null)
    const [day,   setDay]   = useState(() => String(today.getDate()).padStart(2, '0'))
    const [month, setMonth] = useState(() => String(today.getMonth() + 1).padStart(2, '0'))
    const [year,  setYear]  = useState(() => String(today.getFullYear()))

    const handlePickerChange = (e) => {
        if (!e.target.value) return
        const [y, m, d] = e.target.value.split('-')
        setYear(y)
        setMonth(m)
        setDay(d)
    }

    const selectedDate = useMemo(() => {
        const d = Math.min(Math.max(parseInt(day)   || 1,  1), 31)
        const m = Math.min(Math.max(parseInt(month) || 1,  1), 12)
        const y = parseInt(year) || today.getFullYear()
        return `${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`
    }, [day, month, year])

    // Filter using transaction ID (Date.now() timestamp) — reliable across all locales
    const todayTransactions = useMemo(() => {
        const target = new Date(selectedDate)
        const y = target.getFullYear()
        const m = target.getMonth()
        const d = target.getDate()
        return transactions.filter(t => {
            if (!t.id || typeof t.id !== 'number') return false
            const txDate = new Date(t.id)
            return txDate.getFullYear() === y && txDate.getMonth() === m && txDate.getDate() === d
        }).sort((a, b) => a.id - b.id)
    }, [transactions, selectedDate])

    const cashIn = useMemo(() => todayTransactions.filter(t =>
        (t.type === 'sale' && !t.isCredit) ||
        (t.type === 'payment' && !t.entity?.includes('شراء'))
    ).reduce((sum, t) => sum + (t.partialPay ? (t.paidNow || 0) : t.amount), 0), [todayTransactions])

    const cashOut = useMemo(() => todayTransactions.filter(t =>
        (t.type === 'purchase' && !t.isCredit) ||
        t.type === 'expense' ||
        (t.type === 'payment' && t.entity?.includes('شراء'))
    ).reduce((sum, t) => sum + (t.partialPay ? (t.paidNow || 0) : t.amount), 0), [todayTransactions])

    const netCash = cashIn - cashOut

    return (
        <div className="w-full max-w-7xl mx-auto space-y-6 animate-in pb-20 px-4" dir="rtl">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="glass p-5 rounded-xl border border-primary/20 bg-primary/5 shadow-xl">
                    <div className="flex justify-between items-start mb-3">
                        <p className="text-sm font-bold text-primary uppercase tracking-widest opacity-60">المقبوضات (السيولة الداخلة)</p>
                        <div className="p-2 bg-primary/20 rounded-xl text-primary"><TrendingUp size={18} /></div>
                    </div>
                    <h3 className="text-2xl font-bold">{cashIn.toLocaleString()} <span className="text-sm opacity-30">ج.م</span></h3>
                    <p className="text-[10px] text-text-dim font-medium mt-1.5 opacity-40">إجمالي المبيعات الكاش والتحصيلات</p>
                </div>

                <div className="glass p-5 rounded-xl border border-danger/20 bg-danger/5 shadow-xl">
                    <div className="flex justify-between items-start mb-3">
                        <p className="text-sm font-bold text-danger uppercase tracking-widest opacity-60">المصروفات (السيولة الخارجة)</p>
                        <div className="p-2 bg-danger/20 rounded-xl text-danger"><TrendingDown size={18} /></div>
                    </div>
                    <h3 className="text-2xl font-bold">{cashOut.toLocaleString()} <span className="text-sm opacity-30">ج.م</span></h3>
                    <p className="text-[10px] text-text-dim font-medium mt-1.5 opacity-40">إجمالي المشتريات الكاش والمدفوعات</p>
                </div>

                <div className="glass p-5 rounded-xl border border-accent/20 bg-accent/5 shadow-xl">
                    <div className="flex justify-between items-start mb-3">
                        <p className="text-sm font-bold text-accent uppercase tracking-widest opacity-60">صافي حركة الخزنة</p>
                        <div className="p-2 bg-accent/20 rounded-xl text-accent"><Wallet size={18} /></div>
                    </div>
                    <h3 className={`text-2xl font-black ${netCash >= 0 ? 'text-accent' : 'text-danger'}`}>
                        {netCash.toLocaleString()} <span className="text-sm opacity-30">ج.م</span>
                    </h3>
                    <p className="text-[10px] text-text-dim font-medium mt-1.5 opacity-40">الفائض أو العجز النقدي لليوم</p>
                </div>
            </div>

            {/* Daily Journal Table */}
            <div className="glass rounded-xl border border-white/10 shadow-2xl overflow-hidden">
                <div className="p-5 border-b border-white/5 bg-white/[0.02] flex flex-col md:flex-row items-center justify-between gap-4">
                    <div>
                        <h3 className="text-xl font-bold text-text-main flex items-center gap-2">
                            يومية العمليات <Calendar size={18} className="text-primary" />
                        </h3>
                        <p className="text-sm text-text-dim font-bold opacity-30 mt-0.5">سجل التتبع اللحظي لحركات اليوم</p>
                    </div>
                    <div className="flex items-center gap-3 bg-white/5 p-3 rounded-xl border border-white/10" dir="rtl">
                        <label className="text-sm font-bold text-text-dim whitespace-nowrap">يومية يوم:</label>
                        <div className="flex items-center gap-2" dir="ltr">
                            <div className="relative">
                                <button
                                    type="button"
                                    onClick={() => datePickerRef.current?.showPicker()}
                                    className="w-10 h-10 rounded-xl bg-primary/10 hover:bg-primary/20 border-2 border-primary/30 hover:border-primary/60 text-primary flex items-center justify-center transition-all mt-5"
                                    title="اختر التاريخ من التقويم"
                                >
                                    <Calendar size={16} />
                                </button>
                                <input
                                    ref={datePickerRef}
                                    type="date"
                                    value={selectedDate}
                                    onChange={handlePickerChange}
                                    className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
                                    tabIndex={-1}
                                />
                            </div>
                            {/* Day */}
                            <div className="flex flex-col items-center gap-0.5">
                                <span className="text-[9px] text-text-dim opacity-50 font-bold uppercase tracking-widest">يوم</span>
                                <input
                                    type="number" min="1" max="31"
                                    value={day}
                                    onChange={e => setDay(e.target.value)}
                                    onBlur={e => setDay(String(Math.min(Math.max(parseInt(e.target.value)||1,1),31)).padStart(2,'0'))}
                                    className="w-14 bg-black/50 border-2 border-white/20 rounded-xl outline-none focus:border-primary font-black text-base text-center text-white h-10 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                />
                            </div>
                            <span className="text-base text-text-dim font-bold mt-4">/</span>
                            {/* Month */}
                            <div className="flex flex-col items-center gap-0.5">
                                <span className="text-[9px] text-text-dim opacity-50 font-bold uppercase tracking-widest">شهر</span>
                                <input
                                    type="number" min="1" max="12"
                                    value={month}
                                    onChange={e => setMonth(e.target.value)}
                                    onBlur={e => setMonth(String(Math.min(Math.max(parseInt(e.target.value)||1,1),12)).padStart(2,'0'))}
                                    className="w-14 bg-black/50 border-2 border-white/20 rounded-xl outline-none focus:border-primary font-black text-base text-center text-white h-10 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                />
                            </div>
                            <span className="text-base text-text-dim font-bold mt-4">/</span>
                            {/* Year */}
                            <div className="flex flex-col items-center gap-0.5">
                                <span className="text-[9px] text-text-dim opacity-50 font-bold uppercase tracking-widest">سنة</span>
                                <input
                                    type="number" min="2020" max="2099"
                                    value={year}
                                    onChange={e => setYear(e.target.value)}
                                    onBlur={e => setYear(String(parseInt(e.target.value) || new Date().getFullYear()))}
                                    className="w-20 bg-black/50 border-2 border-white/20 rounded-xl outline-none focus:border-primary font-black text-base text-center text-white h-10 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-right" dir="rtl">
                        <thead>
                            <tr className="bg-white/5 text-text-dim text-sm uppercase tracking-widest font-medium">
                                <th className="p-3 text-center w-10">#</th>
                                <th className="p-3">الوقت</th>
                                <th className="p-3">العملية / البيان</th>
                                <th className="p-3 text-center">النوع</th>
                                <th className="p-3 text-center">طريقة الدفع</th>
                                <th className="p-3 text-left">المبلغ</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {todayTransactions.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="p-12 text-center opacity-20">
                                        <div className="flex flex-col items-center gap-4">
                                            <Calendar size={48} />
                                            <p className="text-xl font-bold">لم يتم تسجيل أي حركات في هذا اليوم</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                todayTransactions.map((t, idx) => {
                                    const txDate = new Date(t.id)
                                    const timeStr = txDate.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })

                                    const iconClass =
                                        t.type === 'sale'       ? 'bg-primary/10 text-primary' :
                                        t.type === 'purchase'   ? 'bg-danger/10 text-danger' :
                                        t.type === 'expense'    ? 'bg-warning/10 text-warning' :
                                        t.type === 'payment'    ? 'bg-accent/10 text-accent' :
                                                                   'bg-white/5 text-text-dim'

                                    const badgeClass =
                                        t.type === 'sale'       ? 'bg-primary/20 text-primary' :
                                        t.type === 'purchase'   ? 'bg-danger/20 text-danger' :
                                        t.type === 'expense'    ? 'bg-warning/20 text-warning' :
                                        t.type === 'payment'    ? 'bg-accent/20 text-accent' :
                                                                   'bg-white/10 text-white'

                                    const typeLabel =
                                        t.type === 'sale'       ? 'مبيعات' :
                                        t.type === 'purchase'   ? 'مشتريات' :
                                        t.type === 'expense'    ? 'مصروفات' :
                                        t.type === 'payment'    ? 'دفعة نقدية' : 'تصنيع'

                                    const amountClass =
                                        t.type === 'sale'       ? 'text-primary' :
                                        t.type === 'purchase' || t.type === 'expense' ? 'text-danger' : 'text-accent'

                                    return (
                                        <tr key={t.id} className="hover:bg-white/5 transition-all group">
                                            <td className="p-3 text-center">
                                                <span className="text-sm font-black text-text-dim opacity-40">{idx + 1}</span>
                                            </td>
                                            <td className="p-3">
                                                <p className="font-bold text-sm text-text-dim group-hover:text-text-main transition-colors">{timeStr}</p>
                                            </td>
                                            <td className="p-3">
                                                <div className="flex items-center gap-3">
                                                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${iconClass}`}>
                                                        {t.type === 'sale'     ? <ShoppingCart size={16} /> :
                                                         t.type === 'purchase' ? <Truck size={16} /> :
                                                         t.type === 'expense'  ? <Wallet size={16} /> :
                                                         t.type === 'payment'  ? <ArrowDownCircle size={16} /> :
                                                                                  <Package size={16} />}
                                                    </div>
                                                    <div>
                                                        <p className="font-bold text-base text-text-main">{t.entity}</p>
                                                        {t.note && t.note !== t.entity && <p className="text-xs font-medium text-text-dim opacity-40 mt-0.5">{t.note}</p>}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="p-3 text-center">
                                                <span className={`px-3 py-0.5 rounded-xl text-xs font-black ${badgeClass}`}>{typeLabel}</span>
                                            </td>
                                            <td className="p-3 text-center">
                                                {t.type !== 'production' && (
                                                    <span className={`px-3 py-0.5 rounded-xl text-xs font-black border ${
                                                        t.isCredit ? 'border-warning/30 text-warning bg-warning/5' :
                                                        t.partialPay ? 'border-warning/30 text-warning bg-warning/5' :
                                                        'border-accent/30 text-accent bg-accent/5'
                                                    }`}>
                                                        {t.isCredit ? 'آجل / شكك' : t.partialPay ? `جزئي — ${(t.paidNow || 0).toLocaleString()} ج.م` : 'كاش / نقدي'}
                                                    </span>
                                                )}
                                            </td>
                                            <td className="p-3 text-left">
                                                {t.amount > 0 && (
                                                    <p className={`text-lg font-black tracking-tight ${amountClass}`}>
                                                        {(t.type === 'purchase' || t.type === 'expense') ? '-' : '+'}
                                                        {t.amount.toLocaleString()} <span className="text-xs opacity-20 mr-1">ج.م</span>
                                                    </p>
                                                )}
                                            </td>
                                        </tr>
                                    )
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}

export default DailyLog
