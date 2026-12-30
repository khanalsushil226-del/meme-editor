import {
  Download,
  FilePlus2,
  Flame,
  Maximize2,
  Minus,
  PanelLeft,
  PanelRight,
  Plus,
  Redo2,
  RotateCcw,
  Undo2,
} from 'lucide-react'
import { useEditorStore } from '../../store/editorStore'
import { useViewStore } from '../../store/viewStore'
import { IconButton } from '../ui/Controls'

export const EditorToolbar = () => {
  const project = useEditorStore((state) => state.project)
  const canUndo = useEditorStore((state) => state.past.length > 0)
  const canRedo = useEditorStore((state) => state.future.length > 0)
  const undo = useEditorStore((state) => state.undo)
  const redo = useEditorStore((state) => state.redo)
  const setConfirmAction = useEditorStore((state) => state.setConfirmAction)
  const setExportOpen = useEditorStore((state) => state.setExportOpen)

  const fitScale = useViewStore((state) => state.fitScale)
  const zoomFactor = useViewStore((state) => state.zoomFactor)
  const zoomIn = useViewStore((state) => state.zoomIn)
  const zoomOut = useViewStore((state) => state.zoomOut)
  const resetZoom = useViewStore((state) => state.resetZoom)
  const leftOpen = useViewStore((state) => state.leftOpen)
  const rightOpen = useViewStore((state) => state.rightOpen)
  const toggleLeft = useViewStore((state) => state.toggleLeft)
  const toggleRight = useViewStore((state) => state.toggleRight)

  return (
    <header className="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-[#292929] bg-[#0A0A0A] px-3">
      <div className="flex min-w-0 items-center gap-2.5">
        <div className="hidden items-center gap-0.5 sm:flex">
          <IconButton title="Toggle create panel" active={leftOpen} onClick={toggleLeft}>
            <PanelLeft size={16} />
          </IconButton>
        </div>
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#FFFFFF] bg-[#FFFFFF] text-[#000000]">
          <Flame size={18} strokeWidth={2.5} />
        </div>
        <div className="leading-none">
          <div className="flex items-center gap-2">
            <span className="text-[15px] font-black tracking-[-0.03em] text-[#FFFFFF]">MEMECHAOS</span>
            <span className="hidden rounded border border-[#292929] px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-widest text-[#A3A3A3] md:inline">
              Editor
            </span>
          </div>
          <span className="hidden max-w-[180px] truncate text-[10px] text-[#666666] md:block">
            {project.image ? project.image.name : 'Untitled project'}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => setConfirmAction('new')}
          title="New Project"
          className="flex items-center gap-1.5 rounded-md border border-[#292929] bg-[#1A1A1A] px-2.5 py-2 text-xs font-medium text-[#FFFFFF] transition hover:border-[#666666]"
        >
          <FilePlus2 size={15} />
          <span className="hidden lg:inline">New</span>
        </button>

        <div className="flex items-center rounded-md border border-[#292929] bg-[#1A1A1A] p-0.5">
          <IconButton title="Undo (Ctrl+Z)" onClick={undo} disabled={!canUndo}>
            <Undo2 size={15} />
          </IconButton>
          <IconButton title="Redo (Ctrl+Shift+Z)" onClick={redo} disabled={!canRedo}>
            <Redo2 size={15} />
          </IconButton>
        </div>

        <button
          type="button"
          onClick={() => setConfirmAction('reset')}
          title="Reset to starter project"
          className="flex items-center gap-1.5 rounded-md border border-[#292929] bg-[#1A1A1A] px-2.5 py-2 text-xs font-medium text-[#FFFFFF] transition hover:border-[#666666]"
        >
          <RotateCcw size={15} />
          <span className="hidden lg:inline">Reset</span>
        </button>

        <div className="hidden items-center rounded-md border border-[#292929] bg-[#1A1A1A] p-0.5 md:flex">
          <IconButton title="Zoom out" onClick={zoomOut}>
            <Minus size={14} />
          </IconButton>
          <span className="w-11 text-center font-mono text-[11px] tabular-nums text-[#FFFFFF]">
            {Math.round(fitScale * zoomFactor * 100)}%
          </span>
          <IconButton title="Zoom in" onClick={zoomIn}>
            <Plus size={14} />
          </IconButton>
          <IconButton title="Fit to screen" onClick={resetZoom}>
            <Maximize2 size={13} />
          </IconButton>
        </div>

        <div className="hidden items-center sm:flex">
          <IconButton title="Toggle properties panel" active={rightOpen} onClick={toggleRight}>
            <PanelRight size={16} />
          </IconButton>
        </div>

        <button
          type="button"
          onClick={() => setExportOpen(true)}
          className="flex items-center gap-2 rounded-md bg-[#FFFFFF] px-3 py-2 text-xs font-bold text-[#000000] transition hover:bg-[#D4D4D4] active:scale-[0.98]"
        >
          <Download size={15} strokeWidth={2.5} />
          <span>Export</span>
        </button>
      </div>
    </header>
  )
}
