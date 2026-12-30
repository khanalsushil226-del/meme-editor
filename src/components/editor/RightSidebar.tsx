import { Flame, Image as ImageIcon, Layers3, SlidersHorizontal, Type } from 'lucide-react'
import { hasActiveAdjustments, hasActiveDeepFry } from '../../utils/imageFilters'
import { useEditorStore } from '../../store/editorStore'
import { SectionTitle, SliderField } from '../ui/Controls'
import { ImageControls } from './ImageControls'
import { LayerList } from './LayerList'
import { StickerControls } from './StickerControls'
import { TextControls } from './TextControls'

export const RightSidebar = () => {
  const project = useEditorStore((state) => state.project)
  const setActiveTab = useEditorStore((state) => state.setActiveTab)
  const updateFilters = useEditorStore((state) => state.updateFilters)

  const selectedLayer = project.layers.find((layer) => layer.id === project.selectedLayerId)
  const multiSelect = project.selectedLayerIds.length > 1
  const filtersActive = hasActiveAdjustments(project.filters)
  const deepFryActive = hasActiveDeepFry(project.deepFry)

  let title = 'Canvas Settings'
  let Icon = SlidersHorizontal
  if (multiSelect) {
    title = 'Multiple Layers'
    Icon = Layers3
  } else if (selectedLayer?.type === 'text') {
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
    <aside className="flex h-full min-h-0 flex-col border border-[#292929] bg-[#111111]">
      <div className="flex items-center gap-2.5 border-b border-[#292929] px-3 py-3">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[#FFFFFF] bg-[#FFFFFF] text-[#000000]">
          <Icon size={15} />
        </span>
        <div className="min-w-0">
          <div className="truncate text-xs font-bold text-[#FFFFFF]">{title}</div>
          <div className="font-mono text-[10px] text-[#A3A3A3]">
            {project.width} × {project.height} px
          </div>
        </div>
      </div>

      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-3">
        {selectedLayer?.type === 'text' && <TextControls layer={selectedLayer} />}

        {selectedLayer?.type === 'sticker' && <StickerControls layer={selectedLayer} />}

        {(multiSelect || (!selectedLayer && project.selection !== 'image')) && (
          <div className="space-y-4">
            {project.image && (
              <div className="flex items-center gap-2.5 rounded-lg border border-[#292929] bg-[#1A1A1A] p-2.5">
                <img
                  src={project.image.src}
                  alt={project.image.name}
                  className="h-11 w-11 rounded border border-[#292929] object-cover"
                />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-xs font-medium text-[#FFFFFF]">
                    {project.image.name}
                  </div>
                  <div className="text-[10px] text-[#A3A3A3]">
                    {project.image.templateId ? 'Meme template' : 'Uploaded image'}
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-3 rounded-lg border border-[#292929] bg-[#1A1A1A] p-3">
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
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => setActiveTab('filters')}
                className={`flex items-center justify-center gap-1.5 rounded-lg border py-2 text-[11px] font-medium transition ${
                  filtersActive
                    ? 'border-[#FFFFFF] bg-[#FFFFFF] text-[#000000]'
                    : 'border-[#292929] bg-[#1A1A1A] text-[#A3A3A3] hover:border-[#FFFFFF] hover:text-[#FFFFFF]'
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
                    ? 'border-[#FFFFFF] bg-[#FFFFFF] text-[#000000]'
                    : 'border-[#292929] bg-[#1A1A1A] text-[#A3A3A3] hover:border-[#FFFFFF] hover:text-[#FFFFFF]'
                }`}
              >
                <Flame size={13} />
                Deep fry
              </button>
            </div>
          </div>
        )}

        {!multiSelect && !selectedLayer && project.selection === 'image' && <ImageControls />}

        <div className="border-t border-[#292929] pt-4">
          <LayerList />
        </div>
      </div>
    </aside>
  )
}
