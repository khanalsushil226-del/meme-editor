import { useRef, useState, type ChangeEvent, type DragEvent } from 'react'
import {
  Flame,
  ImagePlus,
  LayoutGrid,
  SlidersHorizontal,
  Sticker as StickerIcon,
  Trash2,
  Type,
  Upload,
} from 'lucide-react'
import { STICKERS } from '../../assets/stickers'
import { useImageUpload } from '../../hooks/useImageUpload'
import { useEditorStore } from '../../store/editorStore'
import type { EditorTab } from '../../types/editor'
import { SectionTitle } from '../ui/Controls'
import { DeepFryControls, FilterControls } from './FilterControls'
import { TemplateGallery } from './TemplateGallery'

const TOOLS: Array<{ id: EditorTab; label: string; icon: typeof Upload }> = [
  { id: 'upload', label: 'Upload Image', icon: Upload },
  { id: 'templates', label: 'Templates', icon: LayoutGrid },
  { id: 'text', label: 'Add Text', icon: Type },
  { id: 'stickers', label: 'Stickers', icon: StickerIcon },
  { id: 'filters', label: 'Filters', icon: SlidersHorizontal },
  { id: 'effects', label: 'Effects', icon: Flame },
]

export const LeftSidebar = () => {
  const activeTab = useEditorStore((state) => state.activeTab)
  const setActiveTab = useEditorStore((state) => state.setActiveTab)
  const image = useEditorStore((state) => state.project.image)
  const layers = useEditorStore((state) => state.project.layers)
  const addText = useEditorStore((state) => state.addText)
  const addSticker = useEditorStore((state) => state.addSticker)
  const selectLayer = useEditorStore((state) => state.selectLayer)
  const clearImage = useEditorStore((state) => state.clearImage)

  const onUploadFile = useImageUpload()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [dropActive, setDropActive] = useState(false)

  const handleFileInput = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) void onUploadFile(file)
    event.target.value = ''
  }

  const handleDrop = (event: DragEvent) => {
    event.preventDefault()
    setDropActive(false)
    const file = event.dataTransfer.files?.[0]
    if (file) void onUploadFile(file)
  }

  const textLayers = layers.filter((layer) => layer.type === 'text')

  return (
    <aside className="flex h-full min-h-0 flex-col rounded-xl border border-[#2E2E34] bg-[#18181B]">
      <div className="border-b border-[#2E2E34] px-3 py-3">
        <SectionTitle>Create</SectionTitle>
        <nav className="mt-2.5 grid grid-cols-2 gap-1.5" aria-label="Editor tools">
          {TOOLS.map((tool) => {
            const Icon = tool.icon
            const active = activeTab === tool.id
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => setActiveTab(tool.id)}
                className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-[11px] font-medium transition ${
                  active
                    ? 'border-[#A855F7] bg-[#A855F7]/15 text-[#FAFAFA]'
                    : 'border-[#2E2E34] bg-[#202024] text-[#A1A1AA] hover:border-[#A855F7]/50 hover:text-[#FAFAFA]'
                }`}
              >
                <Icon size={15} className={active ? 'text-[#C084FC]' : ''} />
                <span className="truncate">{tool.label}</span>
              </button>
            )
          })}
        </nav>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-3">
        {activeTab === 'upload' && (
          <div className="space-y-4">
            <SectionTitle>Upload Image</SectionTitle>
            <div
              onDragOver={(event) => {
                event.preventDefault()
                setDropActive(true)
              }}
              onDragLeave={() => setDropActive(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') fileInputRef.current?.click()
              }}
              className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-10 text-center transition ${
                dropActive
                  ? 'border-[#A855F7] bg-[#A855F7]/10'
                  : 'border-[#3F3F46] bg-[#202024] hover:border-[#A855F7]/70'
              }`}
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#A855F7]/15 text-[#C084FC]">
                <ImagePlus size={24} />
              </div>
              <p className="mt-3 text-sm font-semibold text-[#FAFAFA]">
                Drop your image here
              </p>
              <p className="mt-1 text-[11px] text-[#A1A1AA]">or click to browse files</p>
              <p className="mt-3 rounded-md border border-[#2E2E34] bg-[#18181B] px-2 py-1 font-mono text-[10px] text-[#A1A1AA]">
                PNG · JPG · JPEG · WEBP
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleFileInput}
                className="hidden"
              />
            </div>

            {image && (
              <div className="space-y-2.5 rounded-lg border border-[#2E2E34] bg-[#202024] p-3">
                <div className="flex items-center gap-2.5">
                  <img
                    src={image.src}
                    alt={image.name}
                    className="h-12 w-12 rounded-md border border-[#3F3F46] object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-xs font-medium text-[#FAFAFA]">
                      {image.name}
                    </div>
                    <div className="font-mono text-[10px] text-[#A1A1AA]">
                      {image.width} × {image.height}
                    </div>
                  </div>
                </div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-md border border-[#2E2E34] bg-[#18181B] py-1.5 text-[11px] text-[#FAFAFA] transition hover:border-[#A855F7]"
                  >
                    <Upload size={12} />
                    Replace
                  </button>
                  <button
                    type="button"
                    onClick={clearImage}
                    className="flex items-center justify-center gap-1.5 rounded-md border border-[#2E2E34] bg-[#18181B] px-2.5 py-1.5 text-[11px] text-[#A1A1AA] transition hover:border-[#EC4899] hover:text-[#EC4899]"
                  >
                    <Trash2 size={12} />
                    Remove
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'templates' && <TemplateGallery />}

        {activeTab === 'text' && (
          <div className="space-y-4">
            <SectionTitle>Add Text Layer</SectionTitle>
            <div className="grid grid-cols-1 gap-2">
              {[
                { preset: 'top' as const, label: 'Top Caption', hint: 'Classic top text' },
                { preset: 'bottom' as const, label: 'Bottom Caption', hint: 'Classic bottom text' },
                { preset: 'caption' as const, label: 'Custom Text', hint: 'Centered new layer' },
              ].map((item) => (
                <button
                  key={item.preset}
                  type="button"
                  onClick={() => addText(item.preset)}
                  className="flex items-center gap-3 rounded-lg border border-[#2E2E34] bg-[#202024] px-3 py-2.5 text-left transition hover:border-[#A855F7] hover:bg-[#A855F7]/10"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[#A855F7]/15 text-[#C084FC]">
                    <Type size={16} />
                  </span>
                  <span>
                    <span className="block text-xs font-semibold text-[#FAFAFA]">{item.label}</span>
                    <span className="block text-[10px] text-[#A1A1AA]">{item.hint}</span>
                  </span>
                </button>
              ))}
            </div>

            {textLayers.length > 0 && (
              <div className="space-y-2">
                <SectionTitle>Text Layers ({textLayers.length})</SectionTitle>
                <div className="space-y-1.5">
                  {textLayers.map((layer) => (
                    <button
                      key={layer.id}
                      type="button"
                      onClick={() => selectLayer(layer.id)}
                      className="block w-full truncate rounded-lg border border-[#2E2E34] bg-[#202024] px-3 py-2 text-left text-[11px] text-[#D4D4D8] transition hover:border-[#A855F7]/60 hover:text-[#FAFAFA]"
                    >
                      {layer.text || '(empty text)'}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'stickers' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <SectionTitle>Stickers</SectionTitle>
              <span className="font-mono text-[10px] text-[#A1A1AA]">{STICKERS.length} items</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {STICKERS.map((sticker) => (
                <button
                  key={sticker.id}
                  type="button"
                  onClick={() => addSticker(sticker.id)}
                  title={`Add ${sticker.name}`}
                  className="group flex aspect-square flex-col items-center justify-center gap-1 rounded-lg border border-[#2E2E34] bg-[#202024] p-2 transition hover:-translate-y-0.5 hover:border-[#A855F7]"
                >
                  <img
                    src={sticker.src}
                    alt={sticker.name}
                    className="h-10 w-10 object-contain transition group-hover:scale-110"
                  />
                  <span className="text-[9px] text-[#A1A1AA] group-hover:text-[#FAFAFA]">
                    {sticker.name}
                  </span>
                </button>
              ))}
            </div>
            <p className="text-[10px] leading-relaxed text-[#A1A1AA]">
              Click a sticker to add it to the canvas. Drag, resize or rotate it directly.
            </p>
          </div>
        )}

        {activeTab === 'filters' && <FilterControls />}
        {activeTab === 'effects' && <DeepFryControls />}
      </div>
    </aside>
  )
}
