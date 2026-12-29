const Input = ({
  id,
  type,
  placeholder,
  value,
  name,
  onChange,
  autoComplete,
  onKeyDown,
  required,
  minLength,
  disabled,
  className = "",
  "aria-label": ariaLabel,
  "aria-describedby": ariaDescribedBy,
}) => {
  return (
    <input
      id={id}
      type={type}
      placeholder={placeholder}
      value={value}
      name={name}
      onChange={onChange}
      autoComplete={autoComplete}
      onKeyDown={onKeyDown}
      required={required}
      minLength={minLength}
      disabled={disabled}
      aria-label={ariaLabel}
      aria-describedby={ariaDescribedBy}
      className={`h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-left text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-pink-700 focus:ring-4 focus:ring-pink-100 ${className}`}
    />
  );
};

export default Input;