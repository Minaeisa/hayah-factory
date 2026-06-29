import React, { useState, useMemo } from 'react'
import {
    TrendingUp, TrendingDown, DollarSign,
    ArrowUpRight, ArrowDownRight, Download,
    ChevronLeft, ChevronRight, Filter, X,
} from 'lucide-react'
import * as XLSX from 'xlsx'
import DashboardCharts from './DashboardCharts'

const TYPE_LABELS = {
    sale:       'مبيعات',
    purchase:   'مشتريات',
    expense:    'مصروفات',
    payment:    'دفعة نقدية',
    production: 'تصنيع',
}

const TYPE_BADGE = {
    sale:       'bg-primary/20 text-primary',
    purchase:   'bg-danger/20 text-danger',
    expense:    'bg-warning/20 text-warning',
    payment:    'bg-accent/20 text-accent',
    production: 'bg-white/10 text-white',
}

const STAT_BG   = { primary: 'bg-primary/20', danger: 'bg-danger/20', accent: 'bg-accent/20', warning: 'bg-warning/20' }
const STAT_TEXT = { primary: 'text-primary',   danger: 'text-danger',   accent: 'text-accent',   warning: 'text-warning' }

const PAGE_SIZE = 15

const Reports = ({ transactions, customers, suppliers }) => {
    const [page, setPage] = useState(1)
    const [filterFrom, setFilterFrom] = useState('')
    const [filterTo,   setFilterTo]   = useState('')

    const isFiltered = !!filterFrom || !!filterTo

    const clearFilter = () => { setFilterFrom(''); setFilterTo(''); setPage(1) }

    // Filter using tx.id as timestamp (same pattern as DailyLog)
    const filteredTxs = useMemo(() => {
        if (!filterFrom && !filterTo) return transactions
        return transactions.filter(t => {
            if (typeof t.id !== 'number') return true
            const d = new Date(t.id)
            if (filterFrom && d < new Date(filterFrom)) return false
            if (filterTo) {
                const to = new Date(filterTo)
                to.setHours(23, 59, 59, 999)
                if (d > to) return false
            }
            return true
        })
    }, [transactions, filterFrom, filterTo])

    const totalSales     = useMemo(() => filteredTxs.filter(t => t.type === 'sale').reduce((s, t) => s + t.amount, 0), [filteredTxs])
    const totalPurchases = useMemo(() => filteredTxs.filter(t => t.type === 'purchase').reduce((s, t) => s + t.amount, 0), [filteredTxs])
    const netProfit      = totalSales - totalPurchases
    const totalCredits   = useMemo(() => customers.reduce((s, c) => s + c.balance, 0), [customers])
    const totalDebts     = useMemo(() => (suppliers || []).reduce((s, sup) => s + sup.balance, 0), [suppliers])

    const netColor = netProfit >= 0 ? 'accent' : 'danger'

    const stats = [
        { label: 'إجمالي المبيعات',        value: totalSales,     color: 'primary', icon: TrendingUp },
        { label: 'إجمالي المشتريات',       value: totalPurchases, color: 'danger',  icon: TrendingDown },
        { label: 'صافي التدفق النقدي',     value: netProfit,      color: netColor,  icon: DollarSign },
        { label: 'شكك العملاء (لنا)',       value: totalCredits,   color: 'warning', icon: ArrowUpRight },
        { label: 'ديون الموردين (علينا)',  value: totalDebts,     color: 'danger',  icon: ArrowDownRight },
    ]

    const sorted     = useMemo(() => [...filteredTxs].sort((a, b) => b.id - a.id), [filteredTxs])
    const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE))
    const pageData   = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

    const exportToExcel = () => {
        const rows = filteredTxs.map(t => ({
            'التاريخ':  t.date,
            'الجهة':    t.entity,
            'النوع':    TYPE_LABELS[t.type] || t.type,
            'المبلغ':   t.amount,
            'الحالة':   t.isCredit ? 'آجل / شكك' : 'كاش / نقدي',
            'ملاحظات':  t.note || '',
        }))
        const ws = XLSX.utils.json_to_sheet(rows)
        const wb = XLSX.utils.book_new()
        XLSX.utils.book_append_sheet(wb, ws, 'التقارير_المالية')
        XLSX.writeFile(wb, `Financial_Reports_${new Date().toLocaleDateString('ar-EG').replace(/\//g, '-')}.xlsx`)
    }

    return (
        <div className="w-full max-w-7xl mx-auto space-y-10 animate-in pb-20 px-4" dir="rtl">

            {/* Date Filter Bar */}
            <div className="glass p-5 rounded-xl border border-white/10 shadow-xl">
                <div className="flex flex-wrap items-center gap-5">
                    <div className="flex items-center gap-2 font-black text-base text-primary">
                        <Filter size={20} />
                        <span>تصفية بالفترة</span>
                    </div>
                    <div className="flex items-center gap-3 bg-white/5 border border-white/15 rounded-xl px-4 h-12">
                        <label className="text-base font-black text-text-dim whitespace-nowrap">من :</label>
                        <input
                            type="date"
                            value={filterFrom}
                            onChange={e => { setFilterFrom(e.target.value); setPage(1) }}
                            className="bg-transparent outline-none font-bold text-base text-white [color-scheme:dark]"
                        />
                    </div>
                    <div className="flex items-center gap-3 bg-white/5 border border-white/15 rounded-xl px-4 h-12">
                        <label className="text-base font-black text-text-dim whitespace-nowrap">إلى :</label>
                        <input
                            type="date"
                            value={filterTo}
                            onChange={e => { setFilterTo(e.target.value); setPage(1) }}
                            className="bg-transparent outline-none font-bold text-base text-white [color-scheme:dark]"
                        />
                    </div>
                    {isFiltered && (
                        <>
                            <button
                                onClick={clearFilter}
                                className="flex items-center gap-2 px-5 h-12 bg-danger/10 text-danger border border-danger/20 rounded-xl font-bold text-base hover:bg-danger/20 transition-all"
                            >
                                <X size={16} /> مسح الفلتر
                            </button>
                            <span className="text-base font-bold text-primary">
                                {filteredTxs.length} من {transactions.length} عملية
                            </span>
                        </>
                    )}
                </div>
            </div>

            {/* Stats — vertical list */}
            <div className="glass rounded-xl border border-white/5 shadow-xl overflow-hidden">
                {stats.map((stat, i) => (
                    <div key={i} className={`flex items-center justify-between px-6 py-4 ${i !== stats.length - 1 ? 'border-b border-white/5' : ''}`}>
                        <div className="text-right space-y-1">
                            <p className="text-sm font-bold text-text-dim opacity-70">{stat.label}</p>
                            <h3 className="text-xl font-bold">
                                {stat.value.toLocaleString()} <span className="text-sm font-medium opacity-30">ج.م</span>
                            </h3>
                        </div>
                        <div className={`p-2.5 ${STAT_BG[stat.color]} rounded-xl ${STAT_TEXT[stat.color]} shrink-0`}>
                            <stat.icon size={20} />
                        </div>
                    </div>
                ))}
            </div>

            {/* Performance Chart */}
            <div className="glass rounded-xl border border-white/5 shadow-xl h-[350px] overflow-hidden">
                <DashboardCharts transactions={transactions} />
            </div>

            {/* All Transactions */}
            <div className="glass overflow-hidden rounded-xl border border-white/5 shadow-2xl text-right">
                <div className="p-5 border-b border-white/5 bg-white/5 flex items-center justify-between">
                    <h3 className="text-xl font-bold">
                        سجل العمليات
                        <span className="text-text-dim text-sm opacity-40 mr-3">
                            ({filteredTxs.length}{isFiltered ? ` من ${transactions.length}` : ''} عملية)
                        </span>
                    </h3>
                    <button
                        onClick={exportToExcel}
                        className="bg-primary hover:bg-primary/90 text-white px-4 py-2 rounded-xl font-bold flex items-center gap-2 shadow-lg transition-all active:scale-95 text-sm"
                    >
                        <Download size={16} /> تصدير Excel
                    </button>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-right" dir="rtl">
                        <thead>
                            <tr className="bg-white/5 text-text-dim text-xs uppercase tracking-widest font-bold">
                                <th className="p-3">التاريخ</th>
                                <th className="p-3">الجهة</th>
                                <th className="p-3">النوع</th>
                                <th className="p-3">المبلغ</th>
                                <th className="p-3">الحالة</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {pageData.map(t => (
                                <tr key={t.id} className="hover:bg-white/5 transition-all text-sm font-bold">
                                    <td className="p-3 text-text-dim font-mono">{t.date}</td>
                                    <td className="p-3">{t.entity}</td>
                                    <td className="p-3">
                                        <span className={`px-3 py-0.5 rounded-lg text-xs font-black ${TYPE_BADGE[t.type] || 'bg-white/10 text-white'}`}>
                                            {TYPE_LABELS[t.type] || t.type}
                                        </span>
                                    </td>
                                    <td className="p-3 font-bold text-base">{t.amount.toLocaleString()} ج.م</td>
                                    <td className="p-3">
                                        {t.type !== 'production' && (
                                            <span className={`px-3 py-0.5 rounded-lg text-xs font-black ${t.isCredit ? 'border border-warning text-warning' : t.partialPay ? 'border border-warning text-warning' : 'border border-accent text-accent'}`}>
                                                {t.partialPay ? 'جزئي' : t.isCredit ? 'شكك' : 'كاش'}
                                            </span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                            {pageData.length === 0 && (
                                <tr>
                                    <td colSpan="5" className="p-12 text-center text-text-dim opacity-30 text-base font-bold">
                                        {isFiltered ? 'لا توجد عمليات في هذه الفترة' : 'لا توجد عمليات مسجلة'}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {totalPages > 1 && (
                    <div className="p-4 border-t border-white/5 flex items-center justify-between">
                        <button
                            onClick={() => setPage(p => Math.max(1, p - 1))}
                            disabled={page === 1}
                            className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed rounded-xl font-bold text-sm transition-all"
                        >
                            <ChevronRight size={16} /> السابق
                        </button>
                        <span className="text-text-dim font-bold text-sm">
                            صفحة {page} من {totalPages}
                        </span>
                        <button
                            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                            disabled={page === totalPages}
                            className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed rounded-xl font-bold text-sm transition-all"
                        >
                            التالي <ChevronLeft size={16} />
                        </button>
                    </div>
                )}
            </div>
        </div>
    )
}

export default Reports
