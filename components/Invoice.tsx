
import React from 'react';
import { Bill, BusinessInfo } from '../types';

interface InvoiceProps {
  bill: Bill;
  businessInfo: BusinessInfo;
}

// This is a simple React representation for Print Preview
// It mimics the PDF layout
export const InvoiceTemplate: React.FC<InvoiceProps> = ({ bill, businessInfo }) => {
  return (
    <div className="bg-white text-black w-[210mm] h-[297mm] p-10 border shadow-lg mx-auto text-sm font-sans relative">
      {/* Header */}
      <div className="text-center border-b-2 border-black pb-4 mb-4">
         <h1 className="text-2xl font-bold uppercase">{businessInfo.legalName}</h1>
         <p>{businessInfo.address}</p>
         <p>Phone: {businessInfo.phone} | Email: {businessInfo.email}</p>
         {businessInfo.gstin && <p>GSTIN: {businessInfo.gstin}</p>}
      </div>

      {/* Meta */}
      <div className="flex justify-between mb-4">
         <div className="w-1/2">
            <h3 className="font-bold bg-gray-100 p-1">Bill To:</h3>
            <p className="font-bold">{bill.customerName}</p>
            <p>{bill.customerAddress}</p>
            <p>Ph: {bill.customerPhone}</p>
            {bill.customerGstin && <p>GSTIN: {bill.customerGstin}</p>}
         </div>
         <div className="w-1/3 text-right">
            <div className="flex justify-between"><span className="font-bold">Invoice No:</span> <span>{bill.id}</span></div>
            <div className="flex justify-between"><span className="font-bold">Date:</span> <span>{bill.date}</span></div>
            <div className="flex justify-between"><span className="font-bold">Mode:</span> <span>{bill.paymentMode}</span></div>
         </div>
      </div>

      {/* Table */}
      <table className="w-full border-collapse border border-black mb-6">
         <thead className="bg-gray-200">
            <tr>
               <th className="border border-black p-2">SI</th>
               <th className="border border-black p-2 text-left">Description</th>
               <th className="border border-black p-2">HSN</th>
               <th className="border border-black p-2">Qty</th>
               <th className="border border-black p-2 text-right">Price</th>
               <th className="border border-black p-2 text-right">Total</th>
            </tr>
         </thead>
         <tbody>
            {bill.items.map((item, i) => (
               <tr key={i}>
                  <td className="border border-black p-2 text-center">{i+1}</td>
                  <td className="border border-black p-2">{item.description}</td>
                  <td className="border border-black p-2 text-center">{item.hsn || '-'}</td>
                  <td className="border border-black p-2 text-center">{item.qty}</td>
                  <td className="border border-black p-2 text-right">{item.unitPrice.toFixed(2)}</td>
                  <td className="border border-black p-2 text-right">{item.total.toFixed(2)}</td>
               </tr>
            ))}
         </tbody>
      </table>

      {/* Totals */}
      <div className="flex justify-end">
         <div className="w-1/3">
            <div className="flex justify-between mb-1"><span>Sub Total:</span> <span>{bill.subTotal.toFixed(2)}</span></div>
            <div className="flex justify-between mb-1"><span>Tax:</span> <span>{(bill.totalCgst + bill.totalSgst + bill.totalIgst).toFixed(2)}</span></div>
            {bill.discount > 0 && <div className="flex justify-between mb-1"><span>Discount:</span> <span>-{bill.discount.toFixed(2)}</span></div>}
            <div className="flex justify-between font-bold text-lg border-t border-black pt-2"><span>Grand Total:</span> <span>₹{bill.grandTotal.toFixed(2)}</span></div>
         </div>
      </div>

      {/* Footer */}
      <div className="absolute bottom-10 left-10 right-10">
         <div className="flex justify-between items-end">
            <div className="text-xs">
               <p className="font-bold">Terms & Conditions:</p>
               <p>1. Goods once sold will not be taken back.</p>
               <p>2. Warranty as per company policy.</p>
            </div>
            <div className="text-center">
               <p className="font-bold">For {businessInfo.shortName}</p>
               <div className="h-10"></div>
               <p>Authorized Signatory</p>
            </div>
         </div>
      </div>
    </div>
  );
};