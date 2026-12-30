import type { DeepFrySettings, FilterSettings, FontOption, ImageTransform, ProjectState } from '../types/editor'

export const PALETTE = {
  background: '#000000',
  secondary: '#0A0A0A',
  panel: '#111111',
  elevated: '#1A1A1A',
  border: '#292929',
  text: '#FFFFFF',
  secondaryText: '#A3A3A3',
  muted: '#666666',
  accent: '#FFFFFF',
} as const

export const FONTS: FontOption[] = [
  { label: 'Impact', value: "Impact, Haettenschweiler, 'Arial Narrow Bold', sans-serif", bundled: false },
  { label: 'Anton', value: "'Anton', Impact, sans-serif", bundled: true },
  { label: 'Arial Black', value: "'Arial Black', Arial, Helvetica, sans-serif", bundled: false },
  { label: 'Bangers', value: "'Bangers', Impact, sans-serif", bundled: true },
  { label: 'System Bold', value: "system-ui, -apple-system, 'Segoe UI', sans-serif", bundled: false },
]

export const DEFAULT_FILTERS: FilterSettings = {
  grayscale: 0,
  sepia: 0,
  blur: 0,
  brightness: 100,
  contrast: 100,
  saturation: 100,
  invert: 0,
  sharpen: 0,
}

export const DEFAULT_DEEP_FRY: DeepFrySettings = {
  enabled: false,
  saturation: 0,
  contrast: 0,
  sharpen: 0,
  noise: 0,
  pixelation: 0,
  colorDistortion: 0,
  compression: 0,
  posterize: 0,
}

export const DEEP_FRY_PRESETS: Record<string, DeepFrySettings> = {
  'Mild Fry': {
    enabled: true,
    saturation: 35,
    contrast: 28,
    sharpen: 30,
    noise: 8,
    pixelation: 0,
    colorDistortion: 12,
    compression: 10,
    posterize: 0,
  },
  'Deep Fry': {
    enabled: true,
    saturation: 85,
    contrast: 65,
    sharpen: 65,
    noise: 30,
    pixelation: 12,
    colorDistortion: 55,
    compression: 45,
    posterize: 20,
  },
  'Extra Crispy': {
    enabled: true,
    saturation: 100,
    contrast: 100,
    sharpen: 90,
    noise: 70,
    pixelation: 45,
    colorDistortion: 95,
    compression: 85,
    posterize: 60,
  },
}

export const COLOR_SWATCHES = [
  '#FFFFFF',
  '#000000',
  '#A3A3A3',
  '#666666',
  '#D4D4D4',
  '#404040',
]

export const CROP_ASPECTS: Array<{ label: string; value: number | null }> = [
  { label: 'Free', value: null },
  { label: '1:1', value: 1 },
  { label: '16:9', value: 16 / 9 },
  { label: '4:5', value: 4 / 5 },
  { label: '3:2', value: 3 / 2 },
]

export const MAX_UPLOAD_BYTES = 25 * 1024 * 1024
export const MAX_CANVAS_SIDE = 3200
export const ALLOWED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp']

export const DEFAULT_IMAGE_TRANSFORM: ImageTransform = {
  scale: 1,
  offsetX: 0,
  offsetY: 0,
  rotation: 0,
  crop: { x: 0, y: 0, width: 1, height: 1 },
}

export const createBlankProject = (): ProjectState => ({
  image: null,
  imageLayer: { name: 'Background Image', visible: true, locked: false },
  imageTransform: { ...DEFAULT_IMAGE_TRANSFORM, crop: { ...DEFAULT_IMAGE_TRANSFORM.crop } },
  width: 1200,
  height: 900,
  layers: [],
  selectedLayerId: null,
  selectedLayerIds: [],
  selection: null,
  filters: { ...DEFAULT_FILTERS },
  deepFry: { ...DEFAULT_DEEP_FRY },
})

export const uid = (prefix = 'layer'): string =>
  `${prefix}_${Math.random().toString(36).slice(2, 9)}_${Date.now().toString(36)}`
