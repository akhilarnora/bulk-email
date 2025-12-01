import React from "react";

export const Card = ({ children, className = "", title, subtitle, action }) => {
  return (
    <div
      className={`bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden transition-colors duration-200 ${className}`}
    >
      {(title || action) && (
        <div className='px-6 py-4 border-b border-slate-100 flex items-center justify-between'>
          <div className='flex items-center justify-between w-full'>
            {title && (
              <h3 className='text-lg font-semibold text-slate-900 w-full!'>{title}</h3>
            )}
            {subtitle && <p className='text-sm text-slate-500'>{subtitle}</p>}
          </div>
          {action && <div>{action}</div>}
        </div>
      )}
      <div className='p-6'>{children}</div>
    </div>
  );
};
