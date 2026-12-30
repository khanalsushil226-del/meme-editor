import { useEffect } from 'react'
import { EditorLayout } from '../components/editor/EditorLayout'
import { useEditorStore } from '../store/editorStore'

const isTypingTarget = (target: EventTarget | null): boolean => {
  const element = target as HTMLElement | null
  return Boolean(
    element &&
      (element.tagName === 'INPUT' ||
        element.tagName === 'TEXTAREA' ||
        element.tagName === 'SELECT' ||
        element.isContentEditable),
  )
}

export const EditorPage = () => {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const store = useEditorStore.getState()
      const mod = event.ctrlKey || event.metaKey
      const key = event.key.toLowerCase()

      if (mod && key === 's') {
        event.preventDefault()
        store.setExportOpen(true)
        return
      }

      if (isTypingTarget(event.target)) return
      if (store.exportOpen || store.confirmAction) return

      if (mod && key === 'z') {
        event.preventDefault()
        if (event.shiftKey) store.redo()
        else store.undo()
        return
      }
      if (mod && key === 'y') {
        event.preventDefault()
        store.redo()
        return
      }
      if (mod && key === 'a') {
        event.preventDefault()
        store.selectAllLayers()
        return
      }
      if (event.key === 'Escape') {
        store.clearSelection()
        return
      }

      const selectedIds = store.project.selectedLayerIds
      const deletableIds = store.project.layers
        .filter((layer) => selectedIds.includes(layer.id) && !layer.locked)
        .map((layer) => layer.id)

      if ((event.key === 'Delete' || event.key === 'Backspace') && deletableIds.length > 0) {
        event.preventDefault()
        store.deleteLayers(deletableIds)
        return
      }

      if (mod && key === 'd' && selectedIds.length > 0) {
        event.preventDefault()
        store.duplicateLayers(selectedIds)
        return
      }

      if (event.key.startsWith('Arrow') && deletableIds.length > 0) {
        event.preventDefault()
        const step = (event.shiftKey ? 0.05 : 0.01) / (mod ? 10 : 1)
        const dx = event.key === 'ArrowLeft' ? -step : event.key === 'ArrowRight' ? step : 0
        const dy = event.key === 'ArrowUp' ? -step : event.key === 'ArrowDown' ? step : 0
        const snapshot = store.project
        const idSet = new Set(deletableIds)
        store.mutateLayers((layers) =>
          layers.map((layer) =>
            idSet.has(layer.id)
              ? {
                  ...layer,
                  x: Math.min(1.25, Math.max(-0.25, layer.x + dx)),
                  y: Math.min(1.25, Math.max(-0.25, layer.y + dy)),
                }
              : layer,
          ),
        )
        store.commitSnapshot(snapshot)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  useEffect(() => {
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      if (useEditorStore.getState().past.length > 0) {
        event.preventDefault()
        event.returnValue = ''
      }
    }
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [])

  return <EditorLayout />
}
