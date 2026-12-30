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
import type { GuideLines, Layer, ProjectState } from '../types/editor'
import { ensureFontsLoaded, getStickerImageMap, renderComposition } from '../utils/canvasRenderer'
import { buildFilteredImage, type FilteredImageCache } from '../utils/imageFilters'

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

const cloneProject = (project: ProjectState): ProjectState => ({
  ...project,
  image: project.image,
  imageLayer: { ...project.imageLayer },
  imageTransform: { ...project.imageTransform, crop: { ...project.imageTransform.crop } },
  layers: project.layers.map((layer) => ({ ...layer })),
  selectedLayerIds: [...project.selectedLayerIds],
  filters: { ...project.filters },
  deepFry: { ...project.deepFry },
})

export type InteractionMode = 'move' | 'resize' | 'rotate'

type UseCanvasArgs = {
  canvasRef: RefObject<HTMLCanvasElement | null>
  displayScale: number
  onUploadFile: (file: File) => void
}

export const useCanvas = ({ canvasRef, displayScale, onUploadFile }: UseCanvasArgs) => {
  const project = useEditorStore((state) => state.project)
  const mutateLayer = useEditorStore((state) => state.mutateLayer)
  const mutateLayers = useEditorStore((state) => state.mutateLayers)
  const commitSnapshot = useEditorStore((state) => state.commitSnapshot)
  const selectLayer = useEditorStore((state) => state.selectLayer)

  const filterCacheRef = useRef<FilteredImageCache>({
    key: '',
    canvas: document.createElement('canvas'),
  })
  const stickerCacheRef = useRef<Map<string, HTMLImageElement>>(new Map())
  const [isFileDragging, setIsFileDragging] = useState(false)
  const [guides, setGuides] = useState<GuideLines>({})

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
    }
    void render()
    return () => {
      cancelled = true
    }
  }, [project, canvasRef])

  const startInteraction = useCallback(
    (event: ReactPointerEvent, mode: InteractionMode, layerId: string, additive = false) => {
      const layer = project.layers.find((item) => item.id === layerId)
      if (!layer || layer.locked) return
      if (event.button !== 0 && event.pointerType === 'mouse') return
      if (mode === 'resize' || mode === 'rotate') {
        if (event.button !== 0 && event.pointerType === 'mouse') return
        event.stopPropagation()
      } else {
        event.stopPropagation()
        selectLayer(layerId, additive || event.shiftKey || event.ctrlKey || event.metaKey)
      }
      event.preventDefault()
      if (layer.locked) return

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
      const selectedNow = useEditorStore.getState().project.selectedLayerIds
      const movingIds = selectedNow.includes(layerId) ? selectedNow : [layerId]
      const startPositions = new Map(
        project.layers
          .filter((item) => movingIds.includes(item.id))
          .map((item) => [item.id, { x: item.x, y: item.y }]),
      )
      let changed = false

      const handleMove = (moveEvent: PointerEvent) => {
        changed = true
        const dx = (moveEvent.clientX - startClientX) / Math.max(0.05, displayScale)
        const dy = (moveEvent.clientY - startClientY) / Math.max(0.05, displayScale)

        if (mode === 'move') {
          const otherLayers = project.layers.filter(
            (item) => !movingIds.includes(item.id) && item.visible,
          )
          const snapTargetsX = [0.5, ...otherLayers.map((item) => item.x)]
          const snapTargetsY = [0.5, ...otherLayers.map((item) => item.y)]
          const threshold = 0.012 / Math.max(0.3, project.imageTransform.scale)

          let nextX = clamp(startLayer.x + dx / project.width, -0.25, 1.25)
          let nextY = clamp(startLayer.y + dy / project.height, -0.25, 1.25)
          const closestX = snapTargetsX.reduce(
            (best, target) =>
              Math.abs(nextX - target) < Math.abs(nextX - best) ? target : best,
            snapTargetsX[0],
          )
          const closestY = snapTargetsY.reduce(
            (best, target) =>
              Math.abs(nextY - target) < Math.abs(nextY - best) ? target : best,
            snapTargetsY[0],
          )
          const guideV = Math.abs(nextX - closestX) < threshold ? closestX : undefined
          const guideH = Math.abs(nextY - closestY) < threshold ? closestY : undefined
          if (guideV !== undefined) nextX = guideV
          if (guideH !== undefined) nextY = guideH
          setGuides({ vertical: guideV, horizontal: guideH })

          const shiftX = nextX - startLayer.x
          const shiftY = nextY - startLayer.y
          mutateLayers((layers) =>
            layers.map((item) => {
              const start = startPositions.get(item.id)
              if (!start) return item
              return {
                ...item,
                x: clamp(start.x + shiftX, -0.25, 1.25),
                y: clamp(start.y + shiftY, -0.25, 1.25),
              }
            }),
          )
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
        setGuides({})
        if (changed) commitSnapshot(snapshot)
      }

      window.addEventListener('pointermove', handleMove)
      window.addEventListener('pointerup', handleUp)
      window.addEventListener('pointercancel', handleUp)
    },
    [project, displayScale, canvasRef, selectLayer, mutateLayer, mutateLayers, commitSnapshot],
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
    guides,
    isFileDragging,
    startInteraction,
    handleDragOver,
    handleDragLeave,
    handleDrop,
  }
}
