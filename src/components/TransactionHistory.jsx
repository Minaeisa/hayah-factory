import React, { useState, useMemo, useRef } from 'react'
import { Search, Printer, FileText, Calendar, User, X } from 'lucide-react'

const TransactionHistory = ({ type, transactions, onPrint }) => {
    const [searchQuery, setSearchQuery] = useState('')
    const [filterDay,   setFilterDay]   = useState('')
    const [filterMonth, setFilterMonth] = useState('')
    const [filterYear,  setFilterYear]  = useState('')
    const datePickerRef = useRef(null)

    const dateFilter = useMemo(() => {
        if (!filterDay && !filterMonth && !filterYear) return ''
        const d = String(parseInt(filterDay)   || 1).padStart(2, '0')
        const m = String(parseInt(filterMonth) || 1).padStart(2, '0')
        const y = String(parseInt(filterYear)  || new Date().getFullYear())
        return `${y}-${m}-${d}`
    }, [filterDay, filterMonth, filterYear])

    const hasDateFilter = filterDay || filterMonth || filterYear

    const clearDate = () => { setFilterDay(''); setFilterMonth(''); setFilterYear('') }

    const handlePickerChange = (e) => {
        if (!e.target.value) return
        const [y, m, d] = e.target.value.split('-')
        setFilterYear(y); setFilterMonth(m); setFilterDay(d)
    }

    const filteredData = useMemo(() => {
        const byType = transactions.filter(t => t.type === type)

        return byType.filter(t => {
            const search = searchQuery.toLowerCase()
            const matchesSearch =
                !search ||
                (t.entity?.toLowerCase() || '').includes(search) ||
                t.id.toString().includes(search)

            let matchesDate = true
            if (dateFilter) {
                const target = new Date(dateFilter)
                const txDate = new Date(t.id)
                matchesDate =
                    txDate.getFullYear() === target.getFullYear() &&
                    txDate.getMonth()    === target.getMonth() &&
                    txDate.getDate()     === target.getDate()
            }

            return matchesSearch && matchesDate
        }).sort((a, b) => b.id - a.id)
    }, [transactions, type, searchQuery, dateFilter])

    return (
        <div className="w-full space-y-5 animate-in" dir="rtl">
            {/* Filters */}
            <div className="flex flex-col md:flex-row md:items-center gap-4 bg-white/5 p-5 rounded-xl border border-white/10 shadow-lg">
                {/* Search */}
                <div className="relative flex-1">
                    <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-primary/60 pointer-events-none" size={20} />
                    <input
                        type="text"
                        placeholder={`ابحث برقم الفاتورة أو اسم ${type === 'sale' ? 'العميل' : 'المورد'}...`}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-black/20 border-2 border-white/10 rounded-xl h-10 pr-11 pl-4 focus:border-primary outline-none transition-all text-base font-bold text-right placeholder:text-text-dim/40"
                    />
                </div>

                {/* Date filter */}
                <div className="flex items-center gap-2 shrink-0" dir="ltr">
                    {/* Calendar icon → hidden picker */}
                    <div className="relative">
                        <button
                            type="button"
                            onClick={() => datePickerRef.current?.showPicker()}
                            className="w-12 h-12 rounded-xl bg-primary/10 hover:bg-primary/20 border-2 border-primary/30 hover:border-primary/60 text-primary flex items-center justify-center transition-all"
                            title="اختر التاريخ"
                        >
                            <Calendar size={18} />
                        </button>
                        <input
                            ref={datePickerRef}
                            type="date"
                            value={dateFilter}
                            onChange={handlePickerChange}
                            className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
                            tabIndex={-1}
                        />
                    </div>

                    {/* Day */}
                    <div className="flex flex-col items-center gap-0.5">
                        <span className="text-[9px] text-text-dim opacity-50 font-bold">يوم</span>
                        <input type="number" min="1" max="31" placeholder="--"
                            value={filterDay}
                            onChange={e => setFilterDay(e.target.value)}
                            onBlur={e => e.target.value && setFilterDay(String(Math.min(Math.max(parseInt(e.target.value)||1,1),31)).padStart(2,'0'))}
                            className="w-14 h-12 bg-black/20 border-2 border-white/10 rounded-xl outline-none focus:border-primary font-black text-lg text-center text-white [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                        />
                    </div>
                    <span className="text-xl text-text-dim font-bold mt-4">/</span>
                    {/* Month */}
                    <div className="flex flex-col items-center gap-0.5">
                        <span className="text-[9px] text-text-dim opacity-50 font-bold">شهر</span>
                        <input type="number" min="1" max="12" placeholder="--"
                            value={filterMonth}
                            onChange={e => setFilterMonth(e.target.value)}
                            onBlur={e => e.target.value && setFilterMonth(String(Math.min(Math.max(parseInt(e.target.value)||1,1),12)).padStart(2,'0'))}
                            className="w-14 h-12 bg-black/20 border-2 border-white/10 rounded-xl outline-none focus:border-primary font-black text-lg text-center text-white [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                        />
                    </div>
                    <span className="text-xl text-text-dim font-bold mt-4">/</span>
                    {/* Year */}
                    <div className="flex flex-col items-center gap-0.5">
                        <span className="text-[9px] text-text-dim opacity-50 font-bold">سنة</span>
                        <input type="number" min="2020" max="2099" placeholder="----"
                            value={filterYear}
                            onChange={e => setFilterYear(e.target.value)}
                            className="w-20 h-12 bg-black/20 border-2 border-white/10 rounded-xl outline-none focus:border-primary font-black text-lg text-center text-white [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                        />
                    </div>

                    {hasDateFilter && (
                        <button onClick={clearDate}
                            className="w-12 h-12 mt-4 bg-danger/10 hover:bg-danger/20 text-danger border-2 border-danger/20 rounded-xl flex items-center justify-center transition-all"
                            title="إلغاء فلتر التاريخ">
                            <X size={16} />
                        </button>
                    )}
                </div>
            </div>

            {/* Table */}
            <div className="glass rounded-xl border border-white/10 shadow-2xl overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-right" dir="rtl">
                        <thead>
                            <tr className="bg-white/5 text-text-dim text-sm uppercase tracking-widest font-medium">
                                <th className="p-3">رقم الفاتورة</th>
                                <th className="p-3">التاريخ والوقت</th>
                                <th className="p-3">الجهة / الاسم</th>
                                <th className="p-8 text-center">طريقة الدفع</th>
                                <th className="p-8 text-center">المبلغ</th>
                                <th className="p-8 text-left">الإجراءات</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {filteredData.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="p-16 text-center opacity-20">
                                        <div className="flex flex-col items-center gap-4">
                                            <FileText size={48} />
                                            <p className="text-xl font-bold">لا توجد فواتير مسجلة حالياً</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                filteredData.map((t) => (
                                    <tr key={t.id} className="hover:bg-white/5 transition-all group">
                                        <td className="p-3">
                                            <span className="font-mono font-bold text-sm text-primary opacity-60">#{t.id}</span>
                                        </td>
                                        <td className="p-8 font-medium text-text-dim">
                                            <div className="flex items-center gap-2">
                                                <Calendar size={16} className="opacity-40" />
                                                <span>{t.date}</span>
                                            </div>
                                        </td>
                                        <td className="p-3">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-text-dim">
                                                    <User size={20} />
                                                </div>
                                                <span className="font-bold text-base text-text-main">{t.entity}</span>
                                            </div>
                                        </td>
                                        <td className="p-8 text-center">
                                            <div className="flex flex-col items-center gap-1.5">
                                                <span className={`px-4 py-1.5 rounded-xl text-sm font-black border ${
                                                    t.isCredit ? 'border-warning/30 text-warning bg-warning/5' : 'border-accent/30 text-accent bg-accent/5'
                                                }`}>
                                                    {t.isCredit ? 'آجل / شكك' : 'كاش / نقدي'}
                                                </span>
                                                {!t.isCredit && t.paymentMethod && t.paymentMethod !== 'credit' && (
                                                    <span className="text-xs font-bold px-2 py-0.5 rounded-lg bg-white/5 text-text-dim border border-white/10">
                                                        {t.paymentMethod === 'cash' ? '🏦 خزنة' : t.paymentMethod === 'bank' ? '🏛 بنك' : '📱 محفظة'}
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="p-8 text-center">
                                            <span className="text-xl font-bold text-text-main">
                                                {t.amount.toLocaleString()} <span className="text-xs opacity-30 mr-1">ج.م</span>
                                            </span>
                                        </td>
                                        <td className="p-8 text-left">
                                            <button
                                                onClick={() => {
                                                    onPrint(t)
                                                    setTimeout(() => {
                                                        window.print()
                                                        onPrint(null)
                                                    }, 500)
                                                }}
                                                className="bg-primary/10 hover:bg-primary text-primary hover:text-white p-2.5 rounded-xl transition-all flex items-center gap-2 font-medium shadow-lg"
                                            >
                                                <Printer size={20} />
                                                <span>طباعة</span>
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}

export default TransactionHistory
