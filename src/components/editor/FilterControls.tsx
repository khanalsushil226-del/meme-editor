import { RotateCcw, SlidersHorizontal, Zap } from 'lucide-react'
import { DEEP_FRY_PRESETS, DEFAULT_FILTERS } from '../../constants/editor'
import { useEditorStore } from '../../store/editorStore'
import { SectionTitle, SliderField, ToggleField } from '../ui/Controls'

export const FilterControls = () => {
  const filters = useEditorStore((state) => state.project.filters)
  const updateFilters = useEditorStore((state) => state.updateFilters)
  const resetFilters = useEditorStore((state) => state.resetFilters)

  const fields: Array<{ key: keyof typeof DEFAULT_FILTERS; label: string; max: number; unit: string }> = [
    { key: 'grayscale', label: 'Grayscale', max: 100, unit: '%' },
    { key: 'sepia', label: 'Sepia', max: 100, unit: '%' },
    { key: 'blur', label: 'Blur', max: 100, unit: '%' },
    { key: 'brightness', label: 'Brightness', max: 200, unit: '%' },
    { key: 'contrast', label: 'Contrast', max: 200, unit: '%' },
    { key: 'saturation', label: 'Saturation', max: 200, unit: '%' },
    { key: 'invert', label: 'Invert', max: 100, unit: '%' },
    { key: 'sharpen', label: 'Sharpen', max: 100, unit: '%' },
  ]

  const isModified = fields.some((field) => filters[field.key] !== DEFAULT_FILTERS[field.key])

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <SectionTitle>Image Filters</SectionTitle>
        <button
          type="button"
          onClick={resetFilters}
          disabled={!isModified}
          className="flex items-center gap-1 text-[10px] text-[#A3A3A3] transition hover:text-[#FFFFFF] disabled:opacity-35"
        >
          <RotateCcw size={11} />
          Reset
        </button>
      </div>

      <div className="space-y-3.5">
        {fields.map((field) => (
          <SliderField
            key={field.key}
            label={field.label}
            value={filters[field.key]}
            min={0}
            max={field.max}
            unit={field.unit}
            onChange={(value) => updateFilters({ [field.key]: value }, `filter:${field.key}`)}
          />
        ))}
      </div>

      <div className="flex items-start gap-2 rounded-lg border border-[#292929] bg-[#1A1A1A] p-2.5 text-[10px] leading-relaxed text-[#A3A3A3]">
        <SlidersHorizontal size={13} className="mt-0.5 shrink-0 text-[#FFFFFF]" />
        Filters apply to the base image only, keeping your text and stickers crisp.
      </div>
    </div>
  )
}

export const DeepFryControls = () => {
  const deepFry = useEditorStore((state) => state.project.deepFry)
  const updateDeepFry = useEditorStore((state) => state.updateDeepFry)
  const applyDeepFryPreset = useEditorStore((state) => state.applyDeepFryPreset)

  const fields: Array<{ key: keyof typeof deepFry; label: string }> = [
    { key: 'saturation', label: 'Extreme Saturation' },
    { key: 'contrast', label: 'Extreme Contrast' },
    { key: 'sharpen', label: 'Sharpening' },
    { key: 'noise', label: 'Noise' },
    { key: 'pixelation', label: 'Pixelation' },
    { key: 'compression', label: 'Compression Degradation' },
    { key: 'colorDistortion', label: 'RGB Distortion' },
    { key: 'posterize', label: 'Posterization' },
  ]

  return (
    <div className="space-y-4">
      <SectionTitle>Deep Fry Effects</SectionTitle>

      <ToggleField
        label="Enable Deep Fry"
        hint="Stack distorted meme effects on the image"
        checked={deepFry.enabled}
        onChange={(enabled) => updateDeepFry({ enabled })}
      />

      <div className="space-y-1.5">
        <span className="text-[11px] text-[#A3A3A3]">Quick presets</span>
        <div className="grid grid-cols-2 gap-1.5">
          {Object.keys(DEEP_FRY_PRESETS).map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => applyDeepFryPreset(name)}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-[#292929] bg-[#1A1A1A] px-2 py-2 text-[11px] font-medium text-[#FFFFFF] transition hover:border-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000]"
            >
              <Zap size={12} />
              {name}
            </button>
          ))}
        </div>
      </div>

      <div className={`space-y-3.5 transition-opacity ${deepFry.enabled ? 'opacity-100' : 'opacity-50'}`}>
        {fields.map((field) => (
          <SliderField
            key={field.key}
            label={field.label}
            value={deepFry[field.key] as number}
            min={0}
            max={100}
            unit="%"
            onChange={(value) =>
              updateDeepFry({ [field.key]: value, enabled: true }, `deepfry:${field.key}`)
            }
          />
        ))}
      </div>
    </div>
  )
}
