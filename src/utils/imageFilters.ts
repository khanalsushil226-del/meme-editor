import type { DeepFrySettings, FilterSettings, ProjectState } from '../types/editor'
import { loadImage } from './imageLoader'

export type FilteredImageCache = {
  key: string
  canvas: HTMLCanvasElement
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

export const getFilterCacheKey = (project: ProjectState): string =>
  JSON.stringify({
    src: project.image?.src ?? null,
    width: project.width,
    height: project.height,
    filters: project.filters,
    deepFry: project.deepFry,
  })

export const hasActiveAdjustments = (filters: FilterSettings): boolean =>
  filters.grayscale > 0 ||
  filters.sepia > 0 ||
  filters.blur > 0 ||
  filters.brightness !== 100 ||
  filters.contrast !== 100 ||
  filters.saturation !== 100 ||
  filters.invert > 0

export const hasActiveDeepFry = (deepFry: DeepFrySettings): boolean =>
  deepFry.enabled &&
  (deepFry.saturation > 0 ||
    deepFry.contrast > 0 ||
    deepFry.sharpen > 0 ||
    deepFry.noise > 0 ||
    deepFry.pixelation > 0 ||
    deepFry.colorDistortion > 0)

const buildCssFilter = (filters: FilterSettings, height: number): string => {
  const blurPx = (filters.blur / 100) * (height / 30)
  return [
    `grayscale(${filters.grayscale}%)`,
    `sepia(${filters.sepia}%)`,
    `blur(${blurPx.toFixed(2)}px)`,
    `brightness(${filters.brightness}%)`,
    `contrast(${filters.contrast}%)`,
    `saturate(${filters.saturation}%)`,
    `invert(${filters.invert}%)`,
  ].join(' ')
}

const applyPixelFallbackFilters = (ctx: CanvasRenderingContext2D, filters: FilterSettings, w: number, h: number) => {
  const imageData = ctx.getImageData(0, 0, w, h)
  const d = imageData.data
  const gray = filters.grayscale / 100
  const sepia = filters.sepia / 100
  const bright = filters.brightness / 100
  const contrast = filters.contrast / 100
  const sat = filters.saturation / 100
  const invert = filters.invert / 100

  for (let i = 0; i < d.length; i += 4) {
    let r = d[i]
    let g = d[i + 1]
    let b = d[i + 2]

    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b
    r = r + (lum - r) * gray
    g = g + (lum - g) * gray
    b = b + (lum - b) * gray

    const sr = r * 0.393 + g * 0.769 + b * 0.189
    const sg = r * 0.349 + g * 0.686 + b * 0.168
    const sb = r * 0.272 + g * 0.534 + b * 0.131
    r = r + (sr - r) * sepia
    g = g + (sg - g) * sepia
    b = b + (sb - b) * sepia

    const lum2 = 0.2126 * r + 0.7152 * g + 0.0722 * b
    r = clamp((lum2 + (r - lum2) * sat - 128) * contrast + 128, 0, 255) * bright
    g = clamp((lum2 + (g - lum2) * sat - 128) * contrast + 128, 0, 255) * bright
    b = clamp((lum2 + (b - lum2) * sat - 128) * contrast + 128, 0, 255) * bright

    d[i] = clamp(r + (255 - r) * invert, 0, 255)
    d[i + 1] = clamp(g + (255 - g) * invert, 0, 255)
    d[i + 2] = clamp(b + (255 - b) * invert, 0, 255)
  }

  ctx.putImageData(imageData, 0, 0)
}

const applyPixelation = (ctx: CanvasRenderingContext2D, w: number, h: number, amount: number) => {
  const block = Math.max(2, Math.round((amount / 100) ** 2 * (Math.min(w, h) / 8)))
  const small = document.createElement('canvas')
  small.width = Math.max(1, Math.round(w / block))
  small.height = Math.max(1, Math.round(h / block))
  const smallCtx = small.getContext('2d')
  if (!smallCtx) return
  smallCtx.imageSmoothingEnabled = true
  smallCtx.drawImage(ctx.canvas, 0, 0, small.width, small.height)

  ctx.imageSmoothingEnabled = false
  ctx.clearRect(0, 0, w, h)
  ctx.drawImage(small, 0, 0, w, h)
  ctx.imageSmoothingEnabled = true
}

const mulberry32 = (seed: number) => {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const applyDeepFryPixels = (ctx: CanvasRenderingContext2D, w: number, h: number, settings: DeepFrySettings) => {
  const imageData = ctx.getImageData(0, 0, w, h)
  const src = new Uint8ClampedArray(imageData.data)
  const d = imageData.data

  const satFactor = 1 + (settings.saturation / 100) * 2.5
  const contrastFactor = 1 + (settings.contrast / 100) * 1.8
  const noiseAmount = (settings.noise / 100) * 110
  const shift = Math.round((settings.colorDistortion / 100) * Math.max(2, w * 0.012))
  const rand = mulberry32(1337)

  for (let y = 0; y < h; y++) {
    const row = y * w
    for (let x = 0; x < w; x++) {
      const i = (row + x) * 4
      const rIndex = (row + clamp(x + shift, 0, w - 1)) * 4
      const bIndex = (row + clamp(x - shift, 0, w - 1)) * 4

      let r = src[rIndex]
      let g = src[i + 1]
      let b = src[bIndex + 2]

      // Extra saturation
      const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b
      r = luma + (r - luma) * satFactor
      g = luma + (g - luma) * satFactor
      b = luma + (b - luma) * satFactor

      // Extreme contrast
      r = (r - 128) * contrastFactor + 128
      g = (g - 128) * contrastFactor + 128
      b = (b - 128) * contrastFactor + 128

      if (noiseAmount > 0) {
        r += (rand() - 0.5) * noiseAmount
        g += (rand() - 0.5) * noiseAmount
        b += (rand() - 0.5) * noiseAmount
      }

      d[i] = clamp(r, 0, 255)
      d[i + 1] = clamp(g, 0, 255)
      d[i + 2] = clamp(b, 0, 255)
    }
  }

  ctx.putImageData(imageData, 0, 0)

  if (settings.sharpen > 0) {
    const sharpenData = ctx.getImageData(0, 0, w, h)
    const original = new Uint8ClampedArray(sharpenData.data)
    const out = sharpenData.data
    const strength = (settings.sharpen / 100) * 1.9

    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const i = (y * w + x) * 4
        for (let c = 0; c < 3; c++) {
          const avg =
            (original[i - 4 + c] +
              original[i + 4 + c] +
              original[i - w * 4 + c] +
              original[i + w * 4 + c] +
              original[i - w * 4 - 4 + c] +
              original[i - w * 4 + 4 + c] +
              original[i + w * 4 - 4 + c] +
              original[i + w * 4 + 4 + c]) /
            8
          out[i + c] = clamp(original[i + c] + strength * (original[i + c] - avg), 0, 255)
        }
      }
    }
    ctx.putImageData(sharpenData, 0, 0)
  }
}

export const buildFilteredImage = async (
  project: ProjectState,
  cache?: FilteredImageCache | null,
): Promise<HTMLCanvasElement | null> => {
  if (!project.image) return null
  const key = getFilterCacheKey(project)
  if (cache && cache.key === key) return cache.canvas

  const image = await loadImage(project.image.src)
  const { width, height } = project
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) return null

  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'

  if ('filter' in ctx && hasActiveAdjustments(project.filters)) {
    ctx.filter = buildCssFilter(project.filters, height)
    ctx.drawImage(image, 0, 0, width, height)
    ctx.filter = 'none'
  } else {
    ctx.drawImage(image, 0, 0, width, height)
    if (hasActiveAdjustments(project.filters)) {
      applyPixelFallbackFilters(ctx, project.filters, width, height)
    }
  }

  if (hasActiveDeepFry(project.deepFry)) {
    if (project.deepFry.pixelation > 0) {
      applyPixelation(ctx, width, height, project.deepFry.pixelation)
    }
    applyDeepFryPixels(ctx, width, height, project.deepFry)
  }

  if (cache) {
    cache.key = key
    cache.canvas = canvas
  }
  return canvas
}
