import { Copy, FlipHorizontal2, Trash2 } from 'lucide-react'
import { getSticker } from '../../assets/stickers'
import { useEditorStore } from '../../store/editorStore'
import type { StickerLayer } from '../../types/editor'
import { SectionTitle, SliderField, ToggleField } from '../ui/Controls'

export const StickerControls = ({ layer }: { layer: StickerLayer }) => {
  const height = useEditorStore((state) => state.project.height)
  const updateStickerLayer = useEditorStore((state) => state.updateStickerLayer)
  const duplicateLayer = useEditorStore((state) => state.duplicateLayer)
  const deleteLayer = useEditorStore((state) => state.deleteLayer)
  const definition = getSticker(layer.stickerId)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <SectionTitle>Sticker Settings</SectionTitle>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => duplicateLayer(layer.id)}
            title="Duplicate sticker"
            aria-label="Duplicate sticker"
            className="rounded-md p-1.5 text-[#A3A3A3] transition hover:bg-[#1A1A1A] hover:text-[#FFFFFF]"
          >
            <Copy size={14} />
          </button>
          <button
            type="button"
            onClick={() => deleteLayer(layer.id)}
            title="Delete sticker"
            aria-label="Delete sticker"
            className="rounded-md p-1.5 text-[#A3A3A3] transition hover:bg-[#1A1A1A] hover:text-[#FFFFFF]"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {definition && (
        <div className="flex items-center gap-3 rounded-lg border border-[#292929] bg-[#1A1A1A] p-3">
          <img src={definition.src} alt={definition.name} className="h-12 w-12 object-contain" />
          <div>
            <div className="text-sm font-semibold text-[#FFFFFF]">{definition.name}</div>
            <div className="text-[11px] text-[#A3A3A3]">{Math.round(layer.size * height)} px</div>
          </div>
        </div>
      )}

      <SliderField
        label="Size"
        value={Math.round(layer.size * 1000) / 10}
        min={2}
        max={80}
        step={0.5}
        unit="%"
        onChange={(value) =>
          updateStickerLayer(layer.id, { size: value / 1000 }, `sticker:${layer.id}:size`)
        }
      />
      <SliderField
        label="X position"
        value={Math.round(layer.x * 100)}
        min={0}
        max={100}
        unit="%"
        onChange={(value) =>
          updateStickerLayer(layer.id, { x: value / 100 }, `sticker:${layer.id}:x`)
        }
      />
      <SliderField
        label="Y position"
        value={Math.round(layer.y * 100)}
        min={0}
        max={100}
        unit="%"
        onChange={(value) =>
          updateStickerLayer(layer.id, { y: value / 100 }, `sticker:${layer.id}:y`)
        }
      />
      <SliderField
        label="Rotation"
        value={Math.round(layer.rotation)}
        min={-180}
        max={180}
        unit="°"
        onChange={(value) =>
          updateStickerLayer(layer.id, { rotation: value }, `sticker:${layer.id}:rotation`)
        }
      />
      <SliderField
        label="Opacity"
        value={Math.round(layer.opacity * 100)}
        min={0}
        max={100}
        unit="%"
        onChange={(value) =>
          updateStickerLayer(layer.id, { opacity: value / 100 }, `sticker:${layer.id}:opacity`)
        }
      />

      <ToggleField
        label="Flip horizontally"
        checked={layer.flipX}
        onChange={(flipX) => updateStickerLayer(layer.id, { flipX })}
      />

      <button
        type="button"
        onClick={() => updateStickerLayer(layer.id, { flipX: !layer.flipX })}
        className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#292929] bg-[#1A1A1A] py-2 text-xs text-[#A3A3A3] transition hover:border-[#FFFFFF] hover:text-[#FFFFFF]"
      >
        <FlipHorizontal2 size={14} />
        Mirror sticker
      </button>
    </div>
  )
}
