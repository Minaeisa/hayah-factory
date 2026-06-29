import React from 'react';
import { AlertTriangle, PackageX, Users } from 'lucide-react';

const SmartAlerts = ({ products, customers, userRole, lowStockThreshold = 10 }) => {
    const highDebtThreshold = 50000;

    const lowStockProducts = products.filter(p => p.stock <= lowStockThreshold);
    const highDebtCustomers = customers.filter(c => c.balance >= highDebtThreshold);

    if (lowStockProducts.length === 0 && (userRole !== 'admin' || highDebtCustomers.length === 0)) {
        return null;
    }

    return (
        <div className="space-y-4 animate-in slide-in-from-top-4" dir="rtl">
            {lowStockProducts.length > 0 && (
                <div className="glass bg-warning/10 border-warning/30 p-6 rounded-xl flex items-center gap-4 shadow-lg shadow-warning/5">
                    <div className="p-3 bg-warning/20 rounded-full text-warning shrink-0">
                        <PackageX size={28} />
                    </div>
                    <div>
                        <h4 className="text-xl font-bold text-warning flex items-center gap-2">
                            <AlertTriangle size={18} /> تنبيه: نواقص المخزون
                        </h4>
                        <p className="text-text-main mt-1 text-lg font-medium">
                            يوجد أصناف قاربت على الانتهاء: 
                            <span className="font-bold text-white mr-2">
                                {lowStockProducts.map(p => `${p.name} (${p.stock} متبقي)`).join('، ')}
                            </span>
                        </p>
                    </div>
                </div>
            )}

            {userRole === 'admin' && highDebtCustomers.length > 0 && (
                <div className="glass bg-danger/10 border-danger/30 p-6 rounded-xl flex items-center gap-4 shadow-lg shadow-danger/5">
                    <div className="p-3 bg-danger/20 rounded-full text-danger shrink-0">
                        <Users size={28} />
                    </div>
                    <div>
                        <h4 className="text-xl font-bold text-danger flex items-center gap-2">
                            <AlertTriangle size={18} /> تحذير: ديون عملاء مرتفعة
                        </h4>
                        <p className="text-text-main mt-1 text-lg font-medium">
                            عملاء تجاوزوا الحد الائتماني (أكثر من {highDebtThreshold} ج.م):
                            <span className="font-bold text-white mr-2">
                                {highDebtCustomers.map(c => `${c.name} (${c.balance.toLocaleString()} ج.م)`).join('، ')}
                            </span>
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SmartAlerts;
