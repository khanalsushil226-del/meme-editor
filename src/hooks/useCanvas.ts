import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type DragEvent as ReactDragEvent,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from 'react'
import { useEditorStore } from '../store/editorStore'
import type { Layer, ProjectState } from '../types/editor'
import { ensureFontsLoaded, getStickerImageMap, measureLayerBounds, renderComposition } from '../utils/canvasRenderer'
import { buildFilteredImage, type FilteredImageCache } from '../utils/imageFilters'

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

const cloneProject = (project: ProjectState): ProjectState =>
  typeof structuredClone === 'function'
    ? structuredClone(project)
    : (JSON.parse(JSON.stringify(project)) as ProjectState)

export type InteractionMode = 'move' | 'resize' | 'rotate'

type UseCanvasArgs = {
  canvasRef: RefObject<HTMLCanvasElement | null>
  displayScale: number
  onUploadFile: (file: File) => void
}

export const useCanvas = ({ canvasRef, displayScale, onUploadFile }: UseCanvasArgs) => {
  const project = useEditorStore((state) => state.project)
  const mutateLayer = useEditorStore((state) => state.mutateLayer)
  const commitSnapshot = useEditorStore((state) => state.commitSnapshot)
  const selectLayer = useEditorStore((state) => state.selectLayer)
  const clearSelection = useEditorStore((state) => state.clearSelection)

  const filterCacheRef = useRef<FilteredImageCache>({
    key: '',
    canvas: document.createElement('canvas'),
  })
  const stickerCacheRef = useRef<Map<string, HTMLImageElement>>(new Map())
  const [selectedBounds, setSelectedBounds] = useState<{ width: number; height: number } | null>(null)
  const [isFileDragging, setIsFileDragging] = useState(false)

  useEffect(() => {
    let cancelled = false
    const render = async () => {
      await ensureFontsLoaded()
      const [filteredImage, stickerImages] = await Promise.all([
        buildFilteredImage(project, filterCacheRef.current),
        getStickerImageMap(project.layers),
      ])
      if (cancelled || !canvasRef.current) return
      stickerCacheRef.current = stickerImages
      renderComposition(canvasRef.current, project, filteredImage, stickerCacheRef.current)

      const selected = project.layers.find((layer) => layer.id === project.selectedLayerId)
      setSelectedBounds(
        selected ? measureLayerBounds(selected, project.width, project.height) : null,
      )
    }
    void render()
    return () => {
      cancelled = true
    }
  }, [project, canvasRef])

  const startInteraction = useCallback(
    (event: ReactPointerEvent, mode: InteractionMode, layerId: string) => {
      const layer = project.layers.find((item) => item.id === layerId)
      if (!layer || layer.locked) return
      if (event.button !== 0 && event.pointerType === 'mouse') return

      event.preventDefault()
      event.stopPropagation()
      selectLayer(layerId)

      const canvas = canvasRef.current
      if (!canvas) return
      const rect = canvas.getBoundingClientRect()
      const centerX = rect.left + layer.x * rect.width
      const centerY = rect.top + layer.y * rect.height
      const snapshot = cloneProject(project)
      const startLayer: Layer = { ...layer }
      const startClientX = event.clientX
      const startClientY = event.clientY
      const startAngle = Math.atan2(startClientY - centerY, startClientX - centerX)
      const startDistance = Math.max(
        8,
        Math.hypot(startClientX - centerX, startClientY - centerY),
      )
      let changed = false

      const handleMove = (moveEvent: PointerEvent) => {
        changed = true
        const dx = (moveEvent.clientX - startClientX) / Math.max(0.05, displayScale)
        const dy = (moveEvent.clientY - startClientY) / Math.max(0.05, displayScale)

        if (mode === 'move') {
          const x = clamp(startLayer.x + dx / project.width, -0.25, 1.25)
          const y = clamp(startLayer.y + dy / project.height, -0.25, 1.25)
          mutateLayer(layerId, (current) => ({ ...current, x, y }))
          return
        }

        if (mode === 'resize') {
          const distance = Math.hypot(moveEvent.clientX - centerX, moveEvent.clientY - centerY)
          const factor = clamp(distance / startDistance, 0.15, 5)
          if (startLayer.type === 'text') {
            const fontSize = clamp(startLayer.fontSize * factor, 0.012, 0.45)
            const width = clamp(startLayer.width * factor, 0.08, 2)
            mutateLayer(layerId, (current) =>
              current.type === 'text' ? { ...current, fontSize, width } : current,
            )
          } else {
            const size = clamp(startLayer.size * factor, 0.02, 1.5)
            mutateLayer(layerId, (current) =>
              current.type === 'sticker' ? { ...current, size } : current,
            )
          }
          return
        }

        if (mode === 'rotate') {
          const angle = Math.atan2(moveEvent.clientY - centerY, moveEvent.clientX - centerX)
          let rotation = startLayer.rotation + ((angle - startAngle) * 180) / Math.PI
          if (moveEvent.shiftKey) rotation = Math.round(rotation / 15) * 15
          mutateLayer(layerId, (current) => ({ ...current, rotation }))
        }
      }

      const handleUp = () => {
        window.removeEventListener('pointermove', handleMove)
        window.removeEventListener('pointerup', handleUp)
        window.removeEventListener('pointercancel', handleUp)
        if (changed) commitSnapshot(snapshot)
      }

      window.addEventListener('pointermove', handleMove)
      window.addEventListener('pointerup', handleUp)
      window.addEventListener('pointercancel', handleUp)
    },
    [project, displayScale, canvasRef, selectLayer, mutateLayer, commitSnapshot],
  )

  const handleDragOver = useCallback((event: ReactDragEvent) => {
    if (Array.from(event.dataTransfer.types).includes('Files')) {
      event.preventDefault()
      event.dataTransfer.dropEffect = 'copy'
      setIsFileDragging(true)
    }
  }, [])

  const handleDragLeave = useCallback((event: ReactDragEvent) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setIsFileDragging(false)
    }
  }, [])

  const handleDrop = useCallback(
    (event: ReactDragEvent) => {
      event.preventDefault()
      setIsFileDragging(false)
      const file = event.dataTransfer.files?.[0]
      if (file) onUploadFile(file)
    },
    [onUploadFile],
  )

  return {
    project,
    selectedBounds,
    isFileDragging,
    startInteraction,
    clearSelection,
    handleDragOver,
    handleDragLeave,
    handleDrop,
  }
}
