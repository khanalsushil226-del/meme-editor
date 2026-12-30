import { create } from 'zustand'
import {
  createDefaultProjectLayers,
  createTemplateCaptionLayers,
  DEFAULT_TEMPLATE,
  getTemplateImage,
  type MemeTemplate,
} from '../assets/templates'
import {
  createBlankProject,
  DEEP_FRY_PRESETS,
  DEFAULT_DEEP_FRY,
  DEFAULT_FILTERS,
  DEFAULT_IMAGE_TRANSFORM,
  uid,
} from '../constants/editor'
import type {
  CropRect,
  DeepFrySettings,
  EditorTab,
  FilterSettings,
  ImageLayerSettings,
  ImageSource,
  ImageTransform,
  Layer,
  ProjectState,
  StickerLayer,
  TextLayer,
} from '../types/editor'

const DRAFT_KEY = 'memechaos:draft:v1'
const HISTORY_LIMIT = 50
const GROUP_WINDOW_MS = 700

/** Shares the (potentially large) image source string across history snapshots. */
const cloneProject = (project: ProjectState): ProjectState => ({
  ...project,
  image: project.image,
  imageLayer: { ...project.imageLayer },
  imageTransform: {
    ...project.imageTransform,
    crop: { ...project.imageTransform.crop },
  },
  layers: project.layers.map((layer) => ({ ...layer })),
  selectedLayerIds: [...project.selectedLayerIds],
  filters: { ...project.filters },
  deepFry: { ...project.deepFry },
})

const normalizeProject = (value: unknown): ProjectState | null => {
  if (!value || typeof value !== 'object') return null
  const parsed = value as Partial<ProjectState>
  if (
    typeof parsed.width !== 'number' ||
    typeof parsed.height !== 'number' ||
    !Array.isArray(parsed.layers) ||
    (parsed.image !== null && typeof parsed.image?.src !== 'string')
  ) {
    return null
  }
  const base = createBlankProject()
  return {
    ...base,
    ...parsed,
    image: parsed.image ?? null,
    imageLayer: { ...base.imageLayer, ...parsed.imageLayer },
    imageTransform: {
      ...base.imageTransform,
      ...parsed.imageTransform,
      crop: { ...base.imageTransform.crop, ...parsed.imageTransform?.crop },
    },
    filters: { ...base.filters, ...parsed.filters },
    deepFry: { ...base.deepFry, ...parsed.deepFry },
    selectedLayerIds: Array.isArray(parsed.selectedLayerIds)
      ? parsed.selectedLayerIds
      : parsed.selectedLayerId
        ? [parsed.selectedLayerId]
        : [],
  }
}

const createInitialProject = (): ProjectState => ({
  ...createBlankProject(),
  image: getTemplateImage(DEFAULT_TEMPLATE),
  imageLayer: { name: DEFAULT_TEMPLATE.name, visible: true, locked: false },
  layers: createDefaultProjectLayers(),
  selection: 'image',
})

const readDraft = (): ProjectState | null => {
  try {
    const raw = localStorage.getItem(DRAFT_KEY)
    if (!raw) return null
    const project = normalizeProject(JSON.parse(raw))
    if (!project) return null
    if (project.image?.src === createInitialProject().image?.src && project.layers.length === 2) {
      return null
    }
    return project
  } catch {
    return null
  }
}

export type ToastMessage = {
  id: number
  message: string
  tone: 'success' | 'error' | 'info'
}

export type ConfirmAction = 'new' | 'reset'

type EditorStore = {
  project: ProjectState
  past: ProjectState[]
  future: ProjectState[]
  activeTab: EditorTab
  exportOpen: boolean
  confirmAction: ConfirmAction | null
  toast: ToastMessage | null
  savedDraft: ProjectState | null

  setActiveTab: (tab: EditorTab) => void
  setExportOpen: (open: boolean) => void
  setConfirmAction: (action: ConfirmAction | null) => void
  showToast: (message: string, tone?: ToastMessage['tone']) => void
  dismissToast: () => void
  dismissDraft: () => void
  restoreDraft: () => void

  selectLayer: (id: string, additive?: boolean) => void
  selectAllLayers: () => void
  selectImage: () => void
  clearSelection: () => void

  loadTemplate: (template: MemeTemplate) => void
  setImage: (image: ImageSource) => void
  clearImage: () => void
  updateImageLayer: (patch: Partial<ImageLayerSettings>) => void
  updateImageTransform: (patch: Partial<ImageTransform>, groupKey?: string) => void
  setCropRect: (crop: CropRect, groupKey?: string) => void
  setCropAspect: (aspect: number | null) => void
  resetImageTransform: () => void

  addText: (preset?: 'top' | 'bottom' | 'caption') => void
  addSticker: (stickerId: string) => void
  mutateLayer: (id: string, updater: (layer: Layer) => Layer) => void
  mutateLayers: (updater: (layers: Layer[]) => Layer[]) => void
  commitSnapshot: (snapshot: ProjectState) => void
  updateTextLayer: (id: string, patch: Partial<TextLayer>, groupKey?: string) => void
  updateStickerLayer: (id: string, patch: Partial<StickerLayer>, groupKey?: string) => void
  deleteLayers: (ids: string[]) => void
  deleteLayer: (id: string) => void
  duplicateLayers: (ids: string[]) => void
  duplicateLayer: (id: string) => void
  renameLayer: (id: string, name: string) => void
  reorderLayer: (id: string, direction: 'up' | 'down' | 'front' | 'back') => void
  toggleLayerVisibility: (id: string) => void
  toggleLayerLock: (id: string) => void
  alignSelectedLayers: (mode: 'left' | 'centerH' | 'right' | 'top' | 'centerV' | 'bottom') => void

  updateFilters: (patch: Partial<FilterSettings>, groupKey?: string) => void
  resetFilters: () => void
  updateDeepFry: (patch: Partial<DeepFrySettings>, groupKey?: string) => void
  applyDeepFryPreset: (name: string) => void

  undo: () => void
  redo: () => void
  executeConfirm: () => void
}

let lastGroup: { key: string; time: number } | null = null

const pushPast = (past: ProjectState[], snapshot: ProjectState): ProjectState[] => {
  const next = [...past, cloneProject(snapshot)]
  return next.length > HISTORY_LIMIT ? next.slice(next.length - HISTORY_LIMIT) : next
}

const applyGroup = (state: EditorStore, groupKey?: string): ProjectState[] => {
  const now = Date.now()
  if (groupKey && lastGroup && lastGroup.key === groupKey && now - lastGroup.time < GROUP_WINDOW_MS) {
    lastGroup.time = now
    return state.past
  }
  lastGroup = groupKey ? { key: groupKey, time: now } : null
  return pushPast(state.past, state.project)
}

export const createInitialEditorProject = createInitialProject

export const useEditorStore = create<EditorStore>((set, get) => {
  const commit = (
    updater: (project: ProjectState) => ProjectState,
    groupKey?: string,
  ): void => {
    set((state) => ({
      past: applyGroup(state, groupKey),
      future: [],
      project: updater(state.project),
    }))
  }

  const syncSelection = (project: ProjectState, ids: string[]): ProjectState => {
    const existing = project.layers.filter((layer) => ids.includes(layer.id)).map((l) => l.id)
    return {
      ...project,
      selectedLayerIds: existing,
      selectedLayerId: existing.length > 0 ? existing[existing.length - 1] : null,
      selection: existing.length > 0 ? 'layer' : null,
    }
  }

  return {
    project: createInitialProject(),
    past: [],
    future: [],
    activeTab: 'templates',
    exportOpen: false,
    confirmAction: null,
    toast: null,
    savedDraft: readDraft(),

    setActiveTab: (activeTab) => set({ activeTab }),
    setExportOpen: (exportOpen) => set({ exportOpen }),
    setConfirmAction: (confirmAction) => set({ confirmAction }),
    showToast: (message, tone = 'info') =>
      set({ toast: { id: Date.now(), message, tone } }),
    dismissToast: () => set({ toast: null }),
    dismissDraft: () => {
      try {
        localStorage.removeItem(DRAFT_KEY)
      } catch {
        // Ignore storage restrictions.
      }
      set({ savedDraft: null })
    },
    restoreDraft: () => {
      const draft = get().savedDraft
      if (!draft) return
      commit(() => cloneProject(draft))
      set({ savedDraft: null })
      get().showToast('Previous session restored', 'success')
    },

    selectLayer: (id, additive = false) =>
      set((state) => ({
        project: syncSelection(state.project, additive
          ? state.project.selectedLayerIds.includes(id)
            ? state.project.selectedLayerIds.filter((item) => item !== id)
            : [...state.project.selectedLayerIds, id]
          : [id]),
      })),
    selectAllLayers: () =>
      set((state) => ({
        project: syncSelection(
          state.project,
          state.project.layers.map((layer) => layer.id),
        ),
      })),
    selectImage: () =>
      set((state) => ({
        project: {
          ...state.project,
          selectedLayerId: null,
          selectedLayerIds: [],
          selection: 'image',
        },
      })),
    clearSelection: () =>
      set((state) => ({
        project: {
          ...state.project,
          selectedLayerId: null,
          selectedLayerIds: [],
          selection: null,
        },
      })),

    loadTemplate: (template) => {
      commit((project) => ({
        ...project,
        image: getTemplateImage(template),
        imageLayer: { name: template.name, visible: true, locked: false },
        imageTransform: {
          ...DEFAULT_IMAGE_TRANSFORM,
          crop: { ...DEFAULT_IMAGE_TRANSFORM.crop },
        },
        width: template.width,
        height: template.height,
        layers: createTemplateCaptionLayers(template),
        selectedLayerId: null,
        selectedLayerIds: [],
        selection: 'image',
        filters: { ...DEFAULT_FILTERS },
        deepFry: { ...DEFAULT_DEEP_FRY },
      }))
      get().showToast(`Loaded "${template.name}"`, 'success')
    },

    setImage: (image) => {
      commit((project) => ({
        ...project,
        image,
        imageLayer: { name: image.name, visible: true, locked: false },
        imageTransform: {
          ...DEFAULT_IMAGE_TRANSFORM,
          crop: { ...DEFAULT_IMAGE_TRANSFORM.crop },
        },
        width: image.width,
        height: image.height,
        selectedLayerId: null,
        selectedLayerIds: [],
        selection: 'image',
      }))
      get().showToast(`Image loaded: ${image.name}`, 'success')
    },

    clearImage: () => {
      commit((project) => ({
        ...project,
        image: null,
        imageLayer: { ...project.imageLayer, visible: true },
        selection: null,
        selectedLayerId: null,
        selectedLayerIds: [],
      }))
      get().showToast('Image removed', 'info')
    },

    updateImageLayer: (patch) =>
      commit((project) => ({
        ...project,
        imageLayer: { ...project.imageLayer, ...patch },
      })),

    updateImageTransform: (patch, groupKey) =>
      commit(
        (project) => ({
          ...project,
          imageTransform: {
            ...project.imageTransform,
            ...patch,
            crop: { ...project.imageTransform.crop, ...patch.crop },
          },
        }),
        groupKey,
      ),

    setCropRect: (crop, groupKey) => {
      const project = get().project
      if (!project.image) return
      const c: CropRect = {
        x: Math.min(1 - crop.width, Math.max(0, crop.x)),
        y: Math.min(1 - crop.height, Math.max(0, crop.y)),
        width: Math.min(1, Math.max(0.05, crop.width)),
        height: Math.min(1, Math.max(0.05, crop.height)),
      }
      commit(
        (current) => ({
          ...current,
          width: Math.max(1, Math.round(current.image!.width * c.width)),
          height: Math.max(1, Math.round(current.image!.height * c.height)),
          imageTransform: { ...current.imageTransform, crop: c },
        }),
        groupKey,
      )
    },

    setCropAspect: (aspect) => {
      const project = get().project
      if (!project.image) return
      const { width: iw, height: ih } = project.image
      const imageAspect = iw / ih
      const crop = { x: 0, y: 0, width: 1, height: 1 }
      let width = iw
      let height = ih
      if (aspect !== null) {
        if (aspect > imageAspect) {
          crop.height = imageAspect / aspect
          crop.y = (1 - crop.height) / 2
          height = Math.max(1, Math.round(ih * crop.height))
        } else {
          crop.width = aspect / imageAspect
          crop.x = (1 - crop.width) / 2
          width = Math.max(1, Math.round(iw * crop.width))
        }
      }
      commit((current) => ({
        ...current,
        width,
        height,
        imageTransform: {
          ...current.imageTransform,
          crop,
          scale: 1,
          offsetX: 0,
          offsetY: 0,
          rotation: 0,
        },
      }))
    },

    resetImageTransform: () =>
      commit((project) => ({
        ...project,
        width: project.image?.width ?? project.width,
        height: project.image?.height ?? project.height,
        imageTransform: {
          ...DEFAULT_IMAGE_TRANSFORM,
          crop: { ...DEFAULT_IMAGE_TRANSFORM.crop },
        },
      })),

    addText: (preset = 'caption') => {
      const count = get().project.layers.filter((l) => l.type === 'text').length
      const positions = {
        top: { y: 0.12, text: 'TOP TEXT' },
        bottom: { y: 0.88, text: 'BOTTOM TEXT' },
        caption: { y: 0.5 + (count % 3) * 0.04 - 0.04, text: 'YOUR TEXT HERE' },
      }
      const config = positions[preset]
      const layer: TextLayer = {
        id: uid('text'),
        type: 'text',
        name: `Text ${count + 1}`,
        text: config.text,
        x: 0.5,
        y: config.y,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        fontFamily: "Impact, Haettenschweiler, 'Arial Narrow Bold', sans-serif",
        fontSize: 0.075,
        width: 0.9,
        fontWeight: 900,
        letterSpacing: 0.01,
        lineHeight: 1.15,
        color: '#FFFFFF',
        strokeColor: '#000000',
        strokeWidth: 0.085,
        align: 'center',
        uppercase: true,
        bold: true,
        italic: false,
        shadow: true,
        shadowColor: '#000000',
        shadowBlur: 0.25,
        shadowOffsetX: 0.04,
        shadowOffsetY: 0.04,
      }
      commit((project) => ({
        ...project,
        layers: [...project.layers, layer],
        selectedLayerId: layer.id,
        selectedLayerIds: [layer.id],
        selection: 'layer',
      }))
    },

    addSticker: (stickerId) => {
      const count = get().project.layers.filter((l) => l.type === 'sticker').length
      const layer: StickerLayer = {
        id: uid('sticker'),
        type: 'sticker',
        name: `Sticker ${count + 1}`,
        stickerId,
        x: 0.5 + ((count % 3) - 1) * 0.08,
        y: 0.5 + ((count % 2) === 0 ? -0.04 : 0.04),
        rotation: 0,
        size: 0.2,
        opacity: 1,
        visible: true,
        locked: false,
        flipX: false,
      }
      commit((project) => ({
        ...project,
        layers: [...project.layers, layer],
        selectedLayerId: layer.id,
        selectedLayerIds: [layer.id],
        selection: 'layer',
      }))
    },

    mutateLayer: (id, updater) =>
      set((state) => ({
        project: {
          ...state.project,
          layers: state.project.layers.map((layer) => (layer.id === id ? updater(layer) : layer)),
        },
      })),

    mutateLayers: (updater) =>
      set((state) => ({
        project: { ...state.project, layers: updater(state.project.layers) },
      })),

    commitSnapshot: (snapshot) =>
      set((state) => ({
        past: pushPast(state.past, snapshot),
        future: [],
      })),

    updateTextLayer: (id, patch, groupKey) =>
      commit(
        (project) => ({
          ...project,
          layers: project.layers.map((layer) =>
            layer.id === id && layer.type === 'text' ? { ...layer, ...patch } : layer,
          ),
        }),
        groupKey,
      ),

    updateStickerLayer: (id, patch, groupKey) =>
      commit(
        (project) => ({
          ...project,
          layers: project.layers.map((layer) =>
            layer.id === id && layer.type === 'sticker' ? { ...layer, ...patch } : layer,
          ),
        }),
        groupKey,
      ),

    deleteLayers: (ids) => {
      const idSet = new Set(ids)
      commit((project) => syncSelection({
        ...project,
        layers: project.layers.filter((layer) => !idSet.has(layer.id)),
      }, []))
    },

    deleteLayer: (id) => get().deleteLayers([id]),

    duplicateLayers: (ids) => {
      const idSet = new Set(ids)
      const sources = get().project.layers.filter((layer) => idSet.has(layer.id))
      if (sources.length === 0) return
      const copies = sources.map((source) => ({
        ...source,
        id: uid(source.type),
        name: `${source.name} copy`,
        x: Math.min(0.95, source.x + 0.03),
        y: Math.min(0.95, source.y + 0.03),
      }))
      commit((project) => ({
        ...project,
        layers: [...project.layers, ...copies],
        selectedLayerId: copies[copies.length - 1].id,
        selectedLayerIds: copies.map((copy) => copy.id),
        selection: 'layer',
      }))
    },

    duplicateLayer: (id) => get().duplicateLayers([id]),

    renameLayer: (id, name) =>
      commit(
        (project) => ({
          ...project,
          layers: project.layers.map((layer) => (layer.id === id ? { ...layer, name } : layer)),
        }),
        `rename:${id}`,
      ),

    reorderLayer: (id, direction) =>
      commit((project) => {
        const index = project.layers.findIndex((layer) => layer.id === id)
        if (index < 0) return project
        const layers = [...project.layers]
        const [item] = layers.splice(index, 1)
        const target =
          direction === 'front'
            ? layers.length
            : direction === 'back'
              ? 0
              : direction === 'up'
                ? Math.min(layers.length, index + 1)
                : Math.max(0, index - 1)
        layers.splice(target, 0, item)
        return { ...project, layers }
      }),

    toggleLayerVisibility: (id) =>
      commit((project) => ({
        ...project,
        layers: project.layers.map((layer) =>
          layer.id === id ? { ...layer, visible: !layer.visible } : layer,
        ),
      })),

    toggleLayerLock: (id) =>
      commit((project) => ({
        ...project,
        layers: project.layers.map((layer) =>
          layer.id === id ? { ...layer, locked: !layer.locked } : layer,
        ),
      })),

    alignSelectedLayers: (mode) =>
      commit((project) => {
        const ids = new Set(project.selectedLayerIds)
        if (ids.size === 0) return project
        return {
          ...project,
          layers: project.layers.map((layer) => {
            if (!ids.has(layer.id)) return layer
            switch (mode) {
              case 'left':
                return { ...layer, x: 0.2 }
              case 'centerH':
                return { ...layer, x: 0.5 }
              case 'right':
                return { ...layer, x: 0.8 }
              case 'top':
                return { ...layer, y: 0.12 }
              case 'centerV':
                return { ...layer, y: 0.5 }
              case 'bottom':
                return { ...layer, y: 0.88 }
            }
          }),
        }
      }),

    updateFilters: (patch, groupKey) =>
      commit((project) => ({ ...project, filters: { ...project.filters, ...patch } }), groupKey),

    resetFilters: () => commit((project) => ({ ...project, filters: { ...DEFAULT_FILTERS } })),

    updateDeepFry: (patch, groupKey) =>
      commit(
        (project) => ({ ...project, deepFry: { ...project.deepFry, ...patch } }),
        groupKey,
      ),

    applyDeepFryPreset: (name) => {
      const preset = DEEP_FRY_PRESETS[name]
      if (!preset) return
      commit((project) => ({ ...project, deepFry: { ...preset } }))
      get().showToast(`${name} applied`, 'success')
    },

    undo: () =>
      set((state) => {
        if (state.past.length === 0) return state
        const previous = state.past[state.past.length - 1]
        return {
          past: state.past.slice(0, -1),
          future: [cloneProject(state.project), ...state.future].slice(0, HISTORY_LIMIT),
          project: cloneProject(previous),
        }
      }),

    redo: () =>
      set((state) => {
        if (state.future.length === 0) return state
        const next = state.future[0]
        return {
          past: pushPast(state.past, state.project),
          future: state.future.slice(1),
          project: cloneProject(next),
        }
      }),

    executeConfirm: () => {
      const action = get().confirmAction
      if (!action) return
      set({
        project: action === 'new' ? createBlankProject() : createInitialProject(),
        past: [],
        future: [],
        confirmAction: null,
      })
      lastGroup = null
      get().showToast(action === 'new' ? 'New project started' : 'Project reset to starter', 'success')
    },
  }
})

let saveTimer: ReturnType<typeof setTimeout> | undefined
useEditorStore.subscribe((state, previous) => {
  if (state.project === previous.project) return
  if (saveTimer) clearTimeout(saveTimer)
  saveTimer = setTimeout(() => {
    try {
      const serialized = JSON.stringify(state.project)
      if (serialized.length < 3_000_000) {
        localStorage.setItem(DRAFT_KEY, serialized)
      }
    } catch {
      // Ignore quota or private browsing errors.
    }
  }, 1000)
})
