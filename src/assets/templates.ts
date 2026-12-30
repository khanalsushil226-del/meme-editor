import { uid } from '../constants/editor'
import type { ImageSource, TextLayer } from '../types/editor'

export type MemeTemplate = {
  id: string
  name: string
  category: string
  width: number
  height: number
  src: string
  captions?: Array<{ text: string; x: number; y: number; fontSize: number; width: number }>
}

export const svgToDataUrl = (svg: string): string =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.replace(/\s+/g, ' ').trim())}`

const wrapSvg = (width: number, height: number, body: string, background = '#18181B') =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
    <rect width="${width}" height="${height}" fill="${background}"/>
    ${body}
  </svg>`

const classicSvg = wrapSvg(
  1200,
  900,
  `
  <rect x="0" y="0" width="1200" height="900" fill="#2E1065"/>
  <rect x="60" y="60" width="1080" height="780" rx="36" fill="#3B0764" stroke="#A855F7" stroke-width="6"/>
  <circle cx="600" cy="455" r="235" fill="#FDE68A" stroke="#09090B" stroke-width="12"/>
  <path d="M400 320 L390 165 L520 255 Z" fill="#FDE68A" stroke="#09090B" stroke-width="12" stroke-linejoin="round"/>
  <path d="M800 320 L810 165 L680 255 Z" fill="#FDE68A" stroke="#09090B" stroke-width="12" stroke-linejoin="round"/>
  <path d="M415 295 L410 205 L490 260 Z" fill="#EC4899"/>
  <path d="M785 295 L790 205 L710 260 Z" fill="#EC4899"/>
  <ellipse cx="515" cy="410" rx="42" ry="52" fill="#FAFAFA" stroke="#09090B" stroke-width="8"/>
  <ellipse cx="685" cy="410" rx="42" ry="52" fill="#FAFAFA" stroke="#09090B" stroke-width="8"/>
  <circle cx="528" cy="422" r="21" fill="#09090B"/>
  <circle cx="698" cy="422" r="21" fill="#09090B"/>
  <circle cx="536" cy="412" r="7" fill="#FAFAFA"/>
  <circle cx="706" cy="412" r="7" fill="#FAFAFA"/>
  <path d="M560 470 Q600 500 640 470" fill="none" stroke="#09090B" stroke-width="10" stroke-linecap="round"/>
  <path d="M505 535 Q600 625 695 535 Q600 570 505 535 Z" fill="#09090B"/>
  <path d="M550 555 Q600 585 650 555" fill="none" stroke="#EC4899" stroke-width="12" stroke-linecap="round"/>
  <line x1="330" y1="490" x2="430" y2="475" stroke="#09090B" stroke-width="8" stroke-linecap="round"/>
  <line x1="330" y1="525" x2="430" y2="520" stroke="#09090B" stroke-width="8" stroke-linecap="round"/>
  <line x1="870" y1="490" x2="770" y2="475" stroke="#09090B" stroke-width="8" stroke-linecap="round"/>
  <line x1="870" y1="525" x2="770" y2="520" stroke="#09090B" stroke-width="8" stroke-linecap="round"/>
  <path d="M180 330 l14 -34 14 34 34 14 -34 14 -14 34 -14 -34 -34 -14 Z" fill="#A855F7"/>
  <path d="M1010 590 l12 -28 12 28 28 12 -28 12 -12 28 -12 -28 -28 -12 Z" fill="#EC4899"/>
  `,
  '#2E1065',
)

const twoChoicesSvg = wrapSvg(
  1200,
  640,
  `
  <rect x="0" y="0" width="600" height="640" fill="#27272A"/>
  <rect x="600" y="0" width="600" height="640" fill="#3B0764"/>
  <rect x="598" y="0" width="4" height="640" fill="#A855F7"/>
  <circle cx="300" cy="330" r="155" fill="#52525B" stroke="#09090B" stroke-width="10"/>
  <circle cx="900" cy="330" r="155" fill="#FDE68A" stroke="#09090B" stroke-width="10"/>
  <path d="M245 275 l110 110 M355 275 l-110 110" stroke="#EC4899" stroke-width="22" stroke-linecap="round"/>
  <rect x="790" y="285" width="220" height="62" rx="12" fill="#09090B"/>
  <rect x="820" y="293" width="72" height="46" rx="8" fill="#A855F7"/>
  <rect x="908" y="293" width="72" height="46" rx="8" fill="#A855F7"/>
  <rect x="888" y="310" width="24" height="10" fill="#09090B"/>
  <path d="M845 400 Q900 445 955 400" fill="none" stroke="#09090B" stroke-width="10" stroke-linecap="round"/>
  <path d="M220 520 l-30 -30 M980 520 l30 -30" stroke="#FAFAFA" stroke-opacity="0.35" stroke-width="8" stroke-linecap="round"/>
  `,
)

const threeStagesSvg = wrapSvg(
  1200,
  450,
  `
  <rect x="0" y="0" width="400" height="450" fill="#27272A"/>
  <rect x="400" y="0" width="400" height="450" fill="#3F3F46"/>
  <rect x="800" y="0" width="400" height="450" fill="#4C1D95"/>
  <rect x="398" y="0" width="4" height="450" fill="#A855F7"/>
  <rect x="798" y="0" width="4" height="450" fill="#A855F7"/>
  <circle cx="200" cy="235" r="110" fill="#71717A" stroke="#09090B" stroke-width="9"/>
  <path d="M155 205 l30 25 M185 205 l-30 25" stroke="#09090B" stroke-width="9" stroke-linecap="round"/>
  <path d="M155 285 Q200 255 245 285" fill="none" stroke="#09090B" stroke-width="9" stroke-linecap="round"/>
  <circle cx="600" cy="235" r="110" fill="#A1A1AA" stroke="#09090B" stroke-width="9"/>
  <circle cx="565" cy="215" r="10" fill="#09090B"/>
  <circle cx="635" cy="215" r="10" fill="#09090B"/>
  <line x1="560" y1="280" x2="640" y2="280" stroke="#09090B" stroke-width="9" stroke-linecap="round"/>
  <circle cx="1000" cy="235" r="110" fill="#FDE68A" stroke="#09090B" stroke-width="9"/>
  <path d="M955 210 l20 20 20 -20 20 20 20 -20" fill="none" stroke="#EC4899" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M945 275 Q1000 335 1055 275 Z" fill="#09090B"/>
  <path d="M1000 75 l12 -26 12 26 26 12 -26 12 -12 26 -12 -26 -26 -12 Z" fill="#A855F7"/>
  `,
)

const galaxyBrainSvg = wrapSvg(
  1000,
  1000,
  `
  <rect width="1000" height="1000" fill="#09090B"/>
  <circle cx="500" cy="210" r="175" fill="#EC4899" fill-opacity="0.18"/>
  <circle cx="500" cy="210" r="130" fill="#FDE68A" stroke="#09090B" stroke-width="10"/>
  <path d="M445 200 q20 -30 40 0 M515 200 q20 -30 40 0" fill="none" stroke="#09090B" stroke-width="8" stroke-linecap="round"/>
  <path d="M460 250 Q500 285 540 250" fill="none" stroke="#09090B" stroke-width="8" stroke-linecap="round"/>
  <path d="M320 480 C320 370 680 370 680 480 Z" fill="#A855F7" stroke="#09090B" stroke-width="10"/>
  <circle cx="500" cy="470" r="100" fill="#FDE68A" stroke="#09090B" stroke-width="10"/>
  <circle cx="465" cy="455" r="10" fill="#09090B"/>
  <circle cx="535" cy="455" r="10" fill="#09090B"/>
  <path d="M465 505 Q500 535 535 505" fill="none" stroke="#09090B" stroke-width="8" stroke-linecap="round"/>
  <path d="M190 820 C190 660 810 660 810 820 Z" fill="#3B0764" stroke="#A855F7" stroke-width="10"/>
  <circle cx="500" cy="800" r="145" fill="#D4D4D8" stroke="#09090B" stroke-width="10"/>
  <circle cx="445" cy="780" r="14" fill="#09090B"/>
  <circle cx="555" cy="780" r="14" fill="#09090B"/>
  <line x1="435" y1="855" x2="565" y2="855" stroke="#09090B" stroke-width="10" stroke-linecap="round"/>
  <path d="M130 160 l10 -22 10 22 22 10 -22 10 -10 22 -10 -22 -22 -10 Z" fill="#FAFAFA"/>
  <path d="M850 320 l10 -22 10 22 22 10 -22 10 -10 22 -10 -22 -22 -10 Z" fill="#EC4899"/>
  <path d="M160 600 l10 -22 10 22 22 10 -22 10 -10 22 -10 -22 -22 -10 Z" fill="#A855F7"/>
  <circle cx="800" cy="120" r="8" fill="#FAFAFA"/>
  <circle cx="220" cy="360" r="8" fill="#EC4899"/>
  <circle cx="860" cy="700" r="8" fill="#FAFAFA"/>
  `,
)

const distractedSvg = wrapSvg(
  1200,
  800,
  `
  <rect width="1200" height="800" fill="#18181B"/>
  <rect x="48" y="48" width="1104" height="704" rx="28" fill="#27272A"/>
  <circle cx="240" cy="370" r="120" fill="#71717A" stroke="#09090B" stroke-width="10"/>
  <path d="M140 590 C140 485 340 485 340 590 Z" fill="#52525B" stroke="#09090B" stroke-width="10"/>
  <circle cx="205" cy="355" r="12" fill="#09090B"/>
  <circle cx="275" cy="355" r="12" fill="#09090B"/>
  <line x1="195" y1="420" x2="285" y2="420" stroke="#09090B" stroke-width="9" stroke-linecap="round"/>
  <circle cx="600" cy="360" r="125" fill="#FDE68A" stroke="#09090B" stroke-width="10"/>
  <path d="M480 600 C480 485 720 485 720 600 Z" fill="#A855F7" stroke="#09090B" stroke-width="10"/>
  <circle cx="570" cy="345" r="13" fill="#09090B"/>
  <circle cx="640" cy="345" r="13" fill="#09090B"/>
  <circle cx="580" cy="341" r="5" fill="#FAFAFA"/>
  <circle cx="650" cy="341" r="5" fill="#FAFAFA"/>
  <path d="M560 425 Q605 405 645 425" fill="none" stroke="#09090B" stroke-width="9" stroke-linecap="round"/>
  <path d="M690 355 l115 -18" stroke="#EC4899" stroke-width="5" stroke-dasharray="10 10"/>
  <circle cx="975" cy="330" r="110" fill="#EC4899" stroke="#09090B" stroke-width="10"/>
  <path d="M975 210 l18 -40 18 40 40 18 -40 18 -18 40 -18 -40 -40 -18 Z" fill="#FACC15"/>
  <circle cx="940" cy="315" r="12" fill="#FAFAFA"/>
  <circle cx="1010" cy="315" r="12" fill="#FAFAFA"/>
  <path d="M945 365 Q975 395 1005 365" fill="none" stroke="#09090B" stroke-width="9" stroke-linecap="round"/>
  `,
)

const thisIsFineSvg = wrapSvg(
  1200,
  800,
  `
  <rect width="1200" height="800" fill="#3F1D10"/>
  <rect x="70" y="70" width="1060" height="660" rx="20" fill="#451A03" stroke="#7C2D12" stroke-width="10"/>
  <rect x="0" y="640" width="1200" height="160" fill="#292524"/>
  <path d="M90 640 Q140 470 190 640 Z" fill="#F97316"/>
  <path d="M140 640 Q175 520 215 640 Z" fill="#FACC15"/>
  <path d="M990 640 Q1040 460 1090 640 Z" fill="#F97316"/>
  <path d="M940 640 Q975 510 1010 640 Z" fill="#FACC15"/>
  <path d="M430 640 Q460 520 500 640 Z" fill="#F97316"/>
  <path d="M730 640 Q765 500 805 640 Z" fill="#F97316"/>
  <rect x="420" y="470" width="360" height="28" rx="6" fill="#78350F" stroke="#09090B" stroke-width="8"/>
  <rect x="460" y="498" width="24" height="142" fill="#78350F" stroke="#09090B" stroke-width="8"/>
  <rect x="716" y="498" width="24" height="142" fill="#78350F" stroke="#09090B" stroke-width="8"/>
  <circle cx="600" cy="370" r="105" fill="#FDE68A" stroke="#09090B" stroke-width="10"/>
  <path d="M510 315 C490 250 550 265 565 305 Z" fill="#D97706" stroke="#09090B" stroke-width="8"/>
  <path d="M690 315 C710 250 650 265 635 305 Z" fill="#D97706" stroke="#09090B" stroke-width="8"/>
  <circle cx="565" cy="360" r="11" fill="#09090B"/>
  <circle cx="635" cy="360" r="11" fill="#09090B"/>
  <line x1="555" y1="405" x2="645" y2="405" stroke="#09090B" stroke-width="9" stroke-linecap="round"/>
  <rect x="675" y="425" width="70" height="55" rx="8" fill="#FAFAFA" stroke="#09090B" stroke-width="7"/>
  <path d="M745 440 q25 0 25 15 t-25 15" fill="none" stroke="#09090B" stroke-width="7"/>
  `,
)

const beforeAfterSvg = wrapSvg(
  1200,
  600,
  `
  <rect x="0" y="0" width="600" height="600" fill="#27272A"/>
  <rect x="600" y="0" width="600" height="600" fill="#3B0764"/>
  <rect x="598" y="0" width="4" height="600" fill="#A855F7"/>
  <rect x="170" y="230" width="260" height="220" rx="16" fill="#52525B" stroke="#09090B" stroke-width="10"/>
  <path d="M210 300 l180 90 M390 300 l-180 90" stroke="#18181B" stroke-width="10"/>
  <circle cx="300" cy="180" r="45" fill="#71717A" stroke="#09090B" stroke-width="8"/>
  <rect x="770" y="230" width="260" height="220" rx="16" fill="#EC4899" stroke="#09090B" stroke-width="10"/>
  <path d="M830 340 l60 60 120 -130" fill="none" stroke="#FAFAFA" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="900" cy="180" r="45" fill="#FACC15" stroke="#09090B" stroke-width="8"/>
  <path d="M900 95 l12 -25 12 25 25 12 -25 12 -12 25 -12 -25 -25 -12 Z" fill="#A855F7"/>
  `,
)

const blankSvg = wrapSvg(
  1200,
  900,
  `
  <rect width="1200" height="900" fill="#18181B"/>
  ${Array.from({ length: 11 }, (_, i) => `<line x1="${i * 120}" y1="0" x2="${i * 120}" y2="900" stroke="#27272A" stroke-width="2"/>`).join('')}
  ${Array.from({ length: 8 }, (_, i) => `<line x1="0" y1="${i * 120}" x2="1200" y2="${i * 120}" stroke="#27272A" stroke-width="2"/>`).join('')}
  <path d="M40 80 V40 H80 M1120 40 H1160 V80 M40 820 V860 H80 M1120 860 H1160 V820" fill="none" stroke="#A855F7" stroke-width="6" stroke-linecap="round"/>
  `,
  '#18181B',
)

export const TEMPLATES: MemeTemplate[] = [
  {
    id: 'classic',
    name: 'Classic Reaction',
    category: 'Classic',
    width: 1200,
    height: 900,
    src: svgToDataUrl(classicSvg),
    captions: [
      { text: 'WHEN THE PROJECT IS DUE IN 5 MINUTES', x: 0.5, y: 0.12, fontSize: 0.075, width: 0.9 },
      { text: 'AND YOU JUST OPENED THE EDITOR', x: 0.5, y: 0.89, fontSize: 0.075, width: 0.9 },
    ],
  },
  {
    id: 'two-choices',
    name: 'Two Choices',
    category: 'Comparison',
    width: 1200,
    height: 640,
    src: svgToDataUrl(twoChoicesSvg),
    captions: [
      { text: 'BAD IDEA', x: 0.25, y: 0.13, fontSize: 0.095, width: 0.44 },
      { text: 'BETTER IDEA', x: 0.75, y: 0.13, fontSize: 0.095, width: 0.44 },
    ],
  },
  {
    id: 'three-stages',
    name: 'Three Stages',
    category: 'Progression',
    width: 1200,
    height: 450,
    src: svgToDataUrl(threeStagesSvg),
    captions: [
      { text: 'START', x: 0.167, y: 0.13, fontSize: 0.11, width: 0.3 },
      { text: 'MIDDLE', x: 0.5, y: 0.13, fontSize: 0.11, width: 0.3 },
      { text: 'FINISH', x: 0.833, y: 0.13, fontSize: 0.11, width: 0.3 },
    ],
  },
  {
    id: 'galaxy-brain',
    name: 'Ascending Brain',
    category: 'Progression',
    width: 1000,
    height: 1000,
    src: svgToDataUrl(galaxyBrainSvg),
    captions: [
      { text: 'NORMAL THOUGHT', x: 0.5, y: 0.93, fontSize: 0.06, width: 0.9 },
      { text: 'BIG BRAIN THOUGHT', x: 0.5, y: 0.63, fontSize: 0.055, width: 0.9 },
      { text: 'GALAXY BRAIN', x: 0.5, y: 0.06, fontSize: 0.06, width: 0.9 },
    ],
  },
  {
    id: 'distracted',
    name: 'Look Away',
    category: 'Reaction',
    width: 1200,
    height: 800,
    src: svgToDataUrl(distractedSvg),
    captions: [
      { text: 'ME TRYING TO FOCUS', x: 0.32, y: 0.13, fontSize: 0.075, width: 0.42 },
      { text: 'SHINY NEW THING', x: 0.8, y: 0.13, fontSize: 0.075, width: 0.36 },
    ],
  },
  {
    id: 'this-is-fine',
    name: 'Everything Is Fine',
    category: 'Reaction',
    width: 1200,
    height: 800,
    src: svgToDataUrl(thisIsFineSvg),
    captions: [{ text: 'THIS IS FINE', x: 0.5, y: 0.86, fontSize: 0.09, width: 0.9 }],
  },
  {
    id: 'before-after',
    name: 'Before / After',
    category: 'Comparison',
    width: 1200,
    height: 600,
    src: svgToDataUrl(beforeAfterSvg),
    captions: [
      { text: 'BEFORE', x: 0.25, y: 0.13, fontSize: 0.11, width: 0.44 },
      { text: 'AFTER', x: 0.75, y: 0.13, fontSize: 0.11, width: 0.44 },
    ],
  },
  {
    id: 'blank',
    name: 'Blank Canvas',
    category: 'Utility',
    width: 1200,
    height: 900,
    src: svgToDataUrl(blankSvg),
  },
]

export const getTemplateImage = (template: MemeTemplate): ImageSource => ({
  src: template.src,
  name: template.name,
  width: template.width,
  height: template.height,
  templateId: template.id,
})

export const createTemplateCaptionLayers = (template: MemeTemplate): TextLayer[] =>
  (template.captions ?? []).map((caption, index) => ({
    id: uid('text'),
    type: 'text',
    name: `Caption ${index + 1}`,
    text: caption.text,
    x: caption.x,
    y: caption.y,
    rotation: 0,
    opacity: 1,
    visible: true,
    locked: false,
    fontFamily: "Impact, Haettenschweiler, 'Arial Narrow Bold', sans-serif",
    fontSize: caption.fontSize,
    width: caption.width,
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
  }))

export const DEFAULT_TEMPLATE = TEMPLATES[0]

export const createDefaultProjectLayers = (): TextLayer[] => createTemplateCaptionLayers(DEFAULT_TEMPLATE)
