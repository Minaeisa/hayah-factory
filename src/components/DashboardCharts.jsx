import React, { useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
            <div className="glass p-4 rounded-xl border border-white/10 shadow-2xl" dir="rtl">
                <p className="font-bold text-white mb-2 pb-2 border-b border-white/5">{label}</p>
                <p className="text-primary font-bold text-lg">المبيعات: {payload[0]?.value?.toLocaleString()} ج.م</p>
                <p className="text-danger font-bold text-lg">المصروفات: {payload[1]?.value?.toLocaleString()} ج.م</p>
            </div>
        );
    }
    return null;
};

const DashboardCharts = ({ transactions }) => {
    const data = useMemo(() => {
        // Group by calendar day using the transaction's id (Date.now() timestamp)
        const grouped = {};

        transactions.forEach(t => {
            if (!t.id || typeof t.id !== 'number') return;
            const d = new Date(t.id);
            // Stable key: YYYY-MM-DD so sorting works correctly
            const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
            if (!grouped[key]) {
                grouped[key] = {
                    key,
                    name: d.toLocaleDateString('ar-EG', { month: 'short', day: 'numeric' }),
                    sales: 0,
                    expenses: 0,
                };
            }
            if (t.type === 'sale') {
                grouped[key].sales += t.amount;
            } else if (t.type === 'purchase' || t.type === 'expense') {
                grouped[key].expenses += t.amount;
            }
        });

        const sorted = Object.values(grouped)
            .sort((a, b) => a.key.localeCompare(b.key))
            .slice(-14); // last 14 active days

        if (sorted.length === 0) {
            return [{ name: 'لا توجد بيانات', sales: 0, expenses: 0 }];
        }
        return sorted;
    }, [transactions]);

    return (
        <div className="w-full h-full p-4 flex flex-col pt-8">
            <h4 className="text-xl font-bold text-white mb-6 border-b border-white/5 pb-4 px-4 text-right">
                تحليل الأداء (المبيعات والمصروفات)
            </h4>
            <div className="flex-1 w-full min-h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <defs>
                            <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%"  stopColor="#6366f1" stopOpacity={0.8} />
                                <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                            </linearGradient>
                            <linearGradient id="colorExp" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%"  stopColor="#ef4444" stopOpacity={0.8} />
                                <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                        <XAxis dataKey="name" stroke="rgba(255,255,255,0.2)" tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 12, fontFamily: 'Tajawal' }} />
                        <YAxis stroke="rgba(255,255,255,0.2)" tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 12, fontFamily: 'Outfit' }} />
                        <Tooltip content={<CustomTooltip />} />
                        <Area type="monotone" dataKey="sales"    name="مبيعات"              stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorSales)" />
                        <Area type="monotone" dataKey="expenses" name="مصروفات ومشتريات"    stroke="#ef4444" strokeWidth={3} fillOpacity={1} fill="url(#colorExp)" />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

export default DashboardCharts;
