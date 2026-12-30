import type { DeepFrySettings, FilterSettings, FontOption, ProjectState } from '../types/editor'

export const PALETTE = {
  background: '#09090B',
  secondary: '#18181B',
  card: '#202024',
  border: '#2E2E34',
  accent: '#A855F7',
  secondaryAccent: '#EC4899',
  text: '#FAFAFA',
  muted: '#A1A1AA',
} as const

export const FONTS: FontOption[] = [
  { label: 'Impact', value: "Impact, Haettenschweiler, 'Arial Narrow Bold', sans-serif", bundled: false },
  { label: 'Arial Black', value: "'Arial Black', Arial, Helvetica, sans-serif", bundled: false },
  { label: 'Anton', value: "'Anton', Impact, sans-serif", bundled: true },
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
}

export const DEFAULT_DEEP_FRY: DeepFrySettings = {
  enabled: false,
  saturation: 0,
  contrast: 0,
  sharpen: 0,
  noise: 0,
  pixelation: 0,
  colorDistortion: 0,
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
  },
  'Deep Fry': {
    enabled: true,
    saturation: 85,
    contrast: 65,
    sharpen: 65,
    noise: 30,
    pixelation: 12,
    colorDistortion: 55,
  },
  'Extra Crispy': {
    enabled: true,
    saturation: 100,
    contrast: 100,
    sharpen: 90,
    noise: 70,
    pixelation: 45,
    colorDistortion: 95,
  },
}

export const COLOR_SWATCHES = [
  '#FAFAFA',
  '#09090B',
  '#A855F7',
  '#EC4899',
  '#FACC15',
  '#22D3EE',
  '#22C55E',
  '#F97316',
]

export const MAX_UPLOAD_BYTES = 25 * 1024 * 1024
export const MAX_CANVAS_SIDE = 3200
export const ALLOWED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp']

export const createBlankProject = (): ProjectState => ({
  image: null,
  width: 1200,
  height: 900,
  layers: [],
  selectedLayerId: null,
  selection: null,
  filters: { ...DEFAULT_FILTERS },
  deepFry: { ...DEFAULT_DEEP_FRY },
})

export const uid = (prefix = 'layer'): string =>
  `${prefix}_${Math.random().toString(36).slice(2, 9)}_${Date.now().toString(36)}`
