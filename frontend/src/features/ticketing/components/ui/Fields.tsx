import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'
import { ChevronDown, Search, X } from 'lucide-react'
import { cx } from '../../lib/cx'

/* -------------------------------------------------------------------------- */
/*  Search input                                                              */
/* -------------------------------------------------------------------------- */

interface SearchInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'size'> {
  value: string
  onChange: (value: string) => void
  onClear?: () => void
  compact?: boolean
}

export function SearchInput({
  value,
  onChange,
  onClear,
  placeholder = 'Search…',
  compact = false,
  className,
  ...rest
}: SearchInputProps) {
  return (
    <div className={cx('search-input', compact && 'search-input--compact', className)}>
      <Search size={compact ? 15 : 17} strokeWidth={2} className="search-input__icon" aria-hidden="true" />
      <input
        type="search"
        className="search-input__control"
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        {...rest}
      />
      {value ? (
        <button
          type="button"
          className="search-input__clear"
          aria-label="Clear search"
          onClick={() => {
            onChange('')
            onClear?.()
          }}
        >
          <X size={14} />
        </button>
      ) : null}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*  Select                                                                    */
/* -------------------------------------------------------------------------- */

export interface SelectOption<T extends string = string> {
  value: T
  label: string
}

interface FilterSelectProps<T extends string> {
  value: T
  options: SelectOption<T>[]
  onChange: (value: T) => void
  ariaLabel: string
  icon?: ReactNode
  className?: string
  compact?: boolean
}

export function FilterSelect<T extends string>({
  value,
  options,
  onChange,
  ariaLabel,
  icon,
  className,
  compact = false,
}: FilterSelectProps<T>) {
  return (
    <div className={cx('filter-select', compact && 'filter-select--compact', className)}>
      {icon ? <span className="filter-select__icon">{icon}</span> : null}
      <select
        className="filter-select__control"
        value={value}
        aria-label={ariaLabel}
        onChange={(event) => onChange(event.target.value as T)}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown size={15} className="filter-select__chevron" aria-hidden="true" />
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*  Form fields                                                               */
/* -------------------------------------------------------------------------- */

interface FieldShellProps {
  label: string
  htmlFor: string
  required?: boolean
  hint?: string
  error?: string
  children: ReactNode
  className?: string
}

function FieldShell({ label, htmlFor, required, hint, error, children, className }: FieldShellProps) {
  return (
    <div className={cx('field', error && 'field--error', className)}>
      <label className="field__label" htmlFor={htmlFor}>
        {label}
        {required ? (
          <span className="field__required" aria-hidden="true">
            *
          </span>
        ) : null}
      </label>
      {children}
      {error ? (
        <p className="field__message field__message--error" id={`${htmlFor}-error`}>
          {error}
        </p>
      ) : hint ? (
        <p className="field__message" id={`${htmlFor}-hint`}>
          {hint}
        </p>
      ) : null}
    </div>
  )
}

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string
  hint?: string
  containerClassName?: string
}

export function TextField({
  label,
  error,
  hint,
  required,
  id,
  containerClassName,
  className,
  ...rest
}: TextFieldProps) {
  const autoId = useId()
  const fieldId = id ?? autoId
  return (
    <FieldShell
      label={label}
      htmlFor={fieldId}
      required={required}
      hint={hint}
      error={error}
      className={containerClassName}
    >
      <input
        id={fieldId}
        className={cx('text-input', className)}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined}
        {...rest}
      />
    </FieldShell>
  )
}

interface TextareaFieldProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string
  error?: string
  hint?: string
  containerClassName?: string
  optionalLabel?: string
}

export function TextareaField({
  label,
  error,
  hint,
  required,
  id,
  containerClassName,
  className,
  optionalLabel,
  ...rest
}: TextareaFieldProps) {
  const autoId = useId()
  const fieldId = id ?? autoId
  return (
    <FieldShell
      label={label}
      htmlFor={fieldId}
      required={required}
      hint={hint}
      error={error}
      className={containerClassName}
    >
      <textarea
        id={fieldId}
        className={cx('text-input', 'textarea', className)}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined}
        {...rest}
      />
      {optionalLabel ? <span className="field__optional">{optionalLabel}</span> : null}
    </FieldShell>
  )
}

export function SelectField({
  label,
  error,
  hint,
  id,
  children,
  className,
  ...rest
}: SelectHTMLAttributes<HTMLSelectElement> & {
  label: string
  error?: string
  hint?: string
  children: ReactNode
}) {
  const autoId = useId()
  const fieldId = id ?? autoId
  return (
    <FieldShell
      label={label}
      htmlFor={fieldId}
      required={rest.required}
      hint={hint}
      error={error}
      className={className}
    >
      <div className="select-field">
        <select
          id={fieldId}
          className="text-input select-field__control"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined}
          {...rest}
        >
          {children}
        </select>
        <ChevronDown size={15} className="select-field__chevron" aria-hidden="true" />
      </div>
    </FieldShell>
  )
}
