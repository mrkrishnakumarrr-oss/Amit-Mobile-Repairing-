
import { Bill, BusinessInfo } from '../types';

declare const window: any;

const numberToWords = (num: number): string => {
  const a = ['','one ','two ','three ','four ', 'five ','six ','seven ','eight ','nine ','ten ','eleven ','twelve ','thirteen ','fourteen ','fifteen ','sixteen ','seventeen ','eighteen ','nineteen '];
  const b = ['', '', 'twenty','thirty','forty','fifty', 'sixty','seventy','eighty','ninety'];

  if ((num = num.toString() as any).length > 9) return 'overflow';
  const n: any = ('000000000' + num).substr(-9).match(/^(\d{2})(\d{2})(\d{2})(\d{1})(\d{2})$/);
  if (!n) return '';
  
  let str = '';
  str += (n[1] != 0) ? (a[Number(n[1])] || b[n[1][0]] + ' ' + a[n[1][1]]) + 'crore ' : '';
  str += (n[2] != 0) ? (a[Number(n[2])] || b[n[2][0]] + ' ' + a[n[2][1]]) + 'lakh ' : '';
  str += (n[3] != 0) ? (a[Number(n[3])] || b[n[3][0]] + ' ' + a[n[3][1]]) + 'thousand ' : '';
  str += (n[4] != 0) ? (a[Number(n[4])] || b[n[4][0]] + ' ' + a[n[4][1]]) + 'hundred ' : '';
  str += (n[5] != 0) ? ((str != '') ? 'and ' : '') + (a[Number(n[5])] || b[n[5][0]] + ' ' + a[n[5][1]]) + 'only ' : '';
  return str.toUpperCase();
};

export const generateInvoicePDF = (bill: Bill, business: BusinessInfo, terms: string, title: string = "TAX INVOICE") => {
  // Safety check for PDF library
  if (!window.jspdf) {
    alert("Printing Library (jsPDF) not loaded. Please check your internet connection and refresh the page.");
    return { blob: null, fileName: 'error.pdf' };
  }

  const { jsPDF } = window.jspdf;
  
  // Explicitly set A4 format and mm units
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = 210;
  const pageHeight = 297;
  const margin = 10;
  let y = 15;

  // --- HEADER ---
  doc.setFontSize(18);
  doc.setFont("helvetica", "bold");
  doc.text(business.legalName, pageWidth / 2, y, { align: 'center' });
  y += 6;
  
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text(`${business.address}`, pageWidth / 2, y, { align: 'center' });
  y += 5;
  doc.text(`Phone: ${business.phone} | Email: ${business.email}`, pageWidth / 2, y, { align: 'center' });
  y += 5;
  if (business.gstin) {
    doc.text(`GSTIN: ${business.gstin}`, pageWidth / 2, y, { align: 'center' });
    y += 5;
  }

  // Line
  doc.setLineWidth(0.5);
  doc.line(margin, y, pageWidth - margin, y);
  y += 8;

  // --- INVOICE TITLE ---
  doc.setFontSize(16);
  doc.setFont("helvetica", "bold");
  // Draw a rounded rectangle box for title
  doc.setFillColor(240, 240, 240);
  doc.roundedRect(pageWidth / 2 - 40, y - 6, 80, 10, 2, 2, 'F');
  doc.text(title, pageWidth / 2, y, { align: 'center' });
  y += 12;

  // --- DETAILS BOX ---
  const boxTop = y;
  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  
  // Left Side (Customer)
  doc.text("BILLED TO:", margin + 2, y);
  doc.setFont("helvetica", "normal");
  y += 5;
  doc.text(bill.customerName, margin + 2, y);
  y += 5;
  if (bill.customerAddress) {
      const addressLines = doc.splitTextToSize(bill.customerAddress, 80);
      doc.text(addressLines, margin + 2, y);
      y += (addressLines.length * 5);
  }
  doc.text(`Mobile: ${bill.customerPhone}`, margin + 2, y);

  // Right Side (Bill Info)
  const rightColX = 130;
  let rightY = boxTop;
  
  doc.setFont("helvetica", "bold");
  doc.text(`${title.includes('JOB') ? 'Job ID' : 'Invoice No'} :`, rightColX, rightY);
  doc.setFont("helvetica", "normal");
  doc.text(bill.id, rightColX + 35, rightY);
  rightY += 6;

  doc.setFont("helvetica", "bold");
  doc.text(`Date :`, rightColX, rightY);
  doc.setFont("helvetica", "normal");
  doc.text(bill.date, rightColX + 35, rightY);
  rightY += 6;

  doc.setFont("helvetica", "bold");
  doc.text(`Payment Mode :`, rightColX, rightY);
  doc.setFont("helvetica", "normal");
  doc.text(bill.paymentMode || '-', rightColX + 35, rightY);
  rightY += 6;
  
  y = Math.max(y, rightY) + 10;

  // --- TABLE ---
  const headers = [["S.No", "Description", "Qty", "Rate", "Amount"]];
  const data = bill.items.map((item, i) => [
    i + 1,
    item.description,
    item.qty,
    item.unitPrice > 0 ? `Rs.${item.unitPrice.toFixed(2)}` : '-',
    item.total > 0 ? `Rs.${item.total.toFixed(2)}` : '-'
  ]);

  // Use autoTable plugin
  if (window.jspdf.plugin && window.jspdf.plugin.autotable) {
    window.jspdf.plugin.autotable(doc, {
      startY: y,
      head: headers,
      body: data,
      theme: 'grid',
      headStyles: { fillColor: [0, 0, 0], textColor: 255, halign: 'center', fontStyle: 'bold' },
      bodyStyles: { textColor: 0 },
      columnStyles: {
        0: { halign: 'center', cellWidth: 15 },
        1: { cellWidth: 100 },
        2: { halign: 'center' },
        3: { halign: 'right' },
        4: { halign: 'right', fontStyle: 'bold' }
      },
      didDrawPage: (data: any) => {
        y = data.cursor.y;
      }
    });
  } else {
    // Fallback if plugin missing
    doc.text("Details:", margin, y);
    y += 10;
    bill.items.forEach(item => {
      doc.text(`${item.description} - Rs.${item.total}`, margin, y);
      y += 5;
    });
  }

  y += 5;

  // --- TOTALS SECTION ---
  const finalY = y;
  const totalBoxX = 110;
  
  // Amounts
  doc.setFontSize(10);
  
  const addTotalRow = (label: string, value: string, isBold = false) => {
    doc.setFont("helvetica", isBold ? "bold" : "normal");
    doc.text(label, totalBoxX, y);
    doc.text(value, pageWidth - margin - 2, y, { align: 'right' });
    y += 6;
  };

  addTotalRow("Sub Total:", `Rs. ${bill.subTotal.toFixed(2)}`);
  if (bill.discount > 0) {
    addTotalRow("Discount:", `- Rs. ${bill.discount.toFixed(2)}`);
  }
  
  // Divider
  doc.setLineWidth(0.3);
  doc.line(totalBoxX - 5, y - 3, pageWidth - margin, y - 3);
  
  doc.setFontSize(12);
  addTotalRow("Grand Total:", `Rs. ${bill.grandTotal.toFixed(2)}`, true);

  // Amount in words (Left side)
  const wordsY = finalY + 5;
  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  doc.text("Amount in Words:", margin, wordsY);
  doc.setFont("helvetica", "normal");
  
  const amountWords = numberToWords(Math.round(bill.grandTotal)) + " Rupees Only";
  const splitWords = doc.splitTextToSize(amountWords, 90);
  doc.text(splitWords, margin, wordsY + 5);

  // Bank Details
  if (business.bankName) {
    const bankY = wordsY + 20;
    doc.setFont("helvetica", "bold");
    doc.text("Bank Details:", margin, bankY);
    doc.setFont("helvetica", "normal");
    doc.text(`Bank: ${business.bankName}`, margin, bankY + 5);
    doc.text(`A/c No: ${business.accountNo}`, margin, bankY + 10);
    doc.text(`IFSC: ${business.ifsc}`, margin, bankY + 15);
    if(business.upiId) doc.text(`UPI ID: ${business.upiId}`, margin, bankY + 20);
  }

  // Footer
  const footerY = pageHeight - 30;
  doc.setLineWidth(0.5);
  doc.line(margin, footerY, pageWidth - margin, footerY);
  
  // Terms
  doc.setFontSize(8);
  doc.setFont("helvetica", "bold");
  doc.text("Terms & Conditions:", margin, footerY + 5);
  doc.setFont("helvetica", "normal");
  const splitTerms = doc.splitTextToSize(terms || "Warranty on replaced parts only.", 120);
  doc.text(splitTerms, margin, footerY + 10);

  // Sign
  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  doc.text(`For ${business.shortName}`, pageWidth - margin, footerY + 10, { align: 'right' });
  doc.setFont("helvetica", "normal");
  doc.text("Authorized Signatory", pageWidth - margin, footerY + 25, { align: 'right' });

  // Trigger Print Logic
  // 'non-conform' is often most robust for auto-print in modern browsers
  try {
    doc.autoPrint({variant: 'non-conform'}); 
  } catch (e) {
    console.log("Auto-print trigger failed, manual print required.");
  }
  
  return { blob: doc.output('blob'), fileName: `${title.includes('JOB') ? 'JOBSLIP' : 'INV'}_${bill.id}.pdf` };
};
