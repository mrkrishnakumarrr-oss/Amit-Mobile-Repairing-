
import React, { useState, useEffect } from 'react';
import { Icons } from './Icons';
import { BUSINESS_DETAILS, ADMIN_EMAIL } from '../constants';

interface LayoutProps {
  children: React.ReactNode;
  currentPage: string;
  setPage: (page: string) => void;
  onAdminClick: () => void;
}

const NavButton = ({ label, active, onClick }: { label: string, active: boolean, onClick: () => void }) => (
  <button
    onClick={onClick}
    className={`px-4 py-2 font-bold rounded-md transition-all duration-200 
      ${active 
        ? 'bg-yellow-400 text-black neu-brutal transform translate-x-[2px] translate-y-[2px] shadow-none' 
        : 'bg-white text-gray-800 dark:bg-gray-800 dark:text-gray-100 neu-brutal hover:bg-gray-50 dark:hover:bg-gray-700'}`}
  >
    {label}
  </button>
);

const LiveCounter = () => {
  const [visitors, setVisitors] = useState(12);

  useEffect(() => {
    // Initialize with random number between 15-25
    setVisitors(Math.floor(Math.random() * (25 - 15 + 1) + 15));

    const interval = setInterval(() => {
      setVisitors(prev => {
        const change = Math.random() > 0.5 ? 1 : -1;
        let next = prev + change;
        if (next < 12) next = 12; // Min limit
        if (next > 35) next = 35; // Max limit
        return next;
      });
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="w-full bg-black py-3 border-b-4 border-yellow-400 flex justify-center items-center gap-4 no-print z-[60] relative shadow-md">
      <span className="relative flex h-5 w-5">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75"></span>
        <span className="relative inline-flex rounded-full h-5 w-5 bg-red-600 border-2 border-white"></span>
      </span>
      <span className="text-white text-lg md:text-xl font-extrabold uppercase tracking-widest drop-shadow-sm">
        {visitors} People Live Now
      </span>
    </div>
  );
};

export const Layout: React.FC<LayoutProps> = ({ children, currentPage, setPage, onAdminClick }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [theme, setTheme] = useState('light');

  useEffect(() => {
    // Check local storage or preference on mount
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      setTheme('dark');
      document.documentElement.classList.add('dark');
    } else {
      setTheme('light');
      document.documentElement.classList.remove('dark');
    }
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
    if (newTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  return (
    <div className="min-h-screen flex flex-col relative bg-[#f0f4f8] dark:bg-gray-900 transition-colors duration-300">
      
      {/* Live Counter - Top Bar */}
      <LiveCounter />

      <header className="sticky top-0 z-50 bg-white dark:bg-gray-900 border-b-4 border-black dark:border-gray-700 no-print transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center cursor-pointer" onClick={() => setPage('home')}>
              <div className="bg-blue-600 p-2 border-2 border-black dark:border-gray-400 mr-3 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,0.2)]">
                <Icons.Smartphone className="h-6 w-6 text-white" />
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-gray-900 dark:text-white uppercase leading-none">
                Amit <span className="text-blue-600 dark:text-blue-400">Mobile</span><br/>
                <span className="text-sm font-semibold text-gray-600 dark:text-gray-400">Repairing & Electronic</span>
              </h1>
            </div>

            <div className="hidden md:flex space-x-4 items-center">
              <NavButton label="Home" active={currentPage === 'home'} onClick={() => setPage('home')} />
              <NavButton label="Services" active={currentPage === 'services'} onClick={() => setPage('services')} />
              <NavButton label="Book Now" active={currentPage === 'appointment'} onClick={() => setPage('appointment')} />
              <NavButton label="About" active={currentPage === 'about'} onClick={() => setPage('about')} />
              
              {/* Theme Toggle Button - Next to About */}
              <button
                onClick={toggleTheme}
                className="ml-2 p-2 rounded-md border-2 border-black dark:border-gray-400 bg-white dark:bg-gray-800 text-gray-800 dark:text-yellow-400 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] dark:shadow-[2px_2px_0px_0px_rgba(255,255,255,0.2)] hover:translate-y-0.5 hover:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all"
                title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
              >
                {theme === 'dark' ? <Icons.Sun size={20} /> : <Icons.Moon size={20} />}
              </button>

              <button onClick={onAdminClick} className="ml-4 text-gray-500 dark:text-gray-300 hover:text-black dark:hover:text-white font-bold text-sm flex items-center gap-1">
                <Icons.User size={16} /> Admin
              </button>
            </div>

            <div className="md:hidden flex items-center gap-2">
              {/* Mobile Theme Toggle (Small) */}
              <button
                onClick={toggleTheme}
                className="p-2 text-gray-800 dark:text-yellow-400"
              >
                {theme === 'dark' ? <Icons.Sun size={20} /> : <Icons.Moon size={20} />}
              </button>
              
              <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2 text-gray-800 dark:text-gray-900 bg-yellow-400 border-2 border-black dark:border-gray-600 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] dark:shadow-[3px_3px_0px_0px_rgba(255,255,255,0.2)]">
                {isMobileMenuOpen ? <Icons.X /> : <Icons.Menu />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Nav */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-white dark:bg-gray-800 border-b-4 border-black dark:border-gray-700 p-4 flex flex-col space-y-3 shadow-xl">
            <NavButton label="Home" active={currentPage === 'home'} onClick={() => { setPage('home'); setIsMobileMenuOpen(false); }} />
            <NavButton label="Services" active={currentPage === 'services'} onClick={() => { setPage('services'); setIsMobileMenuOpen(false); }} />
            <NavButton label="Book Appointment" active={currentPage === 'appointment'} onClick={() => { setPage('appointment'); setIsMobileMenuOpen(false); }} />
            <NavButton label="About Us" active={currentPage === 'about'} onClick={() => { setPage('about'); setIsMobileMenuOpen(false); }} />
            <NavButton label="Admin Login" active={currentPage === 'admin'} onClick={() => { onAdminClick(); setIsMobileMenuOpen(false); }} />
            
            <div className="pt-4 border-t border-gray-200 dark:border-gray-700 flex justify-between items-center">
               <span className="font-bold text-gray-600 dark:text-gray-300">Appearance</span>
               <button onClick={toggleTheme} className="flex items-center gap-2 bg-gray-100 dark:bg-gray-700 px-3 py-2 rounded-full border border-gray-300 dark:border-gray-600 text-sm font-bold text-gray-800 dark:text-white">
                  {theme === 'dark' ? <><Icons.Sun size={16}/> Light Mode</> : <><Icons.Moon size={16}/> Dark Mode</>}
               </button>
            </div>
          </div>
        )}
      </header>

      <main className="flex-grow bg-[#f0f4f8] dark:bg-gray-950 transition-colors">
        {children}
      </main>

      <footer className="bg-gray-900 dark:bg-black text-white py-12 border-t-4 border-black dark:border-gray-700 no-print transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-xl font-bold mb-4 text-yellow-400">Amit Mobile Repairing</h3>
            <p className="text-gray-400 mb-4">Your one-stop solution for all electronic needs and repairs.</p>
            <p className="flex items-start gap-2 text-gray-300">
              <Icons.MapPin size={16} className="mt-1 flex-shrink-0"/> 
              <span>{BUSINESS_DETAILS.address}</span>
            </p>
          </div>
          <div>
            <h3 className="text-xl font-bold mb-4 text-yellow-400">Quick Links</h3>
            <ul className="space-y-2">
              <li><button onClick={() => setPage('home')} className="hover:text-yellow-400 transition-colors">Home</button></li>
              <li><button onClick={() => setPage('services')} className="hover:text-yellow-400 transition-colors">Services</button></li>
              <li><button onClick={() => setPage('contact')} className="hover:text-yellow-400 transition-colors">Contact</button></li>
              <li>
                <button onClick={onAdminClick} className="hover:text-yellow-400 transition-colors">Admin Login</button>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="text-xl font-bold mb-4 text-yellow-400">Contact</h3>
            <p className="text-gray-300 mb-2">Prop: {BUSINESS_DETAILS.owner}</p>
            <a href={`mailto:${BUSINESS_DETAILS.email}`} className="block text-gray-300 hover:text-white mb-2">{BUSINESS_DETAILS.email}</a>
            <div className="flex gap-4 mt-4">
               <a href={BUSINESS_DETAILS.mapLink} target="_blank" rel="noreferrer" className="bg-blue-600 p-2 rounded border border-white hover:bg-blue-700 transition-colors">Google Maps</a>
            </div>
          </div>
        </div>
        
        <div className="mt-12 border-t border-gray-800 pt-8 flex flex-col items-center gap-4">
          <div className="text-center text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-pink-500 to-cyan-500 font-extrabold text-lg">
            © {new Date().getFullYear()} Amit Mobile Repairing. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};