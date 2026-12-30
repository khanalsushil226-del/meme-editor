import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  CaseUpper,
  Copy,
  Italic,
  Trash2,
  Type,
} from 'lucide-react'
import { FONTS } from '../../constants/editor'
import { useEditorStore } from '../../store/editorStore'
import type { TextAlign, TextLayer } from '../../types/editor'
import { ColorField, SectionTitle, Segmented, SliderField, ToggleField } from '../ui/Controls'

type TextControlsProps = {
  layer: TextLayer
}

export const TextControls = ({ layer }: TextControlsProps) => {
  const { width, height } = useEditorStore((state) => state.project)
  const updateTextLayer = useEditorStore((state) => state.updateTextLayer)
  const duplicateLayer = useEditorStore((state) => state.duplicateLayer)
  const deleteLayer = useEditorStore((state) => state.deleteLayer)

  const patch = (changes: Partial<TextLayer>, key?: string) =>
    updateTextLayer(layer.id, changes, key ? `text:${layer.id}:${key}` : undefined)

  const toggleBold = () => patch({ bold: !layer.bold, fontWeight: layer.bold ? 400 : 900 })

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <SectionTitle>Text Settings</SectionTitle>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => duplicateLayer(layer.id)}
            title="Duplicate layer (Ctrl+D)"
            aria-label="Duplicate text layer"
            className="rounded-md p-1.5 text-[#A3A3A3] transition hover:bg-[#1A1A1A] hover:text-[#FFFFFF]"
          >
            <Copy size={14} />
          </button>
          <button
            type="button"
            onClick={() => deleteLayer(layer.id)}
            title="Delete layer (Delete)"
            aria-label="Delete text layer"
            className="rounded-md p-1.5 text-[#A3A3A3] transition hover:bg-[#1A1A1A] hover:text-[#FFFFFF]"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs text-[#A3A3A3]" htmlFor="text-content">
          Content
        </label>
        <textarea
          id="text-content"
          rows={3}
          value={layer.text}
          onChange={(event) => patch({ text: event.target.value }, 'content')}
          placeholder="Type your meme caption..."
          className="w-full resize-none rounded-lg border border-[#292929] bg-[#1A1A1A] px-3 py-2 text-sm text-[#FFFFFF] outline-none transition placeholder:text-[#666666] focus:border-[#FFFFFF]"
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-xs text-[#A3A3A3]" htmlFor="text-font">
          Font family
        </label>
        <select
          id="text-font"
          value={layer.fontFamily}
          onChange={(event) => patch({ fontFamily: event.target.value })}
          className="w-full rounded-lg border border-[#292929] bg-[#1A1A1A] px-2.5 py-2 text-xs text-[#FFFFFF] outline-none transition focus:border-[#FFFFFF]"
        >
          {FONTS.map((font) => (
            <option key={font.label} value={font.value}>
              {font.label}
              {font.bundled ? ' (bundled)' : ''}
            </option>
          ))}
        </select>
      </div>

      <SliderField
        label="Font size"
        value={Math.round(layer.fontSize * 1000) / 10}
        min={1}
        max={30}
        step={0.1}
        unit="%"
        formatValue={() => `${Math.round(layer.fontSize * height)} px`}
        onChange={(value) => patch({ fontSize: value / 1000 }, 'size')}
      />

      <div className="space-y-1.5">
        <span className="text-xs text-[#A3A3A3]">Font weight</span>
        <Segmented<'400' | '700' | '900'>
          value={String(layer.fontWeight) as '400' | '700' | '900'}
          onChange={(value) => {
            const weight = Number(value) as 400 | 700 | 900
            patch({ fontWeight: weight, bold: weight >= 700 })
          }}
          options={[
            { value: '400', label: 'Regular' },
            { value: '700', label: 'Bold' },
            { value: '900', label: 'Black' },
          ]}
        />
      </div>

      <div className="grid grid-cols-3 gap-1.5">
        <button
          type="button"
          onClick={() => patch({ uppercase: !layer.uppercase })}
          title="Uppercase"
          className={`flex items-center justify-center gap-1 rounded-lg border py-2 text-xs font-semibold transition ${
            layer.uppercase
              ? 'border-[#FFFFFF] bg-[#FFFFFF] text-[#000000]'
              : 'border-[#292929] bg-[#1A1A1A] text-[#A3A3A3] hover:border-[#FFFFFF] hover:text-[#FFFFFF]'
          }`}
        >
          <CaseUpper size={13} />
          AA
        </button>
        <button
          type="button"
          onClick={toggleBold}
          title="Bold"
          aria-pressed={layer.bold}
          className={`flex items-center justify-center rounded-lg border py-2 transition ${
            layer.bold
              ? 'border-[#FFFFFF] bg-[#FFFFFF] text-[#000000]'
              : 'border-[#292929] bg-[#1A1A1A] text-[#A3A3A3] hover:border-[#FFFFFF] hover:text-[#FFFFFF]'
          }`}
        >
          <Bold size={15} />
        </button>
        <button
          type="button"
          onClick={() => patch({ italic: !layer.italic })}
          title="Italic"
          aria-pressed={layer.italic}
          className={`flex items-center justify-center rounded-lg border py-2 transition ${
            layer.italic
              ? 'border-[#FFFFFF] bg-[#FFFFFF] text-[#000000]'
              : 'border-[#292929] bg-[#1A1A1A] text-[#A3A3A3] hover:border-[#FFFFFF] hover:text-[#FFFFFF]'
          }`}
        >
          <Italic size={15} />
        </button>
      </div>

      <div className="space-y-1.5">
        <span className="text-xs text-[#A3A3A3]">Alignment</span>
        <Segmented<TextAlign>
          value={layer.align}
          onChange={(align) => patch({ align })}
          options={[
            { value: 'left', label: <AlignLeft size={14} />, title: 'Align left' },
            { value: 'center', label: <AlignCenter size={14} />, title: 'Align center' },
            { value: 'right', label: <AlignRight size={14} />, title: 'Align right' },
          ]}
        />
      </div>

      <SliderField
        label="Letter spacing"
        value={Math.round(layer.letterSpacing * 1000) / 10}
        min={-5}
        max={25}
        step={0.5}
        unit="%"
        onChange={(value) => patch({ letterSpacing: value / 1000 }, 'letter-spacing')}
      />

      <SliderField
        label="Line height"
        value={layer.lineHeight}
        min={0.8}
        max={2.5}
        step={0.05}
        formatValue={(value) => `${value.toFixed(2)}×`}
        onChange={(value) => patch({ lineHeight: value }, 'line-height')}
      />

      <div className="space-y-3 rounded-lg border border-[#292929] bg-[#1A1A1A] p-3">
        <ColorField label="Text color" value={layer.color} onChange={(color) => patch({ color })} />
        <ColorField
          label="Stroke color"
          value={layer.strokeColor}
          onChange={(strokeColor) => patch({ strokeColor })}
        />
        <SliderField
          label="Stroke thickness"
          value={Math.round(layer.strokeWidth * 1000) / 10}
          min={0}
          max={25}
          step={0.5}
          unit="%"
          onChange={(value) => patch({ strokeWidth: value / 1000 }, 'stroke')}
        />
      </div>

      <ToggleField
        label="Text shadow"
        checked={layer.shadow}
        onChange={(shadow) => patch({ shadow })}
      />

      {layer.shadow && (
        <div className="space-y-3 rounded-lg border border-[#292929] bg-[#1A1A1A] p-3">
          <ColorField
            label="Shadow color"
            value={layer.shadowColor}
            showSwatches={false}
            onChange={(shadowColor) => patch({ shadowColor })}
          />
          <SliderField
            label="Shadow blur"
            value={Math.round(layer.shadowBlur * 1000) / 10}
            min={0}
            max={100}
            step={1}
            unit="%"
            onChange={(value) => patch({ shadowBlur: value / 1000 }, 'shadow-blur')}
          />
          <SliderField
            label="Shadow offset"
            value={Math.round(layer.shadowOffsetY * 1000) / 10}
            min={-20}
            max={20}
            step={0.5}
            unit="%"
            onChange={(value) =>
              patch(
                { shadowOffsetX: value / 1000, shadowOffsetY: value / 1000 },
                'shadow-offset',
              )
            }
          />
        </div>
      )}

      <div className="space-y-3 border-t border-[#292929] pt-3">
        <SectionTitle>
          <span className="flex items-center gap-1.5">
            <Type size={12} /> Transform & Position
          </span>
        </SectionTitle>
        <SliderField
          label="X position"
          value={Math.round(layer.x * 100)}
          min={0}
          max={100}
          unit="%"
          onChange={(value) => patch({ x: value / 100 }, 'x')}
        />
        <SliderField
          label="Y position"
          value={Math.round(layer.y * 100)}
          min={0}
          max={100}
          unit="%"
          onChange={(value) => patch({ y: value / 100 }, 'y')}
        />
        <SliderField
          label="Text box width"
          value={Math.round(layer.width * 100)}
          min={20}
          max={140}
          unit="%"
          onChange={(value) => patch({ width: value / 100 }, 'width')}
        />
        <SliderField
          label="Rotation"
          value={Math.round(layer.rotation)}
          min={-180}
          max={180}
          unit="°"
          onChange={(value) => patch({ rotation: value }, 'rotation')}
        />
        <SliderField
          label="Opacity"
          value={Math.round(layer.opacity * 100)}
          min={0}
          max={100}
          unit="%"
          onChange={(value) => patch({ opacity: value / 100 }, 'opacity')}
        />
        <p className="text-[10px] text-[#666666]">Canvas: {width} × {height} px</p>
      </div>
    </div>
  )
}
