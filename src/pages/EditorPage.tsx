import { useEffect } from 'react'
import { EditorLayout } from '../components/editor/EditorLayout'
import { useEditorStore } from '../store/editorStore'

export const EditorPage = () => {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const store = useEditorStore.getState()
      const mod = event.ctrlKey || event.metaKey
      const key = event.key.toLowerCase()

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

      const target = event.target as HTMLElement | null
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      if (isTyping || store.exportOpen || store.confirmAction) return

      const selectedId = store.project.selectedLayerId
      const selectedLayer = store.project.layers.find((layer) => layer.id === selectedId)

      if ((event.key === 'Delete' || event.key === 'Backspace') && selectedId) {
        event.preventDefault()
        store.deleteLayer(selectedId)
        return
      }

      if (mod && key === 'd' && selectedId) {
        event.preventDefault()
        store.duplicateLayer(selectedId)
        return
      }

      if (event.key === 'Escape') {
        store.clearSelection()
        return
      }

      if (selectedLayer && !selectedLayer.locked && event.key.startsWith('Arrow')) {
        event.preventDefault()
        const step = (event.shiftKey ? 0.05 : 0.01) / (mod ? 10 : 1)
        const dx = event.key === 'ArrowLeft' ? -step : event.key === 'ArrowRight' ? step : 0
        const dy = event.key === 'ArrowUp' ? -step : event.key === 'ArrowDown' ? step : 0
        store.mutateLayer(selectedLayer.id, (layer) => ({
          ...layer,
          x: Math.min(1.25, Math.max(-0.25, layer.x + dx)),
          y: Math.min(1.25, Math.max(-0.25, layer.y + dy)),
        }))
        store.commitSnapshot(useEditorStore.getState().project)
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
