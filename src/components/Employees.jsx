import React, { useState } from 'react'
import { Plus, Search, UserMinus, UserCheck, HardHat, Wallet, History, Banknote, Trash2, Building2 } from 'lucide-react'

const ADVANCE_PAYMENT_OPTS = [
    { id: 'cash',   label: 'خزنة نقدية' },
    { id: 'bank',   label: 'حساب البنك' },
    { id: 'wallet', label: 'المحفظة' },
]

const Employees = ({ employees, onAdd, onAddSalary, onTakeAdvance, onDelete }) => {
    const [searchTerm, setSearchTerm] = useState('')
    const [isAdding, setIsAdding] = useState(false)
    const [newEmployee, setNewEmployee] = useState({ name: '', phone: '', salary: 0 })

    const [selectedEmployee, setSelectedEmployee] = useState(null)
    const [advanceAmount, setAdvanceAmount] = useState('')
    const [advanceNote, setAdvanceNote] = useState('')
    const [advancePaymentMethod, setAdvancePaymentMethod] = useState('cash')

    const filteredEmployees = employees.filter(e => e.name.includes(searchTerm) || e.phone.includes(searchTerm))

    const handleAdd = (e) => {
        e.preventDefault()
        onAdd({ ...newEmployee, salary: parseFloat(newEmployee.salary) || 0, balance: 0 })
        setNewEmployee({ name: '', phone: '', salary: 0 })
        setIsAdding(false)
    }

    const closeAdvanceModal = () => {
        setSelectedEmployee(null)
        setAdvanceAmount('')
        setAdvanceNote('')
        setAdvancePaymentMethod('cash')
    }

    const handleAdvanceSubmit = (e) => {
        e.preventDefault()
        if (!advanceAmount || !selectedEmployee) return
        onTakeAdvance({
            employeeId: selectedEmployee.id,
            amount: parseFloat(advanceAmount),
            note: advanceNote || 'سلفة / جزء من الراتب',
            paymentMethod: advancePaymentMethod,
        })
        closeAdvanceModal()
    }

    return (
        <div className="space-y-6 animate-in pb-20">
            {/* Header & Controls */}
            <div className="flex flex-col md:flex-row gap-3 items-center justify-between bg-black/20 p-4 rounded-xl border border-white/5 shadow-xl">
                <div className="relative w-full md:w-2/3">
                    <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-text-dim/40" size={16} />
                    <input
                        type="text"
                        placeholder="ابحث عن عامل أو موظف بالاسم أو الرقم..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-xl pr-10 pl-4 h-11 focus:border-primary outline-none transition-all text-text-main placeholder:text-text-dim/50 text-base font-bold shadow-lg"
                    />
                </div>
                <button
                    onClick={() => setIsAdding(!isAdding)}
                    className="w-full md:w-auto h-11 px-5 bg-primary hover:bg-primary/90 text-white rounded-xl flex items-center justify-center gap-2 transition-all text-base font-bold shadow-xl shadow-primary/20"
                >
                    <Plus size={16} /> {isAdding ? 'إلغاء' : 'إضافة عامل'}
                </button>
            </div>

            {/* Add Employee Form */}
            {isAdding && (
                <div className="glass p-5 rounded-xl border-2 border-primary/30 shadow-2xl animate-in fade-in slide-in-from-top-4">
                    <h3 className="text-lg font-bold text-primary mb-5 flex items-center gap-2 border-b border-white/10 pb-3">
                        <HardHat size={20} />
                        تسجيل عامل جديد
                    </h3>
                    <form onSubmit={handleAdd} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                                <label className="text-sm font-bold text-text-dim px-1">اسم العامل / الموظف</label>
                                <input
                                    type="text"
                                    required
                                    value={newEmployee.name}
                                    onChange={e => setNewEmployee({ ...newEmployee, name: e.target.value })}
                                    className="w-full bg-white/10 border border-white/20 rounded-xl h-11 px-4 text-base font-bold text-white focus:border-primary outline-none transition-all shadow-inner"
                                    placeholder="الاسم كامل..."
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-sm font-bold text-text-dim px-1">رقم الهاتف</label>
                                <input
                                    type="tel"
                                    required
                                    value={newEmployee.phone}
                                    onChange={e => setNewEmployee({ ...newEmployee, phone: e.target.value })}
                                    className="w-full bg-white/10 border border-white/20 rounded-xl h-11 px-4 text-base font-bold text-white focus:border-primary outline-none transition-all text-left shadow-inner"
                                    placeholder="01xxxxxxxxx"
                                    dir="ltr"
                                />
                            </div>
                            <div className="space-y-1.5 md:col-span-2">
                                <label className="text-sm font-bold text-warning px-1">الراتب الشهري الأساسي (ج.م)</label>
                                <input
                                    type="number"
                                    required
                                    min="0"
                                    step="100"
                                    value={newEmployee.salary || ''}
                                    onChange={e => setNewEmployee({ ...newEmployee, salary: e.target.value })}
                                    className="w-full bg-white/5 border border-warning/30 rounded-xl h-11 px-4 text-base text-center font-bold text-warning focus:border-warning outline-none transition-all shadow-inner"
                                    placeholder="0"
                                />
                            </div>
                        </div>
                        <button type="submit" className="w-full h-11 bg-primary hover:bg-primary/90 text-white rounded-xl text-base font-bold transition-all shadow-xl shadow-primary/20 flex items-center justify-center">
                            حفظ بيانات العامل
                        </button>
                    </form>
                </div>
            )}

            {/* Advance / Payment Modal */}
            {selectedEmployee && (
                <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 animate-in fade-in" style={{backgroundColor: 'rgba(0,0,0,0.92)'}}>
                    <div className="border border-white/10 rounded-xl w-full max-w-lg shadow-2xl overflow-hidden shadow-danger/20" style={{backgroundColor: '#0f172a'}}>
                        <div className="p-5 border-b border-white/5 bg-white/5 flex items-center justify-between">
                            <h3 className="text-xl font-bold text-white flex items-center gap-3">
                                <Banknote size={22} className="text-danger" />
                                صرف لـ: <span className="text-primary">{selectedEmployee.name}</span>
                            </h3>
                            <button onClick={closeAdvanceModal} className="text-text-dim hover:text-white p-1.5 bg-white/5 rounded-xl transition-colors">
                                <Plus size={20} className="rotate-45" />
                            </button>
                        </div>
                        <form onSubmit={handleAdvanceSubmit} className="p-5 space-y-4">
                            <div className="bg-danger/5 border border-danger/20 p-4 rounded-xl text-center">
                                <p className="text-sm font-bold text-text-dim mb-2">المبلغ المستحق للعامل حالياً</p>
                                <p className={`text-3xl font-black ${selectedEmployee.balance >= 0 ? 'text-accent' : 'text-danger'}`}>
                                    {selectedEmployee.balance.toLocaleString()} <span className="text-base opacity-50">ج.م</span>
                                </p>
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-sm font-bold text-text-dim px-1 block text-center">المبلغ المراد صرفه</label>
                                <input
                                    type="number"
                                    required
                                    min="1"
                                    step="1"
                                    value={advanceAmount}
                                    onChange={e => setAdvanceAmount(e.target.value)}
                                    className="w-full bg-black/40 border border-danger/30 rounded-xl h-11 px-4 text-xl font-bold text-danger text-center focus:border-danger outline-none transition-all shadow-inner"
                                    placeholder="0"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-sm font-bold text-text-dim px-1 block text-center">البيان / ملاحظات (اختياري)</label>
                                <input
                                    type="text"
                                    value={advanceNote}
                                    onChange={e => setAdvanceNote(e.target.value)}
                                    className="w-full bg-black/40 border border-white/10 rounded-xl h-11 px-4 text-base font-bold text-white text-center focus:border-primary outline-none transition-all placeholder:text-text-dim shadow-inner"
                                    placeholder="مثلاً: سلفة نصف الشهر..."
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-sm font-bold text-text-dim px-1 block text-center">الدفع من</label>
                                <div className="grid grid-cols-3 gap-2">
                                    {ADVANCE_PAYMENT_OPTS.map(({ id, label }) => (
                                        <button
                                            key={id}
                                            type="button"
                                            onClick={() => setAdvancePaymentMethod(id)}
                                            className={`py-2.5 rounded-xl border-2 font-bold text-sm transition-all ${
                                                advancePaymentMethod === id
                                                    ? 'border-danger bg-danger/20 text-white scale-[1.03]'
                                                    : 'border-white/10 bg-white/5 text-text-dim hover:bg-white/10'
                                            }`}
                                        >
                                            {label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <button type="submit" className="w-full h-11 bg-danger hover:bg-danger/90 text-white rounded-xl text-base flex justify-center items-center gap-2 font-bold transition-all shadow-xl shadow-danger/20">
                                <Wallet size={18} />
                                تأكيد الصرف
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Employees List Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredEmployees.map(employee => (
                    <div key={employee.id} className="glass rounded-xl border border-white/10 overflow-hidden group hover:border-primary/50 transition-all shadow-xl flex flex-col justify-between">
                        <div className="p-4 border-b border-white/5 bg-white/[0.02] flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="w-14 h-14 rounded-xl bg-primary/20 text-primary flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform">
                                    <HardHat size={28} />
                                </div>
                                <div>
                                    <h4 className="text-xl font-bold text-text-main">{employee.name}</h4>
                                    <p className="text-base text-text-dim font-bold tracking-widest" dir="ltr">{employee.phone}</p>
                                </div>
                            </div>
                        </div>

                        <div className="p-4 flex-1 flex flex-col justify-end">
                            <div className="grid grid-cols-2 gap-3 mb-4">
                                <div className="bg-black/30 p-3 rounded-xl text-center border border-white/5">
                                    <p className="text-xs font-bold text-text-dim mb-1 uppercase tracking-widest opacity-60">الراتب الأساسي</p>
                                    <p className="text-2xl font-bold text-white">{employee.salary.toLocaleString()} <span className="text-sm opacity-30">ج</span></p>
                                </div>
                                <div className={`p-3 rounded-xl text-center border ${employee.balance >= 0 ? 'bg-accent/10 border-accent/20' : 'bg-danger/10 border-danger/20'}`}>
                                    <p className={`text-xs font-black mb-1 uppercase tracking-widest opacity-80 ${employee.balance >= 0 ? 'text-accent' : 'text-danger'}`}>المستحق للعامل</p>
                                    <p className={`text-2xl font-black ${employee.balance >= 0 ? 'text-accent' : 'text-danger'}`}>{employee.balance.toLocaleString()} <span className="text-sm opacity-50">ج</span></p>
                                </div>
                            </div>

                            <div className="flex gap-2">
                                <button
                                    onClick={() => onAddSalary(employee)}
                                    className="flex-1 h-10 bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-1.5"
                                >
                                    <Plus size={16} />
                                    تنزيل راتب الشهر
                                </button>
                                <button
                                    onClick={() => setSelectedEmployee(employee)}
                                    className="flex-1 h-10 bg-danger/10 hover:bg-danger/20 text-danger border border-danger/20 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-1.5"
                                >
                                    <Wallet size={16} />
                                    صرف سلفة
                                </button>
                                <button
                                    onClick={() => onDelete(employee.id)}
                                    className="w-10 h-10 bg-white/5 hover:bg-danger/20 text-text-dim hover:text-danger border border-white/10 hover:border-danger/30 rounded-xl transition-all flex items-center justify-center"
                                    title="حذف العامل"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        </div>
                    </div>
                ))}

                {filteredEmployees.length === 0 && (
                    <div className="col-span-full py-12 text-center glass border border-white/5 rounded-xl">
                        <UserMinus size={48} className="mx-auto text-text-dim opacity-30 mb-4" />
                        <p className="text-xl text-text-dim font-bold">لا توجد عمالة مسجلة</p>
                    </div>
                )}
            </div>
        </div>
    )
}

export default Employees
