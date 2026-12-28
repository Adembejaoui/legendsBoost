'use client'

import type { ConfigField, ConfigOption } from '@/types/catalog'
import { useTranslations } from 'next-intl'

interface SelectFieldProps {
  label: string
  description?: string
  options: ConfigOption[]
  value: string | null
  onChange: (value: string | null) => void
  required?: boolean
  disabled?: boolean
}

/**
 * Small dropdown used side by side in a row (client PDFs 2026-11-19:
 * Current LP, LP Gain, Server and Queue Type together in the rank box).
 */
export function InlineSelectField({ label, description, options, value, onChange, required, disabled = false }: SelectFieldProps) {
  const t = useTranslations('Service')
  return (
    <label title={description}>
      <span className="sd-flabel">
        {label}
        {required ? <span className="sd-req">*</span> : null}
      </span>
      <select
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value || null)}
        disabled={disabled}
        className="sd-input"
      >
        {value == null || value === '' ? <option value="">{t('select')}</option> : null}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  )
}

/**
 * A few options as side-by-side buttons (Normal Games: Games / Wins, client
 * PDF 2026-11-25). Each option's help text shows on hover or keyboard focus.
 */
export function ToggleSelectField({ label, description, options, value, onChange, required, disabled = false }: SelectFieldProps) {
  return (
    <div className="sd-card">
      <div>
        <p className="sd-label flex items-center gap-1">
          {label}
          {required ? <span className="sd-req">*</span> : null}
        </p>
        {description ? <p className="sd-hint">{description}</p> : null}
      </div>
      <div role="radiogroup" aria-label={label} className="sd-toggle">
        {options.map((o) => {
          const active = value === o.value
          const tipId = o.description ? `opt-tip-${o.value}` : undefined
          return (
            <div key={o.value} className="group relative">
              <button
                type="button"
                role="radio"
                aria-checked={active}
                aria-describedby={tipId}
                disabled={disabled}
                title={o.description}
                onClick={() => onChange(o.value)}
              >
                {o.label}
              </button>
              {o.description ? (
                <span
                  id={tipId}
                  role="tooltip"
                  className="pointer-events-none absolute bottom-full start-0 z-20 mb-2 hidden w-56 rounded-md border border-white/10 bg-[#1b1e27] px-2.5 py-1.5 text-xs text-zinc-200 shadow-lg group-focus-within:block group-hover:block"
                >
                  {o.description}
                </span>
              ) : null}
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function SelectField({ label, description, options, value, onChange, required, disabled = false }: SelectFieldProps) {
  const t = useTranslations('Service')
  return (
    <div className="sd-card">
      <div>
        <label className="sd-label flex items-center gap-1">
          {label}
          {required ? <span className="sd-req">*</span> : null}
        </label>
        {description ? <p className="sd-hint">{description}</p> : null}
      </div>
      <select
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value || null)}
        disabled={disabled}
        className="sd-input mt-4"
      >
        <option value="">{t('selectOption')}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  )
}
