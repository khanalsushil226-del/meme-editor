import { Download, FilePlus2, Flame, Redo2, RotateCcw, Undo2 } from 'lucide-react'
import { useEditorStore } from '../../store/editorStore'

export const EditorToolbar = () => {
  const project = useEditorStore((state) => state.project)
  const canUndo = useEditorStore((state) => state.past.length > 0)
  const canRedo = useEditorStore((state) => state.future.length > 0)
  const undo = useEditorStore((state) => state.undo)
  const redo = useEditorStore((state) => state.redo)
  const setConfirmAction = useEditorStore((state) => state.setConfirmAction)
  const setExportOpen = useEditorStore((state) => state.setExportOpen)

  return (
    <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-[#2E2E34] bg-[#18181B] px-3 sm:px-4">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#A855F7] text-[#09090B] shadow-[0_0_20px_rgba(168,85,247,0.35)]">
          <Flame size={20} strokeWidth={2.5} />
        </div>
        <div className="leading-none">
          <div className="flex items-center gap-2">
            <span className="text-base font-black tracking-tight text-[#FAFAFA]">MEMECHAOS</span>
            <span className="hidden rounded border border-[#A855F7]/40 bg-[#A855F7]/10 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-widest text-[#C084FC] sm:inline">
              Editor
            </span>
          </div>
          <span className="hidden text-[10px] text-[#A1A1AA] md:block">
            {project.image ? project.image.name : 'Untitled project'}
          </span>
        </div>
      </div>

      <div className="hidden items-center gap-2 rounded-md border border-[#2E2E34] bg-[#09090B] px-2.5 py-1 text-[11px] text-[#A1A1AA] lg:flex">
        <span className="font-mono text-[#FAFAFA]">
          {project.width} × {project.height}
        </span>
        <span className="text-[#3F3F46]">|</span>
        <span>{project.layers.length} layers</span>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2">
        <button
          type="button"
          onClick={() => setConfirmAction('new')}
          title="New Project"
          className="flex items-center gap-1.5 rounded-lg border border-[#2E2E34] bg-[#202024] px-2.5 py-2 text-xs font-medium text-[#FAFAFA] transition hover:border-[#A855F7]/60 hover:bg-[#2A2A30]"
        >
          <FilePlus2 size={15} />
          <span className="hidden sm:inline">New</span>
        </button>

        <div className="flex items-center rounded-lg border border-[#2E2E34] bg-[#202024] p-0.5">
          <button
            type="button"
            onClick={undo}
            disabled={!canUndo}
            title="Undo (Ctrl+Z)"
            aria-label="Undo"
            className="rounded-md p-1.5 text-[#FAFAFA] transition hover:bg-[#2E2E34] disabled:opacity-35 disabled:hover:bg-transparent"
          >
            <Undo2 size={16} />
          </button>
          <button
            type="button"
            onClick={redo}
            disabled={!canRedo}
            title="Redo (Ctrl+Shift+Z)"
            aria-label="Redo"
            className="rounded-md p-1.5 text-[#FAFAFA] transition hover:bg-[#2E2E34] disabled:opacity-35 disabled:hover:bg-transparent"
          >
            <Redo2 size={16} />
          </button>
        </div>

        <button
          type="button"
          onClick={() => setConfirmAction('reset')}
          title="Reset to starter project"
          className="flex items-center gap-1.5 rounded-lg border border-[#2E2E34] bg-[#202024] px-2.5 py-2 text-xs font-medium text-[#FAFAFA] transition hover:border-[#EC4899]/60 hover:bg-[#2A2A30]"
        >
          <RotateCcw size={15} />
          <span className="hidden sm:inline">Reset</span>
        </button>

        <button
          type="button"
          onClick={() => setExportOpen(true)}
          className="flex items-center gap-2 rounded-lg bg-[#A855F7] px-3 py-2 text-xs font-bold text-[#09090B] transition hover:bg-[#C084FC] active:scale-[0.98]"
        >
          <Download size={15} strokeWidth={2.5} />
          <span>Export Meme</span>
        </button>
      </div>
    </header>
  )
}
