export type FilterSettings = {
  grayscale: number
  sepia: number
  blur: number
  brightness: number
  contrast: number
  saturation: number
  invert: number
  sharpen: number
}

export type DeepFrySettings = {
  enabled: boolean
  saturation: number
  contrast: number
  sharpen: number
  noise: number
  pixelation: number
  colorDistortion: number
  compression: number
  posterize: number
}

export type TextAlign = 'left' | 'center' | 'right'

export type BaseLayer = {
  id: string
  name: string
  /** Center position as a fraction of canvas width / height (0..1) */
  x: number
  y: number
  rotation: number
  opacity: number
  visible: boolean
  locked: boolean
}

export type TextLayer = BaseLayer & {
  type: 'text'
  text: string
  fontFamily: string
  /** Font size as a fraction of canvas height */
  fontSize: number
  /** Wrap width as a fraction of canvas width */
  width: number
  fontWeight: 400 | 700 | 900
  letterSpacing: number
  lineHeight: number
  color: string
  strokeColor: string
  /** Stroke width as a fraction of font size */
  strokeWidth: number
  align: TextAlign
  uppercase: boolean
  bold: boolean
  italic: boolean
  shadow: boolean
  shadowColor: string
  shadowBlur: number
  shadowOffsetX: number
  shadowOffsetY: number
}

export type StickerLayer = BaseLayer & {
  type: 'sticker'
  stickerId: string
  /** Size as a fraction of canvas height */
  size: number
  flipX: boolean
}

export type Layer = TextLayer | StickerLayer

export type ImageSource = {
  src: string
  name: string
  width: number
  height: number
  templateId?: string
}

export type CropRect = {
  x: number
  y: number
  width: number
  height: number
}

export type ImageTransform = {
  scale: number
  offsetX: number
  offsetY: number
  rotation: number
  crop: CropRect
}

export type ImageLayerSettings = {
  name: string
  visible: boolean
  locked: boolean
}

export type ProjectState = {
  image: ImageSource | null
  imageLayer: ImageLayerSettings
  imageTransform: ImageTransform
  width: number
  height: number
  layers: Layer[]
  selectedLayerId: string | null
  selectedLayerIds: string[]
  selection: 'image' | 'layer' | null
  filters: FilterSettings
  deepFry: DeepFrySettings
}

export type EditorTab = 'upload' | 'templates' | 'text' | 'stickers' | 'filters' | 'effects'

export type TemplateCategory =
  | 'Classic Memes'
  | 'Reaction Memes'
  | 'Two-Panel Memes'
  | 'Three-Panel Memes'
  | 'Brainrot'
  | 'Custom'

export type ExportOptions = {
  format: 'png' | 'jpeg'
  quality: number
  scale: number
  filename: string
}

export type FontOption = {
  label: string
  value: string
  bundled: boolean
}

export type GuideLines = {
  vertical?: number
  horizontal?: number
}
