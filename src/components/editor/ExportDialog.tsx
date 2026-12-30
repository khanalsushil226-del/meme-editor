import { useEffect, useState } from 'react'
import { AlertCircle, Download, Loader2, X } from 'lucide-react'
import { useEditorStore } from '../../store/editorStore'
import type { ExportOptions } from '../../types/editor'
import { downloadBlob, exportProjectImage, renderProjectToCanvas } from '../../utils/exportImage'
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#000000]/85 p-4"
      onPointerDown={(event) => {
        if (event.target === event.currentTarget && !busy) setExportOpen(false)
      }}
    >
      <div className="mc-fade-in w-full max-w-3xl overflow-hidden rounded-lg border border-[#292929] bg-[#111111]">
        <div className="flex items-center justify-between border-b border-[#292929] px-5 py-3.5">
          <div>
            <h2 className="text-base font-bold text-[#FFFFFF]">Export Meme</h2>
            <p className="text-[11px] text-[#A3A3A3]">
              All image, text and sticker layers are flattened into your file.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setExportOpen(false)}
            disabled={busy}
            aria-label="Close export dialog"
            className="rounded-md p-1.5 text-[#A3A3A3] transition hover:bg-[#1A1A1A] hover:text-[#FFFFFF]"
          >
            <X size={18} />
          </button>
        </div>

        <div className="grid gap-5 p-5 md:grid-cols-[1.15fr_1fr]">
          <div className="mc-checkerboard flex min-h-[240px] items-center justify-center rounded-lg border border-[#292929] p-4">
            {previewUrl ? (
              <img
                src={previewUrl}
                alt="Export preview"
                className="max-h-[340px] max-w-full rounded-sm object-contain"
              />
            ) : (
              <div className="text-center text-xs text-[#A3A3A3]">
                {project.image ? 'Preparing preview...' : 'No image loaded'}
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between rounded-lg border border-[#292929] bg-[#1A1A1A] px-3 py-2 text-[11px]">
              <span className="text-[#A3A3A3]">Output size</span>
              <span className="font-mono text-[#FFFFFF]">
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
                  { value: '1', label: '1× (original)' },
                  { value: '2', label: '2×' },
                ]}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-[#A3A3A3]" htmlFor="export-filename">
                File name
              </label>
              <div className="flex items-center rounded-lg border border-[#292929] bg-[#1A1A1A] focus-within:border-[#FFFFFF]">
                <input
                  id="export-filename"
                  value={filename}
                  onChange={(event) => setFilename(event.target.value)}
                  className="min-w-0 flex-1 bg-transparent px-3 py-2 text-xs text-[#FFFFFF] outline-none"
                />
                <span className="px-3 font-mono text-[11px] text-[#A3A3A3]">
                  .{format === 'png' ? 'png' : 'jpg'}
                </span>
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-lg border border-[#FFFFFF] bg-[#1A1A1A] p-2.5 text-[11px] text-[#FFFFFF]">
                <AlertCircle size={14} className="mt-0.5 shrink-0" />
                {error}
              </div>
            )}

            <button
              type="button"
              onClick={handleExport}
              disabled={busy || !project.image}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#FFFFFF] py-2.5 text-xs font-bold text-[#000000] transition hover:bg-[#D4D4D4] disabled:opacity-40"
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
