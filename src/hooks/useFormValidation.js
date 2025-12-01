import { useState } from "react";

export const HAS_NUMBER = /\d/;
export const HAS_UPPERCASE = /[A-Z]/;
export const HAS_LOWERCASE = /[a-z]/;
export const HAS_SPECIAL_CHARACTER = /[!@#$%^&*(),.?":{}|<>]/;
// Simple regex for basic international phone format validation
// Allows +, spaces, hyphens, parentheses, and digits. Min length 8.
export const PHONE_REGEX = /^\+?[0-9\s-()]{8,}$/;

export const useFormValidation = (formFields = [], customValidations = {}) => {
  const [errors, setErrors] = useState({});

  const validate = (values, rowId = "global") => {
    const rowErrors = {};
    formFields.forEach(({ name, label, required, type }) => {
      const value = values[name];
      // Required check
      if (
        required &&
        (!value || (typeof value === "string" && value.trim() === ""))
      ) {
        rowErrors[name] = `${label} is required`;
        return;
      }
      // Type-specific checks
      switch (type) {
        case "personal_phone":
          if (value && !PHONE_REGEX.test(value)) {
            rowErrors[name] = "Invalid phone number format";
          }
          break;
        case "email":
          if (value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
            rowErrors[name] = "Invalid email address";
          }
          break;
        case "password":
          if (value) {
            if (value.length < 8) {
              rowErrors[name] = "Password must be at least 8 characters";
            } else if (!HAS_NUMBER.test(value)) {
              rowErrors[name] = "Password must contain at least one number";
            } else if (!HAS_UPPERCASE.test(value)) {
              rowErrors[name] =
                "Password must contain at least one uppercase letter";
            } else if (!HAS_LOWERCASE.test(value)) {
              rowErrors[name] =
                "Password must contain at least one lowercase letter";
            } else if (!HAS_SPECIAL_CHARACTER.test(value)) {
              rowErrors[name] =
                "Password must contain at least one special character";
            }
          }
          break;
        default:
          break;
      }
      // Custom validation
      if (customValidations[name]) {
        const customError = customValidations[name](value, values);
        if (customError) {
          rowErrors[name] = customError;
        }
      }
    });

    if (Object.keys(rowErrors).length > 0) {
      setErrors((prev) => ({ ...prev, [rowId]: rowErrors }));
      return false;
    }
    // Clear previous errors for the row
    setErrors((prev) => {
      const updated = { ...prev };
      delete updated[rowId];
      return updated;
    });
    return true;
  };

  const clearError = (rowId, fieldName) => {
    setErrors((prev) => {
      const updated = { ...prev };
      if (updated[rowId]) {
        const rowErrors = { ...updated[rowId] };
        delete rowErrors[fieldName];

        if (Object.keys(rowErrors).length === 0) {
          delete updated[rowId]; // remove row if no errors left
        } else {
          updated[rowId] = rowErrors;
        }
      }
      return updated;
    });
  };

  return { errors, validate, setErrors, clearError };
};
