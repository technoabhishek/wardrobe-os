import { useEffect, useMemo, useState, type ChangeEvent } from 'react'
import catalogueData from '../data/wardrobe-catalogue.json'
import outfitData from '../data/outfit-library.json'

type Item = (typeof catalogueData.items)[number]
type Status = 'owned' | 'missing' | 'partial' | 'not_interested'
type Screen = 'home' | 'wardrobe' | 'outfits' | 'buy'
type Readiness = 'all' | 'ready' | 'almost'
type TimeKey = 'any' | 'morning_day' | 'evening' | 'late_night'
type SeasonFilter = 'all' | 'winter' | 'all_season' | 'summer_normal' | 'rainy'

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

function weatherMatches(weather: string, filter: string) {
  if (filter === 'any') return true
  const value = weather.toLowerCase()
  if (filter === 'rain') return value.includes('rain') || value.includes('monsoon')
  const range = value.match(/(-?\d+)-(-?\d+)/)
  if (!range) return filter === 'normal' && (value.includes('variable') || value.includes('any'))
  const min = Number(range[1])
  const max = Number(range[2])
  if (filter === 'extreme') return min <= 4 || max <= 13
  if (filter === 'cold') return min <= 10 && max <= 20
  if (filter === 'cool') return min <= 16 && max <= 26
  if (filter === 'normal') return min <= 22 && max >= 20 && !value.includes('rain')
  if (filter === 'summer') return max >= 26 && !value.includes('rain')
  return true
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
  'CAS-001': 'grey',
  'CAS-002': 'navy',
  'CAS-004': 'grey',
  'CAS-006': 'navy',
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

  const owned = catalogueData.items.filter(item => statusOf(item.id) === 'owned').length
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
          `${item.id} ${item.name} ${item.category} ${item.colour} ${item.fabric} ${item.group} ${item.occasions.join(' ')}`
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
            weatherMatches(outfit.weather, weather) &&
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

  // Seasonal & Versatility-First Buy Mode:
  // Order: Winter & Core Basics > Summer & Normal Temp > Rainy (least requirement)
  const priorities = useMemo(
    () =>
      catalogueData.items
        .filter(
          item =>
            !isOwned(item.id) &&
            statuses[item.id] !== 'not_interested' &&
            (buyGroup === 'all' || item.group === buyGroup) &&
            (buySeason === 'all' || item.season === buySeason)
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
          return {
            item,
            coverage: outfits.length,
            completes,
            score: completes * 120 + outfits.length * 12 - item.priority * 8 + seasonBonus,
          }
        })
        .sort((a, b) => b.score - a.score || b.coverage - a.coverage || a.item.priority - b.item.priority)
        .slice(0, 18),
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
            onClick={() => setShowProfile(true)}
            title="Saved privately in your browser. Tap for details or backup."
          >
            <span className="save-dot" />
            {owned}/{catalogueData.items.length} saved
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
              Your 7 winter essentials are pre-marked owned across {outfitData.outfits.length} outfits. Mark the rest of
              what you own, then follow Winter → Summer/Normal → Rainy buying priorities.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, position: 'relative', zIndex: 1 }}>
              <button onClick={() => setScreen('wardrobe')}>
                1. Mark what you own <span>→</span>
              </button>
              <button
                onClick={() => setScreen('outfits')}
                style={{ background: 'rgba(229,231,203,0.16)', color: '#f7f5ec', border: '1px solid rgba(229,231,203,0.35)' }}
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
                <p className="eyebrow">YOUR OWNED WINTER PIECES</p>
                <h3>Pre-loaded cold rotation</h3>
              </div>
              <button
                className="text-button"
                onClick={() => {
                  setOutfitSection('Cold & Winter')
                  setScreen('outfits')
                }}
              >
                See winter outfits
              </button>
            </div>
            <div className="outfit-preview">
              {['LAY-011', 'LAY-012', 'LAY-016', 'LAY-017'].map(id => {
                const item = itemMap.get(id)!
                return <MiniItem key={id} item={item} onSelect={() => setInspectItem(item)} />
              })}
            </div>
            <p className="muted">Garcia -5°C puffer · Monte Carlo red jacket · red sweater · dark-beige high-neck</p>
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

          <input
            className="search"
            value={query}
            onChange={event => setQuery(event.target.value)}
            placeholder="Search shirts, sweaters, puffers, gym tees, kurtas..."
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
                onClick={() => setStatusFilter(val)}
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

          {groupedVisibleItems.map(group => (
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
                        <p>{item.colour}</p>
                        <h3>{item.name}</h3>
                        <small>{item.fabric}</small>
                        <div className="item-bottom">
                          <span>{item.price === 'Owned' ? 'Owned' : `₹${item.price}`}</span>
                          <select
                            aria-label={`Ownership status for ${item.name}`}
                            value={st}
                            onChange={event => mark(item.id, event.target.value as Status)}
                          >
                            {Object.entries(statusLabel).map(([value, label]) => (
                              <option value={value} key={value}>
                                {label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </article>
                  )
                })}
              </div>
            </div>
          ))}
        </section>
      )}

      {screen === 'outfits' && (
        <section className="screen">
          <div className="page-head">
            <p className="eyebrow">OUTFIT MEMORY · {outfitData.outfits.length} COMBINATIONS</p>
            <h2>Build for right now.</h2>
          </div>

          <div className="chips" style={{ paddingTop: 0, paddingBottom: 8 }}>
            <button className={outfitSection === 'all' ? 'active' : ''} onClick={() => setOutfitSection('all')}>
              All headers ({outfitData.outfits.length})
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

          <div className="builder">
            <label>
              Occasion
              <select value={occasion} onChange={event => setOccasion(event.target.value)}>
                <option value="any">All occasions</option>
                {allOccasions.map(value => (
                  <option value={value} key={value}>
                    {title(value)}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Weather
              <select value={weather} onChange={event => setWeather(event.target.value)}>
                <option value="any">Any weather</option>
                <option value="extreme">Extremely cold (&lt; 5°C / freezing)</option>
                <option value="cold">Cold (5–15°C)</option>
                <option value="cool">Cool (15–22°C)</option>
                <option value="normal">Normal / Pleasant (20–28°C)</option>
                <option value="summer">Summer / Warm (26–38°C)</option>
                <option value="rain">Rainy / Monsoon</option>
              </select>
            </label>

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
              Primary top colour
              <select value={topColour} onChange={event => setTopColour(event.target.value as TopColourKey)}>
                {TOP_COLOUR_OPTIONS.map(([val, label]) => (
                  <option value={val} key={val}>
                    {label}
                  </option>
                ))}
              </select>
            </label>

            <label className="builder-full">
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

          <div className="chips" style={{ paddingTop: 0 }}>
            <button className={readiness === 'all' ? 'active' : ''} onClick={() => setReadiness('all')}>
              All looks ({baseOutfits.length})
            </button>
            <button className={readiness === 'ready' ? 'active' : ''} onClick={() => setReadiness('ready')}>
              Ready now ({readyCount})
            </button>
            <button className={readiness === 'almost' ? 'active' : ''} onClick={() => setReadiness('almost')}>
              1 item away ({almostCount})
            </button>
          </div>

          <div className="outfit-results">
            {outfitResults.length ? (
              outfitResults.map(({ outfit, availability, missing, substitutions }) => (
                <article className="outfit-card" key={outfit.id}>
                  <div className="outfit-top">
                    <span>
                      {outfit.id} · {outfit.section}
                    </span>
                    <strong>{availability}% owned</strong>
                  </div>
                  <h3>{outfit.name}</h3>
                  <div className="outfit-meta-row">
                    <span>{outfit.weather}</span>
                    <span>{outfit.time.map(t => (t === 'morning_day' ? 'Daytime' : title(t))).join(' · ')}</span>
                    <span>{outfit.items.length} pieces</span>
                  </div>
                  <div className="visual-outfit-board">
                    {outfit.items.map(id => {
                      const item = itemMap.get(id)
                      if (!item) return null
                      return (
                        <VisualPiece
                          key={id}
                          item={item}
                          status={statusOf(id)}
                          onSelect={() => setInspectItem(item)}
                        />
                      )
                    })}
                  </div>
                  <p>{outfit.notes}</p>
                  {missing.length > 0 && (
                    <p className="missing">
                      <b>Still needed ({missing.length}):</b>{' '}
                      {missing.map(id => itemMap.get(id)?.name).join(' · ')}
                    </p>
                  )}
                  {substitutions.length > 0 && (
                    <p className="subs">
                      <b>Owned swaps:</b> {substitutions.join(' · ')}
                    </p>
                  )}
                  <div className="outfit-footer">
                    <span className="muted">Tap any piece to mark owned or view fit</span>
                    {outfit.reference && (
                      <a href={outfit.reference} target="_blank" rel="noreferrer">
                        Style ref ↗
                      </a>
                    )}
                  </div>
                </article>
              ))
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
            <p className="eyebrow">BUY MODE · WINTER → SUMMER/NORMAL → RAINY</p>
            <h2>Buy versatility first.</h2>
            <p className="muted">
              Ordered by versatility and season: Winter &amp; Core basics first, Summer &amp; Normal temp equally
              supported, and Rainy lowest priority.
            </p>
          </div>

          <div className="chips" style={{ paddingBottom: 4 }}>
            {(
              [
                ['all', 'All seasons'],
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
                  <p>
                    {item.group} · {seasonLabel[item.season]}
                  </p>
                  <h3>{item.name}</h3>
                  <small>{item.brands.join(', ')}</small>
                  <span className="versatility-tag">
                    Unlocks {coverage} outfits{completes ? ` · completes ${completes} now` : ''}
                  </span>
                  <strong>{item.price === 'Owned' ? 'Owned' : `₹${item.price}`}</strong>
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

function VisualPiece({ item, status, onSelect }: { item: Item; status: Status; onSelect: () => void }) {
  return (
    <button type="button" className="visual-piece" onClick={onSelect}>
      <div className="visual-piece-media">
        <img src={itemImage(item)} alt={item.name} loading="lazy" />
        <span className={`visual-piece-pill status-${status}`}>{shortStatus[status]}</span>
      </div>
      <div className="visual-piece-meta">
        <span>{item.category}</span>
        <strong>{item.name}</strong>
      </div>
    </button>
  )
}
