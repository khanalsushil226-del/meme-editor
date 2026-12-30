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
  uid,
} from '../constants/editor'
import type {
  DeepFrySettings,
  EditorTab,
  FilterSettings,
  ImageSource,
  Layer,
  ProjectState,
  StickerLayer,
  TextLayer,
} from '../types/editor'

const DRAFT_KEY = 'memechaos:draft:v1'
const HISTORY_LIMIT = 50
const GROUP_WINDOW_MS = 700

const clone = <T,>(value: T): T =>
  typeof structuredClone === 'function' ? structuredClone(value) : (JSON.parse(JSON.stringify(value)) as T)

export const createInitialProject = (): ProjectState => ({
  ...createBlankProject(),
  image: getTemplateImage(DEFAULT_TEMPLATE),
  layers: createDefaultProjectLayers(),
  selection: 'image',
})

const isValidProject = (value: unknown): value is ProjectState => {
  if (!value || typeof value !== 'object') return false
  const project = value as Partial<ProjectState>
  return (
    typeof project.width === 'number' &&
    typeof project.height === 'number' &&
    Array.isArray(project.layers) &&
    typeof project.filters === 'object' &&
    typeof project.deepFry === 'object' &&
    (project.image === null || typeof project.image?.src === 'string')
  )
}

const readDraft = (): ProjectState | null => {
  try {
    const raw = localStorage.getItem(DRAFT_KEY)
    if (!raw) return null
    const parsed: unknown = JSON.parse(raw)
    if (!isValidProject(parsed)) return null
    if (parsed.image?.src === createInitialProject().image?.src && parsed.layers.length === 2) {
      return null
    }
    return parsed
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

  selectLayer: (id: string) => void
  selectImage: () => void
  clearSelection: () => void

  loadTemplate: (template: MemeTemplate) => void
  setImage: (image: ImageSource) => void
  clearImage: () => void

  addText: (preset?: 'top' | 'bottom' | 'caption') => void
  addSticker: (stickerId: string) => void
  mutateLayer: (id: string, updater: (layer: Layer) => Layer) => void
  commitSnapshot: (snapshot: ProjectState) => void
  updateTextLayer: (id: string, patch: Partial<TextLayer>, groupKey?: string) => void
  updateStickerLayer: (id: string, patch: Partial<StickerLayer>, groupKey?: string) => void
  deleteLayer: (id: string) => void
  duplicateLayer: (id: string) => void
  reorderLayer: (id: string, direction: 'up' | 'down') => void
  toggleLayerVisibility: (id: string) => void
  toggleLayerLock: (id: string) => void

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
  const next = [...past, clone(snapshot)]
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
      commit(() => clone(draft))
      set({ savedDraft: null })
      get().showToast('Previous session restored', 'success')
    },

    selectLayer: (id) =>
      set((state) => ({
        project: { ...state.project, selectedLayerId: id, selection: 'layer' },
      })),
    selectImage: () =>
      set((state) => ({
        project: { ...state.project, selectedLayerId: null, selection: 'image' },
      })),
    clearSelection: () =>
      set((state) => ({
        project: { ...state.project, selectedLayerId: null, selection: null },
      })),

    loadTemplate: (template) => {
      commit((project) => ({
        ...project,
        image: getTemplateImage(template),
        width: template.width,
        height: template.height,
        layers: createTemplateCaptionLayers(template),
        selectedLayerId: null,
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
        width: image.width,
        height: image.height,
        selectedLayerId: null,
        selection: 'image',
      }))
      get().showToast(`Image loaded: ${image.name}`, 'success')
    },

    clearImage: () => {
      commit((project) => ({ ...project, image: null, selection: null, selectedLayerId: null }))
      get().showToast('Image removed', 'info')
    },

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
        color: '#FAFAFA',
        strokeColor: '#09090B',
        strokeWidth: 0.085,
        align: 'center',
        uppercase: true,
        bold: true,
        italic: false,
        shadow: true,
        shadowColor: '#09090B',
        shadowBlur: 0.25,
        shadowOffsetX: 0.04,
        shadowOffsetY: 0.04,
      }
      commit((project) => ({
        ...project,
        layers: [...project.layers, layer],
        selectedLayerId: layer.id,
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

    deleteLayer: (id) => {
      commit((project) => ({
        ...project,
        layers: project.layers.filter((layer) => layer.id !== id),
        selectedLayerId: project.selectedLayerId === id ? null : project.selectedLayerId,
        selection: project.selectedLayerId === id ? null : project.selection,
      }))
    },

    duplicateLayer: (id) => {
      const source = get().project.layers.find((layer) => layer.id === id)
      if (!source) return
      const copy: Layer = {
        ...clone(source),
        id: uid(source.type),
        name: `${source.name} copy`,
        x: Math.min(0.95, source.x + 0.03),
        y: Math.min(0.95, source.y + 0.03),
      }
      commit((project) => ({
        ...project,
        layers: [...project.layers, copy],
        selectedLayerId: copy.id,
        selection: 'layer',
      }))
    },

    reorderLayer: (id, direction) =>
      commit((project) => {
        const index = project.layers.findIndex((layer) => layer.id === id)
        const target = direction === 'up' ? index + 1 : index - 1
        if (index < 0 || target < 0 || target >= project.layers.length) return project
        const layers = [...project.layers]
        ;[layers[index], layers[target]] = [layers[target], layers[index]]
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
          future: [clone(state.project), ...state.future].slice(0, HISTORY_LIMIT),
          project: clone(previous),
        }
      }),

    redo: () =>
      set((state) => {
        if (state.future.length === 0) return state
        const next = state.future[0]
        return {
          past: pushPast(state.past, state.project),
          future: state.future.slice(1),
          project: clone(next),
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

// Debounced autosave to protect against accidental loss.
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
