import React from 'react'

const PrintableInvoice = ({ transaction, customer, previousBalance }) => {
    if (!transaction || !customer) return null

    // Calculations based on image
    const totalAmount = transaction.amount
    const paidAmount = transaction.partialPay
        ? (transaction.paidNow || 0)
        : (transaction.isCredit ? 0 : transaction.amount)
    const invoiceRemaining = totalAmount - paidAmount
    const prevBal = previousBalance || 0
    const currentTotalBalance = prevBal + invoiceRemaining

    // Format date and time from transaction timestamp
    const txDate = transaction.id ? new Date(transaction.id) : new Date()
    const timeStr = txDate.toLocaleTimeString('en-US', { hour12: true, hour: '2-digit', minute: '2-digit', second: '2-digit' }).replace(' ', '')
    const dateStr = txDate.toLocaleDateString('en-GB') // DD/MM/YYYY English numerals

    return (
        <div className="print-only bg-white text-black p-2 font-serif" dir="rtl" style={{ minHeight: '100vh', width: '100%' }}>
            {/* The main wrapper matching the paper layout */}
            <div className="border border-black max-w-4xl mx-auto" style={{ borderWidth: '2px' }}>

                {/* Header Section */}
                <div className="flex border-b-2 border-black relative">
                    <div className="absolute left-4 top-2 text-left text-lg font-bold leading-tight">
                        <p><span style={{direction:'ltr', unicodeBidi:'embed'}}>س . ت : 6570</span></p>
                        <p><span style={{direction:'ltr', unicodeBidi:'embed'}}>ب . ض : 482-147-945</span></p>
                    </div>

                    <div className="flex-1 text-center py-4">
                        <h1 className="text-4xl font-bold mb-1">شركة خير الحياة</h1>
                        <h2 className="text-2xl font-bold mb-1">لتعبئة المواد الغذائية والبقوليات</h2>
                        <p className="text-xl font-bold">سوهاج - جرجا - المشوادي الشرقي</p>
                        <div className="text-lg font-bold mt-1">
                            فؤاد صليب <span dir="ltr">01285506246</span> - ابانوب صليب <span dir="ltr">01225213206</span>
                        </div>
                    </div>
                </div>

                {/* Date/Time & Title Banner */}
                <div className="flex border-b-2 border-black">
                    <div className="w-[40%]"></div>
                    <div className="w-[20%] border-r-2 border-l-2 border-black bg-gray-200 flex items-center justify-center p-2">
                        <h3 className="text-xl font-bold">فـاتـوره مـبـيـعـات</h3>
                    </div>
                    <div className="w-[40%] flex justify-between items-center px-4 font-bold text-lg">
                        <span>{dateStr}</span>
                        <span>{timeStr}</span>
                    </div>
                </div>

                {/* Entity Info Grids (Two Columns) */}
                <div className="flex border-b-2 border-black">
                    {/* Right Column - first in DOM = right side in RTL */}
                    <div className="w-1/2 border-l-2 border-black p-2 font-bold text-lg space-y-1">
                        <div className="flex justify-between">
                            <span>فاتوره رقم :</span>
                            <span className="font-mono">{String(transaction.id).slice(-6)}</span>
                        </div>
                        <div className="flex justify-between">
                            <span>اسم العميل :</span>
                            <span>{customer.name}</span>
                        </div>
                        <div className="flex justify-between">
                            <span>رقم الموبايل :</span>
                            <span className="font-mono" dir="ltr">{customer.phone || ''}</span>
                        </div>
                    </div>

                    {/* Left Column - second in DOM = left side in RTL */}
                    <div className="w-1/2 p-2 font-bold text-lg space-y-1">
                        <div className="flex justify-between">
                            <span>تاريخ الفاتوره :</span>
                            <span className="font-mono">{dateStr}</span>
                        </div>
                        <div className="flex justify-between">
                            <span>رقم العميل :</span>
                            <span className="font-mono">C-{String(customer.id).slice(-4).padStart(4, '0')}</span>
                        </div>
                        <div className="flex justify-between">
                            <span>العنوان :</span>
                            <span>{customer.address || ''}</span>
                        </div>
                    </div>
                </div>

                {/* Items Table */}
                <table className="w-full text-center text-xl font-bold" style={{ borderCollapse: 'collapse' }}>
                    <thead>
                        <tr className="bg-gray-100 border-b-2 border-black h-12">
                            <th className="border-l-2 border-black w-12">م</th>
                            <th className="border-l-2 border-black">اسم الصنف</th>
                            <th className="border-l-2 border-black w-24">الكميه</th>
                            <th className="border-l-2 border-black w-24">الوحدة</th>
                            <th className="border-l-2 border-black w-28">السعر</th>
                            <th className="w-32">الاجمالي</th>
                        </tr>
                    </thead>
                    <tbody>
                        {transaction.items && transaction.items.map((item, idx) => (
                            <tr key={idx} className="h-12 border-b border-black">
                                <td className="border-l-2 border-black">{idx + 1}</td>
                                <td className="border-l-2 border-black text-right pr-4">{item.productName}</td>
                                <td className="border-l-2 border-black">{item.quantity}</td>
                                <td className="border-l-2 border-black">{item.unit || 'لفه'}</td>
                                <td className="border-l-2 border-black">{item.price.toFixed(1)}</td>
                                <td>{(item.quantity * item.price).toFixed(2)}</td>
                            </tr>
                        ))}
                        {/* Placeholder rows */}
                        {[...Array(Math.max(0, 10 - (transaction.items?.length || 0)))].map((_, i) => (
                            <tr key={`empty-${i}`} className="h-12 border-b border-black">
                                <td className="border-l-2 border-black"></td>
                                <td className="border-l-2 border-black"></td>
                                <td className="border-l-2 border-black"></td>
                                <td className="border-l-2 border-black"></td>
                                <td className="border-l-2 border-black"></td>
                                <td></td>
                            </tr>
                        ))}
                        <tr className="h-0 border-b-2 border-black"></tr>
                    </tbody>
                </table>

                {/* Financial Grid Footer - matches photo */}
                <div className="text-lg font-bold border-b-2 border-black">
                    {/* Row 1: اجمالي الفاتورة + رصيد الفاتورة المتبقي */}
                    <div className="flex border-b border-black">
                        <div className="w-1/2 flex border-l-2 border-black">
                            <div className="w-1/2 border-l-2 border-black p-2 flex items-center justify-center">{invoiceRemaining.toFixed(1)}</div>
                            <div className="w-1/2 p-2 flex items-center justify-center bg-gray-100">رصيد الفاتوره المتبقي</div>
                        </div>
                        <div className="w-1/2 flex">
                            <div className="w-1/2 border-l-2 border-black p-2 flex items-center justify-center">{totalAmount.toFixed(1)}</div>
                            <div className="w-1/2 p-2 flex items-center justify-center bg-gray-100">اجمالي الفاتوره</div>
                        </div>
                    </div>
                    {/* Row 2: المبلغ المدفوع + الحساب السابق */}
                    <div className="flex border-b border-black">
                        <div className="w-1/2 flex border-l-2 border-black">
                            <div className="w-1/2 border-l-2 border-black p-2 flex items-center justify-center">{prevBal.toLocaleString()}</div>
                            <div className="w-1/2 p-2 flex items-center justify-center bg-gray-100">الحساب السابق</div>
                        </div>
                        <div className="w-1/2 flex">
                            <div className="w-1/2 border-l-2 border-black p-2 flex items-center justify-center">{paidAmount.toFixed(1)}</div>
                            <div className="w-1/2 p-2 flex items-center justify-center bg-gray-100">المبلغ المدفوع</div>
                        </div>
                    </div>
                    {/* Row 3: رصيد العميل الحالي (left half only, right half empty) */}
                    <div className="flex" style={{minHeight: '50px'}}>
                        <div className="w-1/2 flex border-l-2 border-black">
                            <div className="w-1/2 border-l-2 border-black p-2 flex flex-col items-center justify-center">
                                <span className="text-xs font-bold">عليه - مدين</span>
                                <span>{currentTotalBalance.toLocaleString()}</span>
                            </div>
                            <div className="w-1/2 p-2 flex items-center justify-center bg-gray-100">رصيد العميل الحالي</div>
                        </div>
                        <div className="w-1/2"></div>
                    </div>
                </div>
            </div>

        </div>
    )
}

export default PrintableInvoice
