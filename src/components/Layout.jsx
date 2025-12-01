import React, { useState } from "react";
import { Menu } from "lucide-react";
import { Sidebar } from "./Sidebar"; // Adjust the import path as needed
import { EmailCompose } from "./EmailCompose"; // Adjust the import path as needed
import { Outlet } from "react-router-dom";

const Layout = ({ children }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div className='flex h-screen bg-slate-50 font-sans text-slate-900 overflow-hidden'>
      <Sidebar
        isOpen={isMobileMenuOpen}
        setIsOpen={setIsMobileMenuOpen}
      />
      <div className='flex-1 flex flex-col h-screen overflow-hidden'>
        {/* Mobile Header */}
        <div className='lg:hidden bg-white border-b border-slate-200 p-4 flex items-center justify-between shadow-sm z-10'>
          <button
            onClick={() => setIsMobileMenuOpen(true)}
            className='p-2 text-slate-600 hover:bg-slate-100 rounded-lg'
          >
            <Menu size={24} />
          </button>
          <span className='font-bold text-lg text-slate-900'>MailFlow</span>
          <div className='w-8' /> {/* Spacer for centering */}
        </div>
        {/* Main Content Area */}
        <main className='flex-1 overflow-y-auto p-4 lg:p-8 scroll-smooth'>
          <div className='max-w-7xl mx-auto'>
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;
