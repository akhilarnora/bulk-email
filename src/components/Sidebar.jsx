import React from "react";
import { Mail, LayoutTemplate, BarChart3, X, Zap, LogOut } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { confirmDialog } from "primereact/confirmdialog";
import { authService } from "../service/authservice";
import logo from "../assets/logo.png";

export const Sidebar = ({ isOpen, setIsOpen }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    {
      id: "compose",
      label: "Compose Email",
      icon: <Mail size={20} />,
      route: "/",
    },
    {
      id: "templates",
      label: "Templates",
      icon: <LayoutTemplate size={20} />,
      route: "/templates",
    },
    {
      id: "reports",
      label: "Reports",
      icon: <BarChart3 size={20} />,
      route: "/reports",
    },
  ];

  const handleNavigation = (route) => {
    navigate(route);
    setIsOpen(false);
  };

  const handleLogout = () => {
    confirmDialog({
      message: "Are you sure you want to logout?",
      header: "Logout Confirmation",
      icon: "pi pi-exclamation-triangle",
      accept: () => {
        authService.logout();
        sessionStorage.clear();
      },
      reject: () => {
        // Optional: Handle reject action
      },
    });
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className='fixed inset-0 z-20 bg-slate-900/50 lg:hidden backdrop-blur-sm'
          onClick={() => setIsOpen(false)}
        />
      )}
      {/* Sidebar Container */}
      <div
        className={`
          fixed top-0 left-0 z-30 h-full w-64 text-slate-100 bg-slate-900 transition-transform duration-300 ease-in-out shadow-xl
          lg:translate-x-0 lg:static lg:h-screen flex flex-col
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        <div className='flex h-20 items-center justify-between px-1 border-b border-slate-700 overflow-hidden'>
          <div className='flex items-start  gap-2 font-bold text-xl tracking-tight'>
            <div className='bg-[#0f172b] p-1.5 rounded-lg'>
              {/* <Zap size={20} className='text-white' fill='currentColor' />
               */}
            <img
  src={logo}
  alt="Logo"
  className="h-20 "
/>

            </div>
            <div>

        
            </div>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className='lg:hidden text-slate-300 hover:text-white'
          >
            <X size={24} />
          </button>
        </div>
        <div className='py-6 px-3 space-y-1 flex-1'>
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNavigation(item.route)}
              className={`
                flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-all
                ${
                  location.pathname === item.route
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-900/20"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }
              `}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </div>
        <div className='p-4 border-t border-slate-700'>
          <div className='flex items-center justify-between gap-2 px-2 pt-3'>
            <div className='flex items-center gap-3 overflow-hidden'>
              <div className='h-8 w-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex-shrink-0 flex items-center justify-center text-xs font-bold text-white'>
                U
              </div>
              <div className='min-w-0'>
                <p className='text-sm font-medium text-slate-100 truncate'>
                  Redbox Admin
                </p>
               
              </div>
            </div>
            <button
              onClick={handleLogout}
              className='text-slate-400 hover:text-white transition-colors'
              title='Logout'
            >
              <LogOut size={20} />
            </button>
          </div>
        </div>
      </div>
    </>
  );
};
