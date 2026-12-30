import {
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Lock,
  Sticker as StickerIcon,
  Trash2,
  Type,
  Unlock,
} from 'lucide-react'
import { useEditorStore } from '../../store/editorStore'
import { SectionTitle } from '../ui/Controls'

export const LayerList = () => {
  const layers = useEditorStore((state) => state.project.layers)
  const selectedLayerId = useEditorStore((state) => state.project.selectedLayerId)
  const selection = useEditorStore((state) => state.project.selection)
  const selectLayer = useEditorStore((state) => state.selectLayer)
  const toggleLayerVisibility = useEditorStore((state) => state.toggleLayerVisibility)
  const toggleLayerLock = useEditorStore((state) => state.toggleLayerLock)
  const reorderLayer = useEditorStore((state) => state.reorderLayer)
  const deleteLayer = useEditorStore((state) => state.deleteLayer)

  const displayLayers = [...layers].reverse()

  return (
    <div className="space-y-2.5">
      <SectionTitle>Layers ({layers.length})</SectionTitle>
      {displayLayers.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[#2E2E34] px-3 py-5 text-center text-[11px] text-[#A1A1AA]">
          No layers yet. Add text or stickers to get started.
        </div>
      ) : (
        <div className="space-y-1.5">
          {displayLayers.map((layer, displayIndex) => {
            const isSelected = selection === 'layer' && selectedLayerId === layer.id
            const actualIndex = layers.length - 1 - displayIndex
            return (
              <div
                key={layer.id}
                className={`group flex items-center gap-1.5 rounded-lg border px-2 py-1.5 transition ${
                  isSelected
                    ? 'border-[#A855F7] bg-[#A855F7]/10'
                    : 'border-[#2E2E34] bg-[#202024] hover:border-[#3F3F46]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => selectLayer(layer.id)}
                  className="flex min-w-0 flex-1 items-center gap-2 text-left"
                  title={`Select ${layer.name}`}
                >
                  <span className="text-[#A855F7]">
                    {layer.type === 'text' ? <Type size={13} /> : <StickerIcon size={13} />}
                  </span>
                  <span
                    className={`truncate text-[11px] font-medium ${
                      isSelected ? 'text-[#FAFAFA]' : 'text-[#D4D4D8]'
                    }`}
                  >
                    {layer.type === 'text' ? layer.text || layer.name : layer.name}
                  </span>
                </button>

                <div className="flex shrink-0 items-center gap-0.5 text-[#A1A1AA]">
                  <button
                    type="button"
                    title="Move layer up"
                    disabled={actualIndex === layers.length - 1}
                    onClick={() => reorderLayer(layer.id, 'up')}
                    className="rounded p-1 hover:bg-[#2E2E34] hover:text-[#FAFAFA] disabled:opacity-25"
                  >
                    <ChevronUp size={12} />
                  </button>
                  <button
                    type="button"
                    title="Move layer down"
                    disabled={actualIndex === 0}
                    onClick={() => reorderLayer(layer.id, 'down')}
                    className="rounded p-1 hover:bg-[#2E2E34] hover:text-[#FAFAFA] disabled:opacity-25"
                  >
                    <ChevronDown size={12} />
                  </button>
                  <button
                    type="button"
                    title={layer.visible ? 'Hide layer' : 'Show layer'}
                    onClick={() => toggleLayerVisibility(layer.id)}
                    className="rounded p-1 hover:bg-[#2E2E34] hover:text-[#FAFAFA]"
                  >
                    {layer.visible ? <Eye size={12} /> : <EyeOff size={12} />}
                  </button>
                  <button
                    type="button"
                    title={layer.locked ? 'Unlock layer' : 'Lock layer'}
                    onClick={() => toggleLayerLock(layer.id)}
                    className={`rounded p-1 hover:bg-[#2E2E34] hover:text-[#FAFAFA] ${
                      layer.locked ? 'text-[#EC4899]' : ''
                    }`}
                  >
                    {layer.locked ? <Lock size={12} /> : <Unlock size={12} />}
                  </button>
                  <button
                    type="button"
                    title="Delete layer"
                    onClick={() => deleteLayer(layer.id)}
                    className="rounded p-1 hover:bg-[#EC4899]/20 hover:text-[#EC4899]"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
