import { ALLOWED_IMAGE_TYPES, MAX_CANVAS_SIDE, MAX_UPLOAD_BYTES } from '../constants/editor'
import type { ImageSource } from '../types/editor'

const imageCache = new Map<string, Promise<HTMLImageElement>>()

export const loadImage = (src: string): Promise<HTMLImageElement> => {
  const cached = imageCache.get(src)
  if (cached) return cached

  const promise = new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image()
    image.decoding = 'async'
    image.onload = () => resolve(image)
    image.onerror = () => {
      imageCache.delete(src)
      reject(new Error('Could not decode this image. Please try a different file.'))
    }
    image.src = src
  })

  imageCache.set(src, promise)
  return promise
}

export const loadImageSource = async (file: File): Promise<ImageSource> => {
  const type = file.type.toLowerCase()
  if (!ALLOWED_IMAGE_TYPES.includes(type)) {
    throw new Error('Unsupported file type. Use PNG, JPG, JPEG or WebP.')
  }
  if (file.size === 0) {
    throw new Error('This file is empty.')
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error('Image is too large. Maximum size is 25 MB.')
  }

  const src = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error('Could not read the selected file.'))
    reader.readAsDataURL(file)
  })

  const image = await loadImage(src)
  if (!image.naturalWidth || !image.naturalHeight) {
    throw new Error('Image has invalid dimensions.')
  }

  const ratio = Math.min(1, MAX_CANVAS_SIDE / Math.max(image.naturalWidth, image.naturalHeight))
  return {
    src,
    name: file.name,
    width: Math.round(image.naturalWidth * ratio),
    height: Math.round(image.naturalHeight * ratio),
  }
}

export const readImageFile = async (file: File): Promise<ImageSource> => loadImageSource(file)
