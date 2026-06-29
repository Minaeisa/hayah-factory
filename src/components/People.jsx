import React, { useState } from 'react'
import { Plus, Search, User, Phone, MapPin, X, Check, Edit2, FileText, Trash2 } from 'lucide-react'

const People = ({ type, data, onAdd, onUpdate, onDelete, onViewStatement }) => {
    const [searchQuery, setSearchQuery] = useState('')
    const [editingId, setEditingId] = useState(null)
    const [editForm, setEditForm] = useState({})
    const [isAdding, setIsAdding] = useState(false)
    const [newForm, setNewForm] = useState({ name: '', phone: '', address: '', balance: 0 })

    const filteredData = data.filter(p =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.phone?.includes(searchQuery)
    )

    const startEdit = (person) => {
        setEditingId(person.id)
        setEditForm({ ...person })
    }

    const cancelEdit = () => {
        setEditingId(null)
        setEditForm({})
    }

    const saveEdit = () => {
        onUpdate(editForm)
        setEditingId(null)
    }

    const handleAdd = (e) => {
        e.preventDefault()
        onAdd(newForm)
        setIsAdding(false)
        setNewForm({ name: '', phone: '', address: '', balance: 0 })
    }

    return (
        <div className="w-full max-w-7xl mx-auto space-y-14 animate-in pb-20 px-4" dir="rtl">
            {/* Header & Search */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="relative flex-1 max-w-2xl">
                    <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-text-dim/40" size={16} />
                    <input
                        type="text"
                        placeholder={`ابحث عن ${type === 'customers' ? 'عميل' : 'مورد'}...`}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-white/5 border-2 border-white/20 rounded-xl pr-9 pl-4 focus:border-primary outline-none transition-all text-base font-bold shadow-lg text-right placeholder:text-text-dim/50 h-11 leading-none"
                    />
                </div>
                <button
                    onClick={() => setIsAdding(!isAdding)}
                    className={`px-5 h-11 rounded-xl flex items-center justify-center gap-2 font-bold text-base transition-all shadow-xl whitespace-nowrap active:scale-95 ${isAdding ? 'bg-danger/20 text-danger border border-danger/30' : 'bg-primary text-white shadow-primary/20 hover:bg-primary/90'}`}
                >
                    {isAdding ? <X size={16} /> : <Plus size={16} />}
                    <span>{isAdding ? 'إلغاء' : `إضافة ${type === 'customers' ? 'عميل' : 'مورد'}`}</span>
                </button>
            </div>

            {/* Quick Add Row */}
            {isAdding && (
                <form onSubmit={handleAdd} className="glass border border-primary/30 p-6 rounded-xl animate-in slide-in-from-top-4 duration-500 shadow-xl space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="space-y-2">
                            <label className="text-base font-bold text-white uppercase tracking-wider px-1">الاسم</label>
                            <input
                                required autoFocus
                                value={newForm.name}
                                onChange={e => setNewForm({ ...newForm, name: e.target.value })}
                                className="w-full bg-white/10 border-2 border-white/20 rounded-xl px-4 outline-none focus:border-primary font-bold text-xl text-right shadow-inner h-14"
                                placeholder="الاسم هنا..."
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-base font-bold text-white uppercase tracking-wider px-1">رقم الهاتف</label>
                            <input
                                value={newForm.phone}
                                onChange={e => setNewForm({ ...newForm, phone: e.target.value })}
                                className="w-full bg-white/10 border-2 border-white/20 rounded-xl px-4 outline-none focus:border-primary font-bold text-xl text-right shadow-inner h-14"
                                placeholder="010..."
                                dir="ltr"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-base font-bold text-white uppercase tracking-wider px-1">العنوان</label>
                            <input
                                value={newForm.address}
                                onChange={e => setNewForm({ ...newForm, address: e.target.value })}
                                className="w-full bg-white/10 border-2 border-white/20 rounded-xl px-4 outline-none focus:border-primary font-bold text-xl text-right shadow-inner h-14"
                                placeholder="المدينة / المنطقة..."
                            />
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div className="space-y-2 md:col-span-3">
                            <label className="text-base font-bold text-white uppercase tracking-wider px-1 text-center block">الرصيد المبدئي</label>
                            <input
                                type="number"
                                value={newForm.balance}
                                onChange={e => setNewForm({ ...newForm, balance: parseFloat(e.target.value) || 0 })}
                                className="w-full bg-white/10 border-2 border-white/20 rounded-xl px-4 outline-none focus:border-primary font-bold text-xl text-center text-accent shadow-inner h-14"
                            />
                        </div>
                        <div className="flex items-end">
                            <button type="submit" className="w-full bg-primary h-14 rounded-xl font-bold text-xl text-white hover:bg-primary/90 transition-all flex items-center justify-center gap-2 shadow-lg shadow-primary/30">
                                <Check size={20} /> حفظ
                            </button>
                        </div>
                    </div>
                </form>
            )}

            {/* Entities Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {filteredData.map((person) => {
                    const isEditing = editingId === person.id;
                    const isDebt = person.balance > 0;
                    return (
                        <div key={person.id} className={`rounded-2xl overflow-hidden border transition-all duration-200 flex flex-col bg-white/5 backdrop-blur-sm shadow-md group
                            ${isEditing ? 'border-primary ring-2 ring-primary/20' : 'border-white/10 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/10 hover:-translate-y-0.5'}`}>

                            {isEditing ? (
                                <div className="p-4 flex flex-col gap-3">
                                    <div className="space-y-1">
                                        <label className="text-[10px] font-bold text-primary opacity-80 px-1 block">الاسم</label>
                                        <input autoFocus value={editForm.name}
                                            onChange={e => setEditForm({ ...editForm, name: e.target.value })}
                                            className="w-full bg-white/10 border border-primary/40 rounded-xl py-2 px-3 outline-none font-bold text-base text-right text-white" />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[10px] font-bold text-primary opacity-80 px-1 block">الهاتف</label>
                                        <input value={editForm.phone}
                                            onChange={e => setEditForm({ ...editForm, phone: e.target.value })}
                                            className="w-full bg-white/10 border border-primary/40 rounded-xl py-2 px-3 outline-none font-bold text-base text-right text-white"
                                            dir="ltr" />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[10px] font-bold text-primary opacity-80 px-1 block">العنوان</label>
                                        <input value={editForm.address}
                                            onChange={e => setEditForm({ ...editForm, address: e.target.value })}
                                            className="w-full bg-white/10 border border-primary/40 rounded-xl py-2 px-3 outline-none font-bold text-base text-right text-white" />
                                    </div>
                                    <div className="flex gap-2 pt-1">
                                        <button onClick={saveEdit}
                                            className="flex-1 py-2 bg-accent text-white rounded-xl font-bold flex items-center justify-center gap-1 text-sm hover:brightness-110 transition-all">
                                            <Check size={15} /> حفظ
                                        </button>
                                        <button onClick={cancelEdit}
                                            className="px-3 py-2 bg-white/5 text-text-dim rounded-xl border border-white/10 hover:bg-white/10 transition-all">
                                            <X size={15} />
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <>
                                    {/* Card Header */}
                                    <div className={`p-4 flex flex-col items-center text-center gap-2 ${type === 'customers' ? 'bg-primary/10' : 'bg-accent/10'}`}>
                                        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg ${type === 'customers' ? 'bg-primary/20 text-primary' : 'bg-accent/20 text-accent'}`}>
                                            <User size={28} />
                                        </div>
                                        <h3 className="text-base font-black text-white leading-tight">{person.name}</h3>
                                    </div>

                                    {/* Card Body */}
                                    <div className="p-3 flex flex-col gap-2 flex-1">
                                        {/* Phone */}
                                        <div className="flex items-center justify-center gap-1.5 text-text-dim text-sm">
                                            <Phone size={12} className="opacity-60 shrink-0" />
                                            <span dir="ltr" className="font-bold">{person.phone || 'بدون رقم'}</span>
                                        </div>

                                        {/* Address */}
                                        <div className="flex items-center justify-center gap-1.5 text-text-dim text-xs opacity-70">
                                            <MapPin size={11} className="shrink-0" />
                                            <span className="truncate">{person.address || '—'}</span>
                                        </div>

                                        {/* Balance */}
                                        <div className={`mt-1 rounded-xl py-2 text-center border ${isDebt ? 'bg-danger/10 border-danger/20' : 'bg-accent/10 border-accent/20'}`}>
                                            <p className="text-[10px] font-bold opacity-60 mb-0.5">
                                                {type === 'customers' ? 'المديونية' : 'المستحقات'}
                                            </p>
                                            <p className={`text-2xl font-black leading-none ${isDebt ? 'text-danger' : 'text-accent'}`}>
                                                {person.balance.toLocaleString()}
                                                <span className="text-xs font-bold mr-0.5 opacity-60">ج.م</span>
                                            </p>
                                        </div>
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="flex gap-2 p-3 pt-0 border-t border-white/5">
                                        <button onClick={() => onViewStatement(person.id)}
                                            className="flex-1 py-2 bg-primary/10 hover:bg-primary/20 text-primary border border-primary/25 hover:border-primary/50 rounded-xl flex items-center justify-center gap-1.5 font-bold text-sm transition-all">
                                            <FileText size={14} /> كشف حساب
                                        </button>
                                        <button onClick={() => startEdit(person)}
                                            className="px-3 py-2 bg-accent/10 hover:bg-accent/20 text-accent border border-accent/25 hover:border-accent/50 rounded-xl transition-all">
                                            <Edit2 size={14} />
                                        </button>
                                        <button onClick={() => onDelete(person.id)}
                                            className="px-3 py-2 bg-danger/10 hover:bg-danger/20 text-danger border border-danger/25 hover:border-danger/50 rounded-xl transition-all">
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    )
}

export default People
