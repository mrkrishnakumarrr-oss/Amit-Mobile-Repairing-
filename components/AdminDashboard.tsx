
import React, { useState, useEffect } from 'react';
import { Appointment, Customer, BusinessInfo, ServiceType } from '../types';
import { 
  getStoredAppointments, saveAppointment, deleteAppointment, updateAppointment,
  getStoredCustomers, saveCustomer, deleteCustomer,
  getStoredBusinessInfo, saveBusinessInfo,
  getAdminPass, setAdminPass
} from '../services/storage';
import { generateMarketingText } from '../services/geminiService';
import { generateInvoicePDF } from '../services/pdfGenerator';
import { Icons } from './Icons';
import { SERVICES_LIST, BUSINESS_DETAILS } from '../constants';

// --- CONSTANTS ---
const TAB_MENU = [
  { id: 'appointments', label: 'Repair Jobs', icon: Icons.Smartphone },
  { id: 'customers', label: 'Customers', icon: Icons.User },
  { id: 'ai-tools', label: 'AI Assistant', icon: Icons.Bot },
  { id: 'settings', label: 'Settings', icon: Icons.Menu },
];

// --- HELPER: ROBUST PRINT FUNCTION ---
const printPDF = (blob: Blob | null, fileName: string) => {
  if (!blob) {
    alert("Error generating PDF. Please try again.");
    return;
  }
  
  // Create Object URL
  const url = URL.createObjectURL(blob);
  
  // Attempt to open in new window (which triggers autoPrint)
  const pdfWindow = window.open(url, '_blank');
  
  if (!pdfWindow || pdfWindow.closed || typeof pdfWindow.closed === 'undefined') {
    // Fallback if popup blocked
    if(confirm("Print popup was blocked by your browser. Download the file instead?")) {
       const link = document.createElement('a');
       link.href = url;
       link.download = fileName;
       document.body.appendChild(link);
       link.click();
       document.body.removeChild(link);
    }
  }

  // Cleanup object URL after a delay
  setTimeout(() => URL.revokeObjectURL(url), 60000);
};

// --- COMPONENTS ---

// 1. REPAIR JOB / APPOINTMENT MANAGER
const AppointmentManager: React.FC<{ onRefresh: () => void }> = ({ onRefresh }) => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Form State
  const initialFormState: Appointment = {
    id: '',
    customerName: '',
    phone: '',
    email: '',
    address: '',
    serviceType: ServiceType.MOBILE_REPAIR,
    deviceBrand: '',
    deviceModel: '',
    imeiOrSerial: '',
    accessories: '',
    description: '',
    estimatedCost: 0,
    advanceAmount: 0,
    paymentMode: 'Cash',
    date: new Date().toISOString().split('T')[0],
    time: new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' }),
    status: 'Pending',
    paymentStatus: 'Unpaid',
    createdAt: 0,
    images: []
  };

  const [form, setForm] = useState<Appointment>(initialFormState);
  const [isNewCustomer, setIsNewCustomer] = useState(true);

  const loadData = () => {
    setAppointments(getStoredAppointments());
    setCustomers(getStoredCustomers());
  };

  useEffect(() => { loadData(); }, []);

  // Filter appointments
  const filteredAppts = appointments.filter(a => 
    a.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.phone.includes(searchTerm) ||
    a.id.includes(searchTerm)
  );

  const handleCustomerSearch = (phone: string) => {
    const found = customers.find(c => c.phone === phone);
    if (found) {
      setForm(prev => ({
        ...prev,
        customerId: found.id,
        customerName: found.firstName + ' ' + found.lastName,
        phone: found.phone,
        email: found.email,
        address: found.address
      }));
      setIsNewCustomer(false);
    } else {
      setIsNewCustomer(true);
    }
  };

  // --- ACTION HANDLERS ---

  const handleSaveOnly = () => {
    if(!form.customerName || !form.phone) { alert("Customer Name and Phone required"); return; }
    
    const timestamp = Date.now();
    
    // 1. Handle Customer
    let customerId = form.customerId;
    if (isNewCustomer) {
      customerId = timestamp.toString();
      const newCustomer: Customer = {
        id: customerId,
        firstName: form.customerName.split(' ')[0],
        lastName: form.customerName.split(' ').slice(1).join(' '),
        phone: form.phone,
        email: form.email,
        address: form.address,
        createdAt: timestamp,
        totalVisits: 1
      };
      saveCustomer(newCustomer);
    }

    // 2. Handle Appointment
    const newAppt: Appointment = {
      ...form,
      id: form.id || `JOB-${Math.floor(Math.random() * 10000)}`,
      customerId: customerId,
      createdAt: form.createdAt || timestamp
    };

    if (form.id) {
      updateAppointment(newAppt);
    } else {
      saveAppointment(newAppt);
    }
    
    setShowModal(false);
    setForm(initialFormState);
    loadData();
  };

  const handleSendWhatsApp = (appt: Appointment) => {
    const msg = `Namaste ${appt.customerName}, your device (${appt.deviceModel}) status is: ${appt.status}. Job ID: ${appt.id}. Total: Rs.${appt.estimatedCost}. - Amit Mobile`;
    const waLink = `https://wa.me/91${appt.phone}?text=${encodeURIComponent(msg)}`;
    window.open(waLink, '_blank');
  };

  const handlePrintJobSlip = (appt: Appointment) => {
    // Job Slip (Intake Receipt)
    const businessInfo = getStoredBusinessInfo();
    const bill = {
      id: appt.id,
      customerName: appt.customerName,
      customerPhone: appt.phone,
      customerAddress: appt.address,
      date: appt.date,
      items: [{
        description: `Job Intake: ${appt.deviceBrand} ${appt.deviceModel}`,
        qty: 1,
        unitPrice: appt.estimatedCost || 0, 
        total: appt.estimatedCost || 0,
        taxRate: 0
      }, {
        description: `Issue: ${appt.description}`,
        qty: 1,
        unitPrice: 0,
        total: 0,
        taxRate: 0
      }],
      subTotal: appt.estimatedCost || 0,
      totalCgst: 0,
      totalSgst: 0,
      totalIgst: 0,
      roundOff: 0,
      discount: 0,
      grandTotal: appt.estimatedCost || 0,
      paymentMode: appt.paymentMode || 'Pending'
    };
    
    // Passing title "JOB SHEET"
    const { blob, fileName } = generateInvoicePDF(bill, businessInfo, "Terms: Estimate only. Please bring this slip for delivery.", "JOB SHEET");
    printPDF(blob, fileName);
  };

  const handleEdit = (appt: Appointment) => {
    setForm(appt);
    setShowModal(true);
    setIsNewCustomer(false);
  };

  const handleDelete = (id: string) => {
    if(confirm("Delete this job permanently?")) {
      deleteAppointment(id);
      loadData();
    }
  };

  const handleCompleteAndBill = (appt: Appointment) => {
    // 1. Confirm completion
    let finalCost = appt.estimatedCost;
    
    if(!finalCost) {
       const priceStr = prompt("Final Repair Cost (Rs)?", "0");
       if(priceStr) finalCost = parseInt(priceStr);
    }

    // Generate Final Tax Invoice
    const bill = {
      id: `INV-${appt.id.replace('JOB-', '')}`,
      customerName: appt.customerName,
      customerPhone: appt.phone,
      customerAddress: appt.address,
      date: new Date().toISOString().split('T')[0],
      items: [{
        description: `Repair Service: ${appt.deviceBrand} ${appt.deviceModel}`,
        qty: 1,
        unitPrice: finalCost,
        total: finalCost,
        taxRate: 0
      }, {
        description: `Work: ${appt.description}`,
        qty: 1,
        unitPrice: 0,
        total: 0,
        taxRate: 0
      }],
      subTotal: finalCost,
      totalCgst: 0,
      totalSgst: 0,
      totalIgst: 0,
      roundOff: 0,
      discount: 0,
      grandTotal: finalCost,
      paymentMode: appt.paymentMode || 'Cash'
    };
    
    const businessInfo = getStoredBusinessInfo();
    const { blob, fileName } = generateInvoicePDF(bill, businessInfo, "Warranty 30 days on touch/display only. No warranty on liquid damage.", "TAX INVOICE");
    printPDF(blob, fileName);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm h-full flex flex-col p-6">
       <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Repair Jobs</h2>
            <p className="text-gray-500 text-sm">Manage jobs, print receipts, and billing.</p>
          </div>
          <div className="flex gap-4">
             <input 
               placeholder="Search Name / Phone..." 
               className="border-2 border-gray-200 p-3 rounded-lg w-64 focus:border-black outline-none"
               value={searchTerm}
               onChange={e => setSearchTerm(e.target.value)}
             />
             <button onClick={() => { setForm(initialFormState); setShowModal(true); }} className="bg-black text-white px-6 py-3 rounded-lg font-bold hover:bg-gray-800 shadow-lg flex items-center gap-2">
               <Icons.Smartphone size={18} /> New Job
             </button>
          </div>
       </div>

       <div className="flex-1 overflow-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-100 text-gray-600 uppercase text-xs sticky top-0 z-10">
              <tr>
                <th className="p-4">Status</th>
                <th className="p-4">Job ID</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Device Info</th>
                <th className="p-4">Cost / Mode</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredAppts.length === 0 && (
                 <tr><td colSpan={6} className="p-8 text-center text-gray-400 italic">No jobs found.</td></tr>
              )}
              {filteredAppts.map(appt => (
                <tr key={appt.id} className="hover:bg-gray-50 transition-colors group">
                   <td className="p-4">
                      <span className={`px-2 py-1 rounded text-xs font-bold uppercase tracking-wide border
                        ${appt.status === 'Completed' ? 'bg-green-100 text-green-800 border-green-200' : 
                          appt.status === 'Pending' ? 'bg-yellow-100 text-yellow-800 border-yellow-200' : 
                          appt.status === 'Approved' ? 'bg-blue-100 text-blue-800 border-blue-200' : 
                          appt.status === 'Repairing' ? 'bg-orange-100 text-orange-800 border-orange-200' : 
                          'bg-gray-100 text-gray-800 border-gray-200'}`}>
                         {appt.status}
                      </span>
                   </td>
                   <td className="p-4 text-sm">
                      <div className="font-bold text-blue-600">{appt.id}</div>
                      <div className="text-gray-500 text-xs">{appt.date}</div>
                   </td>
                   <td className="p-4">
                     <div className="font-bold text-gray-900">{appt.customerName}</div>
                     <div className="text-xs text-gray-500">{appt.phone}</div>
                   </td>
                   <td className="p-4 text-sm">
                      <div className="font-bold">{appt.deviceBrand} {appt.deviceModel}</div>
                      <div className="text-gray-500 truncate max-w-[150px]" title={appt.description}>{appt.description}</div>
                   </td>
                   <td className="p-4">
                      <div className="font-mono font-bold">₹{appt.estimatedCost}</div>
                      <div className="text-xs text-gray-500 font-bold bg-gray-200 px-1 rounded inline-block">{appt.paymentMode}</div>
                   </td>
                   <td className="p-4 text-right flex justify-end gap-2">
                      <button onClick={() => handleSendWhatsApp(appt)} title="Send WhatsApp" className="text-green-600 hover:bg-green-50 p-2 rounded border border-transparent hover:border-green-200"><Icons.MessageCircle size={18}/></button>
                      {appt.status === 'Completed' && (
                          <button onClick={() => handleCompleteAndBill(appt)} title="Print Invoice" className="text-blue-600 hover:bg-blue-50 p-2 rounded border border-transparent hover:border-blue-200"><Icons.Printer size={18} /></button>
                      )}
                      <button onClick={() => handleEdit(appt)} title="View/Edit" className="text-gray-600 hover:bg-gray-100 p-2 rounded border border-transparent hover:border-gray-200"><Icons.User size={18}/></button>
                   </td>
                </tr>
              ))}
            </tbody>
          </table>
       </div>

       {/* ADD / EDIT MODAL */}
       {showModal && (
         <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4 overflow-y-auto">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-5xl p-0 animate-[fadeIn_0.2s] my-8 border-2 border-gray-800 flex flex-col max-h-[90vh]">
               
               {/* Modal Header */}
               <div className="flex justify-between items-center p-6 border-b bg-gray-50 rounded-t-xl">
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900">
                       {form.id ? 'Edit Repair Job' : 'New Repair Job'}
                    </h3>
                    <p className="text-sm text-gray-500">Fill in the details below to create a job card.</p>
                  </div>
                  <button onClick={() => setShowModal(false)} className="bg-white border border-gray-300 p-2 rounded hover:bg-gray-100"><Icons.X /></button>
               </div>

               <div className="p-6 overflow-y-auto">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* LEFT COLUMN: CUSTOMER */}
                    <div className="space-y-6">
                       <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                         <h4 className="font-bold text-blue-800 mb-4 flex items-center gap-2"><Icons.User size={18}/> Customer Details</h4>
                         <div className="space-y-3">
                           <div>
                              <label className="text-xs font-bold text-gray-500 uppercase">Phone (Search)</label>
                              <input 
                                 className="w-full border border-gray-300 p-2 rounded focus:border-blue-500 outline-none"
                                 value={form.phone}
                                 onChange={e => {
                                    setForm({...form, phone: e.target.value});
                                    if(e.target.value.length >= 10) handleCustomerSearch(e.target.value);
                                 }}
                                 placeholder="99xxxxxxxx"
                              />
                           </div>
                           <div>
                              <label className="text-xs font-bold text-gray-500 uppercase">Full Name</label>
                              <input 
                                 className="w-full border border-gray-300 p-2 rounded focus:border-blue-500 outline-none"
                                 value={form.customerName}
                                 onChange={e => setForm({...form, customerName: e.target.value})}
                                 placeholder="Customer Name"
                              />
                           </div>
                           <div>
                              <label className="text-xs font-bold text-gray-500 uppercase">Address</label>
                              <textarea 
                                 className="w-full border border-gray-300 p-2 rounded focus:border-blue-500 outline-none h-20 resize-none"
                                 value={form.address || ''}
                                 onChange={e => setForm({...form, address: e.target.value})}
                                 placeholder="Customer Address"
                              ></textarea>
                           </div>
                         </div>
                       </div>
                    </div>

                    {/* RIGHT COLUMN: DEVICE & BILLING */}
                    <div className="space-y-6">
                       <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                         <h4 className="font-bold text-gray-800 mb-4 flex items-center gap-2"><Icons.Smartphone size={18}/> Device Info</h4>
                         <div className="grid grid-cols-2 gap-3 mb-3">
                            <div>
                               <label className="text-xs font-bold text-gray-500 uppercase">Brand</label>
                               <input 
                                 list="brands"
                                 className="w-full border border-gray-300 p-2 rounded focus:border-black outline-none"
                                 value={form.deviceBrand}
                                 onChange={e => setForm({...form, deviceBrand: e.target.value})}
                                 placeholder="e.g Samsung"
                               />
                               <datalist id="brands">
                                 <option value="Samsung"/><option value="Apple"/><option value="Vivo"/><option value="Oppo"/><option value="Xiaomi"/>
                               </datalist>
                            </div>
                            <div>
                               <label className="text-xs font-bold text-gray-500 uppercase">Model</label>
                               <input 
                                  className="w-full border border-gray-300 p-2 rounded focus:border-black outline-none"
                                  value={form.deviceModel}
                                  onChange={e => setForm({...form, deviceModel: e.target.value})}
                                  placeholder="e.g. M31"
                               />
                            </div>
                         </div>
                         <div>
                            <label className="text-xs font-bold text-gray-500 uppercase">Problem</label>
                            <textarea 
                               className="w-full border border-gray-300 p-2 rounded focus:border-black outline-none h-20 resize-none"
                               value={form.description}
                               onChange={e => setForm({...form, description: e.target.value})}
                               placeholder="Describe the issue..."
                            ></textarea>
                         </div>
                       </div>

                       {/* BILLING SECTION */}
                       <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                          <h4 className="font-bold text-yellow-900 mb-4 flex items-center gap-2">Billing & Payment</h4>
                          <div className="grid grid-cols-2 gap-4 mb-4">
                             <div>
                                <label className="text-xs font-bold text-gray-600 uppercase">Cost (Rs)</label>
                                <input 
                                   type="number"
                                   className="w-full border-2 border-yellow-300 p-2 rounded font-bold text-xl outline-none"
                                   value={form.estimatedCost === 0 ? '' : form.estimatedCost}
                                   onChange={e => setForm({...form, estimatedCost: Number(e.target.value)})}
                                   placeholder="0"
                                />
                             </div>
                             <div>
                                <label className="text-xs font-bold text-gray-600 uppercase">Advance</label>
                                <input 
                                   type="number"
                                   className="w-full border border-gray-300 p-2 rounded outline-none"
                                   value={form.advanceAmount === 0 ? '' : form.advanceAmount}
                                   onChange={e => setForm({...form, advanceAmount: Number(e.target.value)})}
                                   placeholder="Paid"
                                />
                             </div>
                          </div>
                          
                          <div>
                             <label className="text-xs font-bold text-gray-600 uppercase block mb-2">Payment Mode</label>
                             <div className="flex gap-4">
                                <label className={`flex-1 flex items-center justify-center gap-2 cursor-pointer px-4 py-3 rounded border shadow-sm transition-all
                                    ${form.paymentMode === 'Cash' ? 'bg-black text-white border-black' : 'bg-white text-gray-700 hover:border-gray-400'}`}>
                                   <input type="radio" className="hidden" name="pmode" checked={form.paymentMode === 'Cash'} onChange={() => setForm({...form, paymentMode: 'Cash'})} />
                                   <span className="font-bold">Cash</span>
                                </label>
                                <label className={`flex-1 flex items-center justify-center gap-2 cursor-pointer px-4 py-3 rounded border shadow-sm transition-all
                                    ${form.paymentMode === 'Online / UPI' ? 'bg-black text-white border-black' : 'bg-white text-gray-700 hover:border-gray-400'}`}>
                                   <input type="radio" className="hidden" name="pmode" checked={form.paymentMode === 'Online / UPI'} onChange={() => setForm({...form, paymentMode: 'Online / UPI'})} />
                                   <span className="font-bold">Online / UPI</span>
                                </label>
                             </div>
                          </div>
                       </div>
                    </div>
                 </div>

                 {/* STATUS BAR */}
                 <div className="mt-6 pt-6 border-t">
                    <label className="text-xs font-bold text-gray-500 uppercase block mb-2">Set Status</label>
                    <div className="flex flex-wrap gap-2">
                       {['Pending', 'Approved', 'Repairing', 'Completed', 'Delivered'].map(s => (
                          <button 
                             key={s}
                             onClick={() => setForm({...form, status: s as any})}
                             className={`px-4 py-2 rounded-full text-sm font-bold transition-all border
                                ${form.status === s 
                                   ? 'bg-black text-white border-black shadow-md scale-105' 
                                   : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'}`}
                          >
                             {s}
                          </button>
                       ))}
                    </div>
                 </div>
               </div>

               {/* ACTIONS FOOTER */}
               <div className="p-6 border-t bg-gray-50 rounded-b-xl flex flex-col md:flex-row justify-between items-center gap-4">
                  <button onClick={() => setShowModal(false)} className="px-6 py-3 rounded font-bold text-gray-500 hover:bg-gray-200 w-full md:w-auto">
                     Close
                  </button>
                  
                  <div className="flex flex-wrap justify-end gap-3 w-full md:w-auto">
                     {form.id && (
                       <>
                          <button onClick={() => handleSendWhatsApp(form)} className="px-4 py-3 rounded border-2 border-green-500 text-green-700 font-bold hover:bg-green-50 flex items-center gap-2">
                             <Icons.MessageCircle size={18}/> WhatsApp
                          </button>

                          <button onClick={() => handlePrintJobSlip(form)} className="px-4 py-3 rounded border-2 border-gray-300 font-bold hover:bg-white hover:border-black flex items-center gap-2">
                             <Icons.Printer size={18}/> Print Job Slip
                          </button>

                          {form.status === 'Completed' && (
                             <button onClick={() => handleCompleteAndBill(form)} className="px-4 py-3 rounded border-2 border-blue-600 text-blue-600 font-bold hover:bg-blue-50 flex items-center gap-2">
                                <Icons.Printer size={18}/> Print Invoice
                             </button>
                          )}
                       </>
                     )}
                     
                     <button onClick={handleSaveOnly} className="px-8 py-3 rounded bg-black text-white font-bold shadow-lg hover:bg-gray-800 hover:-translate-y-1 transition-all flex items-center gap-2">
                        <Icons.FileHeart size={18}/> {form.id ? 'Save Changes' : 'Create Job'}
                     </button>
                  </div>
               </div>
            </div>
         </div>
       )}
    </div>
  );
};

// 2. CUSTOMER MANAGER (Simple View)
const CustomerManager: React.FC<{ onRefresh: () => void }> = ({ onRefresh }) => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState('');

  useEffect(() => { setCustomers(getStoredCustomers()); }, []);

  const filtered = customers.filter(c => 
    c.firstName.toLowerCase().includes(search.toLowerCase()) || 
    c.phone.includes(search)
  );

  const handleDelete = (id: string) => {
    if(confirm("Delete customer?")) {
       deleteCustomer(id);
       setCustomers(getStoredCustomers());
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm h-full flex flex-col p-6">
       <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Customer Database</h2>
          <input 
            placeholder="Search customers..." 
            className="border-2 border-gray-200 p-2 rounded-lg w-64 focus:border-black outline-none"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
       </div>
       <div className="flex-1 overflow-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-100 sticky top-0">
              <tr>
                 <th className="p-3">Name</th>
                 <th className="p-3">Phone</th>
                 <th className="p-3">Address</th>
                 <th className="p-3">Visits</th>
                 <th className="p-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
               {filtered.map(c => (
                  <tr key={c.id} className="border-b hover:bg-gray-50">
                     <td className="p-3 font-bold">{c.firstName} {c.lastName}</td>
                     <td className="p-3">{c.phone}</td>
                     <td className="p-3 text-sm text-gray-500">{c.address}</td>
                     <td className="p-3">{c.totalVisits}</td>
                     <td className="p-3 text-right">
                        <button onClick={() => handleDelete(c.id)} className="text-red-500 text-sm font-bold">Delete</button>
                     </td>
                  </tr>
               ))}
            </tbody>
          </table>
       </div>
    </div>
  );
};

// 3. AI ASSISTANT
const AIAssistant: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    if (!prompt) return;
    setLoading(true);
    setResult('');
    const text = await generateMarketingText(prompt);
    setResult(text);
    setLoading(false);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm h-full p-8">
       <h2 className="text-2xl font-bold text-gray-800 mb-2 flex items-center gap-2"><Icons.Bot className="text-yellow-500"/> AI Marketing Assistant</h2>
       <p className="text-gray-500 mb-8">Generate social media posts, offer messages, or replies instantly.</p>
       
       <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
             <label className="block font-bold mb-2">What do you want to write about?</label>
             <textarea 
                className="w-full h-40 border-2 border-gray-200 rounded-lg p-4 focus:border-black outline-none text-lg"
                placeholder="e.g. Write a Diwali offer message for mobile repair with 20% off..."
                value={prompt}
                onChange={e => setPrompt(e.target.value)}
             ></textarea>
             <button 
                onClick={handleGenerate}
                disabled={loading}
                className="mt-4 bg-yellow-400 text-black font-bold px-8 py-3 rounded-lg border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-y-1 hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all"
             >
                {loading ? 'Thinking...' : 'Generate Text'}
             </button>
          </div>
          
          <div className="bg-gray-50 rounded-lg border-2 border-gray-100 p-6 relative">
             <label className="block font-bold text-gray-400 uppercase text-xs mb-2">AI Output</label>
             {result ? (
                <div className="prose">
                   <p className="whitespace-pre-wrap text-lg leading-relaxed">{result}</p>
                   <button onClick={() => navigator.clipboard.writeText(result)} className="absolute top-4 right-4 text-blue-600 text-sm font-bold">Copy</button>
                </div>
             ) : (
                <div className="h-full flex items-center justify-center text-gray-400 italic">
                   Result will appear here...
                </div>
             )}
          </div>
       </div>
    </div>
  );
};

// 4. SETTINGS MODULE
const SettingsModule: React.FC<any> = () => {
  const [biz, setBiz] = useState<BusinessInfo>(getStoredBusinessInfo());
  const [passForm, setPassForm] = useState({ new: '', confirm: '' });
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  
  const save = () => {
    saveBusinessInfo(biz);
    alert("Settings Saved!");
  };

  const handlePasswordChange = () => {
      setMessage(null);
      if (!passForm.new || passForm.new.length < 3) {
           setMessage({ text: "Password too short (min 3 chars).", type: 'error' });
           return;
      }
      if (passForm.new !== passForm.confirm) {
          setMessage({ text: "New passwords do not match.", type: 'error' });
          return;
      }
      setAdminPass(passForm.new);
      setMessage({ text: "aapka password saflta purawak chang hogya hai", type: 'success' });
      setPassForm({ new: '', confirm: '' });

      // Clear success message after 5 seconds
      setTimeout(() => setMessage(null), 5000);
  };

  return (
     <div className="max-w-3xl bg-white p-8 rounded shadow mx-auto overflow-y-auto h-full">
        <h2 className="text-2xl font-bold mb-6">Business Settings</h2>
        
        <div className="grid grid-cols-2 gap-4 mb-6">
           <div><label className="text-xs font-bold">Legal Name</label><input className="w-full border p-2 rounded" value={biz.legalName} onChange={e => setBiz({...biz, legalName: e.target.value})} /></div>
           <div><label className="text-xs font-bold">Short Name</label><input className="w-full border p-2 rounded" value={biz.shortName} onChange={e => setBiz({...biz, shortName: e.target.value})} /></div>
           <div><label className="text-xs font-bold">Phone</label><input className="w-full border p-2 rounded" value={biz.phone} onChange={e => setBiz({...biz, phone: e.target.value})} /></div>
           <div><label className="text-xs font-bold">Email</label><input className="w-full border p-2 rounded" value={biz.email} onChange={e => setBiz({...biz, email: e.target.value})} /></div>
           <div><label className="text-xs font-bold">UPI ID</label><input className="w-full border p-2 rounded" value={biz.upiId || ''} onChange={e => setBiz({...biz, upiId: e.target.value})} /></div>
        </div>
        
        <label className="text-xs font-bold">Address</label>
        <textarea className="w-full border p-2 rounded mb-6" value={biz.address} onChange={e => setBiz({...biz, address: e.target.value})}></textarea>

        <label className="text-xs font-bold">Bank Details</label>
        <div className="grid grid-cols-3 gap-2 mb-6">
           <input className="border p-2 rounded" placeholder="Bank Name" value={biz.bankName || ''} onChange={e => setBiz({...biz, bankName: e.target.value})} />
           <input className="border p-2 rounded" placeholder="Account No" value={biz.accountNo || ''} onChange={e => setBiz({...biz, accountNo: e.target.value})} />
           <input className="border p-2 rounded" placeholder="IFSC" value={biz.ifsc || ''} onChange={e => setBiz({...biz, ifsc: e.target.value})} />
        </div>
        
        <button onClick={save} className="bg-blue-600 text-white px-6 py-3 rounded font-bold mb-12">Save Settings</button>

        {/* NEW PASSWORD SECTION */}
        <div className="border-t pt-8 mt-8">
            <h2 className="text-xl font-bold mb-6 text-red-600 flex items-center gap-2">
                <Icons.User size={24}/> Admin Security
            </h2>
            <div className="bg-red-50 p-6 rounded-xl border border-red-100">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
                    <div>
                        <label className="text-xs font-bold text-gray-600 uppercase block mb-1">New Password</label>
                        <input 
                            type="password" 
                            className="w-full border border-red-200 p-2 rounded bg-white"
                            value={passForm.new}
                            onChange={e => setPassForm({...passForm, new: e.target.value})}
                        />
                    </div>
                    <div>
                        <label className="text-xs font-bold text-gray-600 uppercase block mb-1">Confirm Password</label>
                        <input 
                            type="password" 
                            className="w-full border border-red-200 p-2 rounded bg-white"
                            value={passForm.confirm}
                            onChange={e => setPassForm({...passForm, confirm: e.target.value})}
                        />
                    </div>
                </div>
                
                <div className="mt-6 flex items-center justify-between">
                    <div className="flex-1 mr-4">
                        {message && (
                           <div className={`font-bold text-sm p-2 rounded ${message.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                               {message.type === 'success' ? <Icons.FileHeart className="inline mr-1" size={16}/> : null}
                               {message.text}
                           </div>
                        )}
                    </div>
                    <button onClick={handlePasswordChange} className="bg-red-600 text-white px-6 py-2 rounded font-bold hover:bg-red-700 transition-colors shadow-sm">
                        Change Password
                    </button>
                </div>
            </div>
        </div>
     </div>
  );
};

// --- MAIN DASHBOARD COMPONENT ---
export const AdminDashboard: React.FC<{ onLogout: () => void }> = ({ onLogout }) => {
  const [activeTab, setActiveTab] = useState('appointments');

  return (
    <div className="flex h-screen bg-gray-100 font-sans text-gray-800 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-gray-900 text-white flex flex-col shadow-2xl z-20">
        <div className="p-6 border-b border-gray-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-yellow-400 rounded-lg flex items-center justify-center text-black font-bold text-xl">A</div>
            <div>
              <h2 className="font-bold text-lg leading-none">Amit Mobile</h2>
              <p className="text-xs text-gray-400 mt-1">Admin Panel</p>
            </div>
          </div>
        </div>
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {TAB_MENU.map(tab => (
            <button 
              key={tab.id} 
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200
                ${activeTab === tab.id 
                  ? 'bg-yellow-400 text-black font-bold shadow-[4px_0px_0px_0px_rgba(255,255,255,0.5)_inset]' 
                  : 'text-gray-300 hover:bg-gray-800 hover:text-white'}`}
            >
              <tab.icon size={18} />
              <span>{tab.label}</span>
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-gray-800">
          <button onClick={onLogout} className="w-full flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 py-2 rounded text-sm font-bold">
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-hidden flex flex-col relative">
        <header className="bg-white h-16 border-b flex items-center justify-between px-8 shadow-sm z-10">
           <h1 className="text-2xl font-bold text-gray-800 capitalize">{TAB_MENU.find(t => t.id === activeTab)?.label}</h1>
           <div className="text-sm text-gray-500 font-mono">{new Date().toDateString()}</div>
        </header>

        <div className="flex-1 overflow-auto p-6">
          {activeTab === 'appointments' && <AppointmentManager onRefresh={() => {}} />}
          {activeTab === 'customers' && <CustomerManager onRefresh={() => {}} />}
          {activeTab === 'ai-tools' && <AIAssistant />}
          {activeTab === 'settings' && <SettingsModule />}
        </div>
      </main>
    </div>
  );
};
