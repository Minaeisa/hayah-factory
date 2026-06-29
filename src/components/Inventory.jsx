import React, { useState } from 'react'
import { Plus, Search, Edit2, X, Check, Package, Trash2, AlertTriangle } from 'lucide-react'

const Inventory = ({ products, images, onAdd, onUpdate, onDelete, onReset }) => {
    const [searchQuery, setSearchQuery] = useState('')
    const [editingId, setEditingId] = useState(null)
    const [editForm, setEditForm] = useState({})
    const [isAdding, setIsAdding] = useState(false)
    const [newForm, setNewForm] = useState({ name: '', unit: 'لفة', stock: '', price: '', category: 'Finished product' })

    const getProductImage = (product) => {
        const name = product.name.toLowerCase().replace(/[أأآإ]/g, 'ا')
        if (name.includes('سكر')) return images.sugarImg
        if (name.includes('ارز') && name.includes('احمر')) return images.riceRedImg
        if (name.includes('ارز') && name.includes('ازرق')) return images.riceBlueImg
        if (name.includes('دقيق')) return images.flourImg
        return images.sugarImg
    }

    const filteredProducts = products.filter(p =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase())
    )

    const startEdit = (product) => {
        setEditingId(product.id)
        setEditForm({ ...product })
    }

    const cancelEdit = () => {
        setEditingId(null)
        setEditForm({})
    }

    const saveEdit = () => {
        onUpdate({ ...editForm, stock: parseFloat(editForm.stock) || 0, price: parseFloat(editForm.price) || 0 })
        setEditingId(null)
    }

    const handleAdd = (e) => {
        e.preventDefault()
        onAdd({ ...newForm, stock: parseFloat(newForm.stock) || 0, price: parseFloat(newForm.price) || 0 })
        setIsAdding(false)
        setNewForm({ name: '', unit: 'لفة', stock: '', price: '', category: 'Finished product' })
    }

    const handleCategoryChange = (setter, form, newCategory) => {
        setter({ ...form, category: newCategory, unit: newCategory === 'Raw material' ? 'كجم' : 'لفة' })
    }

    return (
        <div className="w-full max-w-7xl mx-auto space-y-10 animate-in pb-20" dir="rtl">

            {/* ── Search & Buttons Bar ── */}
            <div className="flex items-center gap-3">
                <div className="relative flex-1">
                    <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-text-dim/40" size={18} />
                    <input
                        type="text"
                        placeholder="ابحث عن منتج..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-white/5 border-2 border-white/20 rounded-xl py-0 pr-10 pl-4 focus:border-primary outline-none transition-all text-base font-bold h-11 text-right placeholder:text-text-dim/40"
                    />
                </div>
                <button onClick={() => setIsAdding(!isAdding)}
                    className={`h-11 px-5 rounded-xl flex items-center gap-2 font-bold text-base transition-all shadow-xl whitespace-nowrap active:scale-95
                        ${isAdding ? 'bg-danger/20 text-danger border border-danger/30' : 'bg-primary text-white shadow-primary/20 hover:bg-primary/90'}`}>
                    {isAdding ? <X size={16} /> : <Plus size={16} />}
                    <span>{isAdding ? 'إلغاء' : 'إضافة منتج'}</span>
                </button>
            </div>

            {/* ── Quick Add Form ── */}
            {isAdding && (
                <form onSubmit={handleAdd}
                    className="glass border border-primary/30 p-5 rounded-2xl grid grid-cols-5 gap-4 animate-in shadow-xl">
                    <div className="col-span-2 space-y-1.5">
                        <label className="text-sm font-bold text-text-dim px-1">اسم الصنف</label>
                        <input type="text" required autoFocus
                            value={newForm.name}
                            onChange={e => setNewForm({ ...newForm, name: e.target.value })}
                            className="w-full bg-white/10 border-2 border-white/20 rounded-xl px-4 outline-none focus:border-primary font-bold text-xl text-right h-12"
                            placeholder="مثال: سكر أبيض 1 كجم..." />
                    </div>
                    <div className="space-y-1.5">
                        <label className="text-sm font-bold text-text-dim px-1">النوع</label>
                        <div className="flex bg-white/5 border border-white/10 rounded-xl p-1 h-12">
                            <button type="button" onClick={() => handleCategoryChange(setNewForm, newForm, 'Raw material')}
                                className={`flex-1 rounded-lg font-bold text-sm transition-all ${newForm.category === 'Raw material' ? 'bg-primary text-white' : 'text-text-dim'}`}>
                                خام
                            </button>
                            <button type="button" onClick={() => handleCategoryChange(setNewForm, newForm, 'Finished product')}
                                className={`flex-1 rounded-lg font-bold text-sm transition-all ${newForm.category === 'Finished product' ? 'bg-accent text-white' : 'text-text-dim'}`}>
                                معبأ
                            </button>
                        </div>
                    </div>
                    <div className="space-y-1.5">
                        <label className="text-sm font-bold text-text-dim px-1">الرصيد</label>
                        <input type="number" min="0"
                            value={newForm.stock}
                            onChange={e => setNewForm({ ...newForm, stock: e.target.value })}
                            placeholder="0"
                            className="w-full bg-white/10 border-2 border-white/20 rounded-xl px-4 outline-none focus:border-primary font-bold text-xl text-center h-12" />
                    </div>
                    <div className="space-y-1.5">
                        <label className="text-sm font-bold text-primary px-1">السعر (ج.م)</label>
                        <div className="flex gap-2">
                            <input type="number" min="0" step="0.5"
                                value={newForm.price}
                                onChange={e => setNewForm({ ...newForm, price: e.target.value })}
                                placeholder="0"
                                className="flex-1 bg-white/10 border-2 border-white/20 rounded-xl px-3 outline-none focus:border-primary font-bold text-xl text-center text-primary h-12" />
                            <button type="submit"
                                className="bg-primary h-12 px-5 rounded-xl font-bold text-white hover:bg-primary/90 transition-all flex items-center gap-1.5 shadow-lg whitespace-nowrap">
                                <Check size={18} /> حفظ
                            </button>
                        </div>
                    </div>
                </form>
            )}

            {/* ── Products Grid ── */}
            <div className="grid grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                {filteredProducts.map((product) => {
                    const isEditing = editingId === product.id
                    const isLowStock = product.stock < 10

                    return (
                        <div key={product.id}
                            className={`rounded-2xl overflow-hidden border transition-all duration-200 flex flex-col bg-white/5 backdrop-blur-sm shadow-md group
                                ${isEditing
                                    ? 'border-primary ring-2 ring-primary/20'
                                    : 'border-white/10 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/10 hover:-translate-y-0.5'}`}>

                            {isEditing ? (
                                /* ── Edit Mode ── */
                                <div className="p-4 flex flex-col gap-3">
                                    <input autoFocus
                                        value={editForm.name}
                                        onChange={e => setEditForm({ ...editForm, name: e.target.value })}
                                        className="w-full bg-white/10 border border-primary/40 rounded-xl py-2 px-3 outline-none font-bold text-base text-right text-white"
                                        placeholder="اسم الصنف" />
                                    <div className="flex bg-black/30 rounded-xl p-1 gap-1">
                                        <button type="button" onClick={() => handleCategoryChange(setEditForm, editForm, 'Raw material')}
                                            className={`flex-1 py-1.5 rounded-lg font-bold text-xs transition-all ${editForm.category === 'Raw material' ? 'bg-primary text-white' : 'text-text-dim'}`}>
                                            خام
                                        </button>
                                        <button type="button" onClick={() => handleCategoryChange(setEditForm, editForm, 'Finished product')}
                                            className={`flex-1 py-1.5 rounded-lg font-bold text-xs transition-all ${editForm.category === 'Finished product' ? 'bg-accent text-white' : 'text-text-dim'}`}>
                                            معبأ
                                        </button>
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                        <div>
                                            <label className="text-[10px] text-text-dim px-1 block mb-1">الرصيد</label>
                                            <input type="number"
                                                value={editForm.stock === 0 ? '' : editForm.stock}
                                                onChange={e => setEditForm({ ...editForm, stock: e.target.value })}
                                                placeholder="0"
                                                className="w-full bg-white/10 border border-primary/40 rounded-xl py-2 px-3 outline-none font-bold text-base text-center text-white" />
                                        </div>
                                        <div>
                                            <label className="text-[10px] text-primary px-1 block mb-1">السعر</label>
                                            <input type="number"
                                                value={editForm.price === 0 ? '' : editForm.price}
                                                onChange={e => setEditForm({ ...editForm, price: e.target.value })}
                                                placeholder="0"
                                                className="w-full bg-white/10 border border-primary/40 rounded-xl py-2 px-3 outline-none font-bold text-base text-center text-primary" />
                                        </div>
                                    </div>
                                    <div className="flex gap-2">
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
                                /* ── Display Mode ── */
                                <>
                                    {/* Product Image */}
                                    <div className="relative overflow-hidden bg-black/20" style={{height: '260px'}}>
                                        <img
                                            src={getProductImage(product)}
                                            alt={product.name}
                                            className="w-full h-full object-contain scale-[1.55] origin-top transition-transform duration-500 group-hover:scale-[1.65]"
                                        />
                                        {/* Gradient overlay */}
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

                                        {/* Low stock badge */}
                                        {isLowStock && (
                                            <div className="absolute top-2 right-2 bg-danger text-white px-2 py-0.5 rounded-lg text-xs font-bold flex items-center gap-1">
                                                <AlertTriangle size={10} /> منخفض
                                            </div>
                                        )}

                                        {/* Category badge */}
                                        <div className={`absolute top-2 left-2 px-2 py-0.5 rounded-lg text-xs font-bold
                                            ${product.category === 'Raw material' ? 'bg-warning/80 text-white' : 'bg-primary/80 text-white'}`}>
                                            {product.category === 'Raw material' ? 'خام' : 'معبأ'}
                                        </div>

                                    </div>

                                    {/* Card Body */}
                                    <div className="p-3 flex flex-col gap-2 items-center text-center">
                                        {/* Product Name */}
                                        <h3 className="text-sm font-bold text-white leading-snug line-clamp-2">
                                            {product.name}
                                        </h3>

                                        {/* Stock */}
                                        <div className="w-full border-t border-white/5 pt-2">
                                            <p className="text-[10px] font-bold text-text-dim opacity-50 mb-0.5">رصيد</p>
                                            <p className={`text-2xl font-black leading-none ${isLowStock ? 'text-danger' : 'text-white'}`}>
                                                {product.stock.toLocaleString()}
                                                <span className="text-xs font-normal text-text-dim mr-0.5">{product.unit}</span>
                                            </p>
                                        </div>

                                        {/* Price */}
                                        <div className="w-full bg-primary/10 border border-primary/20 rounded-xl py-2">
                                            <p className="text-[10px] font-bold text-primary opacity-60 mb-0.5">السعر</p>
                                            <p className="text-2xl font-black text-primary leading-none">
                                                {product.price.toLocaleString()}
                                                <span className="text-sm font-bold mr-0.5 opacity-60">ج.م</span>
                                            </p>
                                        </div>

                                        {/* Action buttons — always visible */}
                                        <div className="flex gap-2 pt-1 border-t border-white/5">
                                            <button onClick={() => startEdit(product)}
                                                className="flex-1 py-2 bg-accent/10 hover:bg-accent/20 text-accent border border-accent/25 hover:border-accent/50 rounded-xl flex items-center justify-center gap-1.5 font-bold text-sm transition-all">
                                                <Edit2 size={14} /> تعديل
                                            </button>
                                            <button onClick={() => onDelete(product.id)}
                                                className="px-3 py-2 bg-danger/10 hover:bg-danger/20 text-danger border border-danger/25 hover:border-danger/50 rounded-xl transition-all">
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    )
                })}
            </div>

            {filteredProducts.length === 0 && (
                <div className="glass p-16 rounded-2xl text-center border-2 border-dashed border-white/10 opacity-40">
                    <Package size={40} className="mx-auto text-text-dim/30 mb-3" />
                    <p className="text-lg font-bold text-text-dim">لم يتم العثور على أصناف</p>
                </div>
            )}
        </div>
    )
}

export default Inventory
