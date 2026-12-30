import { useEffect, useMemo, useRef, useState } from 'react'
import { ImagePlus, Maximize2, Minus, Plus, Trash2 } from 'lucide-react'
import { useCanvas } from '../../hooks/useCanvas'
import { useImageUpload } from '../../hooks/useImageUpload'
import { useEditorStore } from '../../store/editorStore'
import { measureLayerBounds } from '../../utils/canvasRenderer'

const MIN_FIT_PADDING = 48

export const CanvasWorkspace = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const viewportRef = useRef<HTMLDivElement>(null)
  const [fitScale, setFitScale] = useState(0.5)
  const [zoomFactor, setZoomFactor] = useState(1)

  const onUploadFile = useImageUpload()
  const {
    project,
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
  }, [project.width, project.height])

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

  return (
    <section
      className="relative flex h-full min-h-0 min-w-0 flex-col overflow-hidden rounded-xl border border-[#2E2E34] bg-[#18181B]"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <div className="flex h-11 shrink-0 items-center justify-between gap-2 border-b border-[#2E2E34] px-3">
        <div className="flex min-w-0 items-center gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#A1A1AA]">
            Canvas
          </span>
          <span className="rounded bg-[#202024] px-1.5 py-0.5 font-mono text-[10px] text-[#FAFAFA]">
            {project.width} × {project.height}
          </span>
          {selectedLayer && (
            <span className="hidden truncate text-[11px] text-[#C084FC] sm:inline">
              · {selectedLayer.name}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setZoomFactor((z) => Math.max(0.25, Math.round((z - 0.15) * 100) / 100))}
            title="Zoom out"
            aria-label="Zoom out"
            className="rounded-md p-1.5 text-[#A1A1AA] transition hover:bg-[#202024] hover:text-[#FAFAFA]"
          >
            <Minus size={14} />
          </button>
          <span className="w-11 text-center font-mono text-[11px] tabular-nums text-[#FAFAFA]">
            {Math.round(displayScale * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoomFactor((z) => Math.min(3, Math.round((z + 0.15) * 100) / 100))}
            title="Zoom in"
            aria-label="Zoom in"
            className="rounded-md p-1.5 text-[#A1A1AA] transition hover:bg-[#202024] hover:text-[#FAFAFA]"
          >
            <Plus size={14} />
          </button>
          <button
            type="button"
            onClick={() => setZoomFactor(1)}
            title="Fit to screen"
            aria-label="Fit to screen"
            className="ml-1 flex items-center gap-1 rounded-md border border-[#2E2E34] bg-[#202024] px-2 py-1 text-[10px] text-[#A1A1AA] transition hover:text-[#FAFAFA]"
          >
            <Maximize2 size={11} />
            Fit
          </button>
        </div>
      </div>

      <div
        ref={viewportRef}
        className="mc-checkerboard relative flex min-h-0 flex-1 items-center justify-center overflow-auto p-6"
        onPointerDown={(event) => {
          if (event.target === event.currentTarget) selectImage()
        }}
      >
        {project.image ? (
          <div
            className="relative shrink-0"
            style={{ width: displayWidth, height: displayHeight }}
            onPointerDown={() => selectImage()}
          >
            <canvas
              ref={canvasRef}
              style={{ width: displayWidth, height: displayHeight }}
              className="mc-canvas-shadow block touch-none select-none"
            />

            {layerBoxes.map(({ layer, bounds }) => {
              if (!layer.visible) return null
              const isSelected = project.selectedLayerId === layer.id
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
                  onPointerDown={(event) => startInteraction(event, 'move', layer.id)}
                  className={`touch-none select-none ${
                    isSelected
                      ? 'border-2 border-[#A855F7]'
                      : 'border border-transparent hover:border-[#A855F7]/50'
                  }`}
                >
                  {isSelected && !layer.locked && (
                    <>
                      <div
                        className="absolute -top-7 left-1/2 flex h-6 w-6 -translate-x-1/2 cursor-grab items-center justify-center rounded-full border-2 border-[#A855F7] bg-[#18181B] text-[#A855F7] active:cursor-grabbing"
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
                      <div className="pointer-events-none absolute -top-2 left-1/2 h-2 w-px bg-[#A855F7]" />
                      {(['nw', 'ne', 'sw', 'se'] as const).map((corner) => (
                        <div
                          key={corner}
                          onPointerDown={(event) => startInteraction(event, 'resize', layer.id)}
                          title="Drag to resize"
                          className={`absolute h-3 w-3 rounded-[2px] border-2 border-[#A855F7] bg-[#FAFAFA] ${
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
                        onPointerDown={(event) => event.stopPropagation()}
                        onClick={(event) => {
                          event.stopPropagation()
                          deleteLayer(layer.id)
                        }}
                        className="absolute -right-7 -top-7 flex h-6 w-6 items-center justify-center rounded-full border border-[#3F3F46] bg-[#18181B] text-[#A1A1AA] transition hover:border-[#EC4899] hover:text-[#EC4899]"
                      >
                        <Trash2 size={12} />
                      </button>
                    </>
                  )}
                </div>
              )
            })}
          </div>
        ) : (
          <div className="flex max-w-sm flex-col items-center rounded-xl border border-[#2E2E34] bg-[#18181B] px-8 py-10 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#A855F7]/15 text-[#C084FC]">
              <ImagePlus size={28} />
            </div>
            <h2 className="mt-4 text-lg font-bold text-[#FAFAFA]">Start with an image</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#A1A1AA]">
              Upload a PNG, JPG or WebP, drop a file anywhere on the canvas, or pick a meme
              template to start editing.
            </p>
            <div className="mt-5 flex w-full flex-col gap-2">
              <button
                type="button"
                onClick={() => setActiveTab('upload')}
                className="rounded-lg bg-[#A855F7] py-2.5 text-xs font-bold text-[#09090B] transition hover:bg-[#C084FC]"
              >
                Upload Image
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('templates')}
                className="rounded-lg border border-[#2E2E34] bg-[#202024] py-2.5 text-xs font-medium text-[#FAFAFA] transition hover:border-[#A855F7]"
              >
                Browse Templates
              </button>
              <button
                type="button"
                onClick={() => addText('top')}
                className="rounded-lg border border-dashed border-[#3F3F46] py-2 text-[11px] text-[#A1A1AA] transition hover:border-[#A855F7]/60 hover:text-[#FAFAFA]"
              >
                Add text anyway
              </button>
            </div>
          </div>
        )}

        {isFileDragging && (
          <div className="pointer-events-none absolute inset-3 flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#A855F7] bg-[#09090B]/85">
            <ImagePlus size={36} className="text-[#C084FC]" />
            <p className="mt-3 text-sm font-bold text-[#FAFAFA]">Drop image to load</p>
            <p className="mt-1 text-[11px] text-[#A1A1AA]">PNG · JPG · JPEG · WEBP</p>
          </div>
        )}
      </div>
    </section>
  )
}
