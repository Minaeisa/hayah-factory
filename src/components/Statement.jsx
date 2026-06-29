import React, { useState } from 'react'
import { ArrowLeft, User, Phone, MapPin, Calculator, Calendar, History, ArrowDownCircle, Check, X, FileText, TrendingUp, TrendingDown, Download, Banknote, Building2, Wallet } from 'lucide-react'

const PAYMENT_METHODS = [
    { id: 'cash',   label: 'خزنة نقدية',     Icon: Banknote,  active: 'border-accent   bg-accent/10   text-accent' },
    { id: 'bank',   label: 'تحويل بنكي',     Icon: Building2, active: 'border-primary  bg-primary/10  text-primary' },
    { id: 'wallet', label: 'محفظة إلكترونية', Icon: Wallet,    active: 'border-warning  bg-warning/10  text-warning' },
]
import * as XLSX from 'xlsx'

const Statement = ({ person, transactions, onBack, onPayment }) => {
    const [paymentAmount, setPaymentAmount] = useState('')
    const [paymentNote, setPaymentNote] = useState('')
    const [paymentMethod, setPaymentMethod] = useState('cash')

    const personTransactions = transactions.filter(t => t.personId === person.id)

    const exportStatement = () => {
        const dataToExport = personTransactions.map(t => ({
            'رقم العملية': t.id,
            'التاريخ': t.date,
            'البيان والتفاصيل': t.entity + (t.note ? ` - ${t.note}` : ''),
            'النوع': t.type === 'payment' ? 'دفعة نقدية' : t.type === 'sale' ? 'سحب بضاعة' : 'توريد بضاعة',
            'المبلغ': t.amount,
        }));

        dataToExport.push({
            'رقم العملية': '', 'التاريخ': '', 'البيان والتفاصيل': 'صافي الرصيد الحالي:', 'النوع': '', 'المبلغ': person.balance
        });

        const ws = XLSX.utils.json_to_sheet(dataToExport);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "كشف_حساب");
        XLSX.writeFile(wb, `Statement_${person.name.replace(/\s+/g, '_')}_${new Date().toLocaleDateString('ar-EG').replace(/\//g, '-')}.xlsx`);
    }

    const handlePaymentSubmit = (e) => {
        e.preventDefault()
        const amount = parseFloat(paymentAmount)
        if (amount > 0) {
            onPayment({
                personId: person.id,
                amount: amount,
                note: paymentNote || 'دفع جزء من الحساب',
                type: person.type === 'customer' ? 'sale' : 'purchase',
                paymentMethod,
            })
            setPaymentAmount('')
            setPaymentNote('')
            setPaymentMethod('cash')
        }
    }

    return (
        <div className="w-full max-w-7xl mx-auto space-y-6 animate-in pb-20 px-4" dir="rtl">
            {/* Header / Back Navigation */}
            <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-2">
                <div className="flex items-center gap-4">
                    <button
                        onClick={onBack}
                        className="w-10 h-10 bg-white/5 hover:bg-white/10 rounded-xl flex items-center justify-center text-text-dim transition-all active:scale-95 border border-white/5"
                    >
                        <ArrowLeft size={22} />
                    </button>
                    <div>
                        <h2 className="text-2xl font-bold text-text-main flex items-center gap-2">
                            كشف حساب: {person.name}
                        </h2>
                        <p className="text-text-dim font-medium opacity-30 mt-0.5 text-sm">عرض تفصيلي لجميع العمليات والمدفوعات</p>
                    </div>
                </div>
                <div className="text-left flex items-center gap-3">
                    <button onClick={exportStatement} className="bg-primary/20 hover:bg-primary/30 text-primary px-4 py-3 rounded-xl border border-primary/20 transition-all flex flex-col items-center gap-1 shadow-lg">
                        <Download size={18} />
                        <span className="text-xs font-bold">تصدير Excel</span>
                    </button>
                    <div className="bg-primary/10 border border-primary/20 px-5 py-3 rounded-xl">
                        <p className="text-[9px] font-medium text-primary uppercase tracking-widest mb-0.5 opacity-60">الرصيد النهائي</p>
                        <h4 className={`text-2xl font-black ${person.balance > 0 ? 'text-danger' : 'text-accent'}`}>
                            {person.balance.toLocaleString()} <span className="text-sm font-bold opacity-30">ج.م</span>
                        </h4>
                    </div>
                </div>
            </div>

            {/* Top Info & Payment Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                {/* Person Info Card */}
                <div className="glass p-5 rounded-xl border border-white/10 shadow-xl space-y-4 flex flex-col justify-center">
                    <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-xl bg-primary/20 flex items-center justify-center text-primary shadow-inner">
                            <User size={28} />
                        </div>
                        <div>
                            <h3 className="text-xl font-bold text-white">{person.name}</h3>
                            <div className="flex items-center gap-2 mt-1 text-text-dim font-medium text-sm">
                                <Phone size={14} className="opacity-40" />
                                <span>{person.phone || 'بدون رقم'}</span>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 text-text-dim text-sm border-t border-white/5 pt-4">
                        <MapPin size={14} className="opacity-40 flex-shrink-0" />
                        <span className="leading-relaxed">{person.address || 'لم يتم تحديد العنوان'}</span>
                    </div>
                </div>

                {/* Quick Stats Grid */}
                <div className="glass p-4 rounded-xl border border-white/10 shadow-xl grid grid-cols-2 gap-3">
                    <div className="bg-white/5 rounded-xl p-3 flex flex-col justify-center border border-white/5">
                        <p className="text-xs font-bold text-text-dim mb-1">إجمالي السحوبات</p>
                        <h5 className="text-2xl font-black text-white leading-none">
                            {personTransactions.filter(t => t.type !== 'payment').reduce((acc, t) => acc + t.amount, 0).toLocaleString()}
                            <span className="text-xs opacity-20 mr-1">ج.م</span>
                        </h5>
                    </div>
                    <div className="bg-white/5 rounded-xl p-3 flex flex-col justify-center border border-white/5">
                        <p className="text-xs font-bold text-text-dim mb-1">إجمالي المدفوعات</p>
                        <h5 className="text-2xl font-black text-white leading-none">
                            {personTransactions.filter(t => t.type === 'payment').reduce((acc, t) => acc + t.amount, 0).toLocaleString()}
                            <span className="text-xs opacity-20 mr-1">ج.م</span>
                        </h5>
                    </div>
                </div>

                {/* Settlement Form Card */}
                <form onSubmit={handlePaymentSubmit} className="glass p-5 rounded-xl border border-accent/20 shadow-2xl relative overflow-hidden group">
                    <div className="relative z-10 space-y-3">
                        <h4 className="text-lg font-bold text-accent flex items-center gap-2">
                            <ArrowDownCircle size={18} /> تسوية / خصم مديونية
                        </h4>

                        <div className="space-y-2">
                            <p className="text-xs font-bold text-text-dim uppercase tracking-wider">الفلوس دخلت / خرجت من</p>
                            <div className="grid grid-cols-3 gap-2">
                                {PAYMENT_METHODS.map(({ id, label, Icon, active }) => (
                                    <button
                                        key={id}
                                        type="button"
                                        onClick={() => setPaymentMethod(id)}
                                        className={`flex flex-col items-center gap-1 py-2 rounded-xl border-2 font-bold text-sm transition-all ${paymentMethod === id ? active + ' scale-[1.03]' : 'border-white/10 bg-white/5 text-text-dim hover:bg-white/10'}`}
                                    >
                                        <Icon size={16} />
                                        <span>{label}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="flex gap-2 items-stretch">
                            <input
                                type="number" required
                                placeholder="المبلغ..."
                                value={paymentAmount}
                                onChange={e => setPaymentAmount(e.target.value)}
                                className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 outline-none focus:border-accent font-bold text-base text-center shadow-inner text-white placeholder:text-white/20 h-10"
                            />
                            <button type="submit" className="flex-1 bg-accent text-white rounded-xl font-black text-sm hover:brightness-110 transition-all shadow-lg shadow-accent/20 active:scale-95 h-10">
                                خصم
                            </button>
                        </div>
                        <input
                            placeholder="ملاحظات الحركة (مثلاً رقم الوصل)..."
                            value={paymentNote}
                            onChange={e => setPaymentNote(e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-3 outline-none focus:border-accent font-bold text-right text-sm shadow-inner text-white placeholder:text-white/10 h-10"
                        />
                    </div>
                </form>
            </div>

            {/* Detailed Transactions Table */}
            <div className="glass rounded-xl border border-white/10 shadow-2xl overflow-hidden">
                <div className="p-5 border-b border-white/5 bg-white/[0.02] flex items-center justify-between">
                    <h3 className="text-xl font-bold text-text-main flex items-center gap-3">
                        <div className="w-1.5 h-6 bg-primary rounded-full"></div>
                        جدول تفاصيل الحساب والعمليات
                    </h3>
                    <div className="flex items-center gap-2 text-text-dim text-xs font-medium opacity-30">
                        <Calendar size={14} />
                        <span>آخر تحديث: {new Date().toLocaleDateString('ar-EG')}</span>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-right" dir="rtl">
                        <thead>
                            <tr className="bg-white/5 text-text-dim text-xs uppercase tracking-widest font-medium">
                                <th className="p-4 text-right">رقم العملية / التاريخ</th>
                                <th className="p-4 text-right">البيان والتفاصيل</th>
                                <th className="p-4 text-center">النوع</th>
                                <th className="p-4 text-left">المبلغ</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {personTransactions.length === 0 ? (
                                <tr>
                                    <td colSpan="4" className="p-16 text-center">
                                        <div className="flex flex-col items-center gap-4 opacity-20">
                                            <History size={48} />
                                            <p className="text-xl font-bold">لا توجد أي عمليات مسجلة لهذا الحساب حتى اللحظة</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                [...personTransactions].sort((a, b) => b.id - a.id).map((t) => (
                                    <tr key={t.id} className="hover:bg-white/5 transition-all group">
                                        <td className="p-4">
                                            <p className="font-mono text-text-dim text-xs opacity-40 mb-0.5">ID: {t.id}</p>
                                            <p className="font-bold text-base text-text-dim group-hover:text-text-main transition-colors">{t.date}</p>
                                        </td>
                                        <td className="p-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-xl bg-white/5 flex items-center justify-center opacity-40">
                                                    <FileText size={16} />
                                                </div>
                                                <div>
                                                    <p className="font-bold text-base text-text-main">{t.entity}</p>
                                                    {(t.items?.length > 0 || t.note) && (
                                                        <p className="text-xs font-medium text-text-dim opacity-40 mt-0.5 leading-relaxed">
                                                            {t.note || t.items.map(i => `${i.productName} (${i.quantity} ${i.unit})`).join('، ')}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-4 text-center text-xs">
                                            <div className="flex flex-col items-center gap-1">
                                                <span className={`px-3 py-1 rounded-xl font-black border-2 transition-all ${t.type === 'payment' ? 'border-accent/40 bg-accent/20 text-accent' :
                                                    t.type === 'sale' ? 'border-primary/40 bg-primary/20 text-primary' : 'border-danger/40 bg-danger/20 text-danger'
                                                    }`}>
                                                    {t.type === 'payment' ? 'دفعة نقدية' : t.type === 'sale' ? 'سحب بضاعة' : 'توريد بضاعة'}
                                                </span>
                                                {t.paymentMethod && t.paymentMethod !== 'credit' && (
                                                    <span className="text-xs font-bold px-2 py-0.5 rounded-lg bg-white/5 text-text-dim border border-white/10">
                                                        {t.paymentMethod === 'cash' ? '🏦 خزنة نقدية' : t.paymentMethod === 'bank' ? '🏛 تحويل بنكي' : '📱 محفظة'}
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="p-4 text-left">
                                            <p className={`text-xl font-black tracking-tight ${t.type === 'payment' ? 'text-accent' : 'text-white'}`}>
                                                {t.amount.toLocaleString()} <span className="text-xs opacity-20 mr-1">ج.م</span>
                                            </p>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Summary Footer */}
            <div className="glass p-6 rounded-xl border border-white/5 flex flex-col md:flex-row items-center justify-between gap-5 opacity-60">
                <div className="flex items-center gap-4">
                    <Calculator size={32} className="text-text-dim opacity-20" />
                    <div>
                        <p className="text-base font-bold text-text-dim">تلخيص نهائي للحساب</p>
                        <p className="text-sm font-bold opacity-30 mt-0.5">تأكد دائماً من مراجعة الحساب مع العميل قبل تصفية الديون النهائية.</p>
                    </div>
                </div>
                <div className="flex items-center gap-8">
                    <p className="text-right">
                        <span className="block text-xs font-medium opacity-30 mb-1">الرصيد المفتوح</span>
                        <span className="text-xl font-bold">0 <span className="text-xs opacity-20">ج.م</span></span>
                    </p>
                    <div className="w-px h-10 bg-white/10"></div>
                    <p className="text-right">
                        <span className="block text-xs font-medium opacity-30 mb-1">صافي الرصيد الحالي</span>
                        <span className={`text-2xl font-black ${person.balance > 0 ? 'text-danger' : 'text-accent'}`}>{person.balance.toLocaleString()} <span className="text-xs opacity-20">ج.م</span></span>
                    </p>
                </div>
            </div>
        </div>
    )
}

export default Statement
