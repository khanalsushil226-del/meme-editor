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
  const height = useEditorStore((state) => state.project.height)
  const updateTextLayer = useEditorStore((state) => state.updateTextLayer)
  const duplicateLayer = useEditorStore((state) => state.duplicateLayer)
  const deleteLayer = useEditorStore((state) => state.deleteLayer)

  const patch = (changes: Partial<TextLayer>, key?: string) =>
    updateTextLayer(layer.id, changes, key ? `text:${layer.id}:${key}` : undefined)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <SectionTitle>Text Settings</SectionTitle>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => duplicateLayer(layer.id)}
            title="Duplicate layer"
            className="rounded-md p-1.5 text-[#A1A1AA] transition hover:bg-[#2E2E34] hover:text-[#FAFAFA]"
          >
            <Copy size={14} />
          </button>
          <button
            type="button"
            onClick={() => deleteLayer(layer.id)}
            title="Delete layer"
            className="rounded-md p-1.5 text-[#A1A1AA] transition hover:bg-[#EC4899]/20 hover:text-[#EC4899]"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs text-[#A1A1AA]" htmlFor="text-content">
          Content
        </label>
        <textarea
          id="text-content"
          rows={3}
          value={layer.text}
          onChange={(event) => patch({ text: event.target.value }, 'content')}
          placeholder="Type your meme caption..."
          className="w-full resize-none rounded-lg border border-[#2E2E34] bg-[#202024] px-3 py-2 text-sm text-[#FAFAFA] outline-none transition placeholder:text-[#52525B] focus:border-[#A855F7]"
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-xs text-[#A1A1AA]" htmlFor="text-font">
          Font family
        </label>
        <select
          id="text-font"
          value={layer.fontFamily}
          onChange={(event) => patch({ fontFamily: event.target.value })}
          className="w-full rounded-lg border border-[#2E2E34] bg-[#202024] px-2.5 py-2 text-xs text-[#FAFAFA] outline-none transition focus:border-[#A855F7]"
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

      <div className="grid grid-cols-3 gap-1.5">
        <button
          type="button"
          onClick={() => patch({ uppercase: !layer.uppercase })}
          title="Uppercase"
          className={`flex items-center justify-center gap-1 rounded-lg border py-2 text-xs font-medium transition ${
            layer.uppercase
              ? 'border-[#A855F7] bg-[#A855F7]/15 text-[#FAFAFA]'
              : 'border-[#2E2E34] bg-[#202024] text-[#A1A1AA] hover:text-[#FAFAFA]'
          }`}
        >
          <CaseUpper size={14} />
          AA
        </button>
        <button
          type="button"
          onClick={() => patch({ bold: !layer.bold })}
          title="Bold"
          className={`flex items-center justify-center rounded-lg border py-2 transition ${
            layer.bold
              ? 'border-[#A855F7] bg-[#A855F7]/15 text-[#FAFAFA]'
              : 'border-[#2E2E34] bg-[#202024] text-[#A1A1AA] hover:text-[#FAFAFA]'
          }`}
        >
          <Bold size={15} />
        </button>
        <button
          type="button"
          onClick={() => patch({ italic: !layer.italic })}
          title="Italic"
          className={`flex items-center justify-center rounded-lg border py-2 transition ${
            layer.italic
              ? 'border-[#A855F7] bg-[#A855F7]/15 text-[#FAFAFA]'
              : 'border-[#2E2E34] bg-[#202024] text-[#A1A1AA] hover:text-[#FAFAFA]'
          }`}
        >
          <Italic size={15} />
        </button>
      </div>

      <div className="space-y-1.5">
        <span className="text-xs text-[#A1A1AA]">Alignment</span>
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

      <div className="space-y-3 rounded-lg border border-[#2E2E34] bg-[#202024]/60 p-3">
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
        <div className="space-y-3 rounded-lg border border-[#2E2E34] bg-[#202024]/60 p-3">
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

      <div className="space-y-3 border-t border-[#2E2E34] pt-3">
        <SectionTitle>
          <span className="flex items-center gap-1.5">
            <Type size={12} /> Transform
          </span>
        </SectionTitle>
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
      </div>
    </div>
  )
}
