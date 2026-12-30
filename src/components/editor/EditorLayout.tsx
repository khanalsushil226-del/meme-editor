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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#09090B]/80 p-4 backdrop-blur-sm"
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) setConfirmAction(null)
      }}
    >
      <div className="mc-fade-in w-full max-w-sm rounded-2xl border border-[#2E2E34] bg-[#18181B] p-5 shadow-2xl">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EC4899]/15 text-[#EC4899]">
          <AlertTriangle size={20} />
        </div>
        <h2 className="mt-3 text-base font-bold text-[#FAFAFA]">
          {isNew ? 'Start a new project?' : 'Reset this project?'}
        </h2>
        <p className="mt-1.5 text-xs leading-relaxed text-[#A1A1AA]">
          {isNew
            ? 'This clears your current image, layers and adjustments. Export first if you want to keep a copy.'
            : 'This restores the starter template and clears all edits, layers and effects.'}
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setConfirmAction(null)}
            className="rounded-lg border border-[#2E2E34] bg-[#202024] px-3.5 py-2 text-xs font-medium text-[#FAFAFA] transition hover:border-[#A855F7]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={executeConfirm}
            className="rounded-lg bg-[#EC4899] px-3.5 py-2 text-xs font-bold text-[#09090B] transition hover:bg-[#F472B6]"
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
  const iconColor =
    toast.tone === 'error'
      ? 'text-[#EC4899]'
      : toast.tone === 'success'
        ? 'text-[#22C55E]'
        : 'text-[#A855F7]'

  return (
    <div className="mc-fade-in fixed bottom-5 right-5 z-50 flex max-w-sm items-center gap-2.5 rounded-xl border border-[#2E2E34] bg-[#202024] px-3.5 py-2.5 shadow-2xl">
      <Icon size={16} className={`shrink-0 ${iconColor}`} />
      <span className="text-xs text-[#FAFAFA]">{toast.message}</span>
      <button
        type="button"
        onClick={dismissToast}
        aria-label="Dismiss notification"
        className="ml-1 rounded p-0.5 text-[#A1A1AA] hover:text-[#FAFAFA]"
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
    <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#A855F7]/30 bg-[#A855F7]/10 px-3 py-1.5 text-[11px] text-[#FAFAFA]">
      <span className="flex items-center gap-2 truncate">
        <RotateCcw size={13} className="shrink-0 text-[#C084FC]" />
        <span className="truncate">Found an earlier editing session.</span>
      </span>
      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={restoreDraft}
          className="rounded-md bg-[#A855F7] px-2.5 py-1 text-[10px] font-bold text-[#09090B] transition hover:bg-[#C084FC]"
        >
          Restore
        </button>
        <button
          type="button"
          onClick={dismissDraft}
          aria-label="Dismiss draft"
          className="rounded p-1 text-[#A1A1AA] hover:text-[#FAFAFA]"
        >
          <X size={13} />
        </button>
      </div>
    </div>
  )
}

export const EditorLayout = () => {
  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const [mobilePanel, setMobilePanel] = useState<MobilePanel>('canvas')

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-[#09090B] text-[#FAFAFA]">
      <EditorToolbar />
      <DraftBanner />

      {isDesktop ? (
        <main className="grid min-h-0 flex-1 grid-cols-[256px_minmax(0,1fr)_288px] gap-3 p-3">
          <LeftSidebar />
          <CanvasWorkspace />
          <RightSidebar />
        </main>
      ) : (
        <>
          <main className="min-h-0 flex-1 p-2">
            {mobilePanel === 'canvas' && <CanvasWorkspace />}
            {mobilePanel === 'assets' && <LeftSidebar />}
            {mobilePanel === 'controls' && <RightSidebar />}
          </main>

          <nav
            className="flex h-14 shrink-0 items-center justify-around border-t border-[#2E2E34] bg-[#18181B] px-2"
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
                  className={`flex flex-col items-center gap-1 rounded-lg px-5 py-1.5 text-[10px] font-medium transition ${
                    active ? 'text-[#C084FC]' : 'text-[#A1A1AA] hover:text-[#FAFAFA]'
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

      <ExportDialog />
      <ConfirmDialog />
      <ToastBanner />
    </div>
  )
}
