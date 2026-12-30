import { Check, ImagePlus } from 'lucide-react'
import { TEMPLATES } from '../../assets/templates'
import { useEditorStore } from '../../store/editorStore'

export const TemplateGallery = () => {
  const image = useEditorStore((state) => state.project.image)
  const loadTemplate = useEditorStore((state) => state.loadTemplate)
  const setActiveTab = useEditorStore((state) => state.setActiveTab)

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-[11px] text-[#A1A1AA]">Original meme layouts</p>
        <span className="font-mono text-[10px] text-[#A1A1AA]">{TEMPLATES.length} templates</span>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {TEMPLATES.map((template) => {
          const active = image?.templateId === template.id
          return (
            <button
              key={template.id}
              type="button"
              onClick={() => loadTemplate(template)}
              className={`group overflow-hidden rounded-lg border text-left transition hover:-translate-y-0.5 ${
                active
                  ? 'border-[#A855F7] ring-1 ring-[#A855F7]/50'
                  : 'border-[#2E2E34] hover:border-[#A855F7]/60'
              }`}
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-[#09090B]">
                <img
                  src={template.src}
                  alt={template.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-200 group-hover:scale-105"
                />
                {active && (
                  <span className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#A855F7] text-[#09090B]">
                    <Check size={12} strokeWidth={3} />
                  </span>
                )}
              </div>
              <div className="bg-[#202024] px-2 py-1.5">
                <div className="truncate text-[11px] font-semibold text-[#FAFAFA]">
                  {template.name}
                </div>
                <div className="text-[9px] uppercase tracking-wider text-[#A1A1AA]">
                  {template.category}
                </div>
              </div>
            </button>
          )
        })}
      </div>

      <button
        type="button"
        onClick={() => setActiveTab('upload')}
        className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-[#3F3F46] py-2.5 text-xs text-[#A1A1AA] transition hover:border-[#A855F7] hover:text-[#FAFAFA]"
      >
        <ImagePlus size={14} />
        Use your own image
      </button>
    </div>
  )
}
