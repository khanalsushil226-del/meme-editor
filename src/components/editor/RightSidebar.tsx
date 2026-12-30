import { Flame, Image as ImageIcon, SlidersHorizontal, Type, Upload } from 'lucide-react'
import { hasActiveAdjustments, hasActiveDeepFry } from '../../utils/imageFilters'
import { useEditorStore } from '../../store/editorStore'
import { SectionTitle, SliderField, ToggleField } from '../ui/Controls'
import { LayerList } from './LayerList'
import { StickerControls } from './StickerControls'
import { TextControls } from './TextControls'

export const RightSidebar = () => {
  const project = useEditorStore((state) => state.project)
  const setActiveTab = useEditorStore((state) => state.setActiveTab)
  const updateFilters = useEditorStore((state) => state.updateFilters)
  const updateDeepFry = useEditorStore((state) => state.updateDeepFry)

  const selectedLayer = project.layers.find((layer) => layer.id === project.selectedLayerId)
  const filtersActive = hasActiveAdjustments(project.filters)
  const deepFryActive = hasActiveDeepFry(project.deepFry)

  let title = 'Canvas Settings'
  let Icon = SlidersHorizontal
  if (selectedLayer?.type === 'text') {
    title = 'Text Layer'
    Icon = Type
  } else if (selectedLayer?.type === 'sticker') {
    title = 'Sticker Layer'
    Icon = SlidersHorizontal
  } else if (project.selection === 'image') {
    title = 'Image Settings'
    Icon = ImageIcon
  }

  return (
    <aside className="flex h-full min-h-0 flex-col rounded-xl border border-[#2E2E34] bg-[#18181B]">
      <div className="flex items-center gap-2 border-b border-[#2E2E34] px-3 py-3">
        <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#A855F7]/15 text-[#C084FC]">
          <Icon size={15} />
        </span>
        <div className="min-w-0">
          <div className="text-xs font-semibold text-[#FAFAFA]">{title}</div>
          <div className="font-mono text-[10px] text-[#A1A1AA]">
            {project.width} × {project.height} px
          </div>
        </div>
      </div>

      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-3">
        {selectedLayer?.type === 'text' && <TextControls layer={selectedLayer} />}

        {selectedLayer?.type === 'sticker' && <StickerControls layer={selectedLayer} />}

        {!selectedLayer && (
          <div className="space-y-4">
            {project.image && (
              <div className="flex items-center gap-3 rounded-lg border border-[#2E2E34] bg-[#202024] p-2.5">
                <img
                  src={project.image.src}
                  alt={project.image.name}
                  className="h-12 w-12 rounded-md border border-[#3F3F46] object-cover"
                />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-xs font-medium text-[#FAFAFA]">
                    {project.image.name}
                  </div>
                  <div className="text-[10px] text-[#A1A1AA]">
                    {project.image.templateId ? 'Meme template' : 'Uploaded image'}
                  </div>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => setActiveTab('upload')}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#2E2E34] bg-[#202024] py-2 text-xs font-medium text-[#FAFAFA] transition hover:border-[#A855F7]"
            >
              <Upload size={14} />
              {project.image ? 'Replace image' : 'Upload image'}
            </button>

            <div className="space-y-3 rounded-lg border border-[#2E2E34] bg-[#202024]/60 p-3">
              <SectionTitle>Quick Adjustments</SectionTitle>
              <SliderField
                label="Brightness"
                value={project.filters.brightness}
                min={0}
                max={200}
                unit="%"
                onChange={(brightness) => updateFilters({ brightness }, 'quick:brightness')}
              />
              <SliderField
                label="Contrast"
                value={project.filters.contrast}
                min={0}
                max={200}
                unit="%"
                onChange={(contrast) => updateFilters({ contrast }, 'quick:contrast')}
              />
              <SliderField
                label="Saturation"
                value={project.filters.saturation}
                min={0}
                max={200}
                unit="%"
                onChange={(saturation) => updateFilters({ saturation }, 'quick:saturation')}
              />
              <ToggleField
                label="Deep Fry"
                checked={project.deepFry.enabled}
                onChange={(enabled) => updateDeepFry({ enabled })}
              />
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => setActiveTab('filters')}
                className={`flex items-center justify-center gap-1.5 rounded-lg border py-2 text-[11px] font-medium transition ${
                  filtersActive
                    ? 'border-[#A855F7]/60 bg-[#A855F7]/10 text-[#C084FC]'
                    : 'border-[#2E2E34] bg-[#202024] text-[#A1A1AA] hover:text-[#FAFAFA]'
                }`}
              >
                <SlidersHorizontal size={13} />
                All filters
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('effects')}
                className={`flex items-center justify-center gap-1.5 rounded-lg border py-2 text-[11px] font-medium transition ${
                  deepFryActive
                    ? 'border-[#EC4899]/60 bg-[#EC4899]/10 text-[#EC4899]'
                    : 'border-[#2E2E34] bg-[#202024] text-[#A1A1AA] hover:text-[#FAFAFA]'
                }`}
              >
                <Flame size={13} />
                Deep fry
              </button>
            </div>
          </div>
        )}

        <div className="border-t border-[#2E2E34] pt-4">
          <LayerList />
        </div>
      </div>
    </aside>
  )
}
