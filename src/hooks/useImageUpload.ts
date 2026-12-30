import { useCallback } from 'react'
import { useEditorStore } from '../store/editorStore'
import { readImageFile } from '../utils/imageLoader'

export const useImageUpload = () => {
  const setImage = useEditorStore((state) => state.setImage)
  const showToast = useEditorStore((state) => state.showToast)

  return useCallback(
    async (file: File) => {
      try {
        const image = await readImageFile(file)
        setImage(image)
      } catch (error) {
        showToast(
          error instanceof Error ? error.message : 'Could not load this image.',
          'error',
        )
      }
    },
    [setImage, showToast],
  )
}
