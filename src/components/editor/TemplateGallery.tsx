import { useMemo, useState } from 'react'
import { Check, ImagePlus, Search } from 'lucide-react'
import { TEMPLATE_CATEGORIES, TEMPLATES } from '../../assets/templates'
import { useEditorStore } from '../../store/editorStore'
import type { TemplateCategory } from '../../types/editor'

export const TemplateGallery = () => {
  const image = useEditorStore((state) => state.project.image)
  const loadTemplate = useEditorStore((state) => state.loadTemplate)
  const setActiveTab = useEditorStore((state) => state.setActiveTab)
  const [category, setCategory] = useState<TemplateCategory | 'All'>('All')
  const [query, setQuery] = useState('')

  const filtered = useMemo(
    () =>
      TEMPLATES.filter((template) => {
        const matchesCategory = category === 'All' || template.category === category
        const matchesQuery =
          !query.trim() ||
          template.name.toLowerCase().includes(query.trim().toLowerCase()) ||
          template.category.toLowerCase().includes(query.trim().toLowerCase())
        return matchesCategory && matchesQuery
      }),
    [category, query],
  )

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search size={14} className="pointer-events-none absolute left-2.5 top-2.5 text-[#666666]" />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search templates..."
          aria-label="Search templates"
          className="w-full rounded-lg border border-[#292929] bg-[#1A1A1A] py-2 pl-8 pr-2.5 text-xs text-[#FFFFFF] outline-none transition placeholder:text-[#666666] focus:border-[#FFFFFF]"
        />
      </div>

      <div className="flex flex-wrap gap-1">
        {(['All', ...TEMPLATE_CATEGORIES] as const).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setCategory(item)}
            className={`rounded-md border px-2 py-1 text-[10px] font-medium transition ${
              category === item
                ? 'border-[#FFFFFF] bg-[#FFFFFF] text-[#000000]'
                : 'border-[#292929] bg-[#1A1A1A] text-[#A3A3A3] hover:border-[#666666] hover:text-[#FFFFFF]'
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[#292929] px-3 py-8 text-center text-[11px] text-[#A3A3A3]">
          No templates match your search.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          {filtered.map((template) => {
            const active = image?.templateId === template.id
            return (
              <button
                key={template.id}
                type="button"
                onClick={() => loadTemplate(template)}
                className={`group overflow-hidden rounded-lg border text-left transition hover:-translate-y-0.5 ${
                  active ? 'border-[#FFFFFF]' : 'border-[#292929] hover:border-[#FFFFFF]'
                }`}
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-[#000000]">
                  <img
                    src={template.src}
                    alt={template.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-200 group-hover:scale-105"
                  />
                  {active && (
                    <span className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#FFFFFF] text-[#000000]">
                      <Check size={12} strokeWidth={3} />
                    </span>
                  )}
                </div>
                <div className="bg-[#1A1A1A] px-2 py-1.5">
                  <div className="truncate text-[11px] font-semibold text-[#FFFFFF]">
                    {template.name}
                  </div>
                  <div className="text-[9px] uppercase tracking-wider text-[#666666]">
                    {template.category}
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      )}

      <button
        type="button"
        onClick={() => setActiveTab('upload')}
        className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-[#404040] py-2.5 text-xs text-[#A3A3A3] transition hover:border-[#FFFFFF] hover:text-[#FFFFFF]"
      >
        <ImagePlus size={14} />
        Use your own image
      </button>
    </div>
  )
}
