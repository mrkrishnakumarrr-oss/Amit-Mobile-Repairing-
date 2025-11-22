
import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { Icons } from './components/Icons';
import { SERVICES_LIST, BUSINESS_DETAILS, ADMIN_EMAIL, INITIAL_ADMIN_PASS } from './constants';
import { ServiceType, Appointment } from './types';
import { saveAppointment, getAdminPass, setAdminPass } from './services/storage';
import { AdminDashboard } from './components/AdminDashboard';
import { InvoiceTemplate } from './components/Invoice';

// Simple Service Card Component
const ServiceCard: React.FC<{ service: any; onBook: (id: string) => void }> = ({ service, onBook }) => {
  const Icon = Icons[service.icon as keyof typeof Icons] || Icons.Smartphone;
  const isRecharge = service.id === ServiceType.RECHARGE_SIM;

  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border-2 border-black dark:border-gray-600 neu-card transition-all hover:-translate-y-2 h-full flex flex-col group">
      <div className="bg-yellow-400 w-12 h-12 flex items-center justify-center rounded-full border-2 border-black mb-4 flex-shrink-0 group-hover:scale-110 transition-transform">
        <Icon className="text-black" />
      </div>
      <h3 className="text-xl font-bold mb-2 dark:text-white">{service.title}</h3>
      <p className="text-gray-600 dark:text-gray-300 text-sm flex-grow mb-4">{service.desc}</p>
      
      {!isRecharge ? (
        <button 
          onClick={() => onBook(service.id)}
          className="w-full bg-blue-600 text-white border-2 border-black dark:border-gray-900 font-bold py-3 rounded-lg hover:bg-blue-700 transition-all flex items-center justify-center gap-2 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,0.2)] active:shadow-none active:translate-x-[4px] active:translate-y-[4px]"
        >
          Book Appointment <Icons.Calendar size={18} />
        </button>
      ) : (
        <div className="w-full bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-100 font-bold py-2 rounded-md flex items-center justify-center border border-green-200 dark:border-green-800">
          Available In-Store Only
        </div>
      )}
    </div>
  );
};

export default function App() {
  // Simple Router State
  const [page, setPage] = useState('home');
  
  // Auth State
  const [isAdmin, setIsAdmin] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [email, setEmail] = useState(''); // Pre-fill removed
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  
  // Appointment Form State
  const [apptForm, setApptForm] = useState({
    name: '', phone: '', address: '', service: ServiceType.MOBILE_REPAIR, 
    device: '', date: '', time: '', desc: ''
  });
  const [apptStatus, setApptStatus] = useState<'idle' | 'submitting' | 'success'>('idle');

  // Init Admin Password
  useEffect(() => {
    const current = getAdminPass();
    if (!current) {
      setAdminPass(INITIAL_ADMIN_PASS);
    }
  }, []);

  // Automatically set Date and Time when Appointment page opens
  useEffect(() => {
    if (page === 'appointment') {
      const now = new Date();
      const year = now.getFullYear();
      const month = String(now.getMonth() + 1).padStart(2, '0');
      const day = String(now.getDate()).padStart(2, '0');
      const dateStr = `${year}-${month}-${day}`;
      
      const hours = String(now.getHours()).padStart(2, '0');
      const minutes = String(now.getMinutes()).padStart(2, '0');
      const timeStr = `${hours}:${minutes}`;

      setApptForm(prev => ({
        ...prev,
        date: dateStr,
        time: timeStr
      }));
    }
  }, [page]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const currentStoredPass = getAdminPass();
    
    if (email.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
      setLoginError('Access Restricted: Invalid Email Address');
      return;
    }
    
    if (password === currentStoredPass) {
      setIsAdmin(true);
      setShowLogin(false);
      setLoginError('');
      setPage('admin');
    } else {
      setLoginError('Invalid Password');
    }
  };

  const handleForgotPassword = () => {
     // Ensure email matches admin record
     if (email.trim().toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
        const currentPass = getAdminPass() || INITIAL_ADMIN_PASS;
        const mobile = "9919768253"; 
        
        const msg = `*ADMIN RECOVERY*\n\nYour Secret Key is: *${currentPass}*\n\nPlease login with this key.`;
        
        // Construct WhatsApp API Link to send message to Admin's own number (Note to Self or Direct Chat)
        const waLink = `https://wa.me/91${mobile}?text=${encodeURIComponent(msg)}`;
        
        window.open(waLink, '_blank');
     } else {
        alert("Access Denied: The Email ID provided does not match the Admin records.");
     }
  };

  const handlePreBook = (serviceId: string) => {
    setApptForm(prev => ({ ...prev, service: serviceId as ServiceType }));
    setPage('appointment');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBookSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setApptStatus('submitting');

    const newAppt: Appointment = {
      id: Date.now().toString(),
      customerName: apptForm.name,
      phone: apptForm.phone,
      address: apptForm.address,
      serviceType: apptForm.service as ServiceType,
      deviceModel: apptForm.device,
      description: apptForm.desc,
      date: apptForm.date,
      time: apptForm.time,
      status: 'Pending',
      createdAt: Date.now(),
      estimatedCost: 0,
      advanceAmount: 0,
      paymentStatus: 'Unpaid',
      paymentMode: 'Pending'
    };

    // Simulate Network Delay
    setTimeout(() => {
      saveAppointment(newAppt);
      setApptStatus('success');
      
      // Trigger Notifications (Mock)
      console.log("Email sent to admin with payload:", newAppt);
    }, 1000);
  };

  // Render Pages
  const renderContent = () => {
    if (page === 'admin' && isAdmin) {
      return <AdminDashboard onLogout={() => { setIsAdmin(false); setPage('home'); }} />;
    }

    switch (page) {
      case 'home':
        return (
          <div className="space-y-12 pb-12">
            {/* Hero Section */}
            <section className="bg-white dark:bg-gray-900 border-b-4 border-black dark:border-gray-700 py-10 px-4 transition-colors">
              <div className="max-w-5xl mx-auto text-center space-y-6">
                
                {/* Headings */}
                <div>
                   <h1 className="text-4xl md:text-6xl font-extrabold text-blue-600 dark:text-blue-400 leading-none mb-4">
                     Amit Mobile Repairing & <br/>Electronic Centre
                   </h1>
                   <p className="text-xl md:text-2xl font-bold text-gray-800 dark:text-gray-200 max-w-3xl mx-auto leading-relaxed">
                     Your trusted destination for mobile repairs, CCTV installation, and all electronic needs in pandey chak Deoria.
                   </p>
                </div>
                
                {/* Actions */}
                <div className="flex flex-wrap justify-center gap-4 pt-2">
                  <button 
                    onClick={() => setPage('appointment')} 
                    className="bg-yellow-400 text-black border-4 border-black dark:border-gray-600 px-10 py-5 rounded-2xl font-black text-2xl uppercase tracking-wide shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] dark:shadow-[8px_8px_0px_0px_rgba(255,255,255,0.2)] hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:hover:shadow-[4px_4px_0px_0px_rgba(255,255,255,0.2)] hover:translate-x-[4px] hover:translate-y-[4px] transition-all flex items-center gap-3"
                  >
                    Book Appointment <Icons.Calendar className="w-8 h-8" />
                  </button>
                </div>
              </div>
            </section>

            {/* BRAND SLOGAN SECTION (NEW) */}
            <section className="w-full bg-yellow-400 border-y-4 border-black dark:border-gray-700 py-10 px-4 relative overflow-hidden">
              <div className="max-w-5xl mx-auto text-center relative z-10">
                <div className="font-extrabold text-xl md:text-2xl leading-relaxed tracking-tight font-['Outfit'] space-y-4 drop-shadow-[0_1px_0px_rgba(255,255,255,0.5)]">
                  
                  <p className="bg-clip-text text-transparent bg-gradient-to-r from-purple-900 via-red-800 to-blue-900 animate-pulse">
                    “Amit Mobile Repairing & Electronic Centre — जहाँ भरोसा मिलता है बेहतरीन तकनीक के साथ।
                  </p>
                  
                  <p className="text-gray-900 font-bold text-lg md:text-xl">
                    यहाँ हर मोबाइल की समस्या का तेज़, सही और प्रोफेशनल समाधान मिलता है, चाहे स्क्रीन हो, बैटरी, सॉफ़्टवेयर या मदरबोर्ड।
                  </p>
                  
                  <p className="text-blue-900 font-black text-lg md:text-xl uppercase tracking-wide">
                    CCTV Installation, House Wiring, Electronics Repair, Album Designing, Wedding Cards और Flex Printing—सब एक ही छत के नीचे।
                  </p>
                  
                  <p className="text-gray-800 font-bold italic">
                    हमारा लक्ष्य है ग्राहक की समस्या को समझकर उसे सबसे सही सेवा देना।<br/>
                    सही काम, सही समय और सही कीमत—यही हमारा वादा है।
                  </p>
                  
                  <div className="mt-6 inline-block bg-black text-white px-6 py-2 rounded-lg transform -rotate-1 border-2 border-white shadow-xl">
                    Prop. Krishna Vishwakarma — आपकी सेवा में हमेशा तत्पर।”
                  </div>

                </div>
              </div>
            </section>

            {/* Services Section - Added to Home Page */}
            <section className="max-w-7xl mx-auto px-4 mt-8">
               <h2 className="text-3xl font-bold mb-8 text-center dark:text-white">Our Services</h2>
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                 {SERVICES_LIST.map(s => <ServiceCard key={s.id} service={s} onBook={handlePreBook} />)}
               </div>
            </section>

            {/* Map Section */}
            <section className="w-full pt-8">
               <div className="max-w-7xl mx-auto px-4 mb-6 text-center">
                  <h2 className="text-3xl font-bold dark:text-white">Visit Our Store</h2>
               </div>
               <div className="w-full border-y-4 border-black dark:border-gray-700">
                 <iframe 
                     src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3568.4944463661805!2d83.7773053!3d26.5685044!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3993c36dcbfb1d0d%3A0xbae58b20e07b12f3!2sAmit%20Mobile%20Repearing%20%26%20Electronic%20Center!5e0!3m2!1sen!2sin!4v1763785987078!5m2!1sen!2sin"
                     width="100%" 
                     height="300" 
                     style={{border:0, display: 'block'}} 
                     allowFullScreen={true} 
                     loading="lazy" 
                     referrerPolicy="no-referrer-when-downgrade"
                   ></iframe>
               </div>
            </section>
          </div>
        );

      case 'services':
        return (
          <div className="max-w-7xl mx-auto px-4 py-12">
            <h2 className="text-3xl font-bold mb-8 text-center dark:text-white">All Services</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {SERVICES_LIST.map(s => <ServiceCard key={s.id} service={s} onBook={handlePreBook} />)}
            </div>
            <div className="mt-12 text-center">
              <button onClick={() => setPage('appointment')} className="bg-black text-white px-8 py-3 font-bold rounded-lg hover:bg-gray-800 neu-brutal dark:border-gray-600">
                Start a Repair Request
              </button>
            </div>
          </div>
        );

      case 'appointment':
        return (
          <div className="max-w-3xl mx-auto px-4 py-12">
             <div className="bg-white dark:bg-gray-800 p-8 border-2 border-black dark:border-gray-600 shadow-[8px_8px_0px_0px_rgba(0,0,0,0.1)] dark:shadow-[8px_8px_0px_0px_rgba(255,255,255,0.1)] rounded-xl transition-colors">
               <h2 className="text-3xl font-bold mb-6 text-center dark:text-white">Book an Appointment</h2>
               
               {apptStatus === 'success' ? (
                 <div className="text-center py-12">
                   <div className="bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-100 p-4 rounded-lg mb-6 inline-block">
                     <Icons.FileHeart size={48} className="mx-auto mb-2"/>
                     <p className="font-bold">Request Received!</p>
                   </div>
                   <p className="mb-6 dark:text-gray-300">We have sent the details to the shop admin. We will contact you shortly.</p>
                   <div className="flex justify-center gap-4">
                      <button onClick={() => {
                        const now = new Date();
                        const year = now.getFullYear();
                        const month = String(now.getMonth() + 1).padStart(2, '0');
                        const day = String(now.getDate()).padStart(2, '0');
                        const dateStr = `${year}-${month}-${day}`;
                        const hours = String(now.getHours()).padStart(2, '0');
                        const minutes = String(now.getMinutes()).padStart(2, '0');
                        const timeStr = `${hours}:${minutes}`;

                        setApptStatus('idle');
                        setApptForm({
                          name: '', phone: '', address: '', service: ServiceType.MOBILE_REPAIR, 
                          device: '', desc: '',
                          date: dateStr,
                          time: timeStr
                        });
                      }} className="text-blue-600 dark:text-blue-400 font-bold underline">Book Another</button>
                      <a href="https://calendar.google.com" target="_blank" rel="noreferrer" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">Add to Calendar</a>
                   </div>
                 </div>
               ) : (
                 <form onSubmit={handleBookSubmit} className="space-y-6">
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                     <div>
                       <label className="block font-bold mb-2 dark:text-gray-300">Your Name *</label>
                       <input required className="w-full p-3 border-2 border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded focus:border-black dark:focus:border-gray-400 outline-none transition-colors" 
                         value={apptForm.name} onChange={e => setApptForm({...apptForm, name: e.target.value})} />
                     </div>
                     <div>
                       <label className="block font-bold mb-2 dark:text-gray-300">Phone Number *</label>
                       <input required type="tel" className="w-full p-3 border-2 border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded focus:border-black dark:focus:border-gray-400 outline-none transition-colors" 
                         value={apptForm.phone} onChange={e => setApptForm({...apptForm, phone: e.target.value})} />
                     </div>
                   </div>
                   
                   <div>
                      <label className="block font-bold mb-2 dark:text-gray-300">Service Type</label>
                      <select className="w-full p-3 border-2 border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded focus:border-black dark:focus:border-gray-400 outline-none"
                         value={apptForm.service} onChange={e => setApptForm({...apptForm, service: e.target.value as ServiceType})}>
                         {SERVICES_LIST.map(s => <option key={s.id} value={s.id}>{s.title}</option>)}
                      </select>
                   </div>

                   <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block font-bold mb-2 dark:text-gray-300">Date</label>
                        <input required type="date" className="w-full p-3 border-2 border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded focus:border-black dark:focus:border-gray-400 outline-none"
                           value={apptForm.date} onChange={e => setApptForm({...apptForm, date: e.target.value})} />
                      </div>
                      <div>
                        <label className="block font-bold mb-2 dark:text-gray-300">Preferred Time</label>
                        <input required type="time" className="w-full p-3 border-2 border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded focus:border-black dark:focus:border-gray-400 outline-none"
                           value={apptForm.time} onChange={e => setApptForm({...apptForm, time: e.target.value})} />
                      </div>
                   </div>

                   <div>
                      <label className="block font-bold mb-2 dark:text-gray-300">Device Model / Details</label>
                      <input required placeholder="e.g. Samsung M31 Screen" className="w-full p-3 border-2 border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded focus:border-black dark:focus:border-gray-400 outline-none"
                         value={apptForm.device} onChange={e => setApptForm({...apptForm, device: e.target.value})} />
                   </div>

                   <div>
                      <label className="block font-bold mb-2 dark:text-gray-300">Description of Issue</label>
                      <textarea className="w-full p-3 border-2 border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded focus:border-black dark:focus:border-gray-400 outline-none h-32"
                         value={apptForm.desc} onChange={e => setApptForm({...apptForm, desc: e.target.value})} ></textarea>
                   </div>

                   <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded text-sm text-gray-600 dark:text-gray-300">
                     <p className="mb-2"><Icons.Camera size={16} className="inline"/> Upload Photos (Optional)</p>
                     <input type="file" accept="image/*" className="w-full text-gray-500 dark:text-gray-400" />
                   </div>

                   <button type="submit" disabled={apptStatus === 'submitting'} 
                     className="w-full bg-yellow-400 text-black font-bold py-4 rounded-lg border-2 border-black dark:border-gray-500 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,0.2)] active:shadow-none active:translate-x-1 active:translate-y-1 transition-all">
                     {apptStatus === 'submitting' ? 'Sending...' : 'Confirm Booking'}
                   </button>
                 </form>
               )}
             </div>
          </div>
        );

      case 'about':
        return (
           <div className="max-w-4xl mx-auto px-4 py-12">
             <div className="bg-white dark:bg-gray-800 p-8 border-l-8 border-yellow-400 shadow-lg transition-colors">
               <h2 className="text-4xl font-bold mb-6 dark:text-white">About Us</h2>
               <p className="text-lg text-gray-700 dark:text-gray-300 mb-6 leading-relaxed">
                 Welcome to <strong>Amit Mobile Repairing & Electronic Centre</strong>. Located at the heart of Deoria at Pandey Chak Chourha, we have been serving the community with dedication and technical expertise.
               </p>
               <p className="text-lg text-gray-700 dark:text-gray-300 mb-6 leading-relaxed">
                 Under the proprietorship of <strong>{BUSINESS_DETAILS.owner}</strong>, we specialize in complex motherboard repairs, water damage recovery, and high-quality electronic installations including CCTV.
               </p>
               <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
                 <div className="bg-blue-50 dark:bg-blue-900/30 p-4 rounded border border-blue-100 dark:border-blue-800 text-center">
                   <h3 className="font-bold text-blue-800 dark:text-blue-300 text-xl mb-2">5000+</h3>
                   <p className="text-sm text-blue-600 dark:text-blue-400">Repairs Completed</p>
                 </div>
                 <div className="bg-green-50 dark:bg-green-900/30 p-4 rounded border border-green-100 dark:border-green-800 text-center">
                   <h3 className="font-bold text-green-800 dark:text-green-300 text-xl mb-2">100%</h3>
                   <p className="text-sm text-green-600 dark:text-green-400">Data Privacy</p>
                 </div>
                 <div className="bg-purple-50 dark:bg-purple-900/30 p-4 rounded border border-purple-100 dark:border-purple-800 text-center">
                   <h3 className="font-bold text-purple-800 dark:text-purple-300 text-xl mb-2">Fast</h3>
                   <p className="text-sm text-purple-600 dark:text-purple-400">Turnaround Time</p>
                 </div>
               </div>
             </div>
           </div>
        );

      case 'contact':
        return (
          <div className="max-w-7xl mx-auto px-4 py-12">
             <h2 className="text-3xl font-bold text-center mb-12 dark:text-white">Contact Us</h2>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                <div className="bg-white dark:bg-gray-800 p-8 border-2 border-black dark:border-gray-600 shadow-[6px_6px_0px_0px_rgba(0,0,0,0.1)] dark:shadow-[6px_6px_0px_0px_rgba(255,255,255,0.1)] transition-colors">
                   <h3 className="text-xl font-bold mb-6 dark:text-white">Send a Message</h3>
                   <form onSubmit={(e) => { e.preventDefault(); alert('Message sent!'); }} className="space-y-4">
                      <input type="text" placeholder="Name" className="w-full border-2 border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white p-3 rounded focus:border-black dark:focus:border-gray-400 outline-none"/>
                      <input type="text" placeholder="Phone" className="w-full border-2 border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white p-3 rounded focus:border-black dark:focus:border-gray-400 outline-none"/>
                      <button className="w-full bg-black text-white font-bold py-3 hover:bg-gray-800 dark:border dark:border-gray-500">Send Message</button>
                   </form>
                </div>
                <div className="space-y-6">
                   <div className="bg-green-500 text-white p-6 rounded-xl border-2 border-black dark:border-gray-600 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,0.2)] cursor-pointer"
                     onClick={() => window.open(`https://wa.me/${BUSINESS_DETAILS.phone.replace('+','')}`, '_blank')}>
                      <h3 className="font-bold text-2xl flex items-center gap-3"><Icons.MessageCircle /> WhatsApp Us</h3>
                      <p>Chat directly for quick quotes.</p>
                   </div>
                   <div className="bg-blue-600 text-white p-6 rounded-xl border-2 border-black dark:border-gray-600 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,0.2)] cursor-pointer"
                     onClick={() => window.location.href = `tel:${BUSINESS_DETAILS.phone}`}>
                      <h3 className="font-bold text-2xl flex items-center gap-3"><Icons.Phone /> Call Us</h3>
                      <p>{BUSINESS_DETAILS.phone}</p>
                   </div>
                   <div className="h-[450px] w-full border-2 border-black dark:border-gray-600 rounded-xl overflow-hidden shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,0.2)]">
                     <iframe 
                       src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3568.4944463661805!2d83.7773053!3d26.5685044!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3993c36dcbfb1d0d%3A0xbae58b20e07b12f3!2sAmit%20Mobile%20Repearing%20%26%20Electronic%20Center!5e0!3m2!1sen!2sin!4v1763785987078!5m2!1sen!2sin" 
                       width="100%" 
                       height="100%" 
                       style={{border:0}} 
                       allowFullScreen={true} 
                       loading="lazy" 
                       referrerPolicy="no-referrer-when-downgrade"
                     ></iframe>
                   </div>
                </div>
             </div>
          </div>
        );
      
      default: return <div>Page not found</div>;
    }
  };

  return (
    <Layout currentPage={page} setPage={setPage} onAdminClick={() => setShowLogin(true)}>
      {renderContent()}
      
      {/* 3D Style Login Modal */}
      {showLogin && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 backdrop-blur-md bg-black/40 transition-all duration-300">
          <div className="bg-white dark:bg-gray-800 w-full max-w-md border-[6px] border-black dark:border-gray-500 shadow-[16px_16px_0px_0px_rgba(0,0,0,1)] dark:shadow-[16px_16px_0px_0px_rgba(255,255,255,0.1)] relative transform transition-all animate-[fadeIn_0.3s_ease-out] p-8">
             
            {/* Decorative elements */}
            <div className="absolute -top-4 -left-4 w-8 h-8 bg-yellow-400 border-4 border-black dark:border-gray-600 z-10"></div>
            <div className="absolute -bottom-4 -right-4 w-8 h-8 bg-blue-500 border-4 border-black dark:border-gray-600 z-10"></div>
            <div className="absolute top-1/2 -right-6 w-4 h-12 bg-green-400 border-4 border-black dark:border-gray-600 hidden sm:block"></div>
            <div className="absolute top-1/2 -left-6 w-4 h-12 bg-red-400 border-4 border-black dark:border-gray-600 hidden sm:block"></div>

            {/* Header */}
            <div className="flex justify-between items-start mb-8">
              <div>
                <h3 className="text-4xl font-black uppercase italic tracking-tighter text-black dark:text-white leading-none transform -rotate-1">Admin<br/>Access</h3>
                <div className="h-2 w-24 bg-yellow-400 mt-2 border-2 border-black dark:border-gray-600"></div>
              </div>
              <button 
                onClick={() => setShowLogin(false)} 
                className="bg-red-500 text-white p-2 border-4 border-black dark:border-gray-600 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,0.2)] hover:shadow-none hover:translate-x-[4px] hover:translate-y-[4px] transition-all"
              >
                <Icons.X size={24} strokeWidth={3} />
              </button>
            </div>

            <form onSubmit={handleLogin} className="space-y-6 relative z-20" autoComplete="off">
              {loginError && (
                <div className="bg-red-100 text-red-900 p-4 font-bold border-4 border-black flex items-center gap-3 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                   <Icons.X size={24} /> 
                   <span>{loginError}</span>
                </div>
              )}
              
              <div className="space-y-2">
                <label className="block text-lg font-black uppercase tracking-widest dark:text-white">Email ID</label>
                <input 
                  type="email" 
                  autoComplete="off"
                  name="email_field_off"
                  className="w-full p-4 font-bold text-xl border-4 border-black dark:border-gray-600 bg-gray-50 dark:bg-gray-700 dark:text-white focus:bg-yellow-100 dark:focus:bg-gray-600 focus:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] dark:focus:shadow-[6px_6px_0px_0px_rgba(255,255,255,0.2)] focus:-translate-y-1 transition-all outline-none placeholder-gray-400"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@example.com"
                />
              </div>
              
              <div className="space-y-2">
                <label className="block text-lg font-black uppercase tracking-widest dark:text-white">Secret Key</label>
                <input 
                  type="password" 
                  autoComplete="new-password"
                  name="password_field_off"
                  className="w-full p-4 font-bold text-xl border-4 border-black dark:border-gray-600 bg-gray-50 dark:bg-gray-700 dark:text-white focus:bg-yellow-100 dark:focus:bg-gray-600 focus:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] dark:focus:shadow-[6px_6px_0px_0px_rgba(255,255,255,0.2)] focus:-translate-y-1 transition-all outline-none placeholder-gray-400"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••"
                />
              </div>
              
              <div className="pt-6 space-y-4">
                 <button type="submit" className="w-full bg-black dark:bg-gray-900 text-white font-black text-2xl py-5 border-4 border-transparent shadow-[8px_8px_0px_0px_rgba(128,128,128,1)] dark:shadow-[8px_8px_0px_0px_rgba(200,200,200,0.5)] hover:bg-yellow-400 hover:text-black hover:border-black hover:-translate-y-2 hover:shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] dark:hover:shadow-[12px_12px_0px_0px_rgba(255,255,255,0.2)] active:translate-y-0 active:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:active:shadow-[4px_4px_0px_0px_rgba(255,255,255,0.2)] transition-all uppercase italic">
                   Unlock Panel
                 </button>
                 
                 <div className="text-center">
                   <button 
                     type="button" 
                     onClick={handleForgotPassword} 
                     className="font-bold text-gray-500 dark:text-gray-400 hover:text-black dark:hover:text-white hover:underline decoration-4 underline-offset-4 transition-all"
                   >
                     Forgot Secret Key? (Via WhatsApp)
                   </button>
                 </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
}
