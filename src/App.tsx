import { Component, useEffect, useMemo, useState, type ChangeEvent, type ReactNode } from 'react'
import catalogueData from '../data/wardrobe-catalogue.json'
import outfitData from '../data/outfit-library.json'
import {
  compactPieceName,
  computeAttractivenessScore,
  getReplacementOptions,
  getVisualSlot,
  sortOutfitItemsForDisplay,
  weatherPill,
} from './outfitLogic'
import {
  buildColorWheelPalettes,
  colourDistance,
  describeHexColour,
  hexToHsl,
  hslToHex,
  WHEEL_QUICK_SWATCHES,
  type DressSlotRole,
  type PaletteVibe,
} from './colorTheory'

type Item = (typeof catalogueData.items)[number]
type Status = 'owned' | 'missing' | 'partial' | 'not_interested'
type Screen = 'home' | 'wardrobe' | 'outfits' | 'buy' | 'color'
type Readiness = 'all' | 'ready' | 'almost'
type TimeKey = 'any' | 'morning_day' | 'evening' | 'late_night'
type SeasonFilter = 'all' | 'everyday' | 'winter' | 'all_season' | 'summer_normal' | 'rainy'

const itemMap = new Map<string, Item>(catalogueData.items.map(item => [item.id, item]))
const fitProfiles = catalogueData.fit_profiles as Record<string, string>
const groupOrder = catalogueData.groups as string[]
const outfitSections = outfitData.sections as string[]

// Pre-seeded items explicitly confirmed as owned by the user
const STARTER_OWNED: Record<string, Status> = {
  'LAY-011': 'owned', // Garcia white -5°C puffer jacket
  'LAY-012': 'owned', // Monte Carlo red jacket (white accents)
  'LAY-013': 'owned', // Decathlon inner jacket (black)
  'LAY-014': 'owned', // Decathlon inner jacket (beige)
  'LAY-015': 'owned', // Thermal body warmer (inner)
  'LAY-016': 'owned', // Red round-neck sweater
  'LAY-017': 'owned', // Dark-beige high-neck sweater
  'SHO-007': 'owned', // Jordan 1 Low (Red & Black)
  'TOP-023': 'owned', // Green Bluorng T-shirt
  'TOP-024': 'owned', // Maroon & cream-white flannel shirt
  'TOP-025': 'owned', // Sky-blue knitted polo
  'TOP-026': 'owned', // Red & white knitted polo (Snitch)
  'ACC-005': 'owned', // Apple Watch Rose Gold (Black & White Straps)
  'BOT-015': 'owned', // Washed blue-green straight jean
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
  'TOP-023': '#2e6f40',
  'TOP-024': '#6e242c',
  'TOP-025': '#7eb6df',
  'TOP-026': '#b8262a',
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
  'BOT-015': '#566f6c',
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
  'ACC-005': '#c99c84',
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
  return getVisualSlot(id, allItems)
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

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return Boolean(v) && typeof v === 'object' && !Array.isArray(v)
}

function loadInitialStatuses(): Record<string, Status> {
  try {
    const raw = localStorage.getItem('wardrobe-statuses')
    if (!raw) return { ...STARTER_OWNED }
    const saved = JSON.parse(raw)
    if (!isPlainObject(saved)) return { ...STARTER_OWNED }
    return { ...STARTER_OWNED, ...(saved as Record<string, Status>) }
  } catch {
    return { ...STARTER_OWNED }
  }
}

function loadInitialSwaps(): Record<string, Record<string, string>> {
  try {
    const raw = localStorage.getItem('wardrobe-outfit-swaps')
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    if (!isPlainObject(parsed)) return {}
    const clean: Record<string, Record<string, string>> = {}
    for (const [k, v] of Object.entries(parsed)) {
      if (isPlainObject(v)) clean[k] = v as Record<string, string>
    }
    return clean
  } catch {
    return {}
  }
}

class TabErrorBoundary extends Component<
  { children: ReactNode; onReset: () => void },
  { hasError: boolean }
> {
  state = { hasError: false }
  static getDerivedStateFromError() {
    return { hasError: true }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="empty" style={{ marginTop: 12 }}>
          <p>Couldn&apos;t render this view cleanly.</p>
          <button
            type="button"
            className="secondary-action"
            onClick={() => {
              this.setState({ hasError: false })
              this.props.onReset()
            }}
          >
            Reset view
          </button>
        </div>
      )
    }
    return this.props.children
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
  | 'green'
  | 'red'
  | 'maroon'
  | 'beige'
  | 'pink'
  | 'brown'

const TOP_COLOUR_OPTIONS: [TopColourKey, string][] = [
  ['any', 'Any top colour'],
  ['white', 'White / Ecru / Ivory'],
  ['light_blue', 'Light / Sky Blue'],
  ['navy', 'Navy'],
  ['charcoal_black', 'Charcoal / Black'],
  ['grey', 'Heather Grey'],
  ['olive', 'Olive'],
  ['green', 'Forest Green'],
  ['red', 'Red'],
  ['maroon', 'Maroon / Burgundy'],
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
  green: {
    label: 'Forest Green',
    bottoms: [
      { name: 'Stone', hex: '#cfc2ac' },
      { name: 'Black Jeans', hex: '#1d1f20' },
      { name: 'Dark Indigo', hex: '#28364d' },
      { name: 'Charcoal', hex: '#3d4042' },
    ],
    accessories: [
      { name: 'White Sneaker', hex: '#f6f5f0' },
      { name: 'Grey Walking Sneaker', hex: '#d6d4ce' },
      { name: 'Dark-Brown Loafer + Brown Belt', hex: '#4c3224' },
    ],
    avoid: 'Bright red outer layers or matching green/olive chinos.',
  },
  maroon: {
    label: 'Maroon / Burgundy',
    bottoms: [
      { name: 'Black Jeans', hex: '#1d1f20' },
      { name: 'Charcoal', hex: '#3d4042' },
      { name: 'Stone', hex: '#cfc2ac' },
      { name: 'Dark Indigo', hex: '#28364d' },
      { name: 'Navy', hex: '#1f2c40' },
    ],
    accessories: [
      { name: 'White Sneaker', hex: '#f6f5f0' },
      { name: 'Black Chelsea Boot', hex: '#1e1f21' },
      { name: 'Dark-Brown Loafer', hex: '#4c3224' },
    ],
    avoid: 'Bright orange-red jackets or olive trousers.',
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
  'TOP-023': 'green',
  'TOP-024': 'maroon',
  'TOP-025': 'light_blue',
  'TOP-026': 'red',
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
  const [outfitSwaps, setOutfitSwaps] = useState<Record<string, Record<string, string>>>(loadInitialSwaps)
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
  const [visibleLimit, setVisibleLimit] = useState(24)
  const [wheelHex, setWheelHex] = useState('#2e6f40')
  const [wheelRole, setWheelRole] = useState<DressSlotRole>('top')
  const [wheelVibe, setWheelVibe] = useState<PaletteVibe>('smart')
  const [inspectContext, setInspectContext] = useState<{
    item: Item
    outfitId?: string
    originalId?: string
  } | null>(null)
  const [swapOwnedOnly, setSwapOwnedOnly] = useState(false)
  const [showItemSpecs, setShowItemSpecs] = useState(false)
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
    try {
      localStorage.setItem('wardrobe-outfit-swaps', JSON.stringify(outfitSwaps))
    } catch {
      // Ignore storage quota errors
    }
  }, [outfitSwaps])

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

  const availableOccasions = useMemo(
    () =>
      Array.from(
        new Set(
          outfitData.outfits
            .filter(outfit => outfitSection === 'all' || outfit.section === outfitSection)
            .flatMap(outfit => outfit.occasion)
        )
      ).sort(),
    [outfitSection]
  )

  const selectSection = (sec: string) => {
    setOutfitSection(sec)
    if (sec !== 'all' && occasion !== 'any') {
      const valid = outfitData.outfits.some(o => o.section === sec && o.occasion.includes(occasion))
      if (!valid) setOccasion('any')
    }
  }

  const availableTimes = useMemo(() => {
    const valid = new Set<TimeKey>()
    for (const o of outfitData.outfits) {
      if ((outfitSection === 'all' || o.section === outfitSection) && (occasion === 'any' || o.occasion.includes(occasion))) {
        for (const t of o.time) valid.add(t as TimeKey)
      }
    }
    return (
      [
        ['morning_day', 'Morning / Day'],
        ['evening', 'Evening'],
        ['late_night', 'Late Night'],
      ] as [TimeKey, string][]
    ).filter(([key]) => valid.has(key))
  }, [outfitSection, occasion])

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

  const openItemModal = (item: Item, outfitId?: string, originalId?: string) => {
    setSwapOwnedOnly(false)
    setShowItemSpecs(!outfitId)
    setInspectContext({ item, outfitId, originalId })
  }

  const applySwap = (outfitId: string, originalId: string, replacementId: string) => {
    setOutfitSwaps(current => {
      const nextForOutfit = { ...(current[outfitId] ?? {}) }
      if (replacementId === originalId) {
        delete nextForOutfit[originalId]
      } else {
        nextForOutfit[originalId] = replacementId
      }
      if (Object.keys(nextForOutfit).length === 0) {
        const next = { ...current }
        delete next[outfitId]
        return next
      }
      return { ...current, [outfitId]: nextForOutfit }
    })
    setInspectContext(null)
  }

  const resetOutfitSwaps = (outfitId: string) => {
    setOutfitSwaps(current => {
      const next = { ...current }
      delete next[outfitId]
      return next
    })
  }

  useEffect(() => {
    setVisibleLimit(24)
  }, [outfitSection, occasion, weather, timeOfDay, topColour, selectedId, readiness])

  const baseOutfits = useMemo(
    () =>
      outfitData.outfits
        .map(outfit => {
          const rawSwaps = outfitSwaps[outfit.id]
          const swaps = isPlainObject(rawSwaps) ? rawSwaps : {}
          const swappedEntries = outfit.items.map(origId => {
            const candidate = swaps[origId]
            const activeId = typeof candidate === 'string' && itemMap.has(candidate) ? candidate : origId
            return { origId, activeId }
          })
          const orderedIds = sortOutfitItemsForDisplay(swappedEntries.map(e => e.activeId))
          const origByActive = new Map(swappedEntries.map(e => [e.activeId, e.origId]))
          const attractiveness = computeAttractivenessScore(outfit, orderedIds, itemMap)
          const missing = orderedIds.filter(id => !isOwned(id))

          return {
            outfit,
            effectiveItems: orderedIds,
            origByActive,
            hasSwaps: Object.keys(swaps).length > 0,
            missing,
            ownedCount: orderedIds.length - missing.length,
            attractiveness,
          }
        })
        .filter(
          ({ outfit, effectiveItems }) =>
            (outfitSection === 'all' || outfit.section === outfitSection) &&
            (occasion === 'any' || outfit.occasion.includes(occasion)) &&
            weatherMatches(outfit.tempBand, weather) &&
            (timeOfDay === 'any' || outfit.time.includes(timeOfDay)) &&
            topColourMatches(effectiveItems, topColour) &&
            (selectedId === 'all' || effectiveItems.includes(selectedId))
        )
        // Always ranked descending by hidden attractiveness score (never exposed in UI)
        .sort((a, b) => b.attractiveness - a.attractiveness || a.outfit.id.localeCompare(b.outfit.id)),
    [outfitSection, occasion, weather, timeOfDay, topColour, selectedId, statuses, outfitSwaps]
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
        // Buy Mode is a capsule builder, not a generic shopping feed.
        // Only surface pieces that unlock at least one approved outfit.
        .filter(entry => entry.coverage > 0)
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
            title="View owned items"
          >
            <span className="save-dot" />
            Owned ({owned})
          </button>
          <button className="avatar" aria-label="Wardrobe settings and backup" onClick={() => setShowProfile(true)}>
            ⚙︎
          </button>
        </div>
      </header>

      {screen === 'home' && (
        <section className="screen">
          <div className="hero">
            <h2>Dress effortlessly.</h2>
            <p>
              {owned} owned · {readyCount} ready to wear across {outfitData.outfits.length} outfits.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, position: 'relative', zIndex: 1 }}>
              <button onClick={() => setScreen('wardrobe')}>
                Mark owned <span>→</span>
              </button>
              <button
                onClick={() => setScreen('outfits')}
                style={{
                  background: 'rgba(229,231,203,0.16)',
                  color: '#f7f5ec',
                  border: '1px solid rgba(229,231,203,0.35)',
                }}
              >
                Browse outfits
              </button>
            </div>
          </div>

          <div className="metric-grid">
            <article>
              <strong>{owned}</strong>
              <span>Owned</span>
            </article>
            <article>
              <strong>{readyCount}</strong>
              <span>Ready</span>
            </article>
            <article>
              <strong>{outfitData.outfits.length}</strong>
              <span>Outfits</span>
            </article>
          </div>

          <section className="panel">
            <div className="section-title">
              <div>
                <h3>My Owned</h3>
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
                Manage
              </button>
            </div>
            <div className="owned-shelf-row">
              {ownedItems.map(item => (
                <button
                  type="button"
                  key={item.id}
                  className="owned-shelf-pill"
                  onClick={() => openItemModal(item)}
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
                <h3>Next Priority Buys</h3>
              </div>
              <button className="text-button" onClick={() => setScreen('buy')}>
                View all
              </button>
            </div>
            <div className="purchase-list">
              {priorities.slice(0, 4).map(({ item, coverage }) => (
                <div key={item.id} onClick={() => openItemModal(item)}>
                  <img className="purchase-thumb" src={itemImage(item)} alt={item.name} loading="lazy" />
                  <div>
                    <strong>{item.name}</strong>
                    <small>
                      {coverage} outfits · ₹{item.price}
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
          <div className="outfits-head">
            <div>
              <h2>Wardrobe · {catalogueData.items.length}</h2>
            </div>
            <span className="outfit-avail-pill is-ready">{owned} owned</span>
          </div>

          <input
            className="search"
            value={query}
            onChange={event => setQuery(event.target.value)}
            placeholder="Search shirts, jeans, shoes, jackets..."
          />

          <div className="chips" style={{ paddingBottom: 4 }}>
            {(
              [
                ['all', `All (${catalogueData.items.length})`],
                ['owned', `Owned (${owned})`],
                ['partial', `Partly (${partialCount})`],
                ['missing', `Need (${missingCount})`],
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
              All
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
                    {group.ownedCount}/{catalogueData.items.filter(i => i.group === group.name).length}
                  </span>
                </div>
                <div className="catalogue-grid">
                  {group.items.map(item => {
                    const st = statusOf(item.id)
                    return (
                      <article className="item-card" key={item.id}>
                        <div className="item-photo" onClick={() => openItemModal(item)}>
                          <img src={itemImage(item)} alt={item.name} loading="lazy" />
                          <span className={`item-badge-status status-${st}`}>{shortStatus[st]}</span>
                        </div>
                        <div className="item-copy">
                          <p style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                            <span
                              className="palette-swatch"
                              style={{
                                backgroundColor: ITEM_HEX[item.id] ?? '#c7c3b3',
                                width: 9,
                                height: 9,
                                flexBasis: 9,
                              }}
                            />
                            {item.colour}
                          </p>
                          <h3>{item.name}</h3>
                          <span className="fit-line">{shortFit(item.fit)}</span>
                          <div className="item-bottom">
                            <span>{item.price === 'Owned' ? 'Owned' : `₹${item.price}`}</span>
                            <button
                              type="button"
                              className={`quick-own-btn ${st === 'owned' ? 'is-owned' : ''}`}
                              onClick={() => toggleOwned(item.id)}
                            >
                              {st === 'owned' ? '✓ Owned' : '+ Own'}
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
              <p>No matching items.</p>
              <button
                className="secondary-action"
                onClick={() => {
                  setStatusFilter('all')
                  setSelectedGroup('all')
                  setQuery('')
                }}
              >
                Show all
              </button>
            </div>
          )}
        </section>
      )}

      {screen === 'outfits' && (
        <TabErrorBoundary
          onReset={() => {
            setOutfitSection('all')
            setOccasion('any')
            setWeather('any')
            setTimeOfDay('any')
            setTopColour('any')
            setSelectedId('all')
            setReadiness('all')
            setVisibleLimit(24)
            setOutfitSwaps({})
          }}
        >
        <section className="screen">
          <div className="outfits-head">
            <div>
              <h2>Outfits · {outfitResults.length}</h2>
            </div>
            <button
              type="button"
              className={`filter-toggle-btn ${showMoreFilters || timeOfDay !== 'any' || selectedId !== 'all' ? 'active' : ''}`}
              onClick={() => setShowMoreFilters(v => !v)}
            >
              {showMoreFilters ? 'Less ▴' : 'Filters ▾'}
            </button>
          </div>

          <div className="chips" style={{ paddingTop: 0, paddingBottom: 8 }}>
            <button className={outfitSection === 'all' ? 'active' : ''} onClick={() => selectSection('all')}>
              All
            </button>
            {outfitSections.map(sec => (
              <button
                key={sec}
                className={outfitSection === sec ? 'active' : ''}
                onClick={() => selectSection(sec)}
              >
                {sec}
              </button>
            ))}
          </div>

          <div className="quick-filters">
            <select
              aria-label="Occasion"
              value={occasion}
              onChange={event => {
                const nextOcc = event.target.value
                setOccasion(nextOcc)
                if (nextOcc === 'Nightlife / DJ' && timeOfDay === 'morning_day') setTimeOfDay('any')
                if ((nextOcc === 'Corporate / Office' || nextOcc === 'Smart Casual') && timeOfDay === 'late_night') {
                  setTimeOfDay('any')
                }
              }}
            >
              <option value="any">Occasion: All</option>
              {availableOccasions.map(value => (
                <option value={value} key={value}>
                  {value}
                </option>
              ))}
            </select>

            <select aria-label="Weather" value={weather} onChange={event => setWeather(event.target.value)}>
              <option value="any">Temp: All</option>
              <option value="extreme">❄️ &lt;5°C</option>
              <option value="cold">🧥 5–15°C</option>
              <option value="cool">🌤️ 15–22°C</option>
              <option value="normal">☀️ 22–28°C</option>
              <option value="summer">🔥 28–38°C</option>
              <option value="rain">🌧️ Rainy</option>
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
                Time
                <select value={timeOfDay} onChange={event => setTimeOfDay(event.target.value as TimeKey)}>
                  <option value="any">Any time</option>
                  {availableTimes.map(([val, label]) => (
                    <option value={val} key={val}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Anchor piece
                <select value={selectedId} onChange={event => setSelectedId(event.target.value)}>
                  <option value="all">Any piece</option>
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
                ✓ Ready ({readyCount})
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

          {topColour !== 'any' && TOP_COLOUR_GUIDE[topColour] && (
            <div className="colour-guide-card">
              <div className="colour-guide-row" style={{ marginTop: 0 }}>
                <b>Bottoms:</b>
                {TOP_COLOUR_GUIDE[topColour].bottoms.map(b => (
                  <span key={b.name} className="palette-chip">
                    <span className="palette-swatch" style={{ backgroundColor: b.hex }} />
                    {b.name}
                  </span>
                ))}
              </div>
              <div className="colour-guide-row">
                <b>Shoes / Acc:</b>
                {TOP_COLOUR_GUIDE[topColour].accessories.map(a => (
                  <span key={a.name} className="palette-chip">
                    <span className="palette-swatch" style={{ backgroundColor: a.hex }} />
                    {a.name}
                  </span>
                ))}
              </div>
              <p className="muted" style={{ marginTop: 5, fontSize: 10.5 }}>
                <b>Skip:</b> {TOP_COLOUR_GUIDE[topColour].avoid}
              </p>
            </div>
          )}

          <div className="outfit-results">
            {outfitResults.length ? (
              outfitResults.slice(0, visibleLimit).map(({ outfit, effectiveItems, origByActive, hasSwaps, missing, ownedCount }) => {
                const ready = missing.length === 0
                return (
                  <article className="outfit-card-clean" key={outfit.id}>
                    <div className="outfit-top">
                      <span className="weather-chip">{weatherPill(outfit.tempBand)}</span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        {hasSwaps && (
                          <button
                            type="button"
                            className="swap-reset-chip"
                            onClick={() => resetOutfitSwaps(outfit.id)}
                            title="Restore original pieces"
                          >
                            ↺ Original
                          </button>
                        )}
                        <span className={`outfit-avail-pill ${ready ? 'is-ready' : ''}`}>
                          {ready ? '✓ Ready' : `${ownedCount}/${effectiveItems.length} owned`}
                        </span>
                      </div>
                    </div>
                    <h3>{outfit.name}</h3>

                    <div className="palette-bar-wrap" aria-label="Outfit colour palette">
                      <div className="palette-bar">
                        {effectiveItems.map((id, idx) => (
                          <span
                            key={`${id}-${idx}`}
                            className={`palette-seg ${idx === 0 ? 'is-top' : ''}`}
                            style={{ backgroundColor: ITEM_HEX[id] ?? '#c7c3b3' }}
                            title={itemMap.get(id)?.colour ?? ''}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="visual-outfit-board">
                      {effectiveItems.map((id, idx) => {
                        const item = itemMap.get(id)
                        if (!item) return null
                        const origId = origByActive.get(id) ?? id
                        return (
                          <VisualPiece
                            key={`${id}-${origId}-${idx}`}
                            item={item}
                            slot={itemSlot(id, effectiveItems)}
                            status={statusOf(id)}
                            swapped={origId !== id}
                            onSelect={() => openItemModal(item, outfit.id, origId)}
                          />
                        )
                      })}
                    </div>
                  </article>
                )
              })
            ) : (
              <div className="empty">
                <p>No matching outfits.</p>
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
                  Reset filters
                </button>
              </div>
            )}
          </div>

          {outfitResults.length > visibleLimit && (
            <div className="load-more-bar">
              <button
                type="button"
                className="primary-action"
                style={{ marginTop: 0 }}
                onClick={() => setVisibleLimit(n => n + 24)}
              >
                Show 24 more ({outfitResults.length - visibleLimit} left)
              </button>
              <button
                type="button"
                className="secondary-action"
                style={{ marginTop: 0 }}
                onClick={() => setVisibleLimit(outfitResults.length)}
              >
                Show all ({outfitResults.length})
              </button>
            </div>
          )}
        </section>
        </TabErrorBoundary>
      )}

      {screen === 'buy' && (
        <section className="screen">
          <div className="outfits-head">
            <div>
              <h2>Buy Queue · {priorities.length}</h2>
            </div>
            <span className="outfit-avail-pill">Winter → Summer → Rainy</span>
          </div>

          <div className="chips" style={{ paddingBottom: 4 }}>
            {(
              [
                ['all', 'All'],
                ['everyday', 'Everyday'],
                ['winter', 'Winter'],
                ['all_season', 'Core'],
                ['summer_normal', 'Summer'],
                ['rainy', 'Rainy'],
              ] as [SeasonFilter, string][]
            ).map(([val, label]) => (
              <button key={val} className={buySeason === val ? 'active' : ''} onClick={() => setBuySeason(val)}>
                {label}
              </button>
            ))}
          </div>

          <div className="chips" style={{ paddingTop: 4 }}>
            <button className={buyGroup === 'all' ? 'active' : ''} onClick={() => setBuyGroup('all')}>
              All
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
                  onClick={() => openItemModal(item)}
                  loading="lazy"
                />
                <div onClick={() => openItemModal(item)} style={{ cursor: 'pointer' }}>
                  <p style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
                    <span
                      className="palette-swatch"
                      style={{ backgroundColor: ITEM_HEX[item.id] ?? '#c7c3b3', width: 9, height: 9, flexBasis: 9 }}
                    />
                    <span>
                      {item.colour} · {seasonLabel[item.season]}
                    </span>
                  </p>
                  <h3>{item.name}</h3>
                  <p className="buy-meta-line">{shortFit(item.fit)} · {item.brands.slice(0, 3).join(', ')}</p>
                  <div className="buy-bottom-chips">
                    <span className="versatility-tag">
                      +{coverage} outfits{completes ? ` (${completes} ready now)` : ''}
                    </span>
                    <span className="price-tag">₹{item.price}</span>
                  </div>
                </div>
                <button onClick={() => mark(item.id, 'owned')}>✓ Own</button>
              </article>
            ))}
          </div>
        </section>
      )}

      {screen === 'color' && (() => {
        const hsl = hexToHsl(wheelHex)
        const palettes = buildColorWheelPalettes(wheelHex, wheelRole, wheelVibe)
        const colorName = describeHexColour(wheelHex)

        const closestForSlot = (targetHex: string, slot: 'Top' | 'Bottom' | 'Layer' | 'Shoes' | 'Acc') => {
          return catalogueData.items
            .filter(item => {
              const s = getVisualSlot(item.id, [item.id])
              if (slot === 'Layer') return item.id.startsWith('LAY-') || s === 'Layer'
              return s === slot
            })
            .map(item => {
              const hex = ITEM_HEX[item.id] ?? '#888888'
              const dist = colourDistance(targetHex, hex) - (isOwned(item.id) ? 14 : 0)
              return { item, hex, dist, owned: isOwned(item.id) }
            })
            .sort((a, b) => a.dist - b.dist)
            .slice(0, 2)
        }

        return (
          <section className="screen">
            <div className="outfits-head">
              <div>
                <h2>Color Match</h2>
              </div>
              <span className="wheel-live-pill">
                <span className="palette-swatch" style={{ backgroundColor: wheelHex }} />
                {colorName}
              </span>
            </div>

            <div className="panel" style={{ marginTop: 6 }}>
              <div className="wheel-top-grid">
                <ColorWheelPicker hex={wheelHex} onChange={setWheelHex} />
                <div className="wheel-controls">
                  <label className="wheel-slider-label">
                    Shade brightness ({hsl.l}%)
                    <input
                      type="range"
                      min={14}
                      max={90}
                      value={hsl.l}
                      onChange={e => setWheelHex(hslToHex(hsl.h, hsl.s, Number(e.target.value)))}
                    />
                  </label>
                  <label className="wheel-native-picker">
                    <span>Exact shade</span>
                    <input
                      type="color"
                      value={wheelHex}
                      onChange={e => setWheelHex(e.target.value)}
                      aria-label="Pick custom hex colour"
                    />
                  </label>
                  <div className="wheel-role-group">
                    <span>Piece is</span>
                    <div className="wheel-mini-pills">
                      {(
                        [
                          ['top', 'Top'],
                          ['outer', 'Jacket'],
                          ['bottom', 'Bottom'],
                          ['shoe', 'Shoes'],
                        ] as [DressSlotRole, string][]
                      ).map(([val, label]) => (
                        <button
                          key={val}
                          type="button"
                          className={wheelRole === val ? 'active' : ''}
                          onClick={() => setWheelRole(val)}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="chips" style={{ paddingBottom: 2, paddingTop: 10 }}>
                {WHEEL_QUICK_SWATCHES.map(sw => (
                  <button
                    type="button"
                    key={sw.name}
                    className={wheelHex.toLowerCase() === sw.hex.toLowerCase() ? 'active' : ''}
                    onClick={() => setWheelHex(sw.hex)}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
                  >
                    <span
                      className="palette-swatch"
                      style={{ backgroundColor: sw.hex, width: 10, height: 10, flexBasis: 10 }}
                    />
                    {sw.name}
                  </button>
                ))}
              </div>

              <div className="chips" style={{ paddingTop: 6, paddingBottom: 0 }}>
                {(
                  [
                    ['smart', 'Smart Casual'],
                    ['formal', 'Formal'],
                    ['casual', 'Street / Casual'],
                    ['date', 'Date / Night'],
                    ['ethnic', 'Ethnic'],
                  ] as [PaletteVibe, string][]
                ).map(([v, label]) => (
                  <button
                    type="button"
                    key={v}
                    className={wheelVibe === v ? 'active' : ''}
                    onClick={() => setWheelVibe(v)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="outfit-results" style={{ marginTop: 12 }}>
              {palettes.map(pal => (
                <article className="outfit-card-clean" key={pal.id}>
                  <h3 style={{ marginTop: 0 }}>{pal.title}</h3>
                  <p className="muted" style={{ marginTop: 0, marginBottom: 10, fontSize: 11 }}>
                    {pal.rule}
                  </p>

                  <div className="palette-bar-wrap">
                    <div className="palette-bar">
                      {pal.pieces.map((p, idx) => (
                        <span
                          key={`${pal.id}-${idx}`}
                          className={`palette-seg ${idx === 0 ? 'is-top' : ''}`}
                          style={{ backgroundColor: p.hex }}
                          title={`${p.role}: ${p.label}`}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="wheel-palette-slots">
                    {pal.pieces.map((p, idx) => {
                      const matches = closestForSlot(p.hex, p.searchSlot)
                      return (
                        <div className="wheel-slot-box" key={`${p.role}-${idx}`}>
                          <div className="wheel-slot-head">
                            <span
                              className="palette-swatch"
                              style={{ backgroundColor: p.hex, width: 14, height: 14, flexBasis: 14 }}
                            />
                            <div>
                              <small>{p.role}</small>
                              <strong>{p.label}</strong>
                            </div>
                          </div>
                          {matches.length > 0 && (
                            <div className="wheel-slot-items">
                              {matches.map(m => (
                                <button
                                  type="button"
                                  key={m.item.id}
                                  className="wheel-item-chip"
                                  onClick={() => openItemModal(m.item)}
                                >
                                  <img src={itemImage(m.item)} alt={m.item.name} loading="lazy" />
                                  <span>
                                    {m.owned ? '✓ ' : ''}
                                    {compactPieceName(m.item.name)}
                                  </span>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>

                  <p className="outfit-need-line" style={{ marginTop: 8 }}>
                    <b>Avoid:</b> {pal.avoid}
                  </p>
                </article>
              ))}
            </div>
          </section>
        )
      })()}

      <nav>
        {(
          [
            ['home', 'Home'],
            ['wardrobe', 'Wardrobe'],
            ['outfits', 'Outfits'],
            ['buy', 'Buy'],
            ['color', 'Color'],
          ] as [Screen, string][]
        ).map(([id, label]) => (
          <button key={id} className={screen === id ? 'active' : ''} onClick={() => setScreen(id)}>
            <span>
              {id === 'home' ? '◈' : id === 'wardrobe' ? '▦' : id === 'outfits' ? '✦' : id === 'buy' ? '↗' : '◔'}
            </span>
            {label}
          </button>
        ))}
      </nav>

      {inspectContext && (() => {
        const currentItem = inspectContext.item
        const contextOutfitEntry = inspectContext.outfitId
          ? baseOutfits.find(e => e.outfit.id === inspectContext.outfitId)
          : undefined
        const replacementsAll =
          contextOutfitEntry && inspectContext.originalId
            ? getReplacementOptions(
                contextOutfitEntry.outfit,
                currentItem.id,
                contextOutfitEntry.effectiveItems,
                catalogueData.items,
                itemMap,
                statuses
              )
            : []
        const replacements = swapOwnedOnly ? replacementsAll.filter(r => r.isOwned) : replacementsAll
        const isSwapped = Boolean(
          inspectContext.outfitId &&
            inspectContext.originalId &&
            inspectContext.originalId !== currentItem.id
        )

        return (
          <div className="modal-backdrop" onClick={() => setInspectContext(null)}>
            <div className="detail-modal" onClick={e => e.stopPropagation()}>
              <div className="detail-header">
                <span className="eyebrow">
                  {inspectContext.outfitId ? 'SWAP OR TOGGLE PIECE' : currentItem.group.toUpperCase()}
                </span>
                <button
                  className="close-btn"
                  aria-label="Close sheet"
                  onClick={() => setInspectContext(null)}
                >
                  ✕
                </button>
              </div>

              {inspectContext.outfitId ? (
                <div className="sheet-compact-item">
                  <img src={itemImage(currentItem)} alt={currentItem.name} />
                  <div>
                    <h3>{currentItem.name}</h3>
                    <p>
                      {currentItem.colour} · {currentItem.price === 'Owned' ? 'Owned' : `₹${currentItem.price}`}
                    </p>
                  </div>
                </div>
              ) : (
                <>
                  <div className="detail-hero">
                    <img src={itemImage(currentItem)} alt={currentItem.name} />
                  </div>
                  <h2>{currentItem.name}</h2>
                  <p className="muted">
                    {currentItem.colour} · {currentItem.price === 'Owned' ? 'Owned' : `₹${currentItem.price}`}
                  </p>
                </>
              )}

              <div className="status-pills">
                {(Object.entries(statusLabel) as [Status, string][]).map(([value, label]) => (
                  <button
                    key={value}
                    className={statusOf(currentItem.id) === value ? 'active' : ''}
                    onClick={() => mark(currentItem.id, value)}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {inspectContext.outfitId && inspectContext.originalId && (
                <div className="swap-section">
                  <div className="swap-section-head">
                    <div>
                      <strong>Best replacements (Best → Worst)</strong>
                    </div>
                    <div style={{ display: 'flex', gap: 5 }}>
                      {isSwapped && (
                        <button
                          type="button"
                          className="swap-filter-pill"
                          onClick={() =>
                            applySwap(
                              inspectContext.outfitId!,
                              inspectContext.originalId!,
                              inspectContext.originalId!
                            )
                          }
                        >
                          ↺ Original
                        </button>
                      )}
                      <button
                        type="button"
                        className={`swap-filter-pill ${swapOwnedOnly ? 'active' : ''}`}
                        onClick={() => setSwapOwnedOnly(v => !v)}
                      >
                        Owned only
                      </button>
                    </div>
                  </div>

                  {replacements.length > 0 ? (
                    <div className="swap-options-list">
                      {replacements.map((opt, idx) => (
                        <button
                          type="button"
                          key={opt.item.id}
                          className="swap-option-row"
                          onClick={() =>
                            applySwap(
                              inspectContext.outfitId!,
                              inspectContext.originalId!,
                              opt.item.id
                            )
                          }
                        >
                          <img src={itemImage(opt.item)} alt={opt.item.name} />
                          <div className="swap-option-copy">
                            <div className="swap-option-badges">
                              <span className={`swap-rank-pill ${idx === 0 ? 'is-best' : ''}`}>
                                {idx === 0 ? 'Best match' : `#${idx + 1}`}
                              </span>
                              {opt.isOwned && <span className="swap-owned-pill">✓ Owned</span>}
                            </div>
                            <strong>{opt.item.name}</strong>
                            <span>{opt.reason}</span>
                          </div>
                          <span className="swap-use-cta">Use</span>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="muted" style={{ marginTop: 6 }}>
                      No owned matches for this slot yet. Turn off &ldquo;Owned only&rdquo; to browse all options.
                    </p>
                  )}

                  <button
                    type="button"
                    className="secondary-action"
                    onClick={() => setShowItemSpecs(v => !v)}
                  >
                    {showItemSpecs ? 'Hide fit & brand specs ▴' : 'Fit, fabric & brand specs ▾'}
                  </button>
                </div>
              )}

              {showItemSpecs && (
                <div className="detail-specs">
                  <div className="detail-spec">
                    <strong>Fit</strong>
                    <p>{fitDescription(currentItem.fit)}</p>
                  </div>
                  <div className="detail-spec">
                    <strong>Fabric</strong>
                    <p>{currentItem.fabric}</p>
                  </div>
                  <div className="detail-spec">
                    <strong>Styling</strong>
                    <p>{currentItem.style}</p>
                  </div>
                  <div className="detail-spec">
                    <strong>Best-value brands</strong>
                    <p>{currentItem.brands.join(' · ')}</p>
                  </div>
                  <div className="detail-spec">
                    <strong>Avoid</strong>
                    <p>{currentItem.avoid}</p>
                  </div>
                </div>
              )}

              {!inspectContext.outfitId && (
                <button
                  className="primary-action"
                  onClick={() => {
                    setSelectedId(currentItem.id)
                    setOutfitSection('all')
                    setOccasion('any')
                    setWeather('any')
                    setTimeOfDay('any')
                    setTopColour('any')
                    setReadiness('all')
                    setInspectContext(null)
                    setScreen('outfits')
                  }}
                >
                  See outfits using this item
                </button>
              )}
            </div>
          </div>
        )
      })()}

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
  swapped,
  onSelect,
}: {
  item: Item
  slot: string
  status: Status
  swapped?: boolean
  onSelect: () => void
}) {
  return (
    <button
      type="button"
      className={`visual-piece ${status === 'missing' ? 'is-missing' : ''} ${swapped ? 'is-swapped' : ''}`}
      onClick={onSelect}
    >
      <div className="visual-piece-media">
        <img src={itemImage(item)} alt={item.name} loading="lazy" />
        <span className={`visual-piece-dot status-${status}`} aria-label={statusLabel[status]}>
          {status === 'owned' ? '✓' : status === 'partial' ? '◐' : '+'}
        </span>
        <span className="visual-piece-swap" aria-hidden="true">
          ⇄
        </span>
      </div>
      <div className="visual-piece-meta">
        <span>{swapped ? `${slot} · swapped` : slot}</span>
        <strong>{compactPieceName(item.name)}</strong>
      </div>
    </button>
  )
}

function ColorWheelPicker({ hex, onChange }: { hex: string; onChange: (nextHex: string) => void }) {
  const hsl = hexToHsl(hex)

  const handlePoint = (clientX: number, clientY: number, el: HTMLDivElement) => {
    const rect = el.getBoundingClientRect()
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2
    const dx = clientX - cx
    const dy = clientY - cy
    const radius = rect.width / 2
    const dist = Math.min(radius, Math.sqrt(dx * dx + dy * dy))
    const angleDeg = ((Math.atan2(dy, dx) * 180) / Math.PI + 360) % 360
    const sat = Math.round((dist / radius) * 100)
    onChange(hslToHex(angleDeg, sat, hsl.l))
  }

  const rad = (hsl.h * Math.PI) / 180
  const rPct = (hsl.s / 100) * 50
  const dotLeft = 50 + rPct * Math.cos(rad)
  const dotTop = 50 + rPct * Math.sin(rad)

  return (
    <div
      className="color-wheel-surface"
      role="slider"
      aria-label="Color wheel hue and saturation picker"
      aria-valuetext={hex}
      onPointerDown={e => {
        e.currentTarget.setPointerCapture(e.pointerId)
        handlePoint(e.clientX, e.clientY, e.currentTarget)
      }}
      onPointerMove={e => {
        if (e.buttons !== 1 && e.pointerType === 'mouse') return
        if (e.currentTarget.hasPointerCapture(e.pointerId) || e.buttons === 1) {
          handlePoint(e.clientX, e.clientY, e.currentTarget)
        }
      }}
    >
      <div
        className="color-wheel-thumb"
        style={{
          left: `${dotLeft}%`,
          top: `${dotTop}%`,
          backgroundColor: hex,
        }}
      />
    </div>
  )
}
