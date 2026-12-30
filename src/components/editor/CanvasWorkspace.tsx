import { useEffect, useMemo, useRef, type PointerEvent as ReactPointerEvent } from 'react'
import { ImagePlus, Maximize2, Minus, Plus, Trash2 } from 'lucide-react'
import { useCanvas } from '../../hooks/useCanvas'
import { useImageUpload } from '../../hooks/useImageUpload'
import { useEditorStore } from '../../store/editorStore'
import { useViewStore } from '../../store/viewStore'
import { measureLayerBounds } from '../../utils/canvasRenderer'

const MIN_FIT_PADDING = 64

export const CanvasWorkspace = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const viewportRef = useRef<HTMLDivElement>(null)
  const fitScale = useViewStore((state) => state.fitScale)
  const zoomFactor = useViewStore((state) => state.zoomFactor)
  const setFitScale = useViewStore((state) => state.setFitScale)
  const zoomIn = useViewStore((state) => state.zoomIn)
  const zoomOut = useViewStore((state) => state.zoomOut)
  const resetZoom = useViewStore((state) => state.resetZoom)
  const panX = useViewStore((state) => state.panX)
  const panY = useViewStore((state) => state.panY)
  const setPan = useViewStore((state) => state.setPan)

  const onUploadFile = useImageUpload()
  const {
    project,
    guides,
    isFileDragging,
    startInteraction,
    handleDragOver,
    handleDragLeave,
    handleDrop,
  } = useCanvas({ canvasRef, displayScale: fitScale * zoomFactor, onUploadFile })

  const selectImage = useEditorStore((state) => state.selectImage)
  const setActiveTab = useEditorStore((state) => state.setActiveTab)
  const addText = useEditorStore((state) => state.addText)
  const deleteLayer = useEditorStore((state) => state.deleteLayer)

  useEffect(() => {
    const viewport = viewportRef.current
    if (!viewport) return
    const updateFit = () => {
      const availableWidth = Math.max(120, viewport.clientWidth - MIN_FIT_PADDING)
      const availableHeight = Math.max(120, viewport.clientHeight - MIN_FIT_PADDING)
      const scale = Math.min(availableWidth / project.width, availableHeight / project.height)
      setFitScale(Math.min(1.5, Math.max(0.08, scale)))
    }
    updateFit()
    const observer = new ResizeObserver(updateFit)
    observer.observe(viewport)
    return () => observer.disconnect()
  }, [project.width, project.height, setFitScale])

  const displayScale = fitScale * zoomFactor
  const displayWidth = project.width * displayScale
  const displayHeight = project.height * displayScale

  const layerBoxes = useMemo(
    () =>
      project.layers.map((layer) => ({
        layer,
        bounds: measureLayerBounds(layer, project.width, project.height),
      })),
    [project.layers, project.width, project.height],
  )

  const selectedLayer = project.layers.find((layer) => layer.id === project.selectedLayerId)

  const startPan = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 1 && !(event.button === 0 && event.target === event.currentTarget)) return
    event.preventDefault()
    const startX = event.clientX
    const startY = event.clientY
    const originX = panX
    const originY = panY
    const onMove = (moveEvent: PointerEvent) => {
      setPan(originX + moveEvent.clientX - startX, originY + moveEvent.clientY - startY)
    }
    const onUp = () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
  }

  return (
    <section
      className="relative flex h-full min-h-0 min-w-0 flex-col overflow-hidden border border-[#292929] bg-[#0A0A0A]"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <div className="flex h-10 shrink-0 items-center justify-between gap-2 border-b border-[#292929] bg-[#111111] px-3">
        <div className="flex min-w-0 items-center gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A3A3A3]">
            Canvas
          </span>
          <span className="rounded border border-[#292929] bg-[#1A1A1A] px-1.5 py-0.5 font-mono text-[10px] text-[#FFFFFF]">
            {project.width} × {project.height}
          </span>
          {selectedLayer && (
            <span className="hidden truncate text-[11px] text-[#FFFFFF] sm:inline">
              · {selectedLayer.name}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={zoomOut}
            title="Zoom out"
            aria-label="Zoom out"
            className="rounded-md p-1.5 text-[#A3A3A3] transition hover:bg-[#1A1A1A] hover:text-[#FFFFFF]"
          >
            <Minus size={14} />
          </button>
          <span className="w-11 text-center font-mono text-[11px] tabular-nums text-[#FFFFFF]">
            {Math.round(displayScale * 100)}%
          </span>
          <button
            type="button"
            onClick={zoomIn}
            title="Zoom in"
            aria-label="Zoom in"
            className="rounded-md p-1.5 text-[#A3A3A3] transition hover:bg-[#1A1A1A] hover:text-[#FFFFFF]"
          >
            <Plus size={14} />
          </button>
          <button
            type="button"
            onClick={resetZoom}
            title="Fit to screen"
            aria-label="Fit to screen"
            className="ml-1 flex items-center gap-1 rounded-md border border-[#292929] bg-[#1A1A1A] px-2 py-1 text-[10px] text-[#A3A3A3] transition hover:border-[#FFFFFF] hover:text-[#FFFFFF]"
          >
            <Maximize2 size={11} />
            Fit
          </button>
        </div>
      </div>

      <div
        ref={viewportRef}
        className="mc-checkerboard relative flex min-h-0 flex-1 items-center justify-center overflow-hidden p-6"
        onPointerDown={startPan}
      >
        <div
          className="relative shrink-0"
          style={{
            width: displayWidth,
            height: displayHeight,
            transform: `translate(${panX}px, ${panY}px)`,
          }}
        >
          {project.image && (
            <>
              <canvas
                ref={canvasRef}
                onPointerDown={(event) => {
                  if (event.button === 1) return
                  selectImage()
                }}
                style={{ width: displayWidth, height: displayHeight }}
                className="mc-canvas-shadow block touch-none select-none border border-[#292929]"
              />

              {guides.vertical !== undefined && (
                <div
                  className="pointer-events-none absolute top-0 z-20 h-full border-l border-dashed border-[#FFFFFF]"
                  style={{ left: guides.vertical * displayWidth }}
                />
              )}
              {guides.horizontal !== undefined && (
                <div
                  className="pointer-events-none absolute left-0 z-20 w-full border-t border-dashed border-[#FFFFFF]"
                  style={{ top: guides.horizontal * displayHeight }}
                />
              )}

              {layerBoxes.map(({ layer, bounds }) => {
                if (!layer.visible) return null
                const isSelected = project.selectedLayerIds.includes(layer.id)
                const isPrimary = project.selectedLayerId === layer.id
                const boxWidth = bounds.width * displayScale
                const boxHeight = bounds.height * displayScale
                const left = layer.x * displayWidth - boxWidth / 2
                const top = layer.y * displayHeight - boxHeight / 2

                return (
                  <div
                    key={layer.id}
                    style={{
                      position: 'absolute',
                      left,
                      top,
                      width: Math.max(12, boxWidth),
                      height: Math.max(12, boxHeight),
                      transform: `rotate(${layer.rotation}deg)`,
                      transformOrigin: 'center center',
                      cursor: layer.locked ? 'not-allowed' : 'move',
                    }}
                    onPointerDown={(event) =>
                      startInteraction(event, 'move', layer.id, event.shiftKey || event.ctrlKey || event.metaKey)
                    }
                    className={`touch-none select-none ${
                      isSelected
                        ? 'border-2 border-[#FFFFFF]'
                        : 'border border-transparent hover:border-[#A3A3A3]'
                    }`}
                  >
                    {isPrimary && !layer.locked && (
                      <>
                        <div
                          className="absolute -top-7 left-1/2 flex h-6 w-6 -translate-x-1/2 cursor-grab items-center justify-center rounded-full border-2 border-[#FFFFFF] bg-[#111111] text-[#FFFFFF] active:cursor-grabbing"
                          title="Drag to rotate (hold Shift to snap to 15°)"
                          onPointerDown={(event) => startInteraction(event, 'rotate', layer.id)}
                        >
                          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                            <path
                              d="M2 7a4 4 0 1 1 1.2 2.9M2 4v3h3"
                              stroke="currentColor"
                              strokeWidth="1.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </div>
                        <div className="pointer-events-none absolute -top-2 left-1/2 h-2 w-px bg-[#FFFFFF]" />
                        {(['nw', 'ne', 'sw', 'se'] as const).map((corner) => (
                          <div
                            key={corner}
                            onPointerDown={(event) => startInteraction(event, 'resize', layer.id)}
                            title="Drag to resize"
                            className={`absolute h-3 w-3 rounded-[2px] border-2 border-[#000000] bg-[#FFFFFF] ${
                              corner === 'nw'
                                ? '-left-1.5 -top-1.5 cursor-nwse-resize'
                                : corner === 'ne'
                                  ? '-right-1.5 -top-1.5 cursor-nesw-resize'
                                  : corner === 'sw'
                                    ? '-bottom-1.5 -left-1.5 cursor-nesw-resize'
                                    : '-bottom-1.5 -right-1.5 cursor-nwse-resize'
                            }`}
                          />
                        ))}
                        <button
                          type="button"
                          title="Delete layer"
                          aria-label={`Delete ${layer.name}`}
                          onPointerDown={(event) => event.stopPropagation()}
                          onClick={(event) => {
                            event.stopPropagation()
                            deleteLayer(layer.id)
                          }}
                          className="absolute -right-7 -top-7 flex h-6 w-6 items-center justify-center rounded-full border border-[#666666] bg-[#111111] text-[#A3A3A3] transition hover:border-[#FFFFFF] hover:text-[#FFFFFF]"
                        >
                          <Trash2 size={12} />
                        </button>
                      </>
                    )}
                  </div>
                )
              })}
            </>
          )}
        </div>

        {!project.image && (
          <div className="pointer-events-auto absolute inset-0 flex items-center justify-center p-4">
            <div className="flex max-w-sm flex-col items-center rounded-lg border border-[#292929] bg-[#111111] px-8 py-10 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-lg border border-[#FFFFFF] bg-[#FFFFFF] text-[#000000]">
                <ImagePlus size={28} />
              </div>
              <h2 className="mt-4 text-lg font-bold text-[#FFFFFF]">Start with an image</h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[#A3A3A3]">
                Upload a PNG, JPG or WebP, drop a file anywhere on the canvas, or pick a meme
                template to start editing.
              </p>
              <div className="mt-5 flex w-full flex-col gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('upload')}
                  className="rounded-lg bg-[#FFFFFF] py-2.5 text-xs font-bold text-[#000000] transition hover:bg-[#D4D4D4]"
                >
                  Upload Image
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('templates')}
                  className="rounded-lg border border-[#292929] bg-[#1A1A1A] py-2.5 text-xs font-medium text-[#FFFFFF] transition hover:border-[#FFFFFF]"
                >
                  Browse Templates
                </button>
                <button
                  type="button"
                  onClick={() => addText('top')}
                  className="rounded-lg border border-dashed border-[#404040] py-2 text-[11px] text-[#A3A3A3] transition hover:border-[#FFFFFF] hover:text-[#FFFFFF]"
                >
                  Add text anyway
                </button>
              </div>
            </div>
          </div>
        )}

        {isFileDragging && (
          <div className="pointer-events-none absolute inset-3 z-30 flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-[#FFFFFF] bg-[#000000]/85">
            <ImagePlus size={36} className="text-[#FFFFFF]" />
            <p className="mt-3 text-sm font-bold text-[#FFFFFF]">Drop image to load</p>
            <p className="mt-1 text-[11px] text-[#A3A3A3]">PNG · JPG · JPEG · WEBP</p>
          </div>
        )}
      </div>
    </section>
  )
}
