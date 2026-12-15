export type DressSlotRole = 'top' | 'outer' | 'bottom' | 'shoe'
export type PaletteVibe = 'any' | 'formal' | 'smart' | 'casual' | 'date' | 'ethnic'

export interface PalettePiece {
  role: string
  hex: string
  label: string
  searchSlot: 'Top' | 'Bottom' | 'Layer' | 'Shoes' | 'Acc'
}

export interface GeneratedPalette {
  id: string
  title: string
  rule: string
  pieces: PalettePiece[]
  avoid: string
}

export function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '')
  const full = clean.length === 3 ? clean.split('').map(c => c + c).join('') : clean
  const num = parseInt(full, 16)
  if (Number.isNaN(num)) return [120, 120, 120]
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255]
}

export function hexToHsl(hex: string): { h: number; s: number; l: number } {
  const [rRaw, gRaw, bRaw] = hexToRgb(hex)
  const r = rRaw / 255
  const g = gRaw / 255
  const b = bRaw / 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  let h = 0
  let s = 0

  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0)
        break
      case g:
        h = (b - r) / d + 2
        break
      default:
        h = (r - g) / d + 4
        break
    }
    h *= 60
  }

  return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) }
}

export function hslToHex(h: number, s: number, l: number): string {
  const hNorm = ((h % 360) + 360) % 360
  const sNorm = Math.max(0, Math.min(100, s)) / 100
  const lNorm = Math.max(0, Math.min(100, l)) / 100

  const c = (1 - Math.abs(2 * lNorm - 1)) * sNorm
  const x = c * (1 - Math.abs(((hNorm / 60) % 2) - 1))
  const m = lNorm - c / 2

  let r = 0
  let g = 0
  let b = 0
  if (hNorm < 60) [r, g, b] = [c, x, 0]
  else if (hNorm < 120) [r, g, b] = [x, c, 0]
  else if (hNorm < 180) [r, g, b] = [0, c, x]
  else if (hNorm < 240) [r, g, b] = [0, x, c]
  else if (hNorm < 300) [r, g, b] = [x, 0, c]
  else [r, g, b] = [c, 0, x]

  const toHex = (v: number) => Math.round((v + m) * 255).toString(16).padStart(2, '0')
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`
}

export function describeHexColour(hex: string): string {
  const { h, s, l } = hexToHsl(hex)
  if (l >= 90 && s <= 22) return 'Crisp White / Ecru'
  if (l <= 16 && s <= 25) return 'Jet Black'
  if (s <= 14) {
    if (l >= 65) return 'Light Heather Grey'
    if (l >= 40) return 'Mid Grey'
    return 'Charcoal'
  }
  if (h >= 20 && h <= 50 && l >= 70 && s <= 45) return 'Stone / Cream'
  if (h >= 22 && h <= 45 && s <= 55 && l >= 45) return 'Camel / Warm Beige'
  if (h >= 12 && h <= 38 && l < 42) return 'Espresso / Tobacco'

  const shade = l < 32 ? 'Deep ' : l > 68 ? 'Soft / Sky ' : ''
  if (h < 15 || h >= 345) return l < 34 ? 'Maroon / Burgundy' : `${shade}Red`
  if (h < 35) return `${shade}Rust / Terracotta`
  if (h < 58) return `${shade}Ochre / Mustard`
  if (h < 90) return `${shade}Olive / Sage`
  if (h < 155) return `${shade}Forest Green`
  if (h < 195) return `${shade}Teal`
  if (h < 225) return l < 34 ? 'Deep Navy' : `${shade}Blue`
  if (h < 255) return l < 32 ? 'Midnight Navy' : `${shade}Cobalt`
  if (h < 295) return `${shade}Plum / Purple`
  return l > 70 ? 'Pale Rose Pink' : 'Wine / Berry'
}

export function colourDistance(hexA: string, hexB: string): number {
  const [r1, g1, b1] = hexToRgb(hexA)
  const [r2, g2, b2] = hexToRgb(hexB)
  // Weighted RGB distance (closer to human luminance sensitivity)
  const rMean = (r1 + r2) / 2
  const dr = r1 - r2
  const dg = g1 - g2
  const db = b1 - b2
  return Math.sqrt((2 + rMean / 256) * dr * dr + 4 * dg * dg + (2 + (255 - rMean) / 256) * db * db)
}

function menswearTone(h: number, s: number, l: number): string {
  // Clamp wild neon saturations into wearable menswear richness
  return hslToHex(h, Math.min(62, Math.max(18, s)), Math.min(78, Math.max(22, l)))
}

export const WHEEL_QUICK_SWATCHES: { name: string; hex: string }[] = [
  { name: 'Bluorng Green', hex: '#2e6f40' },
  { name: 'Maroon', hex: '#6e242c' },
  { name: 'Sky Blue', hex: '#7eb6df' },
  { name: 'Crimson Red', hex: '#b8262a' },
  { name: 'Dark Beige', hex: '#9a8062' },
  { name: 'Navy', hex: '#1f2d42' },
  { name: 'Olive', hex: '#5f6b43' },
  { name: 'Ecru / White', hex: '#ede5d5' },
  { name: 'Charcoal', hex: '#383b3c' },
  { name: 'Mustard', hex: '#b88b32' },
  { name: 'Rust', hex: '#9e472a' },
  { name: 'Espresso', hex: '#4b362b' },
]

/**
 * Builds 4 research-backed 3-colour outfit palettes from ANY arbitrary primary colour
 * using colour-wheel geometry + menswear weight balance + Trouser-Shoe-Belt leather laws.
 */
export function buildColorWheelPalettes(
  primaryHex: string,
  role: DressSlotRole,
  vibe: PaletteVibe
): GeneratedPalette[] {
  const { h, s, l } = hexToHsl(primaryHex)
  const primaryName = describeHexColour(primaryHex)
  const isLightPrimary = l >= 58
  const isDarkPrimary = l <= 36
  const isWarm = (h >= 0 && h <= 65) || h >= 315

  const neutralDark = isWarm && vibe !== 'date' ? { hex: '#1f2d42', name: 'Deep Navy' } : { hex: '#383b3c', name: 'Charcoal' }
  const neutralLight = { hex: '#ede5d5', name: 'Cream / Ecru' }
  const neutralStone = { hex: '#cfc2ac', name: 'Stone' }
  const neutralBlack = { hex: '#1d1f20', name: 'Jet Black' }

  const leatherShoe =
    vibe === 'formal' && !isWarm
      ? { hex: '#1c1d1e', name: 'Black Leather + Black Belt' }
      : isDarkPrimary && (h < 10 || s < 12)
      ? { hex: '#1c1d1e', name: 'Black Leather / Boot' }
      : { hex: '#4c3224', name: 'Dark Brown Loafer + Brown Belt' }

  const cleanSneaker = { hex: '#f5f3ec', name: 'Minimal White Sneaker' }
  const shoeSafe =
    vibe === 'casual' ? cleanSneaker : vibe === 'ethnic' ? { hex: '#b57b4a', name: 'Tan Jutti / Loafer' } : leatherShoe

  // Palette 1: Safe Neutral Anchor (Rule of 3: Primary + Contrasting Neutral + Clean Footwear)
  const safeBottom =
    role === 'bottom'
      ? { hex: primaryHex, name: primaryName }
      : isDarkPrimary
      ? neutralStone
      : vibe === 'date' || h < 20
      ? neutralBlack
      : neutralDark
  const safeTop =
    role === 'top'
      ? { hex: primaryHex, name: primaryName }
      : role === 'outer'
      ? isDarkPrimary
        ? neutralLight
        : neutralDark
      : isLightPrimary
      ? neutralDark
      : neutralLight
  const safeLayer =
    role === 'outer'
      ? { hex: primaryHex, name: `${primaryName} (Outer)` }
      : null

  const palette1Pieces: PalettePiece[] = [
    { role: 'Top', hex: safeTop.hex, label: safeTop.name, searchSlot: 'Top' },
    { role: 'Bottom', hex: safeBottom.hex, label: safeBottom.name, searchSlot: 'Bottom' },
    ...(safeLayer ? [{ role: 'Outer', hex: safeLayer.hex, label: safeLayer.name, searchSlot: 'Layer' as const }] : []),
    { role: 'Shoes', hex: shoeSafe.hex, label: shoeSafe.name, searchSlot: 'Shoes' },
  ]

  // Palette 2: Analogous Harmony (+32 deg on the wheel)
  const analogHex = menswearTone(h + 32, s * 0.72, isLightPrimary ? 34 : 56)
  const analogName = describeHexColour(analogHex)
  const palette2Pieces: PalettePiece[] =
    role === 'bottom'
      ? [
          { role: 'Top', hex: neutralLight.hex, label: neutralLight.name, searchSlot: 'Top' },
          { role: 'Layer', hex: analogHex, label: analogName, searchSlot: 'Layer' },
          { role: 'Bottom', hex: primaryHex, label: primaryName, searchSlot: 'Bottom' },
          { role: 'Shoes', hex: leatherShoe.hex, label: leatherShoe.name, searchSlot: 'Shoes' },
        ]
      : [
          { role: 'Top', hex: primaryHex, label: primaryName, searchSlot: 'Top' },
          { role: 'Bottom', hex: isLightPrimary ? neutralDark.hex : neutralStone.hex, label: isLightPrimary ? neutralDark.name : neutralStone.name, searchSlot: 'Bottom' },
          { role: 'Layer', hex: analogHex, label: analogName, searchSlot: 'Layer' },
          { role: 'Shoes', hex: cleanSneaker.hex, label: cleanSneaker.name, searchSlot: 'Shoes' },
        ]

  // Palette 3: Split-Complementary Contrast (+155 deg desaturated into menswear earth/slate)
  const splitHex = menswearTone(h + 155, Math.max(22, s * 0.52), isLightPrimary ? 32 : 52)
  const splitName = describeHexColour(splitHex)
  const palette3Pieces: PalettePiece[] = [
    { role: 'Top', hex: role === 'top' ? primaryHex : neutralLight.hex, label: role === 'top' ? primaryName : neutralLight.name, searchSlot: 'Top' },
    { role: 'Bottom', hex: role === 'bottom' ? primaryHex : splitHex, label: role === 'bottom' ? primaryName : splitName, searchSlot: 'Bottom' },
    { role: 'Shoes', hex: vibe === 'date' ? '#1e1f21' : '#4c3224', label: vibe === 'date' ? 'Black Boot / Loafer' : 'Dark Brown Leather', searchSlot: 'Shoes' },
  ]
  if (role === 'outer' || role === 'shoe') {
    palette3Pieces.splice(2, 0, {
      role: role === 'outer' ? 'Outer' : 'Accent',
      hex: primaryHex,
      label: primaryName,
      searchSlot: role === 'outer' ? 'Layer' : 'Shoes',
    })
  }

  // Palette 4: Tonal Monochrome Depth (Tint + Base + Shade)
  const lightTint = hslToHex(h, Math.max(12, s * 0.45), Math.min(88, Math.max(72, l + 28)))
  const deepShade = hslToHex(h, Math.min(48, Math.max(18, s * 0.75)), Math.max(18, Math.min(30, l - 24)))
  const palette4Pieces: PalettePiece[] = [
    { role: 'Top', hex: role === 'top' ? primaryHex : lightTint, label: role === 'top' ? primaryName : describeHexColour(lightTint), searchSlot: 'Top' },
    { role: 'Bottom', hex: role === 'bottom' ? primaryHex : deepShade, label: role === 'bottom' ? primaryName : describeHexColour(deepShade), searchSlot: 'Bottom' },
    { role: 'Layer', hex: role === 'outer' ? primaryHex : neutralDark.hex, label: role === 'outer' ? primaryName : neutralDark.name, searchSlot: 'Layer' },
    { role: 'Shoes', hex: cleanSneaker.hex, label: cleanSneaker.name, searchSlot: 'Shoes' },
  ]

  const avoidLine =
    h >= 340 || h <= 15
      ? 'Avoid bright olive greens (Christmas clash) and pairing two clashing shades of red.'
      : isWarm
      ? 'Avoid black leather dress shoes with warm stone/olive bottoms; stick to brown leather or white sneakers.'
      : 'Keep remaining items strictly neutral so the outfit never crosses 3 dominant colours.'

  return [
    {
      id: 'neutral',
      title: '1. Clean Neutral Anchor (Safest)',
      rule: 'Locks your piece as the sole statement colour against calm menswear neutrals (Rule of 3).',
      pieces: palette1Pieces,
      avoid: avoidLine,
    },
    {
      id: 'analogous',
      title: '2. Analogous Wheel (+32°)',
      rule: `Adjacent hues (${analogName}) share undertones for smooth, high-taste layering.`,
      pieces: palette2Pieces,
      avoid: 'Keep saturation lower on the outer/secondary piece than your primary garment.',
    },
    {
      id: 'split',
      title: '3. Split-Complementary (+155°)',
      rule: `Muted opposite contrast (${splitName}) creates confident pop without neon overload.`,
      pieces: palette3Pieces,
      avoid: 'Never wear both colours at 100% neon saturation — let one stay earthy or deep.',
    },
    {
      id: 'tonal',
      title: '4. Tonal Monochrome Depth',
      rule: 'Stays inside one hue family by separating brightness (light tint + rich base + dark anchor).',
      pieces: palette4Pieces,
      avoid: 'Avoid matching the exact same shade & fabric top-to-bottom; mix texture + lightness.',
    },
  ]
}
