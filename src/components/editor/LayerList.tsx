import { useState, type KeyboardEvent } from 'react'
import {
  ArrowDown,
  ArrowDownToLine,
  ArrowUp,
  ArrowUpToLine,
  Copy,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Lock,
  Pencil,
  Sticker as StickerIcon,
  Trash2,
  Type,
  Unlock,
} from 'lucide-react'
import { useEditorStore } from '../../store/editorStore'
import { SectionTitle } from '../ui/Controls'

export const LayerList = () => {
  const project = useEditorStore((state) => state.project)
  const { layers, selectedLayerId, selectedLayerIds, selection, imageLayer, image } = project
  const selectLayer = useEditorStore((state) => state.selectLayer)
  const selectImage = useEditorStore((state) => state.selectImage)
  const toggleLayerVisibility = useEditorStore((state) => state.toggleLayerVisibility)
  const toggleLayerLock = useEditorStore((state) => state.toggleLayerLock)
  const reorderLayer = useEditorStore((state) => state.reorderLayer)
  const deleteLayers = useEditorStore((state) => state.deleteLayers)
  const duplicateLayers = useEditorStore((state) => state.duplicateLayers)
  const renameLayer = useEditorStore((state) => state.renameLayer)
  const updateImageLayer = useEditorStore((state) => state.updateImageLayer)
  const alignSelectedLayers = useEditorStore((state) => state.alignSelectedLayers)

  const [editingId, setEditingId] = useState<string | null>(null)
  const [draftName, setDraftName] = useState('')

  const startRename = (id: string, name: string) => {
    setEditingId(id)
    setDraftName(name)
  }

  const commitRename = () => {
    if (editingId && draftName.trim()) renameLayer(editingId, draftName.trim())
    setEditingId(null)
  }

  const onRenameKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') commitRename()
    if (event.key === 'Escape') setEditingId(null)
  }

  const displayLayers = [...layers].reverse()
  const bulkMode = selectedLayerIds.length > 1

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <SectionTitle>Layers ({layers.length + (image ? 1 : 0)})</SectionTitle>
        {layers.length > 0 && (
          <button
            type="button"
            onClick={() => selectAllOrClear()}
            className="text-[10px] text-[#666666] transition hover:text-[#FFFFFF]"
          >
            {bulkMode ? 'Clear' : 'Multi-select'}
          </button>
        )}
      </div>

      {bulkMode && (
        <div className="space-y-2 rounded-lg border border-[#FFFFFF] bg-[#1A1A1A] p-2">
          <div className="flex items-center justify-between text-[11px] font-semibold text-[#FFFFFF]">
            <span>{selectedLayerIds.length} layers selected</span>
            <div className="flex gap-1">
              <button
                type="button"
                title="Duplicate selected"
                aria-label="Duplicate selected layers"
                onClick={() => duplicateLayers(selectedLayerIds)}
                className="rounded p-1 text-[#A3A3A3] hover:bg-[#292929] hover:text-[#FFFFFF]"
              >
                <Copy size={13} />
              </button>
              <button
                type="button"
                title="Delete selected"
                aria-label="Delete selected layers"
                onClick={() => deleteLayers(selectedLayerIds)}
                className="rounded p-1 text-[#A3A3A3] hover:bg-[#292929] hover:text-[#FFFFFF]"
              >
                <Trash2 size={13} />
              </button>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-1">
            {(
              [
                ['left', 'Align left'],
                ['centerH', 'Center H'],
                ['right', 'Align right'],
                ['top', 'Align top'],
                ['centerV', 'Center V'],
                ['bottom', 'Align bottom'],
              ] as const
            ).map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                onClick={() => alignSelectedLayers(mode)}
                className="rounded border border-[#292929] bg-[#111111] py-1 text-[10px] text-[#A3A3A3] transition hover:border-[#FFFFFF] hover:text-[#FFFFFF]"
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-1.5">
        {image && (
          <div
            className={`flex items-center gap-1.5 rounded-lg border px-2 py-1.5 transition ${
              selection === 'image'
                ? 'border-[#FFFFFF] bg-[#1A1A1A]'
                : 'border-[#292929] bg-[#1A1A1A]/60 hover:border-[#666666]'
            }`}
          >
            <button
              type="button"
              onClick={selectImage}
              className="flex min-w-0 flex-1 items-center gap-2 text-left"
              title="Select base image"
            >
              <ImageIcon size={13} className="shrink-0 text-[#A3A3A3]" />
              <span className="truncate text-[11px] font-medium text-[#FFFFFF]">
                {imageLayer.name}
              </span>
            </button>
            <button
              type="button"
              title={imageLayer.visible ? 'Hide image' : 'Show image'}
              aria-label={imageLayer.visible ? 'Hide image' : 'Show image'}
              onClick={() => updateImageLayer({ visible: !imageLayer.visible })}
              className="rounded p-1 text-[#A3A3A3] hover:text-[#FFFFFF]"
            >
              {imageLayer.visible ? <Eye size={12} /> : <EyeOff size={12} />}
            </button>
            <button
              type="button"
              title={imageLayer.locked ? 'Unlock image' : 'Lock image'}
              aria-label={imageLayer.locked ? 'Unlock image' : 'Lock image'}
              onClick={() => updateImageLayer({ locked: !imageLayer.locked })}
              className={`rounded p-1 text-[#A3A3A3] hover:text-[#FFFFFF] ${
                imageLayer.locked ? 'text-[#FFFFFF]' : ''
              }`}
            >
              {imageLayer.locked ? <Lock size={12} /> : <Unlock size={12} />}
            </button>
          </div>
        )}

        {displayLayers.length === 0 ? (
          <div className="rounded-lg border border-dashed border-[#292929] px-3 py-5 text-center text-[11px] text-[#666666]">
            No text or sticker layers yet.
          </div>
        ) : (
          displayLayers.map((layer, displayIndex) => {
            const actualIndex = layers.length - 1 - displayIndex
            const isSelected = selectedLayerIds.includes(layer.id)
            const isLastSelected = layer.id === selectedLayerId
            const isEditing = editingId === layer.id

            return (
              <div
                key={layer.id}
                className={`rounded-lg border transition ${
                  isSelected
                    ? 'border-[#FFFFFF] bg-[#1A1A1A]'
                    : 'border-[#292929] bg-[#1A1A1A]/60 hover:border-[#666666]'
                }`}
              >
                <div className="flex items-center gap-1 px-2 py-1.5">
                  <button
                    type="button"
                    onClick={(event) => selectLayer(layer.id, event.shiftKey || event.ctrlKey || event.metaKey)}
                    className="flex min-w-0 flex-1 items-center gap-2 text-left"
                    title={`Select ${layer.name} (Shift+click for multi-select)`}
                  >
                    <span className="shrink-0 text-[#A3A3A3]">
                      {layer.type === 'text' ? <Type size={13} /> : <StickerIcon size={13} />}
                    </span>
                    {isEditing ? (
                      <input
                        autoFocus
                        value={draftName}
                        onChange={(event) => setDraftName(event.target.value)}
                        onBlur={commitRename}
                        onKeyDown={onRenameKeyDown}
                        onClick={(event) => event.stopPropagation()}
                        className="w-full rounded border border-[#FFFFFF] bg-[#0A0A0A] px-1 py-0.5 text-[11px] text-[#FFFFFF] outline-none"
                      />
                    ) : (
                      <span
                        className={`truncate text-[11px] font-medium ${
                          isSelected ? 'text-[#FFFFFF]' : 'text-[#A3A3A3]'
                        }`}
                      >
                        {layer.name}
                      </span>
                    )}
                  </button>
                  <div className="flex shrink-0 items-center gap-0.5 text-[#A3A3A3]">
                    <button
                      type="button"
                      title="Rename layer"
                      aria-label={`Rename ${layer.name}`}
                      onClick={() => startRename(layer.id, layer.name)}
                      className="rounded p-1 hover:text-[#FFFFFF]"
                    >
                      <Pencil size={11} />
                    </button>
                    <button
                      type="button"
                      title={layer.visible ? 'Hide layer' : 'Show layer'}
                      aria-label={layer.visible ? 'Hide layer' : 'Show layer'}
                      onClick={() => toggleLayerVisibility(layer.id)}
                      className="rounded p-1 hover:text-[#FFFFFF]"
                    >
                      {layer.visible ? <Eye size={12} /> : <EyeOff size={12} />}
                    </button>
                    <button
                      type="button"
                      title={layer.locked ? 'Unlock layer' : 'Lock layer'}
                      aria-label={layer.locked ? 'Unlock layer' : 'Lock layer'}
                      onClick={() => toggleLayerLock(layer.id)}
                      className={`rounded p-1 hover:text-[#FFFFFF] ${
                        layer.locked ? 'text-[#FFFFFF]' : ''
                      }`}
                    >
                      {layer.locked ? <Lock size={12} /> : <Unlock size={12} />}
                    </button>
                  </div>
                </div>

                {isLastSelected && (
                  <div className="flex items-center justify-between border-t border-[#292929] px-2 py-1 text-[#A3A3A3]">
                    <div className="flex items-center gap-0.5">
                      <button
                        type="button"
                        title="Bring to front"
                        aria-label="Bring to front"
                        disabled={actualIndex === layers.length - 1}
                        onClick={() => reorderLayer(layer.id, 'front')}
                        className="rounded p-1 hover:text-[#FFFFFF] disabled:opacity-25"
                      >
                        <ArrowUpToLine size={12} />
                      </button>
                      <button
                        type="button"
                        title="Bring forward"
                        aria-label="Bring forward"
                        disabled={actualIndex === layers.length - 1}
                        onClick={() => reorderLayer(layer.id, 'up')}
                        className="rounded p-1 hover:text-[#FFFFFF] disabled:opacity-25"
                      >
                        <ArrowUp size={12} />
                      </button>
                      <button
                        type="button"
                        title="Send backward"
                        aria-label="Send backward"
                        disabled={actualIndex === 0}
                        onClick={() => reorderLayer(layer.id, 'down')}
                        className="rounded p-1 hover:text-[#FFFFFF] disabled:opacity-25"
                      >
                        <ArrowDown size={12} />
                      </button>
                      <button
                        type="button"
                        title="Send to back"
                        aria-label="Send to back"
                        disabled={actualIndex === 0}
                        onClick={() => reorderLayer(layer.id, 'back')}
                        className="rounded p-1 hover:text-[#FFFFFF] disabled:opacity-25"
                      >
                        <ArrowDownToLine size={12} />
                      </button>
                    </div>
                    <div className="flex items-center gap-0.5">
                      <button
                        type="button"
                        title="Duplicate layer"
                        aria-label="Duplicate layer"
                        onClick={() => duplicateLayers([layer.id])}
                        className="rounded p-1 hover:text-[#FFFFFF]"
                      >
                        <Copy size={12} />
                      </button>
                      <button
                        type="button"
                        title="Delete layer"
                        aria-label="Delete layer"
                        onClick={() => deleteLayers([layer.id])}
                        className="rounded p-1 hover:text-[#FFFFFF]"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )
          })
        )}
      </div>
    </div>
  )

  function selectAllOrClear() {
    const store = useEditorStore.getState()
    if (store.project.selectedLayerIds.length > 1) store.clearSelection()
    else store.selectAllLayers()
  }
}
