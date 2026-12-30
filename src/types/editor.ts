export type FilterSettings = {
  grayscale: number
  sepia: number
  blur: number
  brightness: number
  contrast: number
  saturation: number
  invert: number
}

export type DeepFrySettings = {
  enabled: boolean
  saturation: number
  contrast: number
  sharpen: number
  noise: number
  pixelation: number
  colorDistortion: number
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

export type ProjectState = {
  image: ImageSource | null
  width: number
  height: number
  layers: Layer[]
  selectedLayerId: string | null
  selection: 'image' | 'layer' | null
  filters: FilterSettings
  deepFry: DeepFrySettings
}

export type EditorTab = 'upload' | 'templates' | 'text' | 'stickers' | 'filters' | 'effects'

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
