'use client'

import { useTranslations } from 'next-intl'

interface NumberFieldProps {
  label: string
  description?: string
  value: number | null
  onChange: (value: number | null) => void
  min?: number
  max?: number
  step?: number
  unit?: string
  required?: boolean
  disabled?: boolean
  /** input (default), slider with a progress bar, or dropdown. */
  display?: 'input' | 'slider' | 'select'
  /** Dropdown label, e.g. "Level {n}". */
  optionLabel?: string
  /** Render without its own box (inside a grouped box). */
  bare?: boolean
}

const range = (min: number, max: number) => Array.from({ length: max - min + 1 }, (_, i) => min + i)

/**
 * Number field (client PDFs 2026-11-19): a slider with a filled progress bar
 * and the chosen number shown large (wins, matches), a dropdown (mastery
 * levels), or a plain number box.
 */
export function NumberField({
  label,
  description,
  value,
  onChange,
  min,
  max,
  step,
  unit,
  required,
  disabled = false,
  display = 'input',
  optionLabel,
  bare = false,
}: NumberFieldProps) {
  const t = useTranslations('Service')
  const lo = min ?? 1
  const hi = max ?? lo

  if (display === 'select') {
    const select = (
      <label className="block min-w-0">
        <span className="sd-flabel">
          {label}
          {required ? <span className="sd-req">*</span> : null}
        </span>
        <select
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value === '' ? null : Number(e.target.value))}
          disabled={disabled}
          className="sd-input"
        >
          {value == null ? <option value="">{t('select')}</option> : null}
          {range(lo, hi).map((n) => (
            <option key={n} value={n}>
              {optionLabel ? optionLabel.replace('{n}', String(n)) : n}
            </option>
          ))}
        </select>
      </label>
    )
    return bare ? select : <div className="sd-card">{select}</div>
  }

  if (display === 'slider' && max !== undefined) {
    const current = value ?? lo
    const pct = hi > lo ? ((current - lo) / (hi - lo)) * 100 : 100
    const unitLabel = unit ? (current === 1 ? unit.replace(/s$/, '') : unit) : ''
    return (
      <div className="sd-card">
        <div className="mb-5 flex items-center gap-4">
          <span className="sd-count">
            {current}
          </span>
          <div className="min-w-0">
            <p className="sd-label flex items-center gap-1">
              {label}
              {required ? <span className="sd-req">*</span> : null}
            </p>
            <p className="sd-hint">{description ?? `${current} ${unitLabel}`}</p>
          </div>
        </div>
        <input
          type="range"
          min={lo}
          max={hi}
          step={step ?? 1}
          value={current}
          disabled={disabled}
          onChange={(e) => onChange(Number(e.target.value))}
          aria-label={label}
          aria-valuetext={`${current} ${unitLabel}`.trim()}
          style={{ background: `linear-gradient(to right, oklch(68% 0.14 293) 0%, oklch(78% 0.11 293) ${pct}%, rgba(255,255,255,0.08) ${pct}%)` }}
          className="h-2 w-full cursor-pointer appearance-none rounded-full outline-none disabled:cursor-not-allowed disabled:opacity-50 [&::-moz-range-thumb]:size-5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-white [&::-webkit-slider-thumb]:size-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-[0_0_0_4px_rgba(139,92,246,0.35)]"
        />
        <div className="sd-small mt-2 flex justify-between px-0.5 tabular-nums" aria-hidden>
          {range(lo, hi).map((n) => (
            <button
              key={n}
              type="button"
              tabIndex={-1}
              disabled={disabled}
              onClick={() => onChange(n)}
              className={n === current ? 'font-semibold text-white' : 'hover:text-zinc-300'}
            >
              {n}
            </button>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="sd-card">
      <div className="mb-3">
        <label className="sd-label flex items-center gap-1">
          {label}
          {required ? <span className="sd-req">*</span> : null}
        </label>
        {description ? <p className="sd-hint">{description}</p> : null}
      </div>
      <div className="relative">
        <input
          type="number"
          value={value ?? ''}
          onChange={(e) => {
            const raw = e.target.value
            if (raw === '') return onChange(null)
            const n = Number(raw)
            if (Number.isNaN(n)) return
            onChange(n)
          }}
          min={min}
          max={max}
          step={step}
          disabled={disabled}
          className="sd-input"
        />
        {unit ? <span className="absolute end-3 top-1/2 -translate-y-1/2 sd-small">{unit}</span> : null}
      </div>
    </div>
  )
}
