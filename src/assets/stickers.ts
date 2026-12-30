import { svgToDataUrl } from './templates'

export type StickerDefinition = {
  id: string
  name: string
  src: string
}

const stickerSvg = (body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">
    <g stroke="#09090B" stroke-width="8" stroke-linecap="round" stroke-linejoin="round">${body}</g>
  </svg>`

export const STICKERS: StickerDefinition[] = [
  {
    id: 'fire',
    name: 'Fire',
    src: svgToDataUrl(
      stickerSvg(`
        <path d="M128 20 C155 70 205 88 198 155 C194 200 165 232 128 232 C88 232 58 200 58 155 C58 115 88 92 95 68 C110 92 118 98 128 20 Z" fill="#F97316"/>
        <path d="M128 105 C145 130 168 145 165 175 C162 200 146 214 128 214 C108 214 92 200 92 175 C92 150 112 140 128 105 Z" fill="#FACC15"/>
      `),
    ),
  },
  {
    id: 'skull',
    name: 'Skull',
    src: svgToDataUrl(
      stickerSvg(`
        <path d="M128 28 C76 28 44 68 44 116 C44 148 60 168 78 180 V214 H178 V180 C196 168 212 148 212 116 C212 68 180 28 128 28 Z" fill="#FAFAFA"/>
        <circle cx="96" cy="118" r="22" fill="#09090B"/>
        <circle cx="160" cy="118" r="22" fill="#09090B"/>
        <path d="M128 146 l-12 22 h24 Z" fill="#09090B"/>
        <line x1="100" y1="196" x2="100" y2="214"/>
        <line x1="128" y1="196" x2="128" y2="214"/>
        <line x1="156" y1="196" x2="156" y2="214"/>
      `),
    ),
  },
  {
    id: 'sparkle',
    name: 'Sparkle',
    src: svgToDataUrl(
      stickerSvg(`
        <path d="M128 18 L152 104 L238 128 L152 152 L128 238 L104 152 L18 128 L104 104 Z" fill="#A855F7"/>
        <path d="M128 78 L138 118 L178 128 L138 138 L128 178 L118 138 L78 128 L118 118 Z" fill="#FAFAFA" stroke="none"/>
      `),
    ),
  },
  {
    id: 'heart',
    name: 'Heart',
    src: svgToDataUrl(
      stickerSvg(`
        <path d="M128 226 C128 226 30 165 30 100 C30 66 56 42 88 42 C108 42 122 54 128 68 C134 54 148 42 168 42 C200 42 226 66 226 100 C226 165 128 226 128 226 Z" fill="#EC4899"/>
      `),
    ),
  },
  {
    id: 'lightning',
    name: 'Lightning',
    src: svgToDataUrl(
      stickerSvg(`
        <path d="M150 18 L64 140 H122 L104 238 L192 112 H134 Z" fill="#FACC15"/>
      `),
    ),
  },
  {
    id: 'thumbs-up',
    name: 'Thumbs Up',
    src: svgToDataUrl(
      stickerSvg(`
        <path d="M92 110 H58 V230 H92 Z" fill="#A855F7"/>
        <path d="M92 110 L132 34 C146 30 158 42 154 60 L142 104 H214 C230 104 238 122 230 140 L202 218 C196 230 184 236 170 236 H92 Z" fill="#FDE68A"/>
      `),
    ),
  },
  {
    id: 'crown',
    name: 'Crown',
    src: svgToDataUrl(
      stickerSvg(`
        <path d="M28 190 L44 66 L96 122 L128 42 L160 122 L212 66 L228 190 Z" fill="#FACC15"/>
        <rect x="28" y="190" width="200" height="36" rx="8" fill="#F97316"/>
        <circle cx="128" cy="166" r="12" fill="#EC4899"/>
      `),
    ),
  },
  {
    id: 'check',
    name: 'Check',
    src: svgToDataUrl(
      stickerSvg(`
        <circle cx="128" cy="128" r="102" fill="#22C55E"/>
        <path d="M80 132 L114 166 L178 94" fill="none" stroke="#FAFAFA" stroke-width="22"/>
      `),
    ),
  },
  {
    id: 'cross',
    name: 'Cross',
    src: svgToDataUrl(
      stickerSvg(`
        <circle cx="128" cy="128" r="102" fill="#EC4899"/>
        <path d="M88 88 L168 168 M168 88 L88 168" fill="none" stroke="#FAFAFA" stroke-width="22"/>
      `),
    ),
  },
  {
    id: 'question',
    name: 'Question',
    src: svgToDataUrl(
      stickerSvg(`
        <circle cx="128" cy="128" r="102" fill="#A855F7"/>
        <path d="M96 98 C96 72 160 72 160 104 C160 128 128 128 128 158" fill="none" stroke="#FAFAFA" stroke-width="20"/>
        <circle cx="128" cy="188" r="12" fill="#FAFAFA" stroke="none"/>
      `),
    ),
  },
  {
    id: 'sunglasses',
    name: 'Shades',
    src: svgToDataUrl(
      stickerSvg(`
        <path d="M20 96 H236 L220 150 C214 174 194 184 168 184 C142 184 128 166 128 146 C128 166 114 184 88 184 C62 184 42 174 36 150 Z" fill="#09090B"/>
        <path d="M44 108 L84 108 L74 142 L52 142 Z M172 108 L212 108 L204 142 L182 142 Z" fill="#A855F7" stroke="none"/>
      `),
    ),
  },
  {
    id: 'bomb',
    name: 'Bomb',
    src: svgToDataUrl(
      stickerSvg(`
        <circle cx="118" cy="152" r="76" fill="#3F3F46"/>
        <rect x="128" y="54" width="44" height="28" rx="6" fill="#71717A"/>
        <path d="M172 62 C202 34 224 54 214 78" fill="none" stroke="#F97316" stroke-width="12"/>
        <path d="M218 28 l8 -18 8 18 18 8 -18 8 -8 18 -8 -18 -18 -8 Z" fill="#FACC15" stroke="none"/>
      `),
    ),
  },
]

export const getSticker = (id: string): StickerDefinition | undefined =>
  STICKERS.find((sticker) => sticker.id === id)
