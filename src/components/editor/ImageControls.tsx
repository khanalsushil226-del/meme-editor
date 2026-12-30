import { useRef, type ChangeEvent } from 'react'
import { Eye, EyeOff, Lock, RotateCcw, Trash2, Unlock, Upload } from 'lucide-react'
import { CROP_ASPECTS } from '../../constants/editor'
import { useImageUpload } from '../../hooks/useImageUpload'
import { useEditorStore } from '../../store/editorStore'
import { SectionTitle, SliderField, ToggleField } from '../ui/Controls'

export const ImageControls = () => {
  const project = useEditorStore((state) => state.project)
  const updateImageTransform = useEditorStore((state) => state.updateImageTransform)
  const setCropRect = useEditorStore((state) => state.setCropRect)
  const setCropAspect = useEditorStore((state) => state.setCropAspect)
  const resetImageTransform = useEditorStore((state) => state.resetImageTransform)
  const updateImageLayer = useEditorStore((state) => state.updateImageLayer)
  const updateDeepFry = useEditorStore((state) => state.updateDeepFry)
  const clearImage = useEditorStore((state) => state.clearImage)
  const onUploadFile = useImageUpload()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const { image, imageTransform, imageLayer } = project
  const { crop } = imageTransform

  const handleFileInput = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) void onUploadFile(file)
    event.target.value = ''
  }

  const cropAspect =
    crop.width > 0 && crop.height > 0
      ? ((image?.width ?? project.width) * crop.width) / ((image?.height ?? project.height) * crop.height)
      : null
  const matchingAspect = CROP_ASPECTS.find(
    (item) =>
      item.value !== null && cropAspect !== null && Math.abs(item.value - cropAspect) < 0.01,
  )

  return (
    <div className="space-y-4">
      <SectionTitle>Image Settings</SectionTitle>

      {image ? (
        <div className="flex items-center gap-2.5 rounded-lg border border-[#292929] bg-[#1A1A1A] p-2.5">
          <img
            src={image.src}
            alt={image.name}
            className="h-11 w-11 rounded border border-[#292929] object-cover"
          />
          <div className="min-w-0 flex-1">
            <div className="truncate text-xs font-medium text-[#FFFFFF]">{image.name}</div>
            <div className="font-mono text-[10px] text-[#A3A3A3]">
              {image.width} × {image.height} · {image.templateId ? 'Template' : 'Uploaded'}
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-lg border border-dashed border-[#292929] px-3 py-4 text-center text-[11px] text-[#666666]">
          No base image loaded
        </div>
      )}

      <div className="flex gap-1.5">
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#292929] bg-[#1A1A1A] py-2 text-[11px] font-medium text-[#FFFFFF] transition hover:border-[#FFFFFF]"
        >
          <Upload size={13} />
          {image ? 'Replace' : 'Upload'}
        </button>
        {image && (
          <button
            type="button"
            onClick={clearImage}
            title="Remove image"
            aria-label="Remove image"
            className="rounded-lg border border-[#292929] bg-[#1A1A1A] px-2.5 text-[#A3A3A3] transition hover:border-[#FFFFFF] hover:text-[#FFFFFF]"
          >
            <Trash2 size={13} />
          </button>
        )}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={handleFileInput}
          className="hidden"
        />
      </div>

      <div className="flex gap-1.5">
        <button
          type="button"
          onClick={() => updateImageLayer({ visible: !imageLayer.visible })}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg border py-1.5 text-[11px] transition ${
            imageLayer.visible
              ? 'border-[#292929] bg-[#1A1A1A] text-[#A3A3A3] hover:text-[#FFFFFF]'
              : 'border-[#FFFFFF] bg-[#FFFFFF] text-[#000000]'
          }`}
        >
          {imageLayer.visible ? <Eye size={13} /> : <EyeOff size={13} />}
          {imageLayer.visible ? 'Visible' : 'Hidden'}
        </button>
        <button
          type="button"
          onClick={() => updateImageLayer({ locked: !imageLayer.locked })}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg border py-1.5 text-[11px] transition ${
            imageLayer.locked
              ? 'border-[#FFFFFF] bg-[#FFFFFF] text-[#000000]'
              : 'border-[#292929] bg-[#1A1A1A] text-[#A3A3A3] hover:text-[#FFFFFF]'
          }`}
        >
          {imageLayer.locked ? <Lock size={13} /> : <Unlock size={13} />}
          {imageLayer.locked ? 'Locked' : 'Unlocked'}
        </button>
      </div>

      <div className="space-y-3 border-t border-[#292929] pt-3">
        <div className="flex items-center justify-between">
          <SectionTitle>Transform</SectionTitle>
          <button
            type="button"
            onClick={resetImageTransform}
            className="flex items-center gap-1 text-[10px] text-[#A3A3A3] transition hover:text-[#FFFFFF]"
          >
            <RotateCcw size={11} />
            Reset
          </button>
        </div>
        <SliderField
          label="Scale"
          value={Math.round(imageTransform.scale * 100)}
          min={30}
          max={300}
          step={1}
          unit="%"
          onChange={(value) =>
            updateImageTransform({ scale: value / 100 }, 'image:scale')
          }
        />
        <SliderField
          label="Position X"
          value={Math.round(imageTransform.offsetX * 100)}
          min={-50}
          max={50}
          unit="%"
          onChange={(value) =>
            updateImageTransform({ offsetX: value / 100 }, 'image:offsetX')
          }
        />
        <SliderField
          label="Position Y"
          value={Math.round(imageTransform.offsetY * 100)}
          min={-50}
          max={50}
          unit="%"
          onChange={(value) =>
            updateImageTransform({ offsetY: value / 100 }, 'image:offsetY')
          }
        />
        <SliderField
          label="Rotation"
          value={Math.round(imageTransform.rotation)}
          min={-180}
          max={180}
          unit="°"
          onChange={(value) =>
            updateImageTransform({ rotation: value }, 'image:rotation')
          }
        />
      </div>

      {image && (
        <div className="space-y-3 border-t border-[#292929] pt-3">
          <SectionTitle>Crop</SectionTitle>
          <div className="grid grid-cols-3 gap-1">
            {CROP_ASPECTS.map((aspect) => {
              const active =
                (aspect.value === null && !matchingAspect) ||
                (cropAspect !== null && aspect.value !== null && Math.abs(aspect.value - cropAspect) < 0.01)
              return (
                <button
                  key={aspect.label}
                  type="button"
                  onClick={() => setCropAspect(aspect.value)}
                  className={`rounded border py-1.5 text-[10px] font-medium transition ${
                    active
                      ? 'border-[#FFFFFF] bg-[#FFFFFF] text-[#000000]'
                      : 'border-[#292929] bg-[#1A1A1A] text-[#A3A3A3] hover:border-[#666666] hover:text-[#FFFFFF]'
                  }`}
                >
                  {aspect.label}
                </button>
              )
            })}
          </div>
          <SliderField
            label="Crop width"
            value={Math.round(crop.width * 100)}
            min={20}
            max={100}
            unit="%"
            onChange={(value) => {
              const width = value / 100
              setCropRect(
                {
                  ...crop,
                  width,
                  x: Math.min(crop.x, 1 - width),
                },
                'crop:width',
              )
            }}
          />
          <SliderField
            label="Crop height"
            value={Math.round(crop.height * 100)}
            min={20}
            max={100}
            unit="%"
            onChange={(value) => {
              const height = value / 100
              setCropRect(
                {
                  ...crop,
                  height,
                  y: Math.min(crop.y, 1 - height),
                },
                'crop:height',
              )
            }}
          />
          <SliderField
            label="Crop offset X"
            value={Math.round(crop.x * 100)}
            min={0}
            max={Math.round((1 - crop.width) * 100)}
            unit="%"
            onChange={(value) =>
              setCropRect({ ...crop, x: value / 100 }, 'crop:x')
            }
          />
          <SliderField
            label="Crop offset Y"
            value={Math.round(crop.y * 100)}
            min={0}
            max={Math.round((1 - crop.height) * 100)}
            unit="%"
            onChange={(value) =>
              setCropRect({ ...crop, y: value / 100 }, 'crop:y')
            }
          />
        </div>
      )}

      <ToggleField
        label="Deep Fry effects"
        hint="Apply distortions in canvas and export"
        checked={project.deepFry.enabled}
        onChange={(enabled) => updateDeepFry({ enabled })}
      />
    </div>
  )
}
