import React, { useState } from 'react'
import { Factory, ArrowRight, Play, CheckCircle2, ChevronDown, Package } from 'lucide-react'

const Manufacturing = ({ products, onProduce, images, showToast }) => {
    const [formData, setFormData] = useState({
        sourceId: '',
        targetId: '',
        sourceQty: '',
        packWeight: '',
        actualYield: ''
    })

    const getProductImage = (id) => {
        const product = products.find(p => p.id === parseInt(id))
        if (!product) return null
        const name = product.name.toLowerCase()
        if (name.includes('سكر')) return images.sugarImg
        if (name.includes('ارز') && name.includes('احمر')) return images.riceRedImg
        if (name.includes('ارز') && name.includes('ازرق')) return images.riceBlueImg
        if (name.includes('دقيق')) return images.flourImg
        return images.sugarImg
    }

    const handleSubmit = (e) => {
        e.preventDefault()
        if (!formData.sourceId || !formData.targetId || !formData.sourceQty || !formData.packWeight || !formData.actualYield) return

        const selectedSource = products.find(p => p.id === parseInt(formData.sourceId));
        if (selectedSource && parseFloat(formData.sourceQty) > selectedSource.stock) {
            showToast(`عفواً! الكمية المطلوبة للتعبئة (${formData.sourceQty} كجم) أكبر من الرصيد المتاح حالياً (${selectedSource.stock} كجم). يرجى توفير المادة الخام أولاً.`, 'error');
            return;
        }

        const sourceQtyNum = parseFloat(formData.sourceQty);
        const packWeightNum = parseFloat(formData.packWeight);
        const actualYieldNum = parseFloat(formData.actualYield);

        const theoreticalYield = Math.floor(sourceQtyNum / packWeightNum);

        if (actualYieldNum > theoreticalYield) {
            showToast(`خطأ منطقي! الإنتاج الفعلي (${actualYieldNum}) لا يمكن أن يتجاوز الإنتاج المتوقع (${theoreticalYield}).`, 'error');
            return;
        }

        const wasteQtyPackages = theoreticalYield - actualYieldNum;
        const wasteQtyKg = wasteQtyPackages * packWeightNum;

        onProduce({
            sourceId: parseInt(formData.sourceId),
            targetId: parseInt(formData.targetId),
            sourceQty: sourceQtyNum,
            targetQty: actualYieldNum,
            wasteQtyKg: wasteQtyKg,
            packWeight: packWeightNum
        })

        setFormData({ sourceId: '', targetId: '', sourceQty: '', packWeight: '', actualYield: '' })
        showToast('تم تسجيل عملية التعبئة بنجاح!', 'success')
    }

    const sourceProducts = products.filter(p => p.category === 'Raw material')
    const targetProducts = products.filter(p => p.category === 'Finished product')

    const calculateTheoreticalYield = () => {
        if (!formData.sourceQty || !formData.packWeight) return null;
        return Math.floor(parseFloat(formData.sourceQty) / parseFloat(formData.packWeight));
    };

    const theoreticalYield = calculateTheoreticalYield();
    const wasteCalculated = formData.actualYield && theoreticalYield ? (theoreticalYield - parseFloat(formData.actualYield)) * parseFloat(formData.packWeight) : 0;

    return (
        <div className="w-full max-w-6xl mx-auto space-y-6 animate-in pb-20 px-4" dir="rtl">
            <div className="glass shadow-2xl border border-white/5 overflow-hidden rounded-xl">
                {/* Header */}
                <div className="p-5 border-b border-white/5 bg-white/5">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center text-primary shadow-inner">
                            <Factory size={24} />
                        </div>
                        <div>
                            <h3 className="text-xl font-bold text-text-main tracking-tight">وحدة التصنيع والتعبئة</h3>
                            <p className="text-sm text-text-dim mt-0.5 font-bold opacity-40">تحويل المواد الخام إلى منتجات مغلفة</p>
                        </div>
                    </div>
                </div>

                {/* Visual Preview */}
                <div className="flex flex-col md:flex-row items-center justify-center gap-8 py-8 bg-white/5 border-b border-white/5">
                    <div className="flex flex-col items-center gap-3 group">
                        <div className="w-32 h-32 glass rounded-xl overflow-hidden flex items-center justify-center border-2 border-dashed border-white/20 transition-all group-hover:border-primary shadow-xl">
                            {formData.sourceId ? (
                                <img src={getProductImage(formData.sourceId)} className="w-full h-full object-cover animate-in fade-in zoom-in" />
                            ) : (
                                <div className="text-text-dim/20 text-sm font-bold text-center p-3 uppercase tracking-widest text-right">مادة خام</div>
                            )}
                        </div>
                        <p className="text-sm font-bold text-text-dim uppercase tracking-widest">المصدر (خام)</p>
                    </div>

                    <div className="flex flex-col items-center gap-1">
                        <ArrowRight className={`text-primary transition-all duration-700 rtl-flip ${formData.sourceId && formData.targetId ? 'animate-pulse scale-125' : 'opacity-20'}`} size={28} />
                        <span className="text-[10px] text-text-dim uppercase tracking-widest font-medium">جاري المعالجة</span>
                    </div>

                    <div className="flex flex-col items-center gap-3 group">
                        <div className="w-32 h-32 glass rounded-xl overflow-hidden flex items-center justify-center border-2 border-dashed border-white/20 transition-all group-hover:border-accent shadow-xl">
                            {formData.targetId ? (
                                <img src={getProductImage(formData.targetId)} className="w-full h-full object-cover animate-in fade-in zoom-in" />
                            ) : (
                                <div className="text-text-dim/20 text-sm font-bold text-center p-3 uppercase tracking-widest text-right">منتج نهائي</div>
                            )}
                        </div>
                        <p className="text-sm font-bold text-text-dim uppercase tracking-widest">المنتج النهائي</p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="p-5 space-y-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Source Selection */}
                        <div className="space-y-3">
                            <label className="text-sm font-bold text-text-dim uppercase tracking-wider flex items-center gap-2">
                                <ChevronDown size={16} className="text-primary" /> من المخزن (خام)
                            </label>
                            <select
                                value={formData.sourceId}
                                onChange={(e) => setFormData({ ...formData, sourceId: e.target.value })}
                                className="w-full bg-white/5 border-2 border-white/20 rounded-xl px-4 outline-none focus:border-primary transition-all font-bold text-base appearance-none cursor-pointer shadow-lg h-11"
                            >
                                <option value="" disabled>--- اختر المادة الخام ---</option>
                                {sourceProducts.map(p => (
                                    <option key={p.id} value={p.id}>{p.name} (المتاح: {p.stock} كجم)</option>
                                ))}
                            </select>
                            <div className="relative">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-text-dim text-sm font-bold opacity-40">كجم</span>
                                <input
                                    type="number"
                                    placeholder="الكمية المستهلكة..."
                                    value={formData.sourceQty}
                                    onChange={(e) => setFormData({ ...formData, sourceQty: e.target.value })}
                                    className={`w-full bg-white/5 border-2 ${formData.sourceId &&
                                        products.find(p => p.id === parseInt(formData.sourceId))?.stock < parseFloat(formData.sourceQty)
                                        ? 'border-danger focus:border-danger text-danger shadow-[0_0_15px_rgba(239,68,68,0.2)]'
                                        : 'border-white/20 focus:border-primary'
                                        } rounded-xl pl-12 pr-4 outline-none transition-all font-black text-base shadow-inner h-11`}
                                />
                            </div>
                        </div>

                        {/* Target Selection */}
                        <div className="space-y-3">
                            <label className="text-sm font-bold text-text-dim uppercase tracking-wider flex items-center gap-2">
                                <Package size={16} className="text-accent" /> إخراج إلى المخزن (تعبئة)
                            </label>
                            <select
                                value={formData.targetId}
                                onChange={(e) => setFormData({ ...formData, targetId: e.target.value })}
                                className="w-full bg-white/5 border-2 border-white/20 rounded-xl px-4 outline-none focus:border-accent transition-all font-bold text-base appearance-none cursor-pointer shadow-inner h-11"
                            >
                                <option value="" disabled>--- اختر المنتج المعبأ ---</option>
                                {targetProducts.map(p => (
                                    <option key={p.id} value={p.id}>{p.name}</option>
                                ))}
                            </select>

                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1.5">
                                    <label className="text-xs font-medium text-text-dim px-1">وزن اللفة الواحدة</label>
                                    <div className="relative">
                                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-dim text-xs font-bold opacity-40">كجم</span>
                                        <input
                                            type="number"
                                            placeholder="وزن التعبئة..."
                                            value={formData.packWeight}
                                            onChange={(e) => setFormData({ ...formData, packWeight: e.target.value })}
                                            className="w-full bg-white/5 border-2 border-white/20 rounded-xl pl-10 pr-3 outline-none focus:border-accent transition-all font-bold text-base shadow-inner h-11"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-xs font-medium text-text-dim px-1">الإنتاج الفعلي السليم</label>
                                    <div className="relative">
                                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-dim text-xs font-bold opacity-40">لفة</span>
                                        <input
                                            type="number"
                                            placeholder="الكمية المنتجة..."
                                            value={formData.actualYield}
                                            onChange={(e) => setFormData({ ...formData, actualYield: e.target.value })}
                                            className="w-full bg-white/5 border-2 border-white/20 rounded-xl pl-10 pr-3 outline-none focus:border-accent transition-all font-bold text-base shadow-inner h-11 text-accent"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Stats Widget */}
                    {theoreticalYield > 0 && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-black/40 p-4 rounded-xl border border-white/5 shadow-inner">
                            <div className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/5">
                                <span className="text-sm font-bold text-text-dim">الإنتاج المتوقع:</span>
                                <span className="text-xl font-bold text-white">{theoreticalYield} <span className="text-xs text-text-dim">لفة</span></span>
                            </div>
                            <div className={`flex items-center justify-between p-3 rounded-xl border ${wasteCalculated > 0 ? 'bg-danger/10 border-danger/30 text-danger' : 'bg-success/10 border-success/30 text-success'}`}>
                                <span className="text-sm font-bold">مقدار الهدر:</span>
                                <span className="text-xl font-bold">{Math.max(0, wasteCalculated)} <span className="text-xs">كجم</span></span>
                            </div>
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={!formData.sourceId || !formData.targetId || !formData.sourceQty || !formData.packWeight || !formData.actualYield || parseFloat(formData.actualYield) > theoreticalYield}
                        className="w-full bg-primary hover:bg-primary/90 disabled:opacity-20 disabled:cursor-not-allowed text-white font-bold h-11 rounded-xl transition-all flex items-center justify-center gap-2 text-base shadow-xl shadow-primary/20"
                    >
                        <Play size={18} fill="currentColor" />
                        <span>بدء عملية الإنتاج</span>
                    </button>
                </form>
            </div>

            {/* Hint */}
            <div className="glass p-5 rounded-xl border border-accent/20 flex flex-col md:flex-row items-center gap-4 bg-accent/5 shadow-xl">
                <div className="p-3 rounded-xl bg-accent/20 text-accent flex-shrink-0">
                    <CheckCircle2 size={20} />
                </div>
                <div className="text-center md:text-right">
                    <p className="text-base font-bold text-text-main uppercase tracking-widest mb-0.5">ملاحظة التعبئة</p>
                    <p className="text-sm text-text-dim font-bold opacity-70">سيتم خصم كمية الخام وإضافة المنتج المعبأ فور تسجيل العملية لتحديث رصيد المخزن تلقائياً.</p>
                </div>
            </div>
        </div>
    )
}

export default Manufacturing
