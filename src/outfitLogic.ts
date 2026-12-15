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
  | 'navy'
  | 'indigo'
  | 'charcoal'
  | 'black'
  | 'grey'
  | 'stone'
  | 'beige'
  | 'brown'
  | 'olive'
  | 'red'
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
}

const LIGHT_TONES = new Set<ColourTone>(['white', 'ivory', 'light_blue', 'pink', 'stone', 'beige', 'grey'])
const DARK_TONES = new Set<ColourTone>(['navy', 'indigo', 'charcoal', 'black', 'brown'])

function itemTone(id: string): ColourTone {
  return CATEGORY_TONE_BY_ID[id] ?? 'grey'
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
  'LAY-018': 14, // Café racer leather jacket
  'LAY-019': 14, // Charcoal tailored wool overcoat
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
  'SHO-007': 9,  // Jordan 1 Low Bred
  'SHO-003': 7,  // White leather sneaker
  'ACC-003': 5,  // Steel watch
}

function pairContrastAndSynergy(topTone: ColourTone, botTone: ColourTone): number {
  let score = 0
  if ((LIGHT_TONES.has(topTone) && DARK_TONES.has(botTone)) || (DARK_TONES.has(topTone) && LIGHT_TONES.has(botTone))) {
    score += 14
  } else if (topTone === botTone && topTone !== 'black' && topTone !== 'ivory') {
    score -= 16
  } else if (topTone === 'beige' && botTone === 'stone') {
    score -= 10
  } else if (topTone === 'olive' && botTone === 'olive') {
    score -= 16
  } else if (topTone === 'red' && botTone === 'olive') {
    score -= 18
  } else {
    score += 5
  }

  // Proven high-appeal menswear pairings
  const key = `${topTone}+${botTone}`
  const eliteCombos = new Set([
    'white+charcoal',
    'white+navy',
    'white+olive',
    'white+indigo',
    'ivory+olive',
    'ivory+navy',
    'ivory+charcoal',
    'ivory+beige',
    'light_blue+charcoal',
    'light_blue+navy',
    'light_blue+stone',
    'light_blue+beige',
    'light_blue+grey',
    'navy+stone',
    'navy+grey',
    'navy+beige',
    'navy+ivory',
    'brown+stone',
    'brown+olive',
    'brown+navy',
    'olive+stone',
    'olive+navy',
    'olive+indigo',
    'olive+ivory',
    'red+black',
    'red+charcoal',
    'red+indigo',
    'beige+charcoal',
    'beige+navy',
    'beige+black',
    'beige+indigo',
    'charcoal+stone',
    'charcoal+mid_blue',
    'charcoal+black',
    'black+stone',
    'black+mid_blue',
    'pink+navy',
    'pink+charcoal',
    'pink+grey',
  ])
  if (eliteCombos.has(key)) score += 10
  return score
}

/**
 * Hidden descending attractiveness score (never exposed in the UI).
 * Combines colour harmony/contrast, silhouette & fabric craft, layering balance, and accessory cohesion.
 */
export function computeAttractivenessScore(
  outfit: OutfitRecord,
  effectiveItems: string[],
  itemMap: Map<string, CatalogueItem>
): number {
  let score = 40
  const topId = effectiveItems.find(id => getVisualSlot(id, effectiveItems) === 'Top')
  const botId = effectiveItems.find(id => getVisualSlot(id, effectiveItems) === 'Bottom')
  const shoeId = effectiveItems.find(id => getVisualSlot(id, effectiveItems) === 'Shoes')
  const layers = effectiveItems.filter(id => getVisualSlot(id, effectiveItems) === 'Layer')
  const accs = effectiveItems.filter(id => getVisualSlot(id, effectiveItems) === 'Acc')

  if (topId && botId) {
    score += pairContrastAndSynergy(itemTone(topId), itemTone(botId))
  } else if (layers.some(id => id === 'LAY-006' || id === 'LAY-008') && topId) {
    // Full suit pairs cleanly with crisp dress shirts
    score += 18
  }

  // Shoe & belt / focal colour alignment
  if (shoeId) {
    const sTone = itemTone(shoeId)
    if (sTone === 'brown' && accs.includes('ACC-002')) score += 9
    if (sTone === 'black' && accs.includes('ACC-001')) score += 9
    if (sTone === 'brown' && accs.includes('ACC-001')) score -= 12
    if (sTone === 'black' && accs.includes('ACC-002')) score -= 8
    if (shoeId === 'SHO-007') {
      const hasRedAnchor = effectiveItems.some(id => itemTone(id) === 'red')
      const hasNeutralDark = botId && (itemTone(botId) === 'black' || itemTone(botId) === 'indigo' || itemTone(botId) === 'charcoal')
      score += hasRedAnchor ? 10 : 4
      if (hasNeutralDark) score += 5
    }
  }

  // Avoid double-red or conflicting red/olive within layers + tops
  const tones = effectiveItems.map(itemTone)
  if (tones.filter(t => t === 'red').length >= 2 && !(effectiveItems.includes('SHO-007') && tones.filter(t => t === 'red').length === 2)) {
    score -= 15
  }

  // Craft & tailoring bonus (capped to prevent stack bloat)
  let craft = 0
  for (const id of effectiveItems) {
    craft += SIGNATURE_CRAFT_SCORE[id] ?? 0
  }
  score += Math.min(28, craft)

  // Occasion polish weighting
  if (outfit.section === 'Date Night & Social' || outfit.section === 'Formal & Work') score += 5
  if (outfit.occasion.includes('At Home / Loungewear')) score -= 14

  // Weather-appropriate layering precision
  if ((outfit.tempBand === 'extreme' || outfit.tempBand === 'cold') && layers.length >= 1) {
    score += Math.min(8, layers.length * 3)
  }

  // Versatile anchor items slight polish boost
  for (const id of effectiveItems) {
    const item = itemMap.get(id)
    if (item && item.priority === 1) score += 1.5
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
  if (id.startsWith('GYM-') && (category.includes('top') || id === 'GYM-001' || id === 'GYM-005' || id === 'GYM-006' || id === 'GYM-007')) {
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
    return outfit.tempBand === 'summer' || outfit.section === 'Smart Casual & Campus' || outfit.occasion.some(o => o.includes('Weekend'))
  }
  if (orig === 'bottom_short' && cand === 'bottom_trouser_jean') return true
  if (orig === 'bottom_trouser_jean' && cand === 'bottom_gym') {
    return outfit.section === 'Gym, Travel & Rest'
  }
  if ((orig === 'top_formal_smart' && cand === 'top_knit_sweat') || (orig === 'top_knit_sweat' && cand === 'top_formal_smart')) {
    return outfit.section !== 'Gym & Sports' && outfit.section !== 'Ethnic & Festive'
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
 * Ranks every compatible replacement garment from Best to Worst for replacing `targetId`
 * inside `outfit`, matching the colour palette, weather, and formality of the remaining pieces.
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

  const isFormalSection = outfit.section === 'Formal & Work'
  const isEthnicSection = outfit.section === 'Ethnic & Festive'
  const isGymSection = outfit.section === 'Gym & Sports'

  const candidates = allItems.filter(cand => {
    if (cand.id === targetId || otherIds.includes(cand.id)) return false
    if (cand.id === 'CAS-004' && !outfit.occasion.includes('At Home / Loungewear')) return false
    const candFamily = swapFamilyOf(cand)
    if (!areFamiliesCompatible(origFamily, candFamily, outfit)) return false
    if (isEthnicSection && targetSlot === 'Top' && candFamily !== 'top_ethnic') return false
    if (isGymSection && cand.id.startsWith('BOT-')) return false
    if (!isGymSection && (candFamily === 'top_gym' || candFamily === 'bottom_gym') && targetFamilyIsNotGym(origFamily)) {
      return false
    }
    return true
  })

  function targetFamilyIsNotGym(f: SwapFamily) {
    return f !== 'top_gym' && f !== 'bottom_gym'
  }

  return candidates
    .map(cand => {
      let score = 50
      const reasons: string[] = []
      const cTone = itemTone(cand.id)

      // 1. Compatible link directly defined in catalogue
      if (target.compatible.includes(cand.id) || cand.compatible.includes(targetId)) {
        score += 12
      }
      if (cand.category === target.category) {
        score += 14
        reasons.push(cand.category)
      }

      // 2. Colour harmony against remaining outfit pieces
      if (targetSlot === 'Bottom' && otherTopId) {
        const harmony = pairContrastAndSynergy(itemTone(otherTopId), cTone)
        score += harmony * 1.4
        if (harmony >= 14) reasons.push('strong colour contrast')
      } else if (targetSlot === 'Top' && otherBotId) {
        const harmony = pairContrastAndSynergy(cTone, itemTone(otherBotId))
        score += harmony * 1.4
        if (harmony >= 14) reasons.push('strong colour balance')
      } else if (targetSlot === 'Shoes') {
        if (otherAccIds.includes('ACC-002') && cTone === 'brown') {
          score += 18
          reasons.push('matches brown belt')
        } else if (otherAccIds.includes('ACC-001') && cTone === 'black') {
          score += 18
          reasons.push('matches black belt')
        } else if (otherAccIds.includes('ACC-002') && cTone === 'black') {
          score -= 15
        } else if (otherAccIds.includes('ACC-001') && cTone === 'brown') {
          score -= 15
        }
        if (cand.id === 'SHO-003' && !isFormalSection) score += 8
        if (cand.id === 'SHO-007' && otherIds.some(id => itemTone(id) === 'red')) {
          score += 16
          reasons.push('echoes red accent')
        }
      } else if (targetSlot === 'Layer') {
        if (otherTopId && itemTone(otherTopId) === cTone) score -= 12
        else score += 8
      } else if (targetSlot === 'Acc' && otherShoeId) {
        if (itemTone(otherShoeId) === cTone) {
          score += 20
          reasons.push('matches footwear')
        }
      }

      // 3. Weather / temperature appropriateness
      if (outfit.tempBand === 'extreme' || outfit.tempBand === 'cold') {
        if (cand.season === 'winter') {
          score += 14
          reasons.push('winter weight')
        } else if (cand.season === 'summer_normal' || swapFamilyOf(cand) === 'bottom_short') {
          score -= 30
        }
      } else if (outfit.tempBand === 'summer') {
        if (cand.season === 'summer_normal' || cand.fabric.toLowerCase().includes('linen') || swapFamilyOf(cand) === 'bottom_short') {
          score += 14
          reasons.push('breathable fabric')
        } else if (cand.season === 'winter') {
          score -= 28
        }
      } else if (outfit.tempBand === 'rain') {
        if (cand.id.includes('LAY-005') || cand.id === 'BOT-010' || cand.id === 'BOT-011' || cand.id === 'SHO-004' || cand.id === 'CAS-005') {
          score += 12
        }
      }

      // 4. Formality / section fit
      if (isFormalSection) {
        if (['formal trouser', 'formal shirt', 'dress shoe', 'loafer', 'blazer', 'suit', 'overcoat', 'belt', 'watch', 'tie'].includes(cand.category)) {
          score += 18
        } else if (cand.category === 'chino' || cand.category === 'Oxford shirt' || cand.category === 'knitwear') {
          score += 4
        } else if (cand.category === 'jean' || cand.category === 'short' || cand.category === 'casual trouser' || cand.category === 'low-top sneaker') {
          score -= 26
        }
      } else if (outfit.section === 'Date Night & Social') {
        if (['knit polo', 'linen shirt', 'jean', 'chino', 'leather jacket', 'Chelsea boot', 'loafer', 'sneaker', 'low-top sneaker'].some(k => cand.category.toLowerCase().includes(k.toLowerCase()) || cand.name.toLowerCase().includes(k.toLowerCase()))) {
          score += 10
        }
      }

      // 5. Same-tone avoidance against other pieces
      const duplicateTone = otherIds.some(id => {
        const s = getVisualSlot(id, effectiveItems)
        return s !== 'Acc' && itemTone(id) === cTone && (cTone === 'red' || cTone === 'olive' || cTone === 'beige')
      })
      if (duplicateTone) score -= 18

      // Subtle tie-break for already-owned items only when styling match is close
      const isOwned = statuses[cand.id] === 'owned'
      if (isOwned) score += 2.5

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
