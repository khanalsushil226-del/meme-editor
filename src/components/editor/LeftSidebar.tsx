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
import { STICKER_CATEGORIES, STICKERS, type StickerCategory } from '../../assets/stickers'
import { useImageUpload } from '../../hooks/useImageUpload'
import { useEditorStore } from '../../store/editorStore'
import type { EditorTab } from '../../types/editor'
import { SectionTitle } from '../ui/Controls'
import { DeepFryControls, FilterControls } from './FilterControls'
import { TemplateGallery } from './TemplateGallery'

const TOOLS: Array<{ id: EditorTab; label: string; icon: typeof Upload }> = [
  { id: 'upload', label: 'Upload', icon: Upload },
  { id: 'templates', label: 'Templates', icon: LayoutGrid },
  { id: 'text', label: 'Text', icon: Type },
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
  const [stickerCategory, setStickerCategory] = useState<StickerCategory | 'All'>('All')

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
  const visibleStickers =
    stickerCategory === 'All'
      ? STICKERS
      : STICKERS.filter((sticker) => sticker.category === stickerCategory)

  return (
    <aside className="flex h-full min-h-0 flex-col border border-[#292929] bg-[#111111]">
      <div className="border-b border-[#292929] px-3 py-3">
        <SectionTitle>Create</SectionTitle>
        <nav className="mt-2.5 grid grid-cols-3 gap-1.5" aria-label="Editor tools">
          {TOOLS.map((tool) => {
            const Icon = tool.icon
            const active = activeTab === tool.id
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => setActiveTab(tool.id)}
                className={`flex flex-col items-center justify-center gap-1 rounded-lg border py-2.5 text-[10px] font-semibold uppercase tracking-wide transition ${
                  active
                    ? 'border-[#FFFFFF] bg-[#FFFFFF] text-[#000000]'
                    : 'border-[#292929] bg-[#1A1A1A] text-[#A3A3A3] hover:border-[#666666] hover:text-[#FFFFFF]'
                }`}
              >
                <Icon size={16} />
                <span>{tool.label}</span>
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
                event.dataTransfer.dropEffect = 'copy'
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
              className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed px-4 py-9 text-center transition ${
                dropActive
                  ? 'border-[#FFFFFF] bg-[#1A1A1A]'
                  : 'border-[#404040] bg-[#0A0A0A] hover:border-[#FFFFFF]'
              }`}
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-[#292929] bg-[#1A1A1A] text-[#FFFFFF]">
                <ImagePlus size={22} />
              </div>
              <p className="mt-3 text-xs font-bold text-[#FFFFFF]">Drop your image here</p>
              <p className="mt-1 text-[11px] text-[#A3A3A3]">or click to browse files</p>
              <p className="mt-3 rounded border border-[#292929] bg-[#111111] px-2 py-1 font-mono text-[10px] text-[#666666]">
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
              <div className="space-y-2.5 rounded-lg border border-[#292929] bg-[#1A1A1A] p-2.5">
                <div className="flex items-center gap-2.5">
                  <img
                    src={image.src}
                    alt={image.name}
                    className="h-11 w-11 rounded border border-[#292929] object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-xs font-medium text-[#FFFFFF]">{image.name}</div>
                    <div className="font-mono text-[10px] text-[#A3A3A3]">
                      {image.width} × {image.height}
                    </div>
                  </div>
                </div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-md border border-[#292929] bg-[#111111] py-1.5 text-[11px] text-[#FFFFFF] transition hover:border-[#FFFFFF]"
                  >
                    <Upload size={12} />
                    Replace
                  </button>
                  <button
                    type="button"
                    onClick={clearImage}
                    className="flex items-center justify-center gap-1.5 rounded-md border border-[#292929] bg-[#111111] px-2.5 py-1.5 text-[11px] text-[#A3A3A3] transition hover:border-[#FFFFFF] hover:text-[#FFFFFF]"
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
                  className="flex items-center gap-3 rounded-lg border border-[#292929] bg-[#1A1A1A] px-3 py-2.5 text-left transition hover:border-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000] group"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded border border-[#292929] bg-[#111111] text-[#FFFFFF] group-hover:border-[#000000] group-hover:bg-[#000000] group-hover:text-[#FFFFFF]">
                    <Type size={15} />
                  </span>
                  <span>
                    <span className="block text-xs font-semibold">{item.label}</span>
                    <span className="block text-[10px] text-[#A3A3A3] group-hover:text-[#404040]">
                      {item.hint}
                    </span>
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
                      className="block w-full truncate rounded-lg border border-[#292929] bg-[#1A1A1A] px-3 py-2 text-left text-[11px] text-[#A3A3A3] transition hover:border-[#FFFFFF] hover:text-[#FFFFFF]"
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
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <SectionTitle>Stickers</SectionTitle>
              <span className="font-mono text-[10px] text-[#666666]">{STICKERS.length} items</span>
            </div>

            <div className="flex flex-wrap gap-1">
              {(['All', ...STICKER_CATEGORIES] as const).map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setStickerCategory(category)}
                  className={`rounded border px-2 py-1 text-[10px] font-medium transition ${
                    stickerCategory === category
                      ? 'border-[#FFFFFF] bg-[#FFFFFF] text-[#000000]'
                      : 'border-[#292929] bg-[#1A1A1A] text-[#A3A3A3] hover:border-[#666666] hover:text-[#FFFFFF]'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-2">
              {visibleStickers.map((sticker) => (
                <button
                  key={sticker.id}
                  type="button"
                  onClick={() => addSticker(sticker.id)}
                  title={`Add ${sticker.name}`}
                  className="group flex aspect-square flex-col items-center justify-center gap-1 rounded-lg border border-[#292929] bg-[#1A1A1A] p-1.5 transition hover:border-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000]"
                >
                  <img
                    src={sticker.src}
                    alt={sticker.name}
                    className="h-9 w-9 object-contain transition group-hover:scale-110"
                  />
                  <span className="w-full truncate text-center text-[9px] text-[#A3A3A3] group-hover:text-[#000000]">
                    {sticker.name}
                  </span>
                </button>
              ))}
            </div>
            <p className="text-[10px] leading-relaxed text-[#666666]">
              Click a sticker to add it. Drag, resize or rotate it directly on the canvas.
            </p>
          </div>
        )}

        {activeTab === 'filters' && <FilterControls />}
        {activeTab === 'effects' && <DeepFryControls />}
      </div>
    </aside>
  )
}
