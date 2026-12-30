import { svgToDataUrl } from './templates'

export type StickerCategory = 'Text' | 'Speech' | 'Arrows' | 'Shapes' | 'Comic' | 'Reactions'

export type StickerDefinition = {
  id: string
  name: string
  category: StickerCategory
  src: string
}

export const STICKER_CATEGORIES: StickerCategory[] = [
  'Text',
  'Speech',
  'Arrows',
  'Shapes',
  'Comic',
  'Reactions',
]

const stickerSvg = (body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">
    <g stroke="#000000" stroke-width="8" stroke-linecap="round" stroke-linejoin="round">${body}</g>
  </svg>`

const textSticker = (label: string, size = 68) =>
  stickerSvg(
    `<text x="128" y="156" text-anchor="middle" font-family="Impact, Arial Black, sans-serif" font-weight="900" font-size="${size}" letter-spacing="2" fill="#FFFFFF" stroke="#000000" stroke-width="10" paint-order="stroke">${label}</text>`,
  )

export const STICKERS: StickerDefinition[] = [
  // Text-based stickers
  { id: 'lol', name: 'LOL', category: 'Text', src: svgToDataUrl(textSticker('LOL', 84)) },
  { id: 'nope', name: 'NOPE', category: 'Text', src: svgToDataUrl(textSticker('NOPE', 72)) },
  { id: 'wow', name: 'WOW', category: 'Text', src: svgToDataUrl(textSticker('WOW', 80)) },
  { id: 'hundred', name: '100%', category: 'Text', src: svgToDataUrl(textSticker('100%', 74)) },

  // Speech bubbles
  {
    id: 'speech',
    name: 'Speech Bubble',
    category: 'Speech',
    src: svgToDataUrl(
      stickerSvg(`
        <path d="M28 44 H228 V168 H112 L64 220 L74 168 H28 Z" fill="#FFFFFF"/>
        <line x1="72" y1="90" x2="184" y2="90" stroke="#000000" stroke-width="10"/>
        <line x1="72" y1="126" x2="150" y2="126" stroke="#000000" stroke-width="10"/>
      `),
    ),
  },
  {
    id: 'thought',
    name: 'Thought Bubble',
    category: 'Speech',
    src: svgToDataUrl(
      stickerSvg(`
        <ellipse cx="136" cy="104" rx="96" ry="68" fill="#FFFFFF"/>
        <circle cx="62" cy="196" r="18" fill="#FFFFFF"/>
        <circle cx="38" cy="226" r="10" fill="#FFFFFF"/>
      `),
    ),
  },
  {
    id: 'shout',
    name: 'Shout Bubble',
    category: 'Speech',
    src: svgToDataUrl(
      stickerSvg(`
        <path d="M128 16 L150 58 L198 32 L194 82 L244 84 L210 124 L244 170 L192 168 L194 218 L148 192 L128 236 L108 192 L62 218 L64 168 L12 170 L46 124 L12 84 L62 82 L58 32 L106 58 Z" fill="#FFFFFF"/>
        <text x="128" y="146" text-anchor="middle" font-family="Impact, sans-serif" font-size="70" font-weight="900" fill="#000000" stroke="none">!</text>
      `),
    ),
  },

  // Arrows
  {
    id: 'arrow-right',
    name: 'Arrow Right',
    category: 'Arrows',
    src: svgToDataUrl(
      stickerSvg(`
        <path d="M24 108 H164 V56 L236 128 L164 200 V148 H24 Z" fill="#FFFFFF"/>
      `),
    ),
  },
  {
    id: 'arrow-down',
    name: 'Arrow Down',
    category: 'Arrows',
    src: svgToDataUrl(
      stickerSvg(`
        <path d="M108 24 H148 V164 H200 L128 236 L56 164 H108 Z" fill="#FFFFFF"/>
      `),
    ),
  },
  {
    id: 'arrow-curved',
    name: 'Curved Arrow',
    category: 'Arrows',
    src: svgToDataUrl(
      stickerSvg(`
        <path d="M42 206 C30 120 96 58 186 66" fill="none" stroke="#FFFFFF" stroke-width="26"/>
        <path d="M154 34 L212 66 L158 104 Z" fill="#FFFFFF"/>
      `),
    ),
  },

  // Shapes
  {
    id: 'star',
    name: 'Star',
    category: 'Shapes',
    src: svgToDataUrl(
      stickerSvg(`
        <path d="M128 20 L158 94 L236 100 L176 150 L196 228 L128 184 L60 228 L80 150 L20 100 L98 94 Z" fill="#FFFFFF"/>
      `),
    ),
  },
  {
    id: 'heart',
    name: 'Heart',
    category: 'Shapes',
    src: svgToDataUrl(
      stickerSvg(`
        <path d="M128 226 C128 226 30 165 30 100 C30 66 56 42 88 42 C108 42 122 54 128 68 C134 54 148 42 168 42 C200 42 226 66 226 100 C226 165 128 226 128 226 Z" fill="#FFFFFF"/>
      `),
    ),
  },
  {
    id: 'circle',
    name: 'Circle',
    category: 'Shapes',
    src: svgToDataUrl(stickerSvg(`<circle cx="128" cy="128" r="96" fill="#FFFFFF"/>`)),
  },
  {
    id: 'square',
    name: 'Square',
    category: 'Shapes',
    src: svgToDataUrl(stickerSvg(`<rect x="36" y="36" width="184" height="184" rx="12" fill="#FFFFFF"/>`)),
  },
  {
    id: 'triangle',
    name: 'Triangle',
    category: 'Shapes',
    src: svgToDataUrl(stickerSvg(`<path d="M128 28 L232 218 H24 Z" fill="#FFFFFF"/>`)),
  },

  // Comic elements
  {
    id: 'burst',
    name: 'Comic Burst',
    category: 'Comic',
    src: svgToDataUrl(
      stickerSvg(`
        <path d="M128 12 L152 70 L212 38 L194 100 L248 112 L202 152 L236 206 L172 192 L160 246 L128 204 L96 246 L84 192 L20 206 L54 152 L8 112 L62 100 L44 38 L104 70 Z" fill="#FFFFFF"/>
        <text x="128" y="150" text-anchor="middle" font-family="Impact, sans-serif" font-size="58" fill="#000000" stroke="none">BOOM</text>
      `),
    ),
  },
  {
    id: 'sparkle',
    name: 'Sparkle',
    category: 'Comic',
    src: svgToDataUrl(
      stickerSvg(`
        <path d="M128 18 L152 104 L238 128 L152 152 L128 238 L104 152 L18 128 L104 104 Z" fill="#FFFFFF"/>
      `),
    ),
  },
  {
    id: 'exclamation',
    name: 'Exclamation',
    category: 'Comic',
    src: svgToDataUrl(
      stickerSvg(`
        <circle cx="128" cy="128" r="102" fill="#FFFFFF"/>
        <path d="M128 62 V152" stroke="#000000" stroke-width="22"/>
        <circle cx="128" cy="188" r="13" fill="#000000" stroke="none"/>
      `),
    ),
  },

  // Reaction symbols
  {
    id: 'fire',
    name: 'Fire',
    category: 'Reactions',
    src: svgToDataUrl(
      stickerSvg(`
        <path d="M128 20 C155 70 205 88 198 155 C194 200 165 232 128 232 C88 232 58 200 58 155 C58 115 88 92 95 68 C110 92 118 98 128 20 Z" fill="#FFFFFF"/>
        <path d="M128 105 C145 130 168 145 165 175 C162 200 146 214 128 214 C108 214 92 200 92 175 C92 150 112 140 128 105 Z" fill="#000000"/>
      `),
    ),
  },
  {
    id: 'skull',
    name: 'Skull',
    category: 'Reactions',
    src: svgToDataUrl(
      stickerSvg(`
        <path d="M128 28 C76 28 44 68 44 116 C44 148 60 168 78 180 V214 H178 V180 C196 168 212 148 212 116 C212 68 180 28 128 28 Z" fill="#FFFFFF"/>
        <circle cx="96" cy="118" r="22" fill="#000000"/>
        <circle cx="160" cy="118" r="22" fill="#000000"/>
        <path d="M128 146 l-12 22 h24 Z" fill="#000000"/>
        <line x1="100" y1="196" x2="100" y2="214"/>
        <line x1="128" y1="196" x2="128" y2="214"/>
        <line x1="156" y1="196" x2="156" y2="214"/>
      `),
    ),
  },
  {
    id: 'thumbs-up',
    name: 'Thumbs Up',
    category: 'Reactions',
    src: svgToDataUrl(
      stickerSvg(`
        <path d="M92 110 H58 V230 H92 Z" fill="#A3A3A3"/>
        <path d="M92 110 L132 34 C146 30 158 42 154 60 L142 104 H214 C230 104 238 122 230 140 L202 218 C196 230 184 236 170 236 H92 Z" fill="#FFFFFF"/>
      `),
    ),
  },
  {
    id: 'crown',
    name: 'Crown',
    category: 'Reactions',
    src: svgToDataUrl(
      stickerSvg(`
        <path d="M28 190 L44 66 L96 122 L128 42 L160 122 L212 66 L228 190 Z" fill="#FFFFFF"/>
        <rect x="28" y="190" width="200" height="36" rx="8" fill="#A3A3A3"/>
      `),
    ),
  },
  {
    id: 'check',
    name: 'Check',
    category: 'Reactions',
    src: svgToDataUrl(
      stickerSvg(`
        <circle cx="128" cy="128" r="102" fill="#FFFFFF"/>
        <path d="M80 132 L114 166 L178 94" fill="none" stroke="#000000" stroke-width="22"/>
      `),
    ),
  },
  {
    id: 'cross',
    name: 'Cross',
    category: 'Reactions',
    src: svgToDataUrl(
      stickerSvg(`
        <circle cx="128" cy="128" r="102" fill="#FFFFFF"/>
        <path d="M88 88 L168 168 M168 88 L88 168" fill="none" stroke="#000000" stroke-width="22"/>
      `),
    ),
  },
  {
    id: 'question',
    name: 'Question',
    category: 'Reactions',
    src: svgToDataUrl(
      stickerSvg(`
        <circle cx="128" cy="128" r="102" fill="#FFFFFF"/>
        <path d="M96 98 C96 72 160 72 160 104 C160 128 128 128 128 158" fill="none" stroke="#000000" stroke-width="20"/>
        <circle cx="128" cy="188" r="12" fill="#000000" stroke="none"/>
      `),
    ),
  },
  {
    id: 'sunglasses',
    name: 'Shades',
    category: 'Reactions',
    src: svgToDataUrl(
      stickerSvg(`
        <path d="M20 96 H236 L220 150 C214 174 194 184 168 184 C142 184 128 166 128 146 C128 166 114 184 88 184 C62 184 42 174 36 150 Z" fill="#000000"/>
        <path d="M44 108 L84 108 L74 142 L52 142 Z M172 108 L212 108 L204 142 L182 142 Z" fill="#FFFFFF" stroke="none"/>
      `),
    ),
  },
  {
    id: 'lightning',
    name: 'Lightning',
    category: 'Reactions',
    src: svgToDataUrl(stickerSvg(`<path d="M150 18 L64 140 H122 L104 238 L192 112 H134 Z" fill="#FFFFFF"/>`)),
  },
]

export const getSticker = (id: string): StickerDefinition | undefined =>
  STICKERS.find((sticker) => sticker.id === id)
