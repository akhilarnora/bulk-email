import React from "react";
import { Input } from "./Input";

export const FormRow = ({
  field,
  value,
  error,
  onChange,
  headerAction,
  disabled,
}) => {
  const renderField = () => {
    switch (field.type) {
      case "text":
      case "email":
      case "password":
      case "personal_phone":
        return (
          <Input
            type={field.type === "personal_phone" ? "tel" : field.type}
            label={field.label}
            placeholder={field.placeholder}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            error={error}
            disabled={disabled}
          />
        );
      case "textarea":
        return (
          <div className='w-full'>
            <div className='flex items-center justify-between mb-1'>
              <label className='block text-sm font-medium text-slate-700'>
                {field.label}
              </label>
              {headerAction && <div>{headerAction}</div>}
            </div>
            <textarea
              rows={field.rows || 4}
              className={`w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 shadow-sm focus:outline-none focus:ring-1 disabled:bg-slate-50 disabled:text-slate-500 resize-none transition-colors
                ${
                  error
                    ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                    : "border-slate-300 focus:border-indigo-500 focus:ring-indigo-500"
                }`}
              placeholder={field.placeholder}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              disabled={disabled}
            />
            {error && <p className='mt-1 text-xs text-red-500'>{error}</p>}
          </div>
        );
      case "select":
        return (
          <div className='w-full'>
            <label className='block text-sm font-medium text-slate-700 mb-1'>
              {field.label}
            </label>
            <div className='relative'>
              <select
                className={`w-full appearance-none rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:outline-none focus:ring-1 disabled:bg-slate-50
                  ${
                    error
                      ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                      : "border-slate-300 focus:border-indigo-500 focus:ring-indigo-500"
                  }`}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                disabled={disabled}
              >
                <option value='' disabled>
                  -- select template --
                </option>
                {field.options?.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <div className='pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-500'>
                <svg className='h-4 w-4 fill-current' viewBox='0 0 20 20'>
                  <path d='M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z' />
                </svg>
              </div>
            </div>
            {error && <p className='mt-1 text-xs text-red-500'>{error}</p>}
          </div>
        );
      case "file":
        return (
          <div className='w-full'>
            <label className='block text-sm font-medium text-slate-700 mb-2 cursor-pointer'>
              {field.label}
            </label>
            <input
              type='file'
              accept='.csv'
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onChange(file);
              }}
              className={`block w-full text-sm text-slate-500 cursor-pointer
                file:mr-4 file:py-2 file:px-4
                file:rounded-md file:border-0
                file:text-sm file:font-semibold
                file:bg-indigo-500 file:text-white
                hover:file:bg-indigo-600
                cursor-pointer
                ${error ? "text-red-500" : ""}
              `}
              disabled={disabled}
            />
            {error && <p className='mt-1 text-xs text-red-500'>{error}</p>}
          </div>
        );
      default:
        return null;
    }
  };

  return <div className='mb-4'>{renderField()}</div>;
};
