import { create } from 'zustand'

type ViewStore = {
  fitScale: number
  zoomFactor: number
  leftOpen: boolean
  rightOpen: boolean
  panX: number
  panY: number
  setFitScale: (scale: number) => void
  zoomIn: () => void
  zoomOut: () => void
  resetZoom: () => void
  toggleLeft: () => void
  toggleRight: () => void
  setPan: (x: number, y: number) => void
  resetPan: () => void
}

export const useViewStore = create<ViewStore>((set) => ({
  fitScale: 0.5,
  zoomFactor: 1,
  leftOpen: true,
  rightOpen: true,
  panX: 0,
  panY: 0,
  setFitScale: (fitScale) => set({ fitScale }),
  zoomIn: () => set((s) => ({ zoomFactor: Math.min(4, Math.round((s.zoomFactor + 0.15) * 100) / 100) })),
  zoomOut: () => set((s) => ({ zoomFactor: Math.max(0.25, Math.round((s.zoomFactor - 0.15) * 100) / 100) })),
  resetZoom: () => set({ zoomFactor: 1, panX: 0, panY: 0 }),
  toggleLeft: () => set((s) => ({ leftOpen: !s.leftOpen })),
  toggleRight: () => set((s) => ({ rightOpen: !s.rightOpen })),
  setPan: (panX, panY) => set({ panX, panY }),
  resetPan: () => set({ panX: 0, panY: 0 }),
}))
