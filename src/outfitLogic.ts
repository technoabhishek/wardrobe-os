import type catalogueData from '../data/wardrobe-catalogue.json'
import type outfitData from '../data/outfit-library.json'

export type CatalogueItem = (typeof catalogueData.items)[number]
export type OutfitRecord = (typeof outfitData.outfits)[number]
export type ItemStatus = 'owned' | 'missing' | 'partial' | 'not_interested'

type ColourTone =
  | 'white'
  | 'ivory'
  | 'light_blue'
  | 'mid_blue'
  | 'slate_teal'
  | 'navy'
  | 'indigo'
  | 'charcoal'
  | 'black'
  | 'grey'
  | 'stone'
  | 'beige'
  | 'brown'
  | 'olive'
  | 'green'
  | 'red'
  | 'maroon'
  | 'pink'
  | 'tan'
  | 'steel'

const CATEGORY_TONE_BY_ID: Record<string, ColourTone> = {
  'TOP-001': 'white',
  'TOP-002': 'light_blue',
  'TOP-003': 'light_blue',
  'TOP-004': 'white',
  'TOP-005': 'light_blue',
  'TOP-006': 'ivory',
  'TOP-007': 'olive',
  'TOP-008': 'navy',
  'TOP-009': 'ivory',
  'TOP-010': 'ivory',
  'TOP-011': 'charcoal',
  'TOP-012': 'charcoal',
  'TOP-013': 'pink',
  'TOP-014': 'white',
  'TOP-015': 'light_blue',
  'TOP-016': 'olive',
  'TOP-017': 'grey',
  'TOP-018': 'navy',
  'TOP-019': 'brown',
  'TOP-020': 'ivory',
  'TOP-021': 'olive',
  'TOP-022': 'ivory',
  'TOP-023': 'green',
  'TOP-024': 'maroon',
  'TOP-025': 'light_blue',
  'TOP-026': 'red',
  'CAS-001': 'grey',
  'CAS-002': 'navy',
  'CAS-003': 'charcoal',
  'CAS-004': 'grey',
  'CAS-005': 'grey',
  'CAS-006': 'navy',
  'CAS-007': 'charcoal',
  'CAS-008': 'navy',
  'BOT-001': 'charcoal',
  'BOT-002': 'navy',
  'BOT-003': 'grey',
  'BOT-004': 'stone',
  'BOT-005': 'olive',
  'BOT-006': 'indigo',
  'BOT-007': 'stone',
  'BOT-008': 'navy',
  'BOT-009': 'black',
  'BOT-010': 'navy',
  'BOT-011': 'stone',
  'BOT-012': 'navy',
  'BOT-013': 'beige',
  'BOT-014': 'mid_blue',
  'BOT-015': 'slate_teal',
  'LAY-001': 'navy',
  'LAY-002': 'olive',
  'LAY-003': 'charcoal',
  'LAY-004': 'navy',
  'LAY-005': 'navy',
  'LAY-006': 'charcoal',
  'LAY-007': 'navy',
  'LAY-008': 'navy',
  'LAY-009': 'charcoal',
  'LAY-010': 'olive',
  'LAY-011': 'white',
  'LAY-012': 'red',
  'LAY-013': 'black',
  'LAY-014': 'beige',
  'LAY-015': 'charcoal',
  'LAY-016': 'red',
  'LAY-017': 'beige',
  'LAY-018': 'black',
  'LAY-019': 'charcoal',
  'LAY-020': 'navy',
  'SHO-001': 'black',
  'SHO-002': 'brown',
  'SHO-003': 'white',
  'SHO-004': 'black',
  'SHO-005': 'tan',
  'SHO-006': 'brown',
  'SHO-007': 'red',
  'ETH-001': 'ivory',
  'ETH-002': 'ivory',
  'ETH-003': 'navy',
  'ETH-004': 'navy',
  'ETH-005': 'olive',
  'ETH-006': 'stone',
  'GYM-001': 'black',
  'GYM-002': 'black',
  'GYM-003': 'charcoal',
  'GYM-004': 'black',
  'GYM-005': 'navy',
  'GYM-006': 'grey',
  'GYM-007': 'olive',
  'GYM-008': 'navy',
  'GYM-009': 'charcoal',
  'GYM-010': 'charcoal',
  'ACC-001': 'black',
  'ACC-002': 'brown',
  'ACC-003': 'steel',
  'ACC-004': 'navy',
  'ACC-005': 'charcoal',
}

const LIGHT_TONES = new Set<ColourTone>(['white', 'ivory', 'light_blue', 'pink', 'stone', 'beige', 'grey'])
const DARK_TONES = new Set<ColourTone>(['navy', 'indigo', 'charcoal', 'black', 'brown', 'green', 'maroon', 'slate_teal'])
// These are owned warmth tools, not visible styling layers. Never offer them as an
// outfit replacement; a collar or hem peeking out beneath a shorter jacket looks accidental.
const INVISIBLE_INSULATION_IDS = new Set(['LAY-013', 'LAY-014', 'LAY-015'])

function itemTone(id: string): ColourTone {
  return CATEGORY_TONE_BY_ID[id] ?? 'grey'
}

/**
 * Broad colour family used to enforce the Menswear 3-Colour Maximum rule.
 */
function toneCluster(tone: ColourTone): string {
  switch (tone) {
    case 'white':
    case 'ivory':
      return 'white_ivory'
    case 'charcoal':
    case 'grey':
    case 'steel':
      return 'grey_charcoal'
    case 'navy':
    case 'indigo':
      return 'navy_indigo'
    case 'light_blue':
    case 'mid_blue':
      return 'blue'
    case 'stone':
    case 'beige':
      return 'stone_beige'
    case 'brown':
    case 'tan':
      return 'brown_tan'
    default:
      return tone
  }
}

export function getVisualSlot(id: string, allItems: string[]): 'Top' | 'Bottom' | 'Shoes' | 'Layer' | 'Acc' {
  if (
    id.startsWith('TOP-') ||
    ['ETH-001', 'ETH-003', 'ETH-005', 'GYM-001', 'GYM-005', 'GYM-006', 'GYM-007', 'CAS-002', 'CAS-004'].includes(id)
  ) {
    return 'Top'
  }
  const hasBaseTop = allItems.some(
    x =>
      x.startsWith('TOP-') ||
      ['ETH-001', 'ETH-003', 'ETH-005', 'GYM-001', 'GYM-005', 'GYM-006', 'GYM-007', 'CAS-002', 'CAS-004'].includes(x)
  )
  if (!hasBaseTop && ['LAY-003', 'LAY-007', 'LAY-016', 'LAY-017', 'LAY-004', 'CAS-001', 'CAS-006', 'CAS-007'].includes(id)) {
    return 'Top'
  }
  if (id.startsWith('BOT-') || ['ETH-002', 'GYM-002', 'GYM-003', 'GYM-008', 'GYM-009', 'CAS-003', 'CAS-008'].includes(id)) {
    return 'Bottom'
  }
  if (id.startsWith('SHO-') || ['GYM-004', 'CAS-005'].includes(id)) {
    return 'Shoes'
  }
  if (id.startsWith('ACC-')) return 'Acc'
  return 'Layer'
}

export function sortOutfitItemsForDisplay(items: string[]): string[] {
  const rank = (id: string) => {
    const slot = getVisualSlot(id, items)
    if (slot === 'Top') return 0
    if (slot === 'Bottom') return 1
    if (slot === 'Shoes') return 2
    if (slot === 'Layer') return 3
    return 4
  }
  return [...items].sort((a, b) => rank(a) - rank(b))
}

const SIGNATURE_CRAFT_SCORE: Record<string, number> = {
  'LAY-018': 13, // Café racer leather jacket
  'LAY-019': 13, // Charcoal tailored wool overcoat
  'LAY-001': 12, // Unstructured navy blazer
  'LAY-006': 11, // Charcoal suit
  'LAY-008': 11, // Navy suit
  'LAY-020': 10, // Navy wool-blend jacket
  'LAY-017': 9,  // Dark-beige high-neck sweater
  'LAY-011': 8,  // Garcia -5C puffer
  'LAY-002': 8,  // Olive overshirt
  'LAY-009': 8,  // Charcoal overshirt
  'LAY-003': 7,  // Charcoal merino crewneck
  'LAY-007': 7,  // Navy merino crewneck
  'LAY-004': 7,  // Navy merino cardigan
  'ETH-004': 11, // Deep-navy Nehru jacket
  'ETH-006': 10, // Stone-beige Nehru jacket
  'TOP-008': 9,  // Navy fine-gauge knit polo
  'TOP-019': 9,  // Espresso knit polo
  'TOP-004': 7,  // White Oxford
  'TOP-005': 7,  // Light-blue Oxford
  'TOP-006': 7,  // Ecru linen
  'TOP-007': 7,  // Olive linen
  'TOP-015': 7,  // Dusty-blue linen
  'TOP-012': 7,  // Charcoal camp-collar
  'SHO-004': 10, // Chelsea boot
  'SHO-002': 9,  // Dark-brown loafer
  'SHO-007': 8,  // Jordan 1 Low Bred
  'SHO-003': 7,  // White leather sneaker
  'ACC-003': 5,  // Steel watch
}

/**
 * Web-researched Top ↔ Bottom tonal weight & menswear colour synergy matrix.
 */
function pairContrastAndSynergy(topTone: ColourTone, botTone: ColourTone): number {
  let score = 0
  if ((LIGHT_TONES.has(topTone) && DARK_TONES.has(botTone)) || (DARK_TONES.has(topTone) && LIGHT_TONES.has(botTone))) {
    score += 14
  } else if (topTone === botTone && topTone !== 'black' && topTone !== 'ivory') {
    score -= 16
  } else if (topTone === 'beige' && botTone === 'stone') {
    score -= 14
  } else if (topTone === 'olive' && botTone === 'olive') {
    score -= 18
  } else if ((topTone === 'green' || topTone === 'olive') && (botTone === 'olive' || topTone === botTone)) {
    score -= 18
  } else if ((topTone === 'red' || topTone === 'maroon') && (botTone === 'olive' || botTone === 'green')) {
    score -= 24
  } else if ((topTone === 'red' || topTone === 'green') && botTone === 'slate_teal') {
    score -= 18
  } else {
    score += 4
  }

  const key = `${topTone}+${botTone}`
  const researchedCombos = new Set([
    'white+slate_teal',
    'ivory+slate_teal',
    'light_blue+slate_teal',
    'beige+slate_teal',
    'charcoal+slate_teal',
    'black+slate_teal',
    'grey+slate_teal',
    'maroon+slate_teal',
    'brown+slate_teal',
    'green+stone',
    'green+black',
    'green+indigo',
    'green+navy',
    'green+mid_blue',
    'green+charcoal',
    'maroon+stone',
    'maroon+charcoal',
    'maroon+indigo',
    'maroon+black',
    'maroon+navy',
    'maroon+grey',
    'white+charcoal',
    'white+navy',
    'white+olive',
    'white+indigo',
    'white+mid_blue',
    'white+black',
    'ivory+olive',
    'ivory+navy',
    'ivory+charcoal',
    'ivory+beige',
    'ivory+stone',
    'ivory+ivory',
    'light_blue+charcoal',
    'light_blue+navy',
    'light_blue+stone',
    'light_blue+beige',
    'light_blue+grey',
    'light_blue+indigo',
    'navy+stone',
    'navy+grey',
    'navy+beige',
    'navy+ivory',
    'brown+stone',
    'brown+olive',
    'brown+navy',
    'brown+charcoal',
    'olive+stone',
    'olive+navy',
    'olive+indigo',
    'olive+ivory',
    'red+black',
    'red+charcoal',
    'red+indigo',
    'red+grey',
    'beige+charcoal',
    'beige+navy',
    'beige+black',
    'beige+indigo',
    'charcoal+stone',
    'charcoal+mid_blue',
    'charcoal+black',
    'charcoal+grey',
    'black+stone',
    'black+mid_blue',
    'black+grey',
    'black+black',
    'grey+indigo',
    'grey+black',
    'grey+navy',
    'pink+navy',
    'pink+charcoal',
    'pink+grey',
  ])
  if (researchedCombos.has(key)) score += 10
  return score
}

/**
 * Web-researched Trouser ↔ Shoe ↔ Belt coordination matrix (Phase 3).
 */
function trouserShoeBeltScore(
  botId: string | undefined,
  shoeId: string | undefined,
  accIds: string[],
  isFormal: boolean
): number {
  let score = 0
  if (!shoeId) return score

  const sTone = itemTone(shoeId)
  const isBrownLeatherShoe = shoeId === 'SHO-002' || shoeId === 'SHO-006' || shoeId === 'SHO-005'
  const isBlackLeatherShoe = shoeId === 'SHO-001' || shoeId === 'SHO-004'

  // Belt <-> Shoe rule (strict leather matching)
  if (isBrownLeatherShoe) {
    if (accIds.includes('ACC-002')) score += 12
    if (accIds.includes('ACC-001')) score -= 24
  } else if (isBlackLeatherShoe) {
    if (accIds.includes('ACC-001')) score += 12
    if (accIds.includes('ACC-002')) score -= 24
  }

  if (!botId) return score
  const bTone = itemTone(botId)

  if (bTone === 'black') {
    if (isBrownLeatherShoe) score -= 26
    else if (isBlackLeatherShoe || shoeId === 'SHO-003' || shoeId === 'SHO-007') score += 12
  } else if (bTone === 'olive' || bTone === 'stone' || bTone === 'beige') {
    if (shoeId === 'SHO-001') score -= 18
    if (shoeId === 'SHO-004' && (bTone === 'stone' || bTone === 'beige')) score -= 14
    if (isBrownLeatherShoe || shoeId === 'SHO-003') score += 14
  } else if (bTone === 'charcoal' || bTone === 'grey') {
    if (isBlackLeatherShoe) score += isFormal ? 15 : 12
    else if (shoeId === 'SHO-002' || shoeId === 'SHO-006') score += isFormal ? 8 : 12
    else if (shoeId === 'SHO-005') score -= 14
    else if (shoeId === 'SHO-003' || shoeId === 'CAS-005') score += 8
  } else if (bTone === 'navy' || bTone === 'indigo' || bTone === 'mid_blue') {
    if (shoeId === 'SHO-002' || shoeId === 'SHO-006') score += 14
    else if (isBlackLeatherShoe) score += isFormal ? 14 : 10
    else if (shoeId === 'SHO-003' || shoeId === 'CAS-005' || shoeId === 'SHO-007') score += 10
  } else if (bTone === 'slate_teal') {
    if (shoeId === 'SHO-003' || shoeId === 'CAS-005' || shoeId === 'SHO-004') score += 14
    else if (shoeId === 'SHO-002' || shoeId === 'SHO-006') score += 8
    else if (shoeId === 'SHO-001' || shoeId === 'SHO-007') score -= 18
  }

  // Suede/tan juttis best with ethnic ivory/olive/navy
  if (sTone === 'tan' && (botId === 'ETH-002' || bTone === 'stone' || bTone === 'navy' || bTone === 'olive')) {
    score += 12
  }
  return score
}

/**
 * Hidden descending attractiveness score (never exposed in the UI).
 * Driven strictly by the Phase 3 web-researched rules: 3-colour cap, light/dark proportion balance,
 * trouser-shoe-belt alignment, statement framing, silhouette craft, and occasion coherence.
 */
export function computeAttractivenessScore(
  outfit: OutfitRecord,
  effectiveItems: string[],
  itemMap: Map<string, CatalogueItem>
): number {
  let score = 45
  const topId = effectiveItems.find(id => getVisualSlot(id, effectiveItems) === 'Top')
  const botId = effectiveItems.find(id => getVisualSlot(id, effectiveItems) === 'Bottom')
  const shoeId = effectiveItems.find(id => getVisualSlot(id, effectiveItems) === 'Shoes')
  const layers = effectiveItems.filter(id => getVisualSlot(id, effectiveItems) === 'Layer')
  const accs = effectiveItems.filter(id => getVisualSlot(id, effectiveItems) === 'Acc')

  const isFormal = outfit.section === 'Formal & Work' && outfit.occasion.includes('Corporate / Office')

  // 1. 3-Colour Maximum Rule (excluding invisible inner thermal & watches)
  const visibleColourItems = effectiveItems.filter(id => id !== 'LAY-015' && id !== 'ACC-003' && id !== 'ACC-005')
  const clusters = new Set(visibleColourItems.map(id => toneCluster(itemTone(id))))
  if (clusters.size <= 3) score += 14
  else if (clusters.size === 4) score -= 8
  else score -= 22

  // 2. Top <-> Bottom Tonal Weight & Synergy
  if (topId && botId) {
    score += pairContrastAndSynergy(itemTone(topId), itemTone(botId))
  } else if (layers.some(id => id === 'LAY-006' || id === 'LAY-008') && topId) {
    score += 16
  }

  // 3. Trouser <-> Shoe <-> Belt Matrix
  score += trouserShoeBeltScore(botId, shoeId, accs, isFormal)

  // 4. Statement Red / Jordan 1 Bred framing & Outerwear Sandwich check
  const redCount = effectiveItems.filter(id => itemTone(id) === 'red').length
  if (shoeId === 'SHO-007') {
    const hasCleanDarkBottom = botId && ['black', 'charcoal', 'indigo', 'mid_blue'].includes(itemTone(botId))
    const hasLoudNonNeutral = effectiveItems.some(id => ['olive', 'pink'].includes(itemTone(id)))
    if (hasCleanDarkBottom && !hasLoudNonNeutral) score += 10
    if (hasLoudNonNeutral) score -= 18
  }
  if (effectiveItems.includes('LAY-016') && effectiveItems.includes('LAY-012')) score -= 26
  else if (effectiveItems.includes('TOP-026') && effectiveItems.includes('LAY-012')) score -= 26
  else if (redCount > 2) score -= 16

  // Never wear bulky puffer under a wool overcoat
  if (effectiveItems.includes('LAY-011') && effectiveItems.includes('LAY-019')) score -= 28

  // 5. Craft, Silhouette & Layering Precision
  let craft = 0
  for (const id of effectiveItems) {
    craft += SIGNATURE_CRAFT_SCORE[id] ?? 0
  }
  score += Math.min(24, craft)

  if ((outfit.tempBand === 'extreme' || outfit.tempBand === 'cold') && layers.length >= 1) {
    score += Math.min(8, layers.length * 3)
  }

  if (outfit.section === 'Dates & Nightlife' || outfit.section === 'Formal & Work') score += 4

  // Occasion-based watch appropriateness: Apple Watch only for casual/gym/everyday; steel watch for special/formal occasions
  const isSpecialOccasion =
    outfit.section === 'Formal & Work' ||
    outfit.section === 'Dates & Nightlife' ||
    outfit.section === 'Ethnic & Festive'
  if (isSpecialOccasion && accs.includes('ACC-005')) score -= 24
  if (!isSpecialOccasion && accs.includes('ACC-003')) score -= 12

  // Versatile staple boost
  for (const id of effectiveItems) {
    const item = itemMap.get(id)
    if (item && item.priority === 1) score += 1.2
  }

  return Math.round(score * 10) / 10
}

type SwapFamily =
  | 'top_formal_smart'
  | 'top_knit_sweat'
  | 'top_gym'
  | 'top_ethnic'
  | 'bottom_trouser_jean'
  | 'bottom_short'
  | 'bottom_gym'
  | 'bottom_ethnic'
  | 'shoe'
  | 'layer'
  | 'acc'

function swapFamilyOf(item: CatalogueItem): SwapFamily {
  const { id, category } = item
  if (id.startsWith('GYM-') && (category.includes('top') || ['GYM-001', 'GYM-005', 'GYM-006', 'GYM-007'].includes(id))) {
    return 'top_gym'
  }
  if (id === 'ETH-001' || id === 'ETH-003' || id === 'ETH-005') return 'top_ethnic'
  if (id === 'ETH-002') return 'bottom_ethnic'
  if (id === 'GYM-002' || id === 'GYM-003' || id === 'GYM-008' || id === 'GYM-009') return 'bottom_gym'
  if (id === 'BOT-010' || id === 'BOT-011') return 'bottom_short'
  if (id.startsWith('BOT-') || id === 'CAS-003' || id === 'CAS-008') return 'bottom_trouser_jean'
  if (id.startsWith('SHO-') || id === 'GYM-004' || id === 'CAS-005') return 'shoe'
  if (id.startsWith('ACC-')) return 'acc'
  if (['LAY-003', 'LAY-004', 'LAY-007', 'LAY-016', 'LAY-017', 'CAS-001', 'CAS-006', 'CAS-007', 'TOP-020'].includes(id)) {
    return 'top_knit_sweat'
  }
  if (id.startsWith('LAY-') || id === 'GYM-010' || id === 'ETH-004' || id === 'ETH-006') return 'layer'
  return 'top_formal_smart'
}

function areFamiliesCompatible(orig: SwapFamily, cand: SwapFamily, outfit: OutfitRecord): boolean {
  if (orig === cand) return true
  if (orig === 'bottom_ethnic' && cand === 'bottom_trouser_jean') return true
  if (orig === 'bottom_trouser_jean' && cand === 'bottom_short') {
    return outfit.tempBand === 'summer' || outfit.tempBand === 'rain' || outfit.occasion.includes('Casual / Everyday')
  }
  if (orig === 'bottom_short' && cand === 'bottom_trouser_jean') return true
  if (orig === 'bottom_trouser_jean' && cand === 'bottom_gym') {
    return outfit.section === 'Gym & Running' || outfit.occasion.includes('Casual / Everyday')
  }
  if ((orig === 'top_formal_smart' && cand === 'top_knit_sweat') || (orig === 'top_knit_sweat' && cand === 'top_formal_smart')) {
    return outfit.section !== 'Gym & Running' && outfit.section !== 'Ethnic & Festive'
  }
  if (orig === 'top_knit_sweat' && cand === 'layer') return true
  return false
}

export interface ReplacementOption {
  item: CatalogueItem
  score: number
  isOwned: boolean
  reason: string
}

/**
 * Ranks compatible replacement pieces from Best to Worst strictly using the Phase 3 web-researched
 * colour matrix, 3-colour cap, kept-item compatibility links, weather/monsoon rules, and occasion formality.
 */
export function getReplacementOptions(
  outfit: OutfitRecord,
  targetId: string,
  effectiveItems: string[],
  allItems: CatalogueItem[],
  itemMap: Map<string, CatalogueItem>,
  statuses: Record<string, ItemStatus>
): ReplacementOption[] {
  const target = itemMap.get(targetId)
  if (!target) return []

  const origFamily = swapFamilyOf(target)
  const targetSlot = getVisualSlot(targetId, effectiveItems)
  const otherIds = effectiveItems.filter(id => id !== targetId)

  const otherTopId = otherIds.find(id => getVisualSlot(id, effectiveItems) === 'Top')
  const otherBotId = otherIds.find(id => getVisualSlot(id, effectiveItems) === 'Bottom')
  const otherShoeId = otherIds.find(id => getVisualSlot(id, effectiveItems) === 'Shoes')
  const otherAccIds = otherIds.filter(id => getVisualSlot(id, effectiveItems) === 'Acc')

  const isCorporate = outfit.occasion.includes('Corporate / Office')
  const isFormalSection = outfit.section === 'Formal & Work'
  const isEthnicSection = outfit.section === 'Ethnic & Festive'
  const isGymSection = outfit.section === 'Gym & Running'

  const candidates = allItems.filter(cand => {
    if (cand.id === targetId || otherIds.includes(cand.id)) return false
    if (INVISIBLE_INSULATION_IDS.has(cand.id)) return false
    if (cand.id === 'CAS-004' && !outfit.occasion.includes('Casual / Everyday')) return false
    const candFamily = swapFamilyOf(cand)
    if (!areFamiliesCompatible(origFamily, candFamily, outfit)) return false
    if (origFamily === 'acc' && cand.category !== target.category) return false
    if (isEthnicSection && targetSlot === 'Top' && candFamily !== 'top_ethnic') return false
    if (isGymSection && cand.id.startsWith('BOT-')) return false
    if (!isGymSection && (candFamily === 'top_gym' || candFamily === 'bottom_gym') && origFamily !== 'top_gym' && origFamily !== 'bottom_gym') {
      return false
    }
    return true
  })

  return candidates
    .map(cand => {
      let score = 50
      const reasons: string[] = []
      const cTone = itemTone(cand.id)
      const candOutfitItems = sortOutfitItemsForDisplay([...otherIds, cand.id])

      // 1. Cross-check catalogue compatibility links against the KEPT items in this outfit
      let keptCompatHits = 0
      for (const keptId of otherIds) {
        const kept = itemMap.get(keptId)
        if (cand.compatible.includes(keptId) || kept?.compatible.includes(cand.id)) {
          keptCompatHits += 1
        }
      }
      if (keptCompatHits > 0) {
        score += Math.min(18, keptCompatHits * 6)
        reasons.push('pairs with kept pieces')
      }
      if (cand.category === target.category) {
        score += 10
      }

      // 2. Menswear 3-Colour Maximum check for the resulting outfit
      const visibleAfterSwap = candOutfitItems.filter(id => id !== 'LAY-015' && id !== 'ACC-003' && id !== 'ACC-005')
      const clusterCount = new Set(visibleAfterSwap.map(id => toneCluster(itemTone(id)))).size
      if (clusterCount <= 3) score += 10
      else if (clusterCount >= 4) score -= 12

      // 3. Top <-> Bottom & Trouser <-> Shoe <-> Belt Matrix
      if (targetSlot === 'Bottom') {
        if (otherTopId) {
          const harmony = pairContrastAndSynergy(itemTone(otherTopId), cTone)
          score += harmony
          if (harmony >= 14) reasons.unshift('strong tonal balance')
        }
        score += trouserShoeBeltScore(cand.id, otherShoeId, otherAccIds, isCorporate)
      } else if (targetSlot === 'Top') {
        if (otherBotId) {
          const harmony = pairContrastAndSynergy(cTone, itemTone(otherBotId))
          score += harmony
          if (harmony >= 14) reasons.unshift('strong tonal balance')
        }
      } else if (targetSlot === 'Shoes') {
        const tsb = trouserShoeBeltScore(otherBotId, cand.id, otherAccIds, isCorporate)
        score += tsb
        if (tsb >= 14) reasons.unshift('matches trouser & belt')
        if (cand.id === 'SHO-007' && otherIds.some(id => itemTone(id) === 'red')) {
          score += 12
          reasons.unshift('echoes red accent')
        }
      } else if (targetSlot === 'Layer') {
        if (otherTopId && itemTone(otherTopId) === cTone && (cTone === 'red' || cTone === 'olive')) {
          score -= 22
        } else if (otherBotId && cTone === itemTone(otherBotId) && cTone === 'olive') {
          score -= 18
        } else {
          score += 8
        }
        // Prevent puffer-under-overcoat mistake
        if ((cand.id === 'LAY-011' && otherIds.includes('LAY-019')) || (cand.id === 'LAY-019' && otherIds.includes('LAY-011'))) {
          score -= 30
        }
      } else if (targetSlot === 'Acc') {
        const isCasualOrGymWatch = outfit.section === 'Gym & Running' || outfit.section === 'Campus & Everyday'
        if (cand.category === 'watch') {
          if (isCasualOrGymWatch && cand.id === 'ACC-005') {
            score += 24
            reasons.unshift('fits everyday & gym rule')
          } else if (!isCasualOrGymWatch && cand.id === 'ACC-003') {
            score += 24
            reasons.unshift('steel fits special occasions')
          } else if (!isCasualOrGymWatch && cand.id === 'ACC-005') {
            score -= 26
          } else if (isCasualOrGymWatch && cand.id === 'ACC-003') {
            score -= 10
          }
        } else {
          const tsb = trouserShoeBeltScore(otherBotId, otherShoeId, [cand.id], isCorporate)
          score += tsb
          if (tsb >= 12) reasons.unshift('matches footwear')
        }
      }

      // 4. Climate & Indian Monsoon Rules (Phase 3)
      if (outfit.tempBand === 'extreme' || outfit.tempBand === 'cold') {
        if (cand.season === 'winter') {
          score += 14
          if (!reasons.length) reasons.push('winter warmth')
        } else if (cand.season === 'summer_normal' || swapFamilyOf(cand) === 'bottom_short') {
          score -= 32
        }
      } else if (outfit.tempBand === 'summer') {
        if (cand.season === 'summer_normal' || cand.fabric.toLowerCase().includes('linen') || swapFamilyOf(cand) === 'bottom_short') {
          score += 14
          if (!reasons.length) reasons.push('summer breathable')
        } else if (cand.season === 'winter') {
          score -= 32
        }
      } else if (outfit.tempBand === 'rain') {
        // Monsoon rules: dark washable bottoms, rubber soles, packable shell; avoid suede/white sneakers/stone linen
        if (['LAY-005', 'CAS-005', 'SHO-004', 'GYM-004', 'BOT-001', 'BOT-002', 'BOT-010', 'BOT-012'].includes(cand.id)) {
          score += 14
          if (!reasons.length) reasons.push('monsoon safe')
        }
        if (['SHO-003', 'SHO-005', 'SHO-001', 'SHO-002', 'SHO-006', 'BOT-004', 'BOT-007', 'ETH-002'].includes(cand.id)) {
          score -= 20
        }
      }

      // 5. Occasion Formality Guardrails
      if (isCorporate) {
        if (['formal trouser', 'formal shirt', 'dress shoe', 'loafer', 'blazer', 'suit', 'overcoat', 'belt', 'watch', 'tie'].includes(cand.category)) {
          score += 18
        } else if (['chino', 'Oxford shirt', 'knitwear'].includes(cand.category)) {
          score += 2
        } else if (['jean', 'short', 'casual trouser', 'low-top sneaker', 'casual shoe'].includes(cand.category)) {
          score -= 28
        }
      } else if (isFormalSection) {
        if (['chino', 'Oxford shirt', 'knit polo', 'polo', 'blazer', 'overshirt', 'knitwear', 'loafer', 'dress shoe'].includes(cand.category)) {
          score += 12
        } else if (cand.category === 'short' || cand.id === 'CAS-003') {
          score -= 22
        }
      } else if (isEthnicSection) {
        if (cand.id === 'SHO-005' || cand.id === 'SHO-002' || cand.id === 'SHO-006' || cand.id.startsWith('ETH-')) {
          score += 18
          if (!reasons.length) reasons.push('ethnic harmony')
        } else if (['SHO-007', 'CAS-005', 'SHO-003', 'GYM-004'].includes(cand.id)) {
          score -= 26
        }
      } else if (outfit.section === 'Dates & Nightlife') {
        if (
          ['knit polo', 'linen shirt', 'leather jacket', 'boot', 'loafer', 'low-top sneaker', 'camp-collar shirt'].includes(cand.category) ||
          cand.id === 'BOT-009' ||
          cand.id === 'BOT-006' ||
          cand.id === 'LAY-019'
        ) {
          score += 8
        }
        if (outfit.occasion.includes('Nightlife / DJ') && (cand.id === 'TOP-006' || cand.id === 'TOP-022' || cand.id === 'ACC-004')) {
          score -= 16
        }
      }

      // Close styling tie-break only for already owned garments
      const isOwned = statuses[cand.id] === 'owned'
      if (isOwned) score += 2

      const reason = reasons[0] ?? `${cand.colour} · ${cand.category}`
      return { item: cand, score, isOwned, reason }
    })
    .sort((a, b) => b.score - a.score || (a.isOwned === b.isOwned ? 0 : a.isOwned ? -1 : 1) || a.item.priority - b.item.priority)
}

export function weatherPill(tempBand: string): string {
  switch (tempBand) {
    case 'extreme':
      return '❄️ <5°C'
    case 'cold':
      return '🧥 5–15°C'
    case 'cool':
      return '🌤️ 15–22°C'
    case 'normal':
      return '☀️ 22–28°C'
    case 'summer':
      return '🔥 28–38°C'
    case 'rain':
      return '🌧️ Rain'
    default:
      return tempBand
  }
}

export function compactPieceName(name: string): string {
  return name
    .replace('Heavyweight crew-neck tee ', 'Tee ')
    .replace('cotton poplin shirt', 'poplin shirt')
    .replace('Button-down', 'OCBD')
    .replace('button-down', 'OCBD')
    .replace('tailored trouser', 'trouser')
    .replace('straight jean', 'jean')
    .replace('fine-gauge merino ', 'merino ')
    .replace('leather jacket (café racer)', 'leather jacket')
    .replace('cotton-linen ', '')
    .replace('quick-dry training ', '')
}
