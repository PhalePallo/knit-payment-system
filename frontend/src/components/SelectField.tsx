import { SelectHTMLAttributes } from "react";

interface SelectOption {
  value: string | number;
  label: string;
}

interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: SelectOption[];
  placeholder?: string;
  loading?: boolean;
  error?: string;
  hint?: string;
  required?: boolean;
}

const baseCls =
  "w-full rounded-lg border px-3 py-2.5 text-sm shadow-sm outline-none transition-colors focus:ring-2 focus:ring-offset-0";

export default function SelectField({
  label,
  options,
  placeholder = "Select...",
  loading = false,
  error,
  hint,
  required,
  id,
  ...rest
}: SelectFieldProps) {
  const inputId = id || `field-${label.toLowerCase().replace(/\s+/g, "-")}`;
  const borderCls = error
    ? "border-red-300 focus:border-red-400 focus:ring-red-200"
    : "border-gray-300 focus:border-knit-500 focus:ring-knit-200";

  return (
    <div className="space-y-1">
      <label htmlFor={inputId} className="block text-sm font-medium text-gray-700">
        {label}
        {required && <span className="text-red-400 ml-0.5">*</span>}
      </label>
      <select
        id={inputId}
        className={`${baseCls} ${borderCls} ${
          rest.disabled ? "bg-gray-100 cursor-not-allowed" : ""
        }`}
        aria-invalid={!!error}
        {...rest}
      >
        <option value="">
          {loading ? "Loading..." : placeholder}
        </option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && (
        <p className="text-xs text-red-500 flex items-center gap-1">
          <svg className="w-3.5 h-3.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
              clipRule="evenodd"
            />
          </svg>
          {error}
        </p>
      )}
      {hint && !error && (
        <p className="text-xs text-gray-400">{hint}</p>
      )}
    </div>
  );
}
