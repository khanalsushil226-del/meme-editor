import { getSticker } from '../assets/stickers'
import type { Layer, ProjectState, TextLayer } from '../types/editor'
import { loadImage } from './imageLoader'

let scratchCtx: CanvasRenderingContext2D | null = null

const getScratchContext = (): CanvasRenderingContext2D | null => {
  if (!scratchCtx) {
    scratchCtx = document.createElement('canvas').getContext('2d')
  }
  return scratchCtx
}

export const ensureFontsLoaded = async (): Promise<void> => {
  if (!('fonts' in document)) return
  try {
    await Promise.all([
      document.fonts.load('400 32px Anton'),
      document.fonts.load('400 32px Bangers'),
      document.fonts.ready,
    ])
  } catch {
    // Fall back to system fonts if webfont loading fails.
  }
}

export const getTextFont = (layer: TextLayer, fontSizePx: number): string =>
  `${layer.italic ? 'italic ' : ''}${layer.bold ? '700' : '400'} ${fontSizePx}px ${layer.fontFamily}`

export type TextLayout = {
  lines: string[]
  lineHeight: number
  blockWidth: number
  blockHeight: number
  fontSizePx: number
}

export const layoutTextLayer = (
  ctx: CanvasRenderingContext2D,
  layer: TextLayer,
  canvasWidth: number,
  canvasHeight: number,
): TextLayout => {
  const fontSizePx = Math.max(1, layer.fontSize * canvasHeight)
  ctx.font = getTextFont(layer, fontSizePx)
  const content = layer.uppercase ? layer.text.toUpperCase() : layer.text
  const paragraphs = content.split('\n')
  const maxWidth = layer.width * canvasWidth
  const lines: string[] = []

  for (const paragraph of paragraphs) {
    if (!paragraph) {
      lines.push('')
      continue
    }
    if (maxWidth <= 0) {
      lines.push(paragraph)
      continue
    }
    const words = paragraph.split(' ')
    let current = ''
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word
      if (ctx.measureText(candidate).width <= maxWidth || !current) {
        current = candidate
      } else {
        lines.push(current)
        current = word
      }
    }
    lines.push(current)
  }

  const lineHeight = fontSizePx * 1.15
  const widest = Math.max(...lines.map((line) => ctx.measureText(line).width), 0)
  const blockWidth = maxWidth > 0 ? Math.min(maxWidth, Math.max(widest, maxWidth * 0.1)) : widest
  return {
    lines,
    lineHeight,
    blockWidth,
    blockHeight: Math.max(lineHeight, lines.length * lineHeight),
    fontSizePx,
  }
}

export const measureLayerBounds = (
  layer: Layer,
  canvasWidth: number,
  canvasHeight: number,
): { width: number; height: number } => {
  if (layer.type === 'sticker') {
    const size = layer.size * canvasHeight
    return { width: size, height: size }
  }
  const ctx = getScratchContext()
  if (!ctx) return { width: canvasWidth * 0.5, height: canvasHeight * 0.15 }
  const layout = layoutTextLayer(ctx, layer, canvasWidth, canvasHeight)
  return { width: layout.blockWidth, height: layout.blockHeight }
}

const drawTextLayer = (
  ctx: CanvasRenderingContext2D,
  layer: TextLayer,
  canvasWidth: number,
  canvasHeight: number,
) => {
  const layout = layoutTextLayer(ctx, layer, canvasWidth, canvasHeight)
  const { fontSizePx, lineHeight, blockWidth, blockHeight, lines } = layout

  ctx.save()
  ctx.translate(layer.x * canvasWidth, layer.y * canvasHeight)
  ctx.rotate((layer.rotation * Math.PI) / 180)
  ctx.globalAlpha = layer.opacity
  ctx.font = getTextFont(layer, fontSizePx)
  ctx.textBaseline = 'middle'
  ctx.textAlign = layer.align
  ctx.lineJoin = 'round'
  ctx.miterLimit = 2

  if (layer.shadow) {
    ctx.shadowColor = layer.shadowColor
    ctx.shadowBlur = layer.shadowBlur * fontSizePx
    ctx.shadowOffsetX = layer.shadowOffsetX * fontSizePx
    ctx.shadowOffsetY = layer.shadowOffsetY * fontSizePx
  }

  const anchorX =
    layer.align === 'left' ? -blockWidth / 2 : layer.align === 'right' ? blockWidth / 2 : 0

  lines.forEach((line, index) => {
    const y = -blockHeight / 2 + lineHeight * (index + 0.5)
    if (layer.strokeWidth > 0) {
      ctx.lineWidth = layer.strokeWidth * fontSizePx * 2
      ctx.strokeStyle = layer.strokeColor
      ctx.strokeText(line, anchorX, y)
    }
    ctx.fillStyle = layer.color
    ctx.fillText(line, anchorX, y)
  })

  ctx.restore()
}

const drawStickerSync = (
  ctx: CanvasRenderingContext2D,
  layer: Extract<Layer, { type: 'sticker' }>,
  image: HTMLImageElement,
  canvasWidth: number,
  canvasHeight: number,
) => {
  const size = layer.size * canvasHeight
  ctx.save()
  ctx.translate(layer.x * canvasWidth, layer.y * canvasHeight)
  ctx.rotate((layer.rotation * Math.PI) / 180)
  ctx.scale(layer.flipX ? -1 : 1, 1)
  ctx.globalAlpha = layer.opacity
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(image, -size / 2, -size / 2, size, size)
  ctx.restore()
}

export const renderComposition = (
  canvas: HTMLCanvasElement,
  project: ProjectState,
  filteredImage: HTMLCanvasElement | null,
  stickerImages: Map<string, HTMLImageElement>,
  scale = 1,
): void => {
  const width = Math.max(1, Math.round(project.width * scale))
  const height = Math.max(1, Math.round(project.height * scale))
  if (canvas.width !== width) canvas.width = width
  if (canvas.height !== height) canvas.height = height

  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.clearRect(0, 0, width, height)
  ctx.fillStyle = '#18181B'
  ctx.fillRect(0, 0, width, height)

  if (filteredImage) {
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(filteredImage, 0, 0, width, height)
  }

  for (const layer of project.layers) {
    if (!layer.visible) continue
    if (layer.type === 'text') {
      drawTextLayer(ctx, layer, width, height)
    } else {
      const src = getSticker(layer.stickerId)?.src
      const image = src ? stickerImages.get(src) : undefined
      if (image) drawStickerSync(ctx, layer, image, width, height)
    }
  }
}

export const getStickerImageMap = async (
  layers: Layer[],
): Promise<Map<string, HTMLImageElement>> => {
  const map = new Map<string, HTMLImageElement>()
  const sources = layers
    .filter((layer): layer is Extract<Layer, { type: 'sticker' }> => layer.type === 'sticker')
    .map((layer) => getSticker(layer.stickerId)?.src)
    .filter((src): src is string => Boolean(src))

  await Promise.all(
    Array.from(new Set(sources)).map(async (src) => {
      try {
        map.set(src, await loadImage(src))
      } catch {
        // Skip broken stickers.
      }
    }),
  )
  return map
}
