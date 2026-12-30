import { useEffect, useState } from 'react'
import { AlertCircle, Download, Loader2, X } from 'lucide-react'
import { useEditorStore } from '../../store/editorStore'
import type { ExportOptions } from '../../types/editor'
import { renderProjectToCanvas } from '../../utils/canvasRenderer'
import { downloadBlob, exportProjectImage } from '../../utils/exportImage'
import { SectionTitle, Segmented, SliderField } from '../ui/Controls'

const getBaseName = (name?: string): string => {
  if (!name) return 'memechaos'
  return name.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9_-]+/g, '-').slice(0, 60) || 'memechaos'
}

export const ExportDialog = () => {
  const exportOpen = useEditorStore((state) => state.exportOpen)
  const setExportOpen = useEditorStore((state) => state.setExportOpen)
  const project = useEditorStore((state) => state.project)
  const showToast = useEditorStore((state) => state.showToast)

  const [format, setFormat] = useState<ExportOptions['format']>('png')
  const [quality, setQuality] = useState(92)
  const [scale, setScale] = useState(1)
  const [filename, setFilename] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)

  useEffect(() => {
    if (!exportOpen) return
    setFilename(`${getBaseName(project.image?.name)}-memechaos`)
    setError(null)
  }, [exportOpen, project.image?.name])

  useEffect(() => {
    if (!exportOpen) return
    let cancelled = false
    let objectUrl: string | null = null
    const buildPreview = async () => {
      try {
        const previewScale = Math.min(1, 640 / Math.max(project.width, project.height))
        const canvas = await renderProjectToCanvas(project, previewScale)
        if (cancelled) return
        const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'))
        if (!blob || cancelled) return
        objectUrl = URL.createObjectURL(blob)
        setPreviewUrl(objectUrl)
      } catch {
        if (!cancelled) setPreviewUrl(null)
      }
    }
    void buildPreview()
    return () => {
      cancelled = true
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [exportOpen, project])

  useEffect(() => {
    if (!exportOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !busy) setExportOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [exportOpen, busy, setExportOpen])

  if (!exportOpen) return null

  const outputWidth = Math.round(project.width * scale)
  const outputHeight = Math.round(project.height * scale)

  const handleExport = async () => {
    setBusy(true)
    setError(null)
    try {
      const blob = await exportProjectImage(project, {
        format,
        quality: quality / 100,
        scale,
        filename,
      })
      const extension = format === 'png' ? 'png' : 'jpg'
      const safeName = filename.trim() || 'memechaos-meme'
      downloadBlob(blob, `${safeName}.${extension}`)
      showToast(`Exported ${safeName}.${extension}`, 'success')
      setExportOpen(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Export failed. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#09090B]/80 p-4 backdrop-blur-sm"
      onPointerDown={(event) => {
        if (event.target === event.currentTarget && !busy) setExportOpen(false)
      }}
    >
      <div className="mc-fade-in w-full max-w-3xl overflow-hidden rounded-2xl border border-[#2E2E34] bg-[#18181B] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#2E2E34] px-5 py-3.5">
          <div>
            <h2 className="text-base font-bold text-[#FAFAFA]">Export Meme</h2>
            <p className="text-[11px] text-[#A1A1AA]">
              All image, text and sticker layers are flattened into your file.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setExportOpen(false)}
            disabled={busy}
            aria-label="Close export dialog"
            className="rounded-lg p-1.5 text-[#A1A1AA] transition hover:bg-[#202024] hover:text-[#FAFAFA]"
          >
            <X size={18} />
          </button>
        </div>

        <div className="grid gap-5 p-5 md:grid-cols-[1.15fr_1fr]">
          <div className="flex min-h-[240px] items-center justify-center rounded-xl border border-[#2E2E34] bg-[#09090B] p-4">
            {previewUrl ? (
              <img
                src={previewUrl}
                alt="Export preview"
                className="max-h-[340px] max-w-full rounded-md object-contain shadow-lg"
              />
            ) : (
              <div className="text-center text-xs text-[#A1A1AA]">
                {project.image ? 'Preparing preview...' : 'No image loaded'}
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between rounded-lg border border-[#2E2E34] bg-[#202024] px-3 py-2 text-[11px]">
              <span className="text-[#A1A1AA]">Output size</span>
              <span className="font-mono text-[#FAFAFA]">
                {outputWidth} × {outputHeight} px
              </span>
            </div>

            <div className="space-y-1.5">
              <SectionTitle>Format</SectionTitle>
              <Segmented<'png' | 'jpeg'>
                value={format}
                onChange={setFormat}
                options={[
                  { value: 'png', label: 'PNG (lossless)' },
                  { value: 'jpeg', label: 'JPG' },
                ]}
              />
            </div>

            {format === 'jpeg' && (
              <SliderField
                label="JPG quality"
                value={quality}
                min={30}
                max={100}
                unit="%"
                onChange={setQuality}
              />
            )}

            <div className="space-y-1.5">
              <SectionTitle>Resolution</SectionTitle>
              <Segmented<string>
                value={String(scale)}
                onChange={(value) => setScale(Number(value))}
                options={[
                  { value: '0.5', label: '0.5×' },
                  { value: '1', label: '1×' },
                  { value: '2', label: '2×' },
                ]}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-[#A1A1AA]" htmlFor="export-filename">
                File name
              </label>
              <div className="flex items-center rounded-lg border border-[#2E2E34] bg-[#202024] focus-within:border-[#A855F7]">
                <input
                  id="export-filename"
                  value={filename}
                  onChange={(event) => setFilename(event.target.value)}
                  className="min-w-0 flex-1 bg-transparent px-3 py-2 text-xs text-[#FAFAFA] outline-none"
                />
                <span className="px-3 font-mono text-[11px] text-[#A1A1AA]">
                  .{format === 'png' ? 'png' : 'jpg'}
                </span>
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-lg border border-[#EC4899]/40 bg-[#EC4899]/10 p-2.5 text-[11px] text-[#FAFAFA]">
                <AlertCircle size={14} className="mt-0.5 shrink-0 text-[#EC4899]" />
                {error}
              </div>
            )}

            <button
              type="button"
              onClick={handleExport}
              disabled={busy || !project.image}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#A855F7] py-2.5 text-xs font-bold text-[#09090B] transition hover:bg-[#C084FC] disabled:opacity-45"
            >
              {busy ? <Loader2 size={15} className="animate-spin" /> : <Download size={15} />}
              {busy ? 'Rendering...' : 'Download Meme'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
