import type { ReactNode } from 'react'
import { Check } from 'lucide-react'
import { COLOR_SWATCHES } from '../../constants/editor'

type SliderFieldProps = {
  label: string
  value: number
  min?: number
  max?: number
  step?: number
  unit?: string
  onChange: (value: number) => void
  formatValue?: (value: number) => string
}

export const SliderField = ({
  label,
  value,
  min = 0,
  max = 100,
  step = 1,
  unit = '',
  onChange,
  formatValue,
}: SliderFieldProps) => (
  <div className="space-y-1.5">
    <div className="flex items-center justify-between text-xs">
      <span className="text-[#A3A3A3]">{label}</span>
      <span className="font-mono text-[#FFFFFF] tabular-nums">
        {formatValue ? formatValue(value) : `${value}${unit}`}
      </span>
    </div>
    <input
      type="range"
      className="mc-range"
      min={min}
      max={max}
      step={step}
      value={value}
      aria-label={label}
      onChange={(event) => onChange(Number(event.target.value))}
    />
  </div>
)

type ToggleFieldProps = {
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
  hint?: string
}

export const ToggleField = ({ label, checked, onChange, hint }: ToggleFieldProps) => (
  <button
    type="button"
    onClick={() => onChange(!checked)}
    className="flex w-full items-center justify-between gap-3 rounded-lg border border-[#292929] bg-[#1A1A1A] px-3 py-2 text-left transition hover:border-[#666666]"
    aria-pressed={checked}
  >
    <span className="min-w-0">
      <span className="block text-xs font-medium text-[#FFFFFF]">{label}</span>
      {hint && <span className="block text-[10px] text-[#A3A3A3]">{hint}</span>}
    </span>
    <span
      className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${
        checked ? 'bg-[#FFFFFF]' : 'bg-[#292929]'
      }`}
    >
      <span
        className={`absolute top-0.5 h-4 w-4 rounded-full transition-transform ${
          checked ? 'translate-x-4.5 bg-[#000000]' : 'translate-x-0.5 bg-[#A3A3A3]'
        }`}
      />
    </span>
  </button>
)

type ColorFieldProps = {
  label: string
  value: string
  onChange: (color: string) => void
  showSwatches?: boolean
}

export const ColorField = ({ label, value, onChange, showSwatches = true }: ColorFieldProps) => (
  <div className="space-y-2">
    <div className="flex items-center justify-between">
      <span className="text-xs text-[#A3A3A3]">{label}</span>
      <div className="flex items-center gap-2">
        <span className="font-mono text-[10px] uppercase text-[#A3A3A3]">{value}</span>
        <label className="relative h-7 w-7 cursor-pointer overflow-hidden rounded-md border border-[#666666]">
          <span className="block h-full w-full" style={{ backgroundColor: value }} />
          <input
            type="color"
            value={value}
            aria-label={label}
            onChange={(event) => onChange(event.target.value)}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          />
        </label>
      </div>
    </div>
    {showSwatches && (
      <div className="flex flex-wrap gap-1.5">
        {COLOR_SWATCHES.map((swatch) => (
          <button
            key={swatch}
            type="button"
            title={swatch}
            aria-label={`Set ${label} to ${swatch}`}
            onClick={() => onChange(swatch)}
            className={`flex h-5 w-5 items-center justify-center rounded border transition hover:scale-110 ${
              value.toLowerCase() === swatch.toLowerCase()
                ? 'border-[#FFFFFF] ring-1 ring-[#FFFFFF]'
                : 'border-[#404040]'
            }`}
            style={{ backgroundColor: swatch }}
          >
            {value.toLowerCase() === swatch.toLowerCase() && (
              <Check
                size={11}
                className={swatch === '#FFFFFF' || swatch === '#D4D4D4' ? 'text-[#000000]' : 'text-[#FFFFFF]'}
              />
            )}
          </button>
        ))}
      </div>
    )}
  </div>
)

export const SectionTitle = ({ children, action }: { children: ReactNode; action?: ReactNode }) => (
  <div className="flex items-center justify-between gap-2">
    <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A3A3A3]">
      {children}
    </h3>
    {action}
  </div>
)

type SegmentedProps<T extends string> = {
  options: Array<{ value: T; label: ReactNode; title?: string }>
  value: T
  onChange: (value: T) => void
}

export const Segmented = <T extends string>({ options, value, onChange }: SegmentedProps<T>) => (
  <div className="flex rounded-lg border border-[#292929] bg-[#0A0A0A] p-0.5">
    {options.map((option) => (
      <button
        key={option.value}
        type="button"
        title={option.title}
        onClick={() => onChange(option.value)}
        className={`flex flex-1 items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium transition ${
          value === option.value
            ? 'bg-[#FFFFFF] text-[#000000]'
            : 'text-[#A3A3A3] hover:text-[#FFFFFF]'
        }`}
      >
        {option.label}
      </button>
    ))}
  </div>
)

type IconButtonProps = {
  title: string
  onClick: () => void
  disabled?: boolean
  active?: boolean
  children: ReactNode
}

export const IconButton = ({ title, onClick, disabled, active, children }: IconButtonProps) => (
  <button
    type="button"
    title={title}
    aria-label={title}
    onClick={onClick}
    disabled={disabled}
    className={`rounded-md p-1.5 transition disabled:opacity-30 ${
      active
        ? 'bg-[#FFFFFF] text-[#000000]'
        : 'text-[#A3A3A3] hover:bg-[#1A1A1A] hover:text-[#FFFFFF]'
    }`}
  >
    {children}
  </button>
)
