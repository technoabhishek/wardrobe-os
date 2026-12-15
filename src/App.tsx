import { useEffect, useMemo, useState, type ChangeEvent } from 'react'
import catalogueData from '../data/wardrobe-catalogue.json'
import outfitData from '../data/outfit-library.json'

type Item = (typeof catalogueData.items)[number]
type Status = 'owned' | 'missing' | 'partial' | 'not_interested'
type Screen = 'home' | 'wardrobe' | 'outfits' | 'buy'
type Readiness = 'all' | 'ready' | 'almost'
type TimeKey = 'any' | 'morning_day' | 'evening' | 'late_night'
type SeasonFilter = 'all' | 'everyday' | 'winter' | 'all_season' | 'summer_normal' | 'rainy'

const itemMap = new Map<string, Item>(catalogueData.items.map(item => [item.id, item]))
const fitProfiles = catalogueData.fit_profiles as Record<string, string>
const groupOrder = catalogueData.groups as string[]
const outfitSections = outfitData.sections as string[]

// Pre-seeded winter items explicitly confirmed as owned by the user
const STARTER_OWNED: Record<string, Status> = {
  'LAY-011': 'owned', // Garcia white -5°C puffer jacket
  'LAY-012': 'owned', // Monte Carlo red jacket (white accents)
  'LAY-013': 'owned', // Decathlon inner jacket (black)
  'LAY-014': 'owned', // Decathlon inner jacket (beige)
  'LAY-015': 'owned', // Thermal body warmer (inner)
  'LAY-016': 'owned', // Red round-neck sweater
  'LAY-017': 'owned', // Dark-beige high-neck sweater
  'SHO-007': 'owned', // Jordan 1 Low (Red & Black)
}

const FIT_SHORT_LABEL: Record<string, string> = {
  shirt_tailored: 'Tailored regular (5-8cm ease)',
  tee_regular: 'Regular clean shoulder',
  trouser_straight: 'Mid/high rise, straight taper',
  summer_relaxed: 'Relaxed straight drape',
  layer_clean: 'Exact shoulder, clean layer',
  shoe_secure: 'Secure heel & toe room',
}

function shortFit(fit: string) {
  if (FIT_SHORT_LABEL[fit]) return FIT_SHORT_LABEL[fit]
  return fit.split('.')[0]
}

const ITEM_HEX: Record<string, string> = {
  'TOP-001': '#f7f6f2',
  'TOP-002': '#b7cde2',
  'TOP-003': '#c4d6e8',
  'TOP-004': '#f3f2ed',
  'TOP-005': '#a9c3dd',
  'TOP-006': '#ede5d5',
  'TOP-007': '#69744d',
  'TOP-008': '#1f2d42',
  'TOP-009': '#f0ece1',
  'TOP-010': '#f2ede1',
  'TOP-011': '#2d3031',
  'TOP-012': '#383b3c',
  'TOP-013': '#f4d5d8',
  'TOP-014': '#e6eaf0',
  'TOP-015': '#6f879c',
  'TOP-016': '#5f6b43',
  'TOP-017': '#9fa2a4',
  'TOP-018': '#223148',
  'TOP-019': '#4b362b',
  'TOP-020': '#e8e0d0',
  'TOP-021': '#5e6844',
  'TOP-022': '#eae4d6',
  'BOT-001': '#3d4042',
  'BOT-002': '#1f2c40',
  'BOT-003': '#85888a',
  'BOT-004': '#cfc2ac',
  'BOT-005': '#636d47',
  'BOT-006': '#28364d',
  'BOT-007': '#d4c8b4',
  'BOT-008': '#24334a',
  'BOT-009': '#1d1f20',
  'BOT-010': '#223045',
  'BOT-011': '#d2c7b3',
  'BOT-012': '#223046',
  'BOT-013': '#99744d',
  'BOT-014': '#4a6a92',
  'LAY-001': '#1f2d42',
  'LAY-002': '#5d6742',
  'LAY-003': '#3f4244',
  'LAY-004': '#223045',
  'LAY-005': '#233248',
  'LAY-006': '#3c3f41',
  'LAY-007': '#223045',
  'LAY-008': '#212f45',
  'LAY-009': '#282a2c',
  'LAY-010': '#464f39',
  'LAY-011': '#ece8df',
  'LAY-012': '#bc2e32',
  'LAY-013': '#26282a',
  'LAY-014': '#c8b496',
  'LAY-015': '#44484e',
  'LAY-016': '#ac262c',
  'LAY-017': '#9a8062',
  'LAY-018': '#1c1e22',
  'LAY-019': '#383a3e',
  'LAY-020': '#223048',
  'SHO-001': '#1c1d1e',
  'SHO-002': '#4c3224',
  'SHO-003': '#f6f5f0',
  'SHO-004': '#1e1f21',
  'SHO-005': '#b57b4a',
  'SHO-006': '#543728',
  'SHO-007': '#b8262a',
  'ETH-001': '#f4efe2',
  'ETH-002': '#f3eee0',
  'ETH-003': '#263952',
  'ETH-004': '#23344c',
  'ETH-005': '#7c8767',
  'ETH-006': '#cbbba1',
  'GYM-001': '#222426',
  'GYM-002': '#1e2022',
  'GYM-003': '#3b3e40',
  'GYM-004': '#303235',
  'GYM-005': '#202e44',
  'GYM-006': '#9da0a3',
  'GYM-007': '#5b6543',
  'GYM-008': '#1f2d42',
  'GYM-009': '#4a4d50',
  'GYM-010': '#252729',
  'ACC-001': '#1b1c1d',
  'ACC-002': '#553828',
  'ACC-003': '#c4c7ca',
  'ACC-004': '#223149',
  'CAS-001': '#a7aaac',
  'CAS-002': '#4f5d70',
  'CAS-003': '#4d5052',
  'CAS-004': '#8e949a',
  'CAS-005': '#d6d4ce',
  'CAS-006': '#233148',
  'CAS-007': '#3e4044',
  'CAS-008': '#26344a',
}

function itemSlot(id: string, allItems: string[]): 'Top' | 'Bottom' | 'Shoes' | 'Layer' | 'Acc' {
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

const statusLabel: Record<Status, string> = {
  owned: 'Owned',
  missing: 'Missing',
  partial: 'Partly owned',
  not_interested: 'Not interested',
}

const shortStatus: Record<Status, string> = {
  owned: 'Owned',
  missing: 'Need',
  partial: 'Partly',
  not_interested: 'Skipped',
}

const seasonLabel: Record<string, string> = {
  winter: 'Winter priority',
  all_season: 'Core basic',
  summer_normal: 'Summer & normal',
  rainy: 'Rainy (low need)',
}

function loadInitialStatuses(): Record<string, Status> {
  try {
    const raw = localStorage.getItem('wardrobe-statuses')
    if (!raw) return { ...STARTER_OWNED }
    const saved = JSON.parse(raw) as Record<string, Status>
    return { ...STARTER_OWNED, ...saved }
  } catch {
    return { ...STARTER_OWNED }
  }
}

function title(value: string) {
  return value.replaceAll('_', ' ').replace(/\b\w/g, c => c.toUpperCase())
}

function itemImage(item: Item) {
  return `./images/items/${item.id}.webp`
}

function fitDescription(fitKey: string) {
  return fitProfiles[fitKey] ?? fitKey
}

function weatherMatches(tempBand: string, filter: string) {
  if (filter === 'any') return true
  return tempBand === filter
}

type TopColourKey =
  | 'any'
  | 'white'
  | 'light_blue'
  | 'navy'
  | 'charcoal_black'
  | 'grey'
  | 'olive'
  | 'red'
  | 'beige'
  | 'pink'
  | 'brown'

const TOP_COLOUR_OPTIONS: [TopColourKey, string][] = [
  ['any', 'Any top colour'],
  ['white', 'White / Ecru / Ivory'],
  ['light_blue', 'Light Blue / Dusty Blue'],
  ['navy', 'Navy'],
  ['charcoal_black', 'Charcoal / Black'],
  ['grey', 'Heather Grey'],
  ['olive', 'Olive'],
  ['red', 'Red'],
  ['beige', 'Dark Beige / Camel'],
  ['pink', 'Pale Pink'],
  ['brown', 'Espresso / Dark Brown'],
]

const TOP_COLOUR_GUIDE: Record<
  Exclude<TopColourKey, 'any'>,
  {
    label: string
    bottoms: { name: string; hex: string }[]
    accessories: { name: string; hex: string }[]
    avoid: string
  }
> = {
  white: {
    label: 'White / Ecru / Ivory',
    bottoms: [
      { name: 'Charcoal', hex: '#3d4042' },
      { name: 'Navy', hex: '#1f2c40' },
      { name: 'Dark Indigo', hex: '#28364d' },
      { name: 'Mid Blue', hex: '#4a6a92' },
      { name: 'Olive', hex: '#636d47' },
      { name: 'Stone', hex: '#cfc2ac' },
      { name: 'Black', hex: '#1d1f20' },
    ],
    accessories: [
      { name: 'Dark-Brown Loafer/Derby + Brown Belt', hex: '#4c3224' },
      { name: 'White Sneaker', hex: '#f6f5f0' },
      { name: 'Black Derby + Black Belt', hex: '#1c1d1e' },
      { name: 'Jordan 1 Low Bred', hex: '#b8262a' },
    ],
    avoid: 'Pure white bottoms (creates a sterile all-white uniform unless ethnic ivory-on-ivory).',
  },
  light_blue: {
    label: 'Light Blue / Dusty Blue',
    bottoms: [
      { name: 'Charcoal', hex: '#3d4042' },
      { name: 'Navy', hex: '#1f2c40' },
      { name: 'Mid Grey', hex: '#85888a' },
      { name: 'Stone', hex: '#cfc2ac' },
      { name: 'Tobacco', hex: '#99744d' },
      { name: 'Olive', hex: '#636d47' },
    ],
    accessories: [
      { name: 'Dark-Brown Loafer/Derby + Brown Belt', hex: '#4c3224' },
      { name: 'Steel Watch', hex: '#c4c7ca' },
      { name: 'White Sneaker', hex: '#f6f5f0' },
    ],
    avoid: 'Bright royal-blue trousers or clashing orange-tan leather.',
  },
  navy: {
    label: 'Navy',
    bottoms: [
      { name: 'Stone', hex: '#cfc2ac' },
      { name: 'Tobacco', hex: '#99744d' },
      { name: 'Mid Grey', hex: '#85888a' },
      { name: 'Charcoal', hex: '#3d4042' },
      { name: 'Olive', hex: '#636d47' },
      { name: 'Black Jeans', hex: '#1d1f20' },
      { name: 'Ivory (Ethnic)', hex: '#f3eee0' },
    ],
    accessories: [
      { name: 'Dark-Brown Loafer + Brown Belt', hex: '#4c3224' },
      { name: 'White Sneaker', hex: '#f6f5f0' },
      { name: 'Chelsea Boot', hex: '#1e1f21' },
    ],
    avoid: 'Identical-shade navy bottoms unless fabrics differ (e.g., knit polo + wool trouser).',
  },
  charcoal_black: {
    label: 'Charcoal / Black',
    bottoms: [
      { name: 'Black Jeans', hex: '#1d1f20' },
      { name: 'Charcoal', hex: '#3d4042' },
      { name: 'Mid Blue Jeans', hex: '#4a6a92' },
      { name: 'Dark Indigo', hex: '#28364d' },
      { name: 'Stone', hex: '#cfc2ac' },
      { name: 'Olive', hex: '#636d47' },
    ],
    accessories: [
      { name: 'Chelsea Boot + Black Belt', hex: '#1e1f21' },
      { name: 'Jordan 1 Low Bred', hex: '#b8262a' },
      { name: 'White Sneaker', hex: '#f6f5f0' },
    ],
    avoid: 'Tan/orange leather belts or pale warm-brown dress shoes with all-black outfits.',
  },
  grey: {
    label: 'Heather Grey',
    bottoms: [
      { name: 'Black Jeans', hex: '#1d1f20' },
      { name: 'Dark Indigo', hex: '#28364d' },
      { name: 'Mid Blue Jeans', hex: '#4a6a92' },
      { name: 'Navy', hex: '#1f2c40' },
      { name: 'Olive', hex: '#636d47' },
      { name: 'Charcoal', hex: '#3d4042' },
    ],
    accessories: [
      { name: 'White Sneaker', hex: '#f6f5f0' },
      { name: 'Walking Sneaker', hex: '#d6d4ce' },
      { name: 'Jordan 1 Low Bred', hex: '#b8262a' },
    ],
    avoid: 'Exact same-shade heather-grey trousers (looks like a matched tracksuit).',
  },
  olive: {
    label: 'Olive',
    bottoms: [
      { name: 'Stone', hex: '#cfc2ac' },
      { name: 'Navy', hex: '#1f2c40' },
      { name: 'Dark Indigo', hex: '#28364d' },
      { name: 'Mid Blue Jeans', hex: '#4a6a92' },
      { name: 'Black', hex: '#1d1f20' },
      { name: 'Tobacco', hex: '#99744d' },
      { name: 'Ivory (Ethnic)', hex: '#f3eee0' },
    ],
    accessories: [
      { name: 'Dark-Brown Loafer + Brown Belt', hex: '#4c3224' },
      { name: 'White Sneaker', hex: '#f6f5f0' },
      { name: 'Tan Jutti (Ethnic)', hex: '#b57b4a' },
    ],
    avoid: 'Matching olive chinos with an olive shirt (keep contrast between top and bottom).',
  },
  red: {
    label: 'Red',
    bottoms: [
      { name: 'Black Jeans', hex: '#1d1f20' },
      { name: 'Charcoal', hex: '#3d4042' },
      { name: 'Dark Indigo', hex: '#28364d' },
      { name: 'Mid Blue Jeans', hex: '#4a6a92' },
      { name: 'Navy', hex: '#1f2c40' },
      { name: 'Stone', hex: '#cfc2ac' },
    ],
    accessories: [
      { name: 'Jordan 1 Low Bred', hex: '#b8262a' },
      { name: 'White Sneaker', hex: '#f6f5f0' },
      { name: 'Black Chelsea / Belt', hex: '#1e1f21' },
      { name: 'Brown Derby + Brown Belt', hex: '#543728' },
    ],
    avoid: 'Olive green bottoms (Christmas clash) or pairing red sweater + red jacket together.',
  },
  beige: {
    label: 'Dark Beige / Camel',
    bottoms: [
      { name: 'Charcoal', hex: '#3d4042' },
      { name: 'Navy', hex: '#1f2c40' },
      { name: 'Dark Indigo', hex: '#28364d' },
      { name: 'Mid Blue Jeans', hex: '#4a6a92' },
      { name: 'Black Jeans', hex: '#1d1f20' },
      { name: 'Olive', hex: '#636d47' },
    ],
    accessories: [
      { name: 'Dark-Brown Loafer/Derby + Brown Belt', hex: '#4c3224' },
      { name: 'Chelsea Boot', hex: '#1e1f21' },
      { name: 'Jordan 1 Low Bred', hex: '#b8262a' },
    ],
    avoid: 'Exact-tone beige/stone chinos when wearing a beige sweater without a dark jacket.',
  },
  pink: {
    label: 'Pale Pink',
    bottoms: [
      { name: 'Navy', hex: '#1f2c40' },
      { name: 'Charcoal', hex: '#3d4042' },
      { name: 'Mid Grey', hex: '#85888a' },
      { name: 'Stone', hex: '#cfc2ac' },
    ],
    accessories: [
      { name: 'Dark-Brown Loafer/Derby + Brown Belt', hex: '#4c3224' },
      { name: 'Black Derby + Black Belt', hex: '#1c1d1e' },
      { name: 'Steel Watch', hex: '#c4c7ca' },
    ],
    avoid: 'Olive or bright red bottoms.',
  },
  brown: {
    label: 'Espresso / Dark Brown',
    bottoms: [
      { name: 'Stone', hex: '#cfc2ac' },
      { name: 'Navy', hex: '#1f2c40' },
      { name: 'Charcoal', hex: '#3d4042' },
      { name: 'Olive', hex: '#636d47' },
      { name: 'Tobacco', hex: '#99744d' },
    ],
    accessories: [
      { name: 'Dark-Brown Loafer + Brown Belt', hex: '#4c3224' },
      { name: 'White Sneaker', hex: '#f6f5f0' },
      { name: 'Steel Watch', hex: '#c4c7ca' },
    ],
    avoid: 'Stark black formal belts if pairing with brown loafers.',
  },
}

const ITEM_TOP_COLOUR: Record<string, TopColourKey> = {
  'TOP-001': 'white',
  'TOP-002': 'light_blue',
  'TOP-003': 'light_blue',
  'TOP-004': 'white',
  'TOP-005': 'light_blue',
  'TOP-006': 'white',
  'TOP-007': 'olive',
  'TOP-008': 'navy',
  'TOP-009': 'white',
  'TOP-010': 'white',
  'TOP-011': 'charcoal_black',
  'TOP-012': 'charcoal_black',
  'TOP-013': 'pink',
  'TOP-014': 'white',
  'TOP-015': 'light_blue',
  'TOP-016': 'olive',
  'TOP-017': 'grey',
  'TOP-018': 'navy',
  'TOP-019': 'brown',
  'TOP-020': 'white',
  'TOP-021': 'olive',
  'TOP-022': 'white',
  'CAS-001': 'grey',
  'CAS-002': 'navy',
  'CAS-004': 'grey',
  'CAS-006': 'navy',
  'CAS-007': 'charcoal_black',
  'ETH-001': 'white',
  'ETH-003': 'navy',
  'ETH-005': 'olive',
  'GYM-001': 'charcoal_black',
  'GYM-005': 'navy',
  'GYM-006': 'grey',
  'GYM-007': 'olive',
  'LAY-003': 'charcoal_black',
  'LAY-004': 'navy',
  'LAY-007': 'navy',
  'LAY-012': 'red',
  'LAY-014': 'beige',
  'LAY-016': 'red',
  'LAY-017': 'beige',
}

function topColourMatches(items: string[], filter: TopColourKey) {
  if (filter === 'any') return true
  return items.some(id => ITEM_TOP_COLOUR[id] === filter)
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('home')
  const [statuses, setStatuses] = useState<Record<string, Status>>(loadInitialStatuses)
  const [query, setQuery] = useState('')
  const [selectedGroup, setSelectedGroup] = useState('all')
  const [statusFilter, setStatusFilter] = useState<'all' | Status>('all')
  const [outfitSection, setOutfitSection] = useState('all')
  const [occasion, setOccasion] = useState('any')
  const [weather, setWeather] = useState('any')
  const [timeOfDay, setTimeOfDay] = useState<TimeKey>('any')
  const [topColour, setTopColour] = useState<TopColourKey>('any')
  const [selectedId, setSelectedId] = useState('all')
  const [readiness, setReadiness] = useState<Readiness>('all')
  const [buyGroup, setBuyGroup] = useState('all')
  const [buySeason, setBuySeason] = useState<SeasonFilter>('all')
  const [showMoreFilters, setShowMoreFilters] = useState(false)
  const [inspectItem, setInspectItem] = useState<Item | null>(null)
  const [showProfile, setShowProfile] = useState(false)
  const [importText, setImportText] = useState('')
  const [syncNote, setSyncNote] = useState('')

  useEffect(() => {
    try {
      localStorage.setItem('wardrobe-statuses', JSON.stringify(statuses))
    } catch {
      // Ignore storage quota errors
    }
  }, [statuses])

  useEffect(() => {
    if (navigator.storage?.persist) {
      navigator.storage.persist().catch(() => {})
    }
  }, [])

  const isOwned = (id: string) => statuses[id] === 'owned'
  const statusOf = (id: string): Status => statuses[id] ?? 'missing'
  const mark = (id: string, status: Status) => setStatuses(current => ({ ...current, [id]: status }))
  const toggleOwned = (id: string) => mark(id, isOwned(id) ? 'missing' : 'owned')

  const ownedItems = useMemo(() => catalogueData.items.filter(item => statusOf(item.id) === 'owned'), [statuses])
  const owned = ownedItems.length
  const partialCount = catalogueData.items.filter(item => statusOf(item.id) === 'partial').length
  const missingCount = catalogueData.items.filter(item => statusOf(item.id) === 'missing').length

  const allOccasions = useMemo(
    () => Array.from(new Set(outfitData.outfits.flatMap(outfit => outfit.occasion))).sort(),
    []
  )

  const visibleItems = useMemo(
    () =>
      catalogueData.items.filter(
        item =>
          `${item.id} ${item.name} ${item.category} ${item.colour} ${item.fabric} ${item.fit} ${item.group} ${item.occasions.join(' ')}`
            .toLowerCase()
            .includes(query.toLowerCase()) &&
          (selectedGroup === 'all' || item.group === selectedGroup) &&
          (statusFilter === 'all' || statusOf(item.id) === statusFilter)
      ),
    [query, selectedGroup, statusFilter, statuses]
  )

  const groupedVisibleItems = useMemo(() => {
    const groups: { name: string; items: Item[]; ownedCount: number }[] = []
    for (const gName of groupOrder) {
      const items = visibleItems.filter(i => i.group === gName)
      if (items.length > 0) {
        const totalInGroup = catalogueData.items.filter(i => i.group === gName)
        const ownedInGroup = totalInGroup.filter(i => isOwned(i.id)).length
        groups.push({ name: gName, items, ownedCount: ownedInGroup })
      }
    }
    return groups
  }, [visibleItems, statuses])

  const baseOutfits = useMemo(
    () =>
      outfitData.outfits
        .filter(
          outfit =>
            (outfitSection === 'all' || outfit.section === outfitSection) &&
            (occasion === 'any' || outfit.occasion.includes(occasion)) &&
            weatherMatches(outfit.tempBand, weather) &&
            (timeOfDay === 'any' || outfit.time.includes(timeOfDay)) &&
            topColourMatches(outfit.items, topColour) &&
            (selectedId === 'all' || outfit.items.includes(selectedId))
        )
        .map(outfit => {
          const missing = outfit.items.filter(id => !isOwned(id))
          const substitutions = missing
            .map(missingId => {
              const missingItem = itemMap.get(missingId)
              if (!missingItem) return null
              const ownedAlt = catalogueData.items.find(
                cand =>
                  cand.id !== missingId &&
                  isOwned(cand.id) &&
                  (cand.category === missingItem.category || missingItem.compatible.includes(cand.id))
              )
              return ownedAlt ? `${missingItem.name} → ${ownedAlt.name}` : null
            })
            .filter((entry): entry is string => Boolean(entry))

          return {
            outfit,
            missing,
            substitutions,
            availability: Math.round(((outfit.items.length - missing.length) / outfit.items.length) * 100),
          }
        })
        .sort((a, b) => b.availability - a.availability),
    [outfitSection, occasion, weather, timeOfDay, topColour, selectedId, statuses]
  )

  const readyCount = useMemo(() => baseOutfits.filter(entry => entry.missing.length === 0).length, [baseOutfits])
  const almostCount = useMemo(() => baseOutfits.filter(entry => entry.missing.length === 1).length, [baseOutfits])

  const outfitResults = useMemo(() => {
    if (readiness === 'ready') return baseOutfits.filter(entry => entry.missing.length === 0)
    if (readiness === 'almost') return baseOutfits.filter(entry => entry.missing.length === 1)
    return baseOutfits
  }, [baseOutfits, readiness])

  const priorities = useMemo(
    () =>
      catalogueData.items
        .filter(
          item =>
            !isOwned(item.id) &&
            statuses[item.id] !== 'not_interested' &&
            (buyGroup === 'all' || item.group === buyGroup) &&
            (buySeason === 'all' ||
              (buySeason === 'everyday' ? Boolean(item.everyday) : item.season === buySeason))
        )
        .map(item => {
          const outfits = outfitData.outfits.filter(outfit => outfit.items.includes(item.id))
          const completes = outfits.filter(outfit => outfit.items.filter(id => !isOwned(id)).length === 1).length
          const seasonBonus =
            item.season === 'winter'
              ? 45
              : item.season === 'all_season'
              ? 35
              : item.season === 'summer_normal'
              ? 30
              : -45
          const everydayBonus = item.everyday ? 35 : 0
          return {
            item,
            coverage: outfits.length,
            completes,
            score: completes * 120 + outfits.length * 12 - item.priority * 8 + seasonBonus + everydayBonus,
          }
        })
        .sort((a, b) => b.score - a.score || b.coverage - a.coverage || a.item.priority - b.item.priority),
    [statuses, buyGroup, buySeason]
  )

  const buildBackupPayload = () => JSON.stringify({ statuses, exportedAt: new Date().toISOString() }, null, 2)

  const handleExportCopy = async () => {
    const payload = buildBackupPayload()
    try {
      await navigator.clipboard.writeText(payload)
      setSyncNote('Backup JSON copied to clipboard.')
    } catch {
      setImportText(payload)
      setSyncNote('Backup JSON placed in the box below.')
    }
  }

  const handleDownloadBackup = () => {
    const blob = new Blob([buildBackupPayload()], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `wardrobe-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    setSyncNote('Backup file downloaded.')
  }

  const applyBackupJson = (raw: string) => {
    try {
      const parsed = JSON.parse(raw)
      const next = parsed.statuses ?? parsed
      if (next && typeof next === 'object') {
        setStatuses(next)
        setSyncNote('Wardrobe statuses restored and saved privately on this device.')
        setImportText('')
      } else {
        setSyncNote('Invalid backup format.')
      }
    } catch {
      setSyncNote('Invalid JSON backup.')
    }
  }

  const handleFileUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    file.text().then(applyBackupJson)
  }

  return (
    <main className="app-shell">
      <header>
        <div className="brand">
          <span>W</span>
          <div>
            <p>PERSONAL SYSTEM</p>
            <h1>Wardrobe OS</h1>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            type="button"
            className="save-pill"
            onClick={() => {
              setStatusFilter('owned')
              setSelectedGroup('all')
              setQuery('')
              setScreen('wardrobe')
            }}
            title="Jump to all clothes you already own"
          >
            <span className="save-dot" />
            My Owned ({owned})
          </button>
          <button className="avatar" aria-label="Wardrobe settings and backup" onClick={() => setShowProfile(true)}>
            A
          </button>
        </div>
      </header>

      {screen === 'home' && (
        <section className="screen">
          <div className="hero">
            <p className="eyebrow">DAILY WARDROBE</p>
            <h2>Dress like you planned it.</h2>
            <p>
              {owned} items marked owned across {outfitData.outfits.length} outfits. Tap any garment to mark owned or
              inspect its fit.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, position: 'relative', zIndex: 1 }}>
              <button onClick={() => setScreen('wardrobe')}>
                1. Mark what you own <span>→</span>
              </button>
              <button
                onClick={() => setScreen('outfits')}
                style={{
                  background: 'rgba(229,231,203,0.16)',
                  color: '#f7f5ec',
                  border: '1px solid rgba(229,231,203,0.35)',
                }}
              >
                2. See {outfitData.outfits.length} outfits
              </button>
            </div>
          </div>

          <div className="metric-grid">
            <article>
              <strong>{owned}</strong>
              <span>items owned</span>
            </article>
            <article>
              <strong>{readyCount}</strong>
              <span>ready outfits</span>
            </article>
            <article>
              <strong>{outfitData.outfits.length}</strong>
              <span>total outfits</span>
            </article>
          </div>

          <section className="panel">
            <div className="section-title">
              <div>
                <p className="eyebrow">YOUR CLOSET ({owned} OWNED)</p>
                <h3>Clothes you already own</h3>
              </div>
              <button
                className="text-button"
                onClick={() => {
                  setStatusFilter('owned')
                  setSelectedGroup('all')
                  setQuery('')
                  setScreen('wardrobe')
                }}
              >
                Manage owned
              </button>
            </div>
            <div className="owned-shelf-row">
              {ownedItems.map(item => (
                <button
                  type="button"
                  key={item.id}
                  className="owned-shelf-pill"
                  onClick={() => setInspectItem(item)}
                >
                  <img src={itemImage(item)} alt={item.name} loading="lazy" />
                  <span>{item.name.split(' ').slice(0, 2).join(' ')}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="panel">
            <div className="section-title">
              <div>
                <p className="eyebrow">BUY MODE · WINTER → SUMMER → RAINY</p>
                <h3>Highest-versatility next buys</h3>
              </div>
              <button className="text-button" onClick={() => setScreen('buy')}>
                Open
              </button>
            </div>
            <div className="purchase-list">
              {priorities.slice(0, 4).map(({ item, coverage, completes }) => (
                <div key={item.id} onClick={() => setInspectItem(item)}>
                  <img className="purchase-thumb" src={itemImage(item)} alt={item.name} loading="lazy" />
                  <div>
                    <strong>{item.name}</strong>
                    <small>
                      {seasonLabel[item.season]} · unlocks {coverage} outfits
                      {completes ? ` · completes ${completes}` : ''} · ₹{item.price}
                    </small>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </section>
      )}

      {screen === 'wardrobe' && (
        <section className="screen">
          <div className="page-head">
            <p className="eyebrow">VISUAL WARDROBE · {catalogueData.items.length} ITEMS</p>
            <h2>Mark everything you own.</h2>
          </div>

          {ownedItems.length > 0 && (
            <div className="owned-shelf">
              <div className="section-title" style={{ marginBottom: 4 }}>
                <span className="eyebrow">MY OWNED CLOTHES ({ownedItems.length})</span>
                <button
                  type="button"
                  className="text-button"
                  onClick={() => {
                    setStatusFilter(statusFilter === 'owned' ? 'all' : 'owned')
                    setSelectedGroup('all')
                  }}
                >
                  {statusFilter === 'owned' ? 'Show all' : 'Filter owned'}
                </button>
              </div>
              <div className="owned-shelf-row">
                {ownedItems.map(item => (
                  <button
                    type="button"
                    key={item.id}
                    className="owned-shelf-pill"
                    onClick={() => setInspectItem(item)}
                  >
                    <img src={itemImage(item)} alt={item.name} loading="lazy" />
                    <span>{item.name.split(' ').slice(0, 2).join(' ')}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <input
            className="search"
            style={{ marginTop: 12 }}
            value={query}
            onChange={event => setQuery(event.target.value)}
            placeholder="Search shirts, fits, sweaters, puffers, gym tees..."
          />

          <div className="chips" style={{ paddingBottom: 4 }}>
            {(
              [
                ['all', `All (${catalogueData.items.length})`],
                ['owned', `My Owned (${owned})`],
                ['partial', `Partly (${partialCount})`],
                ['missing', `Still Need (${missingCount})`],
              ] as ['all' | Status, string][]
            ).map(([val, label]) => (
              <button
                key={val}
                className={statusFilter === val ? 'active' : ''}
                onClick={() => {
                  setStatusFilter(val)
                  if (val === 'owned') setSelectedGroup('all')
                }}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="chips" style={{ paddingTop: 4 }}>
            <button className={selectedGroup === 'all' ? 'active' : ''} onClick={() => setSelectedGroup('all')}>
              All sections
            </button>
            {groupOrder.map(g => (
              <button className={selectedGroup === g ? 'active' : ''} onClick={() => setSelectedGroup(g)} key={g}>
                {g}
              </button>
            ))}
          </div>

          {groupedVisibleItems.length > 0 ? (
            groupedVisibleItems.map(group => (
              <div className="group-section" key={group.name}>
                <div className="group-header">
                  <h3>{group.name}</h3>
                  <span>
                    {group.ownedCount}/{catalogueData.items.filter(i => i.group === group.name).length} owned
                  </span>
                </div>
                <div className="catalogue-grid">
                  {group.items.map(item => {
                    const st = statusOf(item.id)
                    return (
                      <article className="item-card" key={item.id}>
                        <div className="item-photo" onClick={() => setInspectItem(item)}>
                          <img src={itemImage(item)} alt={item.name} loading="lazy" />
                          <span className="item-badge-id">{item.id}</span>
                          <span className={`item-badge-status status-${st}`}>{shortStatus[st]}</span>
                        </div>
                        <div className="item-copy">
                          <p style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                            <span
                              className="palette-swatch"
                              style={{
                                backgroundColor: ITEM_HEX[item.id] ?? '#c7c3b3',
                                width: 10,
                                height: 10,
                                flexBasis: 10,
                              }}
                            />
                            {item.colour}
                          </p>
                          <h3>{item.name}</h3>
                          <small>{item.fabric}</small>
                          <span className="fit-line">Fit: {shortFit(item.fit)}</span>
                          <div className="item-bottom">
                            <span>{item.price === 'Owned' ? 'Owned' : `₹${item.price}`}</span>
                            <button
                              type="button"
                              className={`quick-own-btn ${st === 'owned' ? 'is-owned' : ''}`}
                              onClick={() => toggleOwned(item.id)}
                            >
                              {st === 'owned' ? '✓ Owned' : '+ Owned'}
                            </button>
                          </div>
                        </div>
                      </article>
                    )
                  })}
                </div>
              </div>
            ))
          ) : (
            <div className="empty" style={{ marginTop: 12 }}>
              <p>No items match this filter combination.</p>
              <button
                className="secondary-action"
                onClick={() => {
                  setStatusFilter('all')
                  setSelectedGroup('all')
                  setQuery('')
                }}
              >
                Show all {catalogueData.items.length} items
              </button>
            </div>
          )}
        </section>
      )}

      {screen === 'outfits' && (
        <section className="screen">
          <div className="outfits-head">
            <div>
              <p className="eyebrow">OUTFITS · {outfitResults.length} SHOWN</p>
              <h2>Pick &amp; swipe.</h2>
            </div>
            <button
              type="button"
              className={`filter-toggle-btn ${showMoreFilters || timeOfDay !== 'any' || selectedId !== 'all' ? 'active' : ''}`}
              onClick={() => setShowMoreFilters(v => !v)}
            >
              {showMoreFilters ? 'Hide filters ▴' : 'More filters ▾'}
            </button>
          </div>

          <div className="chips" style={{ paddingTop: 0, paddingBottom: 8 }}>
            <button className={outfitSection === 'all' ? 'active' : ''} onClick={() => setOutfitSection('all')}>
              All ({outfitData.outfits.length})
            </button>
            {outfitSections.map(sec => (
              <button
                key={sec}
                className={outfitSection === sec ? 'active' : ''}
                onClick={() => setOutfitSection(sec)}
              >
                {sec}
              </button>
            ))}
          </div>

          <div className="quick-filters">
            <select aria-label="Occasion" value={occasion} onChange={event => setOccasion(event.target.value)}>
              <option value="any">Occasion: All</option>
              {allOccasions.map(value => (
                <option value={value} key={value}>
                  {value}
                </option>
              ))}
            </select>

            <select aria-label="Weather" value={weather} onChange={event => setWeather(event.target.value)}>
              <option value="any">Temp: All</option>
              <option value="extreme">Extreme (&lt;5°C)</option>
              <option value="cold">Cold (5–15°C)</option>
              <option value="cool">Cool (15–22°C)</option>
              <option value="normal">Normal (22–28°C)</option>
              <option value="summer">Summer (28–38°C)</option>
              <option value="rain">Rainy</option>
            </select>

            <select
              aria-label="Primary top colour"
              value={topColour}
              onChange={event => setTopColour(event.target.value as TopColourKey)}
            >
              {TOP_COLOUR_OPTIONS.map(([val, label]) => (
                <option value={val} key={val}>
                  {val === 'any' ? 'Top: Any' : label}
                </option>
              ))}
            </select>
          </div>

          {showMoreFilters && (
            <div className="extra-filters">
              <label>
                Time of day
                <select value={timeOfDay} onChange={event => setTimeOfDay(event.target.value as TimeKey)}>
                  <option value="any">Any time</option>
                  <option value="morning_day">Morning / Daytime</option>
                  <option value="evening">Evening / Dinner</option>
                  <option value="late_night">Late Night</option>
                </select>
              </label>

              <label>
                Build around item
                <select value={selectedId} onChange={event => setSelectedId(event.target.value)}>
                  <option value="all">Any garment</option>
                  {catalogueData.items.map(item => (
                    <option value={item.id} key={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          )}

          <div className="readiness-row">
            <div className="readiness-pills">
              <button className={readiness === 'all' ? 'active' : ''} onClick={() => setReadiness('all')}>
                All ({baseOutfits.length})
              </button>
              <button className={readiness === 'ready' ? 'active' : ''} onClick={() => setReadiness('ready')}>
                Ready now ({readyCount})
              </button>
              <button className={readiness === 'almost' ? 'active' : ''} onClick={() => setReadiness('almost')}>
                1 away ({almostCount})
              </button>
            </div>
            {(outfitSection !== 'all' ||
              occasion !== 'any' ||
              weather !== 'any' ||
              timeOfDay !== 'any' ||
              topColour !== 'any' ||
              selectedId !== 'all' ||
              readiness !== 'all') && (
              <button
                type="button"
                className="text-button"
                onClick={() => {
                  setOutfitSection('all')
                  setOccasion('any')
                  setWeather('any')
                  setTimeOfDay('any')
                  setTopColour('any')
                  setSelectedId('all')
                  setReadiness('all')
                }}
              >
                Reset
              </button>
            )}
          </div>

          {topColour !== 'any' && (
            <div className="colour-guide-card">
              <span className="eyebrow">BEST MATCHES FOR {TOP_COLOUR_GUIDE[topColour].label.toUpperCase()}</span>
              <div className="colour-guide-row">
                <b>Bottoms:</b>
                {TOP_COLOUR_GUIDE[topColour].bottoms.map(b => (
                  <span key={b.name} className="palette-chip">
                    <span className="palette-swatch" style={{ backgroundColor: b.hex }} />
                    {b.name}
                  </span>
                ))}
              </div>
              <div className="colour-guide-row">
                <b>Shoes/Acc:</b>
                {TOP_COLOUR_GUIDE[topColour].accessories.map(a => (
                  <span key={a.name} className="palette-chip">
                    <span className="palette-swatch" style={{ backgroundColor: a.hex }} />
                    {a.name}
                  </span>
                ))}
              </div>
              <p className="muted" style={{ marginTop: 6, fontSize: 11 }}>
                <b>Avoid:</b> {TOP_COLOUR_GUIDE[topColour].avoid}
              </p>
            </div>
          )}

          <div className="outfit-results">
            {outfitResults.length ? (
              outfitResults.map(({ outfit, availability, missing, substitutions }) => {
                const paletteSummary = outfit.items
                  .slice(0, 4)
                  .map(id => itemMap.get(id)?.colour.split('/')[0].trim())
                  .filter(Boolean)
                  .join(' · ')
                return (
                  <article className="outfit-card-clean" key={outfit.id}>
                    <div className="outfit-top">
                      <span>
                        {outfit.id} · {outfit.weather}
                      </span>
                      <span className={`outfit-avail-pill ${availability === 100 ? 'is-ready' : ''}`}>
                        {availability === 100 ? 'Ready · 100%' : `${availability}% owned`}
                      </span>
                    </div>
                    <h3>{outfit.name}</h3>

                    <div className="palette-bar-wrap" aria-label="Outfit colour palette">
                      <div className="palette-bar">
                        {outfit.items.map((id, idx) => (
                          <span
                            key={`${id}-${idx}`}
                            className={`palette-seg ${idx === 0 ? 'is-top' : ''}`}
                            style={{ backgroundColor: ITEM_HEX[id] ?? '#c7c3b3' }}
                            title={`${itemSlot(id, outfit.items)}: ${itemMap.get(id)?.colour ?? ''}`}
                          />
                        ))}
                      </div>
                      <span className="palette-names">{paletteSummary}</span>
                    </div>

                    <div className="visual-outfit-board">
                      {outfit.items.map(id => {
                        const item = itemMap.get(id)
                        if (!item) return null
                        return (
                          <VisualPiece
                            key={id}
                            item={item}
                            slot={itemSlot(id, outfit.items)}
                            status={statusOf(id)}
                            onSelect={() => setInspectItem(item)}
                          />
                        )
                      })}
                    </div>

                    <p className="outfit-note-line">{outfit.notes}</p>
                    {missing.length > 0 && (
                      <p className="outfit-need-line">
                        <b>Need ({missing.length}):</b> {missing.map(id => itemMap.get(id)?.name).join(' · ')}
                      </p>
                    )}
                    {substitutions.length > 0 && (
                      <p className="outfit-swap-line">
                        <b>Owned swaps:</b> {substitutions.join(' · ')}
                      </p>
                    )}
                  </article>
                )
              })
            ) : (
              <div className="empty">
                <p>No outfit matches that exact combination of filters.</p>
                <button
                  className="secondary-action"
                  onClick={() => {
                    setOutfitSection('all')
                    setOccasion('any')
                    setWeather('any')
                    setTimeOfDay('any')
                    setTopColour('any')
                    setSelectedId('all')
                    setReadiness('all')
                  }}
                >
                  Reset outfit filters
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      {screen === 'buy' && (
        <section className="screen">
          <div className="page-head">
            <p className="eyebrow">BUY MODE · ALL {priorities.length} UNOWNED ITEMS</p>
            <h2>Buy versatility first.</h2>
            <p className="muted">
              Showing every item you don&apos;t own yet ({priorities.length} items) — ranked from highest outfit
              versatility down to single-outfit pieces, prioritizing Winter &amp; Everyday → Summer &amp; Normal → Rainy.
            </p>
          </div>

          <div className="chips" style={{ paddingBottom: 4 }}>
            {(
              [
                ['all', 'All priorities'],
                ['everyday', 'Everyday casual'],
                ['winter', '1. Winter'],
                ['all_season', 'Core basics'],
                ['summer_normal', '2. Summer & Normal'],
                ['rainy', '3. Rainy (least need)'],
              ] as [SeasonFilter, string][]
            ).map(([val, label]) => (
              <button key={val} className={buySeason === val ? 'active' : ''} onClick={() => setBuySeason(val)}>
                {label}
              </button>
            ))}
          </div>

          <div className="chips" style={{ paddingTop: 4 }}>
            <button className={buyGroup === 'all' ? 'active' : ''} onClick={() => setBuyGroup('all')}>
              All categories
            </button>
            {groupOrder.map(g => (
              <button className={buyGroup === g ? 'active' : ''} onClick={() => setBuyGroup(g)} key={g}>
                {g}
              </button>
            ))}
          </div>

          <div className="buy-list">
            {priorities.map(({ item, coverage, completes }, index) => (
              <article key={item.id}>
                <span className="rank">{String(index + 1).padStart(2, '0')}</span>
                <img
                  className="buy-thumb"
                  src={itemImage(item)}
                  alt={item.name}
                  onClick={() => setInspectItem(item)}
                  loading="lazy"
                />
                <div onClick={() => setInspectItem(item)} style={{ cursor: 'pointer' }}>
                  <p style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
                    <span
                      className="palette-swatch"
                      style={{ backgroundColor: ITEM_HEX[item.id] ?? '#c7c3b3', width: 10, height: 10, flexBasis: 10 }}
                    />
                    <span>
                      {item.colour} · {item.group} · {seasonLabel[item.season]}
                      {item.everyday ? ' · Everyday' : ''}
                    </span>
                  </p>
                  <h3>{item.name}</h3>
                  <p className="buy-meta-line">
                    <b>Fit:</b> {fitDescription(item.fit)}
                  </p>
                  <p className="buy-meta-line">
                    <b>Best value brands:</b> {item.brands.join(', ')}
                  </p>
                  <span className="versatility-tag">
                    Unlocks {coverage} outfits{completes ? ` · completes ${completes} now` : ''}
                  </span>
                  <strong>{item.price === 'Owned' ? 'Owned' : `Ideal range: ₹${item.price}`}</strong>
                </div>
                <button onClick={() => mark(item.id, 'owned')}>Mark owned</button>
              </article>
            ))}
          </div>
        </section>
      )}

      <nav>
        {(
          [
            ['home', 'Home'],
            ['wardrobe', 'Wardrobe'],
            ['outfits', 'Outfits'],
            ['buy', 'Buy mode'],
          ] as [Screen, string][]
        ).map(([id, label]) => (
          <button key={id} className={screen === id ? 'active' : ''} onClick={() => setScreen(id)}>
            <span>{id === 'home' ? '◈' : id === 'wardrobe' ? '▦' : id === 'outfits' ? '✦' : '↗'}</span>
            {label}
          </button>
        ))}
      </nav>

      {inspectItem && (
        <div className="modal-backdrop" onClick={() => setInspectItem(null)}>
          <div className="detail-modal" onClick={e => e.stopPropagation()}>
            <div className="detail-header">
              <span className="eyebrow">
                {inspectItem.id} · {inspectItem.group.toUpperCase()}
              </span>
              <button className="close-btn" aria-label="Close item details" onClick={() => setInspectItem(null)}>
                ✕
              </button>
            </div>
            <div className="detail-hero">
              <img src={itemImage(inspectItem)} alt={inspectItem.name} />
            </div>
            <h2>{inspectItem.name}</h2>
            <p className="muted">
              Colour: {inspectItem.colour}
              {inspectItem.alternatives.length ? ` (alt: ${inspectItem.alternatives.join(', ')})` : ''} ·{' '}
              {inspectItem.price === 'Owned' ? 'Already owned' : `₹${inspectItem.price}`}
            </p>

            <div className="status-pills">
              {(Object.entries(statusLabel) as [Status, string][]).map(([value, label]) => (
                <button
                  key={value}
                  className={statusOf(inspectItem.id) === value ? 'active' : ''}
                  onClick={() => mark(inspectItem.id, value)}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="detail-specs">
              <div className="detail-spec">
                <strong>Fit rule</strong>
                <p>{fitDescription(inspectItem.fit)}</p>
              </div>
              <div className="detail-spec">
                <strong>Fabric</strong>
                <p>{inspectItem.fabric}</p>
              </div>
              <div className="detail-spec">
                <strong>How to wear</strong>
                <p>{inspectItem.style}</p>
              </div>
              <div className="detail-spec">
                <strong>Recommended brands</strong>
                <p>{inspectItem.brands.join(' · ')}</p>
              </div>
              <div className="detail-spec">
                <strong>Avoid</strong>
                <p>{inspectItem.avoid}</p>
              </div>
            </div>

            <button
              className="primary-action"
              onClick={() => {
                setSelectedId(inspectItem.id)
                setOutfitSection('all')
                setOccasion('any')
                setWeather('any')
                setTimeOfDay('any')
                setTopColour('any')
                setReadiness('all')
                setInspectItem(null)
                setScreen('outfits')
              }}
            >
              See outfits using this item
            </button>
          </div>
        </div>
      )}

      {showProfile && (
        <div className="modal-backdrop" onClick={() => setShowProfile(false)}>
          <div className="detail-modal" onClick={e => e.stopPropagation()}>
            <div className="detail-header">
              <span className="eyebrow">PRIVATE TO YOUR DEVICE</span>
              <button className="close-btn" aria-label="Close settings" onClick={() => setShowProfile(false)}>
                ✕
              </button>
            </div>
            <h2>Storage, Privacy & Backup</h2>
            <p className="muted">
              When you tap Owned / Missing, it saves privately inside this browser&apos;s <code>localStorage</code>.
              Nothing is sent to any server and nobody else visiting the link can see your wardrobe choices.
            </p>
            <div className="detail-specs">
              <div className="detail-spec">
                <strong>Saved on this browser</strong>
                <p>
                  {owned} owned · {partialCount} partly owned · {missingCount} needed
                </p>
              </div>
              <div className="detail-spec">
                <strong>Why backup matters</strong>
                <p>
                  Because data stays private on this device, use Download or Copy JSON below if you want to move your
                  list between your laptop and phone.
                </p>
              </div>
              <div className="detail-spec">
                <strong>Build & style profile</strong>
                <p>
                  {catalogueData.profile.build} · {catalogueData.profile.style}
                </p>
              </div>
            </div>

            <div className="backup-row">
              <button className="primary-action" style={{ marginTop: 0 }} onClick={handleDownloadBackup}>
                Download .json
              </button>
              <button className="secondary-action" style={{ marginTop: 0 }} onClick={handleExportCopy}>
                Copy JSON
              </button>
            </div>

            <div className="backup-row" style={{ marginTop: 10 }}>
              <label className="file-upload-btn">
                Upload .json file
                <input type="file" accept=".json,application/json" onChange={handleFileUpload} hidden />
              </label>
              <button className="secondary-action" style={{ marginTop: 0 }} onClick={() => applyBackupJson(importText)}>
                Restore pasted
              </button>
            </div>

            <textarea
              rows={3}
              value={importText}
              onChange={e => setImportText(e.target.value)}
              placeholder="Or paste exported backup JSON here..."
              style={{
                width: '100%',
                marginTop: 8,
                borderRadius: 10,
                border: '1px solid #dedbd1',
                padding: 10,
                font: '11px DM Mono, monospace',
              }}
            />
            {syncNote && <p className="muted">{syncNote}</p>}
          </div>
        </div>
      )}
    </main>
  )
}

function MiniItem({ item, onSelect }: { item: Item; onSelect: () => void }) {
  return (
    <button type="button" className="mini-thumb" title={item.name} onClick={onSelect}>
      <img src={itemImage(item)} alt={item.name} loading="lazy" />
      <span>{item.name.split(' ').slice(-1)[0]}</span>
    </button>
  )
}

function VisualPiece({
  item,
  slot,
  status,
  onSelect,
}: {
  item: Item
  slot: string
  status: Status
  onSelect: () => void
}) {
  return (
    <button type="button" className="visual-piece" onClick={onSelect}>
      <div className="visual-piece-media">
        <img src={itemImage(item)} alt={item.name} loading="lazy" />
        <span className={`visual-piece-dot status-${status}`} aria-label={statusLabel[status]}>
          {status === 'owned' ? '✓' : status === 'partial' ? '◐' : '+'}
        </span>
      </div>
      <div className="visual-piece-meta">
        <span>
          {slot} · {item.colour.split('/')[0].trim()}
        </span>
        <strong>{item.name}</strong>
      </div>
    </button>
  )
}
