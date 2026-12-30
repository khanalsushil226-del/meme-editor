import { useEffect, useState } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  Layers3,
  LayoutGrid,
  RotateCcw,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { useEditorStore } from '../../store/editorStore'
import { useViewStore } from '../../store/viewStore'
import { CanvasWorkspace } from './CanvasWorkspace'
import { EditorToolbar } from './EditorToolbar'
import { ExportDialog } from './ExportDialog'
import { LeftSidebar } from './LeftSidebar'
import { RightSidebar } from './RightSidebar'

type MobilePanel = 'canvas' | 'assets' | 'controls'

const ConfirmDialog = () => {
  const confirmAction = useEditorStore((state) => state.confirmAction)
  const setConfirmAction = useEditorStore((state) => state.setConfirmAction)
  const executeConfirm = useEditorStore((state) => state.executeConfirm)

  if (!confirmAction) return null
  const isNew = confirmAction === 'new'

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#000000]/85 p-4"
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) setConfirmAction(null)
      }}
    >
      <div className="mc-fade-in w-full max-w-sm rounded-lg border border-[#292929] bg-[#111111] p-5">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#FFFFFF] bg-[#FFFFFF] text-[#000000]">
          <AlertTriangle size={20} />
        </div>
        <h2 className="mt-3 text-base font-bold text-[#FFFFFF]">
          {isNew ? 'Start a new project?' : 'Reset this project?'}
        </h2>
        <p className="mt-1.5 text-xs leading-relaxed text-[#A3A3A3]">
          {isNew
            ? 'This clears your current image, layers and adjustments. Export first if you want to keep a copy.'
            : 'This restores the starter template and clears all edits, layers and effects.'}
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setConfirmAction(null)}
            className="rounded-md border border-[#292929] bg-[#1A1A1A] px-3.5 py-2 text-xs font-medium text-[#FFFFFF] transition hover:border-[#FFFFFF]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={executeConfirm}
            className="rounded-md bg-[#FFFFFF] px-3.5 py-2 text-xs font-bold text-[#000000] transition hover:bg-[#D4D4D4]"
          >
            {isNew ? 'New Project' : 'Reset Project'}
          </button>
        </div>
      </div>
    </div>
  )
}

const ToastBanner = () => {
  const toast = useEditorStore((state) => state.toast)
  const dismissToast = useEditorStore((state) => state.dismissToast)

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(dismissToast, 3200)
    return () => window.clearTimeout(timer)
  }, [toast, dismissToast])

  if (!toast) return null
  const Icon = toast.tone === 'error' ? AlertTriangle : toast.tone === 'success' ? CheckCircle2 : Info

  return (
    <div className="mc-fade-in fixed bottom-12 right-4 z-50 flex max-w-sm items-center gap-2.5 rounded-lg border border-[#292929] bg-[#1A1A1A] px-3.5 py-2.5">
      <Icon size={15} className="shrink-0 text-[#FFFFFF]" />
      <span className="text-xs text-[#FFFFFF]">{toast.message}</span>
      <button
        type="button"
        onClick={dismissToast}
        aria-label="Dismiss notification"
        className="ml-1 rounded p-0.5 text-[#A3A3A3] hover:text-[#FFFFFF]"
      >
        <X size={13} />
      </button>
    </div>
  )
}

const DraftBanner = () => {
  const savedDraft = useEditorStore((state) => state.savedDraft)
  const restoreDraft = useEditorStore((state) => state.restoreDraft)
  const dismissDraft = useEditorStore((state) => state.dismissDraft)

  if (!savedDraft) return null
  return (
    <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#292929] bg-[#1A1A1A] px-3 py-1.5 text-[11px] text-[#FFFFFF]">
      <span className="flex items-center gap-2 truncate">
        <RotateCcw size={13} className="shrink-0" />
        <span className="truncate">Found an earlier editing session.</span>
      </span>
      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={restoreDraft}
          className="rounded bg-[#FFFFFF] px-2.5 py-1 text-[10px] font-bold text-[#000000] transition hover:bg-[#D4D4D4]"
        >
          Restore
        </button>
        <button
          type="button"
          onClick={dismissDraft}
          aria-label="Dismiss draft"
          className="rounded p-1 text-[#A3A3A3] hover:text-[#FFFFFF]"
        >
          <X size={13} />
        </button>
      </div>
    </div>
  )
}

const StatusBar = () => {
  const project = useEditorStore((state) => state.project)
  const fitScale = useViewStore((state) => state.fitScale)
  const zoomFactor = useViewStore((state) => state.zoomFactor)
  const selectedLayer = project.layers.find((layer) => layer.id === project.selectedLayerId)
  const selectionLabel =
    project.selectedLayerIds.length > 1
      ? `${project.selectedLayerIds.length} layers selected`
      : selectedLayer
        ? selectedLayer.name
        : project.selection === 'image'
          ? project.imageLayer.name
          : 'None'

  return (
    <footer className="flex h-7 shrink-0 items-center justify-between gap-3 border-t border-[#292929] bg-[#0A0A0A] px-3 font-mono text-[10px] text-[#A3A3A3]">
      <div className="flex min-w-0 items-center gap-3">
        <span className="shrink-0">
          {project.width} × {project.height} px
        </span>
        <span className="hidden shrink-0 sm:inline">
          Zoom {Math.round(fitScale * zoomFactor * 100)}%
        </span>
      </div>
      <div className="flex min-w-0 items-center gap-3">
        <span className="truncate">Selected: {selectionLabel}</span>
        <span className="shrink-0">
          Layers {project.layers.length + (project.image ? 1 : 0)}
        </span>
      </div>
    </footer>
  )
}

export const EditorLayout = () => {
  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const leftOpen = useViewStore((state) => state.leftOpen)
  const rightOpen = useViewStore((state) => state.rightOpen)
  const [mobilePanel, setMobilePanel] = useState<MobilePanel>('canvas')

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-[#000000] text-[#FFFFFF]">
      <EditorToolbar />
      <DraftBanner />

      {isDesktop ? (
        <main className="flex min-h-0 flex-1 gap-2 p-2">
          {leftOpen && (
            <div className="w-[264px] shrink-0">
              <LeftSidebar />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <CanvasWorkspace />
          </div>
          {rightOpen && (
            <div className="w-[300px] shrink-0">
              <RightSidebar />
            </div>
          )}
        </main>
      ) : (
        <>
          <main className="min-h-0 flex-1 p-2">
            {mobilePanel === 'canvas' && <CanvasWorkspace />}
            {mobilePanel === 'assets' && <LeftSidebar />}
            {mobilePanel === 'controls' && <RightSidebar />}
          </main>

          <nav
            className="flex h-14 shrink-0 items-center justify-around border-t border-[#292929] bg-[#111111] px-2"
            aria-label="Editor panels"
          >
            {[
              { id: 'assets' as const, label: 'Create', icon: LayoutGrid },
              { id: 'canvas' as const, label: 'Canvas', icon: Layers3 },
              { id: 'controls' as const, label: 'Controls', icon: SlidersHorizontal },
            ].map((item) => {
              const Icon = item.icon
              const active = mobilePanel === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setMobilePanel(item.id)}
                  className={`flex flex-col items-center gap-1 rounded-lg px-5 py-1.5 text-[10px] font-semibold uppercase tracking-wide transition ${
                    active ? 'text-[#FFFFFF]' : 'text-[#666666] hover:text-[#FFFFFF]'
                  }`}
                >
                  <Icon size={18} />
                  {item.label}
                </button>
              )
            })}
          </nav>
        </>
      )}

      <StatusBar />
      <ExportDialog />
      <ConfirmDialog />
      <ToastBanner />
    </div>
  )
}
