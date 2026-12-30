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
      <span className="text-[#A1A1AA]">{label}</span>
      <span className="font-mono text-[#FAFAFA] tabular-nums">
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
    className="flex w-full items-center justify-between gap-3 rounded-lg border border-[#2E2E34] bg-[#202024] px-3 py-2 text-left transition hover:border-[#A855F7]/60"
    aria-pressed={checked}
  >
    <span className="min-w-0">
      <span className="block text-xs font-medium text-[#FAFAFA]">{label}</span>
      {hint && <span className="block text-[10px] text-[#A1A1AA]">{hint}</span>}
    </span>
    <span
      className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${
        checked ? 'bg-[#A855F7]' : 'bg-[#3F3F46]'
      }`}
    >
      <span
        className={`absolute top-0.5 h-4 w-4 rounded-full bg-[#FAFAFA] transition-transform ${
          checked ? 'translate-x-4.5' : 'translate-x-0.5'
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
      <span className="text-xs text-[#A1A1AA]">{label}</span>
      <div className="flex items-center gap-2">
        <span className="font-mono text-[10px] uppercase text-[#A1A1AA]">{value}</span>
        <label className="relative h-7 w-7 cursor-pointer overflow-hidden rounded-md border border-[#3F3F46]">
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
                ? 'border-[#A855F7] ring-1 ring-[#A855F7]'
                : 'border-[#3F3F46]'
            }`}
            style={{ backgroundColor: swatch }}
          >
            {value.toLowerCase() === swatch.toLowerCase() && (
              <Check
                size={11}
                className={swatch === '#FAFAFA' || swatch === '#FACC15' ? 'text-[#09090B]' : 'text-[#FAFAFA]'}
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
    <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A1A1AA]">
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
  <div className="flex rounded-lg border border-[#2E2E34] bg-[#18181B] p-0.5">
    {options.map((option) => (
      <button
        key={option.value}
        type="button"
        title={option.title}
        onClick={() => onChange(option.value)}
        className={`flex flex-1 items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium transition ${
          value === option.value
            ? 'bg-[#A855F7] text-[#FAFAFA]'
            : 'text-[#A1A1AA] hover:text-[#FAFAFA]'
        }`}
      >
        {option.label}
      </button>
    ))}
  </div>
)
