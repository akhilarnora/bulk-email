import React from "react";

export const Input = ({ label, error, className = "", ...props }) => {
  return (
    <div className='w-full'>
      {label && (
        <label className='block text-sm font-medium text-slate-700 mb-1'>
          {label}
        </label>
      )}
      <input
        className={`w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 disabled:bg-slate-50 disabled:text-slate-500 transition-colors ${
          error ? "border-red-500 focus:border-red-500 focus:ring-red-500" : ""
        } ${className}`}
        {...props}
      />
      {error && <p className='mt-1 text-xs text-red-500'>{error}</p>}
    </div>
  );
};
