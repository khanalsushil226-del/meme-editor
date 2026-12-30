import type { ExportOptions, ProjectState } from '../types/editor'
import { ensureFontsLoaded, getStickerImageMap, renderComposition } from './canvasRenderer'
import { buildFilteredImage } from './imageFilters'

export const renderProjectToCanvas = async (
  project: ProjectState,
  scale = 1,
): Promise<HTMLCanvasElement> => {
  await ensureFontsLoaded()
  const scaledProject: ProjectState = {
    ...project,
    width: Math.max(1, Math.round(project.width * scale)),
    height: Math.max(1, Math.round(project.height * scale)),
  }
  const [filteredImage, stickerImages] = await Promise.all([
    buildFilteredImage(scaledProject, null),
    getStickerImageMap(project.layers),
  ])

  const canvas = document.createElement('canvas')
  renderComposition(canvas, scaledProject, filteredImage, stickerImages, 1)
  return canvas
}

export const exportProjectImage = async (
  project: ProjectState,
  options: ExportOptions,
): Promise<Blob> => {
  if (!project.image) {
    throw new Error('Add an image or choose a template before exporting.')
  }
  const canvas = await renderProjectToCanvas(project, options.scale)
  const mime = options.format === 'png' ? 'image/png' : 'image/jpeg'
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, mime, options.format === 'jpeg' ? options.quality : undefined),
  )
  if (!blob) throw new Error('Could not generate the export file.')
  return blob
}

export const downloadBlob = (blob: Blob, filename: string): void => {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
