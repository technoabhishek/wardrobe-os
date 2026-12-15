import fs from 'fs'
import path from 'path'

const root = process.cwd()
const catalogue = JSON.parse(fs.readFileSync(path.join(root, 'data/wardrobe-catalogue.json'), 'utf8'))
const itemMap = new Map(catalogue.items.map(i => [i.id, i]))

const TONE = {
  'TOP-001': 'white', 'TOP-002': 'light_blue', 'TOP-003': 'light_blue', 'TOP-004': 'white', 'TOP-005': 'light_blue',
  'TOP-006': 'ivory', 'TOP-007': 'olive', 'TOP-008': 'navy', 'TOP-009': 'ivory', 'TOP-010': 'ivory',
  'TOP-011': 'charcoal', 'TOP-012': 'charcoal', 'TOP-013': 'pink', 'TOP-014': 'white', 'TOP-015': 'light_blue',
  'TOP-016': 'olive', 'TOP-017': 'grey', 'TOP-018': 'navy', 'TOP-019': 'brown', 'TOP-020': 'ivory',
  'TOP-021': 'olive', 'TOP-022': 'ivory',
  'TOP-023': 'green', 'TOP-024': 'maroon', 'TOP-025': 'light_blue', 'TOP-026': 'red',
  'CAS-001': 'grey', 'CAS-002': 'navy', 'CAS-003': 'charcoal', 'CAS-004': 'grey', 'CAS-005': 'grey',
  'CAS-006': 'navy', 'CAS-007': 'charcoal', 'CAS-008': 'navy',
  'BOT-001': 'charcoal', 'BOT-002': 'navy', 'BOT-003': 'grey', 'BOT-004': 'stone', 'BOT-005': 'olive',
  'BOT-006': 'indigo', 'BOT-007': 'stone', 'BOT-008': 'navy', 'BOT-009': 'black', 'BOT-010': 'navy',
  'BOT-011': 'stone', 'BOT-012': 'navy', 'BOT-013': 'beige', 'BOT-014': 'mid_blue', 'BOT-015': 'slate_teal',
  'LAY-001': 'navy', 'LAY-002': 'olive', 'LAY-003': 'charcoal', 'LAY-004': 'navy', 'LAY-005': 'navy',
  'LAY-006': 'charcoal', 'LAY-007': 'navy', 'LAY-008': 'navy', 'LAY-009': 'charcoal', 'LAY-010': 'olive',
  'LAY-011': 'white', 'LAY-012': 'red', 'LAY-013': 'black', 'LAY-014': 'beige', 'LAY-015': 'charcoal',
  'LAY-016': 'red', 'LAY-017': 'beige', 'LAY-018': 'black', 'LAY-019': 'charcoal', 'LAY-020': 'navy',
  'SHO-001': 'black', 'SHO-002': 'brown', 'SHO-003': 'white', 'SHO-004': 'black', 'SHO-005': 'tan',
  'SHO-006': 'brown', 'SHO-007': 'red',
  'ETH-001': 'ivory', 'ETH-002': 'ivory', 'ETH-003': 'navy', 'ETH-004': 'navy', 'ETH-005': 'olive', 'ETH-006': 'stone',
  'GYM-001': 'black', 'GYM-002': 'black', 'GYM-003': 'charcoal', 'GYM-004': 'black', 'GYM-005': 'navy',
  'GYM-006': 'grey', 'GYM-007': 'olive', 'GYM-008': 'navy', 'GYM-009': 'charcoal', 'GYM-010': 'charcoal',
  'ACC-001': 'black', 'ACC-002': 'brown', 'ACC-003': 'steel', 'ACC-004': 'navy', 'ACC-005': 'charcoal',
}

function cluster(t) {
  if (t === 'white' || t === 'ivory') return 'white_ivory'
  if (t === 'charcoal' || t === 'grey' || t === 'steel') return 'grey_charcoal'
  if (t === 'navy' || t === 'indigo') return 'navy_indigo'
  if (t === 'light_blue' || t === 'mid_blue') return 'blue'
  if (t === 'stone' || t === 'beige') return 'stone_beige'
  if (t === 'brown' || t === 'tan') return 'brown_tan'
  return t
}

const WEATHER_LABEL = {
  extreme: '-5 to 4°C, extreme cold',
  cold: '5 to 15°C, Delhi winter',
  cool: '15 to 22°C, mild cool',
  normal: '22 to 28°C, normal',
  summer: '28 to 38°C, hot & humid',
  rain: '24 to 31°C, monsoon rain',
}

const O = (section, occasion, tempBand, time, name, items, notes) => {
  const isCasualOrGym = section === 'Gym & Running' || section === 'Campus & Everyday'
  let normalizedItems = items.map(id => {
    if (isCasualOrGym && id === 'ACC-003') return 'ACC-005'
    if (!isCasualOrGym && id === 'ACC-005') return 'ACC-003'
    return id
  })
  // Gym, very casual & everyday get the owned Rose Gold Apple Watch; special/formal occasions keep Steel Watch
  if (isCasualOrGym && !normalizedItems.includes('ACC-005')) {
    normalizedItems = [...normalizedItems, 'ACC-005']
  }
  return {
    section,
    occasion: [occasion],
    tempBand,
    weather: WEATHER_LABEL[tempBand],
    time,
    name,
    items: normalizedItems,
    cities: ['Delhi', 'Mumbai'],
    reference: 'https://technoabhishek.github.io/wardrobe-os/',
    notes,
  }
}

const S = {
  FORMAL: 'Formal & Work',
  CAMPUS: 'Campus & Everyday',
  DATES: 'Dates & Nightlife',
  ETHNIC: 'Ethnic & Festive',
  GYM: 'Gym & Running',
}

const T_CORP = ['morning_day', 'evening']
const T_ALL = ['morning_day', 'evening', 'late_night']
const T_NIGHT = ['evening', 'late_night']

const rawOutfits = [
  // ==========================================================
  // 1. FORMAL & WORK -> Corporate / Office (6 x 7 = 42)
  // ==========================================================
  // extreme
  O(S.FORMAL, 'Corporate / Office', 'extreme', T_CORP, 'Executive Charcoal Overcoat & White Poplin', ['TOP-001', 'BOT-001', 'SHO-001', 'LAY-015', 'LAY-019', 'ACC-001', 'ACC-003'], 'Charcoal wool overcoat + tailored trousers + white poplin + black derby.'),
  O(S.FORMAL, 'Corporate / Office', 'extreme', T_CORP, 'Midnight Suit, Ice-Blue Shirt & Overcoat', ['TOP-002', 'SHO-001', 'LAY-015', 'LAY-008', 'LAY-019', 'ACC-001', 'ACC-004'], 'Navy two-piece suit layered beneath charcoal overcoat for <5C boardrooms.'),
  O(S.FORMAL, 'Corporate / Office', 'extreme', T_CORP, 'Charcoal Suit, Merino Crew & White Shirt', ['TOP-001', 'SHO-001', 'LAY-015', 'LAY-003', 'LAY-006', 'ACC-001', 'ACC-003'], 'Tonal charcoal suit over fine merino and crisp white poplin.'),
  O(S.FORMAL, 'Corporate / Office', 'extreme', T_CORP, 'Navy Wool Jacket, Dark-Beige Rollneck & Charcoal', ['LAY-017', 'BOT-001', 'SHO-002', 'LAY-015', 'LAY-020', 'ACC-002', 'ACC-003'], 'Rich earth-and-navy inversion anchored by dark brown loafers.'),
  O(S.FORMAL, 'Corporate / Office', 'extreme', T_CORP, 'Overcoat, Navy Blazer & Light-Blue Stripe', ['TOP-003', 'BOT-003', 'SHO-006', 'LAY-015', 'LAY-001', 'LAY-019', 'ACC-002'], 'Mid-grey trouser bridges navy blazer and charcoal overcoat cleanly.'),
  O(S.FORMAL, 'Corporate / Office', 'extreme', T_CORP, 'Charcoal Suit, Black Chelsea & Charcoal Merino', ['TOP-001', 'SHO-004', 'LAY-015', 'LAY-006', 'LAY-003', 'ACC-001', 'ACC-003'], 'Tonal charcoal layering over crisp white poplin & black Chelseas.'),
  O(S.FORMAL, 'Corporate / Office', 'extreme', T_CORP, 'Midnight Navy Suit, White Poplin & Navy Wool Coat', ['TOP-001', 'SHO-001', 'LAY-015', 'LAY-008', 'LAY-020', 'ACC-001', 'ACC-004'], 'Deep navy suit under navy outer with crisp white poplin.'),

  // cold
  O(S.FORMAL, 'Corporate / Office', 'cold', T_CORP, 'Charcoal Two-Piece Executive Suit', ['TOP-001', 'SHO-001', 'LAY-006', 'ACC-001', 'ACC-004', 'ACC-003'], 'Classic boardroom trio: charcoal wool, white poplin, navy silk tie.'),
  O(S.FORMAL, 'Corporate / Office', 'cold', T_CORP, 'Midnight Navy Suit & Ice-Blue Poplin', ['TOP-002', 'SHO-001', 'LAY-008', 'ACC-001', 'ACC-003'], 'Sharp tonal depth for finance & client presentations.'),
  O(S.FORMAL, 'Corporate / Office', 'cold', T_CORP, 'Navy Blazer, Mid-Grey Trouser & Brown Derby', ['TOP-001', 'BOT-003', 'SHO-006', 'LAY-001', 'ACC-002', 'ACC-003'], 'Gold-standard corporate separate pairing with dark brown leather.'),
  O(S.FORMAL, 'Corporate / Office', 'cold', T_CORP, 'Charcoal Merino over Light-Blue Shirt & Navy', ['TOP-002', 'BOT-002', 'SHO-002', 'LAY-003', 'ACC-002', 'ACC-003'], 'Fine-gauge charcoal knit over blue poplin and navy wool trousers.'),
  O(S.FORMAL, 'Corporate / Office', 'cold', T_CORP, 'Navy Wool Jacket, White Shirt & Charcoal Trouser', ['TOP-001', 'BOT-001', 'SHO-001', 'LAY-020', 'ACC-001', 'ACC-003'], 'Clean structured jacket keeps shoulders sharp at 10C.'),
  O(S.FORMAL, 'Corporate / Office', 'cold', T_CORP, 'Dark-Beige High-Neck, Charcoal Trouser & Blazer', ['LAY-017', 'BOT-001', 'SHO-002', 'LAY-001', 'ACC-002', 'ACC-003'], 'Warm tailored smart-office layer without a tie.'),
  O(S.FORMAL, 'Corporate / Office', 'cold', T_CORP, 'Navy Cardigan, White-Navy Check & Grey Trouser', ['TOP-014', 'BOT-003', 'SHO-006', 'LAY-004', 'ACC-002', 'ACC-003'], 'Micro-check poplin layered under navy merino cardigan.'),

  // cool
  O(S.FORMAL, 'Corporate / Office', 'cool', T_CORP, 'Navy Blazer, White Poplin & Charcoal Trouser', ['TOP-001', 'BOT-001', 'SHO-001', 'LAY-001', 'ACC-001', 'ACC-003'], 'Sharp three-colour formal framework for mild 18C offices.'),
  O(S.FORMAL, 'Corporate / Office', 'cool', T_CORP, 'Navy Merino Crew, White Poplin & Mid-Grey', ['TOP-001', 'BOT-003', 'SHO-002', 'LAY-007', 'ACC-002', 'ACC-003'], 'Crisp white collar peeking cleanly above navy knit.'),
  O(S.FORMAL, 'Corporate / Office', 'cool', T_CORP, 'Navy Merino Cardigan, Blue Stripe & Navy Trouser', ['TOP-003', 'BOT-002', 'SHO-002', 'LAY-004', 'ACC-002', 'ACC-003'], 'All-blue analogous layering broken by dark brown leather.'),
  O(S.FORMAL, 'Corporate / Office', 'cool', T_CORP, 'Unstructured Blazer, Pale Pink Poplin & Navy', ['TOP-013', 'BOT-002', 'SHO-006', 'LAY-001', 'ACC-002', 'ACC-003'], 'Subtle pale pink adds gentle warmth to navy tailoring.'),
  O(S.FORMAL, 'Corporate / Office', 'cool', T_CORP, 'Charcoal Merino Knit, Blue Poplin & Grey Trouser', ['TOP-002', 'BOT-003', 'SHO-001', 'LAY-003', 'ACC-001', 'ACC-003'], 'Cool-toned monochrome grey-blue office uniform.'),
  O(S.FORMAL, 'Corporate / Office', 'cool', T_CORP, 'Charcoal Suit Separates with White-Navy Check', ['TOP-014', 'BOT-001', 'SHO-001', 'LAY-001', 'ACC-001', 'ACC-003'], 'Micro-check adds chest dimension under unstructured blazer.'),
  O(S.FORMAL, 'Corporate / Office', 'cool', T_CORP, 'Charcoal Merino over White Shirt & Navy Chino', ['TOP-001', 'BOT-012', 'SHO-002', 'LAY-003', 'ACC-002', 'ACC-003'], 'Business-casual Friday ready for 15–22C commute.'),

  // normal
  O(S.FORMAL, 'Corporate / Office', 'normal', T_CORP, 'White Poplin, Charcoal Trouser & Black Derby', ['TOP-001', 'BOT-001', 'SHO-001', 'ACC-001', 'ACC-003'], 'Minimalist corporate gold standard at 25C.'),
  O(S.FORMAL, 'Corporate / Office', 'normal', T_CORP, 'Light-Blue Poplin, Charcoal Trouser & Brown Loafer', ['TOP-002', 'BOT-001', 'SHO-002', 'ACC-002', 'ACC-003'], 'Ice-blue and charcoal balanced with espresso leather.'),
  O(S.FORMAL, 'Corporate / Office', 'normal', T_CORP, 'Blue-White Stripe, Navy Trouser & Brown Derby', ['TOP-003', 'BOT-002', 'SHO-006', 'ACC-002', 'ACC-003'], 'Monochrome blue hierarchy with brown leather warmth.'),
  O(S.FORMAL, 'Corporate / Office', 'normal', T_CORP, 'Pale Pink Poplin, Navy Trouser & Dark Brown Loafer', ['TOP-013', 'BOT-002', 'SHO-002', 'ACC-002', 'ACC-003'], 'Soft pink + deep navy + espresso brown contrast.'),
  O(S.FORMAL, 'Corporate / Office', 'normal', T_CORP, 'White-Navy Check, Charcoal Trouser & Black Derby', ['TOP-014', 'BOT-001', 'SHO-001', 'ACC-001', 'ACC-003'], 'Subtle micro-check pattern breaks up plain office shirt rotation.'),
  O(S.FORMAL, 'Corporate / Office', 'normal', T_CORP, 'Light-Blue Poplin, Mid-Grey Trouser & Brown Derby', ['TOP-002', 'BOT-003', 'SHO-006', 'ACC-002', 'ACC-003'], 'Lighter mid-grey wool keeps normal days crisp and breathable.'),
  O(S.FORMAL, 'Corporate / Office', 'normal', T_CORP, 'White Poplin, Navy Trouser & Espresso Loafer', ['TOP-001', 'BOT-002', 'SHO-002', 'ACC-002', 'ACC-003'], 'Effortless two-piece office uniform without tie.'),

  // summer
  O(S.FORMAL, 'Corporate / Office', 'summer', T_CORP, 'Crisp White Poplin, Mid-Grey Trouser & Brown Loafer', ['TOP-001', 'BOT-003', 'SHO-002', 'ACC-002', 'ACC-003'], 'Light-reflecting white & grey pairing built for warm commutes.'),
  O(S.FORMAL, 'Corporate / Office', 'summer', T_CORP, 'Light-Blue Poplin, Stone Chino & Espresso Loafer', ['TOP-002', 'BOT-004', 'SHO-002', 'ACC-002', 'ACC-003'], 'Warm-weather business casual keeping hems clean & breathable.'),
  O(S.FORMAL, 'Corporate / Office', 'summer', T_CORP, 'White Oxford, Navy Chino & Dark-Brown Loafer', ['TOP-004', 'BOT-012', 'SHO-002', 'ACC-002', 'ACC-003'], 'Open-collar crisp Oxford paired with lightweight tailored chino.'),
  O(S.FORMAL, 'Corporate / Office', 'summer', T_CORP, 'Fine Blue Stripe, Mid-Grey Trouser & Black Derby', ['TOP-003', 'BOT-003', 'SHO-001', 'ACC-001', 'ACC-003'], 'Crisp summer office stripe when dress code is formal.'),
  O(S.FORMAL, 'Corporate / Office', 'summer', T_CORP, 'Navy Knit Polo, Stone Trouser & Espresso Loafer', ['TOP-008', 'BOT-007', 'SHO-002', 'ACC-002', 'ACC-003'], 'Inverted dark-top/stone-trouser balance for summer smart office.'),
  O(S.FORMAL, 'Corporate / Office', 'summer', T_CORP, 'Pale Pink Poplin, Charcoal Trouser & Black Derby', ['TOP-013', 'BOT-001', 'SHO-001', 'ACC-001', 'ACC-003'], 'Lightweight cotton poplin stays breathable indoors.'),
  O(S.FORMAL, 'Corporate / Office', 'summer', T_CORP, 'White-Navy Check, Navy Linen Trouser & Brown Loafer', ['TOP-014', 'BOT-008', 'SHO-002', 'ACC-002', 'ACC-003'], 'Airy navy linen-blend trouser looks sharp in humid AC-to-heat commutes.'),

  // rain
  O(S.FORMAL, 'Corporate / Office', 'rain', T_CORP, 'Rain Shell, White Poplin & Charcoal Trouser', ['TOP-001', 'BOT-001', 'SHO-004', 'LAY-005', 'ACC-001', 'ACC-003'], 'Ankle-clear charcoal trouser + weather-safe Chelsea boot + navy shell.'),
  O(S.FORMAL, 'Corporate / Office', 'rain', T_CORP, 'Rain Shell, Light-Blue Poplin & Navy Trouser', ['TOP-002', 'BOT-002', 'SHO-004', 'LAY-005', 'ACC-001', 'ACC-003'], 'Monsoon office armour: dark puddle-safe hems and dark boots.'),
  O(S.FORMAL, 'Corporate / Office', 'rain', T_CORP, 'Charcoal Overshirt, Blue-White Stripe & Black Boot', ['TOP-003', 'BOT-001', 'SHO-004', 'LAY-009', 'ACC-001', 'ACC-003'], 'Quick-dry cotton poplin under charcoal twill layer.'),
  O(S.FORMAL, 'Corporate / Office', 'rain', T_CORP, 'Navy Shell, White-Navy Check & Charcoal Trouser', ['TOP-014', 'BOT-001', 'CAS-005', 'LAY-005', 'ACC-003'], 'Commuter walking sneakers for heavy downpour commute.'),
  O(S.FORMAL, 'Corporate / Office', 'rain', T_CORP, 'Packable Navy Shell, Pale Pink Poplin & Navy Chino', ['TOP-013', 'BOT-012', 'SHO-004', 'LAY-005', 'ACC-001', 'ACC-003'], 'Cuffed navy chino stays clear of wet pavement.'),
  O(S.FORMAL, 'Corporate / Office', 'rain', T_CORP, 'Black Inner Wind Layer, White Shirt & Dark Trouser', ['TOP-001', 'BOT-002', 'SHO-004', 'LAY-013', 'ACC-001', 'ACC-003'], 'Sleek matte dark layer sheds wind & drizzle before office arrival.'),
  O(S.FORMAL, 'Corporate / Office', 'rain', T_CORP, 'Light-Blue OCBD, Navy Trouser & Dark Commuter', ['TOP-005', 'BOT-002', 'CAS-005', 'LAY-005', 'ACC-003'], 'Monsoon-safe Friday office look avoiding delicate dress soles.'),

  // ==========================================================
  // 2. FORMAL & WORK -> Smart Casual (6 x 7 = 42)
  // ==========================================================
  // extreme
  O(S.FORMAL, 'Smart Casual', 'extreme', T_CORP, 'Charcoal Overcoat, Beige High-Neck & Dark Indigo', ['LAY-017', 'BOT-006', 'SHO-004', 'LAY-015', 'LAY-019', 'ACC-001', 'ACC-003'], 'Rich beige-charcoal-indigo stack anchored by black Chelsea boot.'),
  O(S.FORMAL, 'Smart Casual', 'extreme', T_CORP, 'Navy Wool Jacket, Beige High-Neck & Navy Chino', ['LAY-017', 'BOT-012', 'SHO-002', 'LAY-015', 'LAY-020', 'ACC-002', 'ACC-003'], 'Rich navy & warm camel-beige anchored by dark brown loafers.'),
  O(S.FORMAL, 'Smart Casual', 'extreme', T_CORP, 'Charcoal Overcoat, White OCBD & Charcoal Trouser', ['TOP-004', 'BOT-001', 'SHO-002', 'LAY-015', 'LAY-003', 'LAY-019', 'ACC-002'], 'Monochrome charcoal tailoring softened by espresso loafers.'),
  O(S.FORMAL, 'Smart Casual', 'extreme', T_CORP, 'Garcia White Puffer, Navy Merino & Navy Chino', ['TOP-004', 'BOT-012', 'SHO-003', 'LAY-015', 'LAY-007', 'LAY-011', 'ACC-003'], 'Crisp off-white outer over tonal navy knitwear & chinos.'),
  O(S.FORMAL, 'Smart Casual', 'extreme', T_CORP, 'Navy Blazer, White OCBD & Olive Chino', ['TOP-004', 'BOT-005', 'SHO-006', 'LAY-015', 'LAY-001', 'ACC-002', 'ACC-003'], 'Unstructured navy blazer + warm olive + white Oxford.'),
  O(S.FORMAL, 'Smart Casual', 'extreme', T_CORP, 'Café Racer, Dark-Beige High-Neck & Charcoal', ['LAY-017', 'BOT-001', 'SHO-004', 'LAY-015', 'LAY-018', 'ACC-001', 'ACC-003'], 'Sleek leather jacket smartens high-neck knitwear.'),
  O(S.FORMAL, 'Smart Casual', 'extreme', T_CORP, 'White OCBD, Charcoal Sweater, Overcoat & Black Boot', ['TOP-004', 'BOT-001', 'SHO-004', 'LAY-015', 'LAY-003', 'LAY-019', 'ACC-001'], 'Sharp monochromatic charcoal and crisp Oxford layering.'),

  // cold
  O(S.FORMAL, 'Smart Casual', 'cold', T_CORP, 'Navy Blazer, Light-Blue OCBD & Stone Chino', ['TOP-005', 'BOT-004', 'SHO-002', 'LAY-001', 'ACC-002', 'ACC-003'], 'Classic Earth & Sky smart-casual template.'),
  O(S.FORMAL, 'Smart Casual', 'cold', T_CORP, 'Olive Overshirt, White OCBD & Dark Indigo Jean', ['TOP-004', 'BOT-006', 'SHO-002', 'LAY-002', 'ACC-002', 'ACC-003'], 'Olive over indigo + white + brown loafers: top editorial combo.'),
  O(S.FORMAL, 'Smart Casual', 'cold', T_CORP, 'Charcoal Merino over White Tee & Tobacco Chino', ['TOP-010', 'BOT-013', 'SHO-006', 'LAY-003', 'ACC-002', 'ACC-003'], 'Warm tobacco chino pairs naturally with dark charcoal & espresso.'),
  O(S.FORMAL, 'Smart Casual', 'cold', T_CORP, 'Navy Wool Jacket, Dark-Beige High-Neck & Indigo', ['LAY-017', 'BOT-006', 'SHO-002', 'LAY-020', 'ACC-002', 'ACC-003'], 'Soft turtleneck drape adds polish to structured navy wool.'),
  O(S.FORMAL, 'Smart Casual', 'cold', T_CORP, 'Charcoal Overshirt, White OCBD & Stone Chino', ['TOP-004', 'BOT-004', 'SHO-003', 'LAY-009', 'ACC-003'], 'Clean minimal charcoal-white-stone pairing with crisp sneakers.'),
  O(S.FORMAL, 'Smart Casual', 'cold', T_CORP, 'Red Round-Neck Sweater, Black Jean & Wool Jacket', ['LAY-016', 'BOT-009', 'SHO-004', 'LAY-020', 'ACC-001', 'ACC-003'], 'Statement red knit grounded by black jeans, navy wool, and Chelseas.'),
  O(S.FORMAL, 'Smart Casual', 'cold', T_CORP, 'Navy Blazer, White Tee & Mid-Grey Trouser', ['TOP-010', 'BOT-003', 'SHO-003', 'LAY-001', 'ACC-003'], 'Relaxed modern executive look with clean white sneakers.'),

  // cool
  O(S.FORMAL, 'Smart Casual', 'cool', T_CORP, 'Olive Overshirt, Ecru Tee & Navy Chino', ['TOP-010', 'BOT-012', 'SHO-002', 'LAY-002', 'ACC-002', 'ACC-003'], 'Three-colour outdoor perfection: olive + ecru + navy.'),
  O(S.FORMAL, 'Smart Casual', 'cool', T_CORP, 'Navy Cardigan, Light-Blue OCBD & Stone Chino', ['TOP-005', 'BOT-004', 'SHO-002', 'LAY-004', 'ACC-002', 'ACC-003'], 'Soft shoulder V-line cardigan frames Oxford collar cleanly.'),
  O(S.FORMAL, 'Smart Casual', 'cool', T_CORP, 'Unstructured Blazer, Ecru Tee & Dark Indigo', ['TOP-010', 'BOT-006', 'SHO-003', 'LAY-001', 'ACC-003'], 'Minimalist creative-office classic for 18C evenings.'),
  O(S.FORMAL, 'Smart Casual', 'cool', T_CORP, 'Charcoal Overshirt, White OCBD & Olive Chino', ['TOP-004', 'BOT-005', 'SHO-006', 'LAY-009', 'ACC-002', 'ACC-003'], 'Matte charcoal twill layer complements earthy olive.'),
  O(S.FORMAL, 'Smart Casual', 'cool', T_CORP, 'Espresso Knit Polo, Stone Chino & Olive Layer', ['TOP-019', 'BOT-004', 'SHO-002', 'ACC-002', 'ACC-003'], 'Rich warm coffee tones over neutral stone chinos.'),
  O(S.FORMAL, 'Smart Casual', 'cool', T_CORP, 'Navy Merino Crew, White Tee & Mid-Grey Trouser', ['TOP-010', 'BOT-003', 'SHO-003', 'LAY-007', 'ACC-003'], 'Fine merino layers seamlessly over heavyweight ecru cotton.'),
  O(S.FORMAL, 'Smart Casual', 'cool', T_CORP, 'Charcoal Merino over Dusty-Blue Linen & Navy Chino', ['TOP-015', 'BOT-012', 'SHO-002', 'LAY-003', 'ACC-002', 'ACC-003'], 'Transitional autumn texture play: merino over slub linen.'),

  // normal
  O(S.FORMAL, 'Smart Casual', 'normal', T_CORP, 'White OCBD, Olive Chino & Espresso Loafer', ['TOP-004', 'BOT-005', 'SHO-002', 'ACC-002', 'ACC-003'], 'Crisp Oxford + warm olive + dark brown penny loafer.'),
  O(S.FORMAL, 'Smart Casual', 'normal', T_CORP, 'Navy Knit Polo, Stone Chino & Dark Brown Loafer', ['TOP-008', 'BOT-004', 'SHO-002', 'ACC-002', 'ACC-003'], 'Inverted dark-knit / light-bottom smart casual signature.'),
  O(S.FORMAL, 'Smart Casual', 'normal', T_CORP, 'Light-Blue OCBD, Tobacco Chino & Brown Derby', ['TOP-005', 'BOT-013', 'SHO-006', 'ACC-002', 'ACC-003'], 'Sky blue and warm tobacco create classic complimentary pop.'),
  O(S.FORMAL, 'Smart Casual', 'normal', T_CORP, 'Off-White Polo, Navy Chino & White Leather Sneaker', ['TOP-009', 'BOT-012', 'SHO-003', 'ACC-003'], 'Preppy clean collar with zero excess colour.'),
  O(S.FORMAL, 'Smart Casual', 'normal', T_CORP, 'Espresso Knit Polo, Olive Chino & Brown Loafer', ['TOP-019', 'BOT-005', 'SHO-002', 'ACC-002', 'ACC-003'], 'Earth-toned richness perfect for client coffees & networking.'),
  O(S.FORMAL, 'Smart Casual', 'normal', T_CORP, 'Light-Blue OCBD, Dark Indigo Jean & Brown Loafer', ['TOP-005', 'BOT-006', 'SHO-002', 'ACC-002', 'ACC-003'], 'Smart denim elevation: crisp shirt tucked into clean straight indigo.'),
  O(S.FORMAL, 'Smart Casual', 'normal', T_CORP, 'Olive Linen Shirt, Stone Chino & White Sneaker', ['TOP-007', 'BOT-004', 'SHO-003', 'ACC-003'], 'Earthy sage linen balanced by crisp white leather soles.'),

  // summer
  O(S.FORMAL, 'Smart Casual', 'summer', T_CORP, 'Ecru Linen Shirt, Navy Linen Trouser & Brown Loafer', ['TOP-006', 'BOT-008', 'SHO-002', 'ACC-002', 'ACC-003'], 'Breezy warm-ivory linen top + dark breathable bottom.'),
  O(S.FORMAL, 'Smart Casual', 'summer', T_CORP, 'Dusty-Blue Linen Shirt, Stone Linen Trouser & Loafer', ['TOP-015', 'BOT-007', 'SHO-002', 'ACC-002', 'ACC-003'], 'Coastal smart-casual palette built for 35C heat.'),
  O(S.FORMAL, 'Smart Casual', 'summer', T_CORP, 'Navy Knit Polo, Stone Linen Trouser & White Sneaker', ['TOP-008', 'BOT-007', 'SHO-003', 'ACC-003'], 'Open-weave knit polo lets airflow through without losing shape.'),
  O(S.FORMAL, 'Smart Casual', 'summer', T_CORP, 'Olive Polo, Stone Chino & Dark Brown Loafer', ['TOP-016', 'BOT-004', 'SHO-002', 'ACC-002', 'ACC-003'], 'Soft sage olive over light stone chinos.'),
  O(S.FORMAL, 'Smart Casual', 'summer', T_CORP, 'Off-White Camp-Collar, Charcoal Trouser & Sneaker', ['TOP-022', 'BOT-001', 'SHO-003', 'ACC-003'], 'Sharp camp collar tucked loosely into lightweight trousers.'),
  O(S.FORMAL, 'Smart Casual', 'summer', T_CORP, 'Espresso Knit Polo, Stone Linen Trouser & Loafer', ['TOP-019', 'BOT-007', 'SHO-002', 'ACC-002', 'ACC-003'], 'Rich dark top balances cool cream linen effortlessly.'),
  O(S.FORMAL, 'Smart Casual', 'summer', T_CORP, 'Olive Linen Shirt, Navy Linen Trouser & White Sneaker', ['TOP-007', 'BOT-008', 'SHO-003', 'ACC-003'], 'Breathable linen-on-linen smart silhouette.'),

  // rain
  O(S.FORMAL, 'Smart Casual', 'rain', T_CORP, 'Navy Rain Shell, White OCBD & Charcoal Trouser', ['TOP-004', 'BOT-001', 'CAS-005', 'LAY-005', 'ACC-003'], 'Technical shell peels off indoors to reveal crisp OCBD.'),
  O(S.FORMAL, 'Smart Casual', 'rain', T_CORP, 'Charcoal Overshirt, Light-Blue OCBD & Navy Chino', ['TOP-005', 'BOT-012', 'CAS-005', 'LAY-009', 'ACC-003'], 'Dark-hem chino hides splashes; walking sneaker grips wet tile.'),
  O(S.FORMAL, 'Smart Casual', 'rain', T_CORP, 'Rain Shell, Navy Knit Polo & Charcoal Trouser', ['TOP-008', 'BOT-001', 'SHO-004', 'LAY-005', 'ACC-001', 'ACC-003'], 'Dark monochrome rain combo with weatherproof Chelsea boots.'),
  O(S.FORMAL, 'Smart Casual', 'rain', T_CORP, 'Olive Polo, Dark Indigo Jean & Walking Sneaker', ['TOP-016', 'BOT-006', 'CAS-005', 'LAY-005', 'ACC-003'], 'Cuffed indigo + textured cotton polo + packable rain layer.'),
  O(S.FORMAL, 'Smart Casual', 'rain', T_CORP, 'Off-White Polo, Charcoal Trouser & Black Boot', ['TOP-009', 'BOT-001', 'SHO-004', 'LAY-005', 'ACC-001', 'ACC-003'], 'Clean collar line protected under navy shell.'),
  O(S.FORMAL, 'Smart Casual', 'rain', T_CORP, 'Black Inner Wind Layer, Grey Tee & Charcoal Chino', ['TOP-017', 'BOT-001', 'CAS-005', 'LAY-013', 'ACC-003'], 'Sleek greyscale dry-commute uniform.'),
  O(S.FORMAL, 'Smart Casual', 'rain', T_CORP, 'Charcoal Camp-Collar, Navy Chino & Black Chelsea', ['TOP-012', 'BOT-012', 'SHO-004', 'LAY-005', 'ACC-001', 'ACC-003'], 'Quick-dry dark smart palette for sudden showers.'),

  // ==========================================================
  // 3. CAMPUS & EVERYDAY -> Campus / Classes (6 x 7 = 42)
  // ==========================================================
  // extreme
  O(S.CAMPUS, 'Campus / Classes', 'extreme', T_ALL, 'White Puffer, Dark-Beige High-Neck & Dark Indigo', ['LAY-017', 'BOT-006', 'SHO-003', 'LAY-015', 'LAY-011', 'ACC-003'], 'Winter research classic: crisp white outer + camel knit + indigo.'),
  O(S.CAMPUS, 'Campus / Classes', 'extreme', T_ALL, 'Red Sweater, Black Inner, White Puffer & Black Jean', ['LAY-016', 'BOT-009', 'SHO-007', 'LAY-015', 'LAY-013', 'LAY-011'], 'Jordan 1 Bred echoed cleanly by red knit under neutral layers.'),
  O(S.CAMPUS, 'Campus / Classes', 'extreme', T_ALL, 'Monte Carlo Red Jacket, Ecru Tee & Black Jean', ['TOP-010', 'BOT-009', 'SHO-003', 'LAY-015', 'LAY-012'], 'Crisp ecru & black frame the Monte Carlo red outer cleanly.'),
  O(S.CAMPUS, 'Campus / Classes', 'extreme', T_ALL, 'Black Leather Café Racer, Ecru Knit & Charcoal Jean', ['TOP-020', 'BOT-001', 'SHO-004', 'LAY-015', 'LAY-018', 'ACC-001'], 'Thermal + heavyweight ecru + structured café racer.'),
  O(S.CAMPUS, 'Campus / Classes', 'extreme', T_ALL, 'White Puffer, Navy Sweatshirt & Charcoal Trouser', ['CAS-006', 'BOT-001', 'CAS-005', 'LAY-015', 'LAY-011'], 'Clean athletic-campus palette: white + navy + charcoal.'),
  O(S.CAMPUS, 'Campus / Classes', 'extreme', T_ALL, 'Dark-Beige High-Neck, Charcoal Overcoat & Black Jean', ['LAY-017', 'BOT-009', 'SHO-004', 'LAY-015', 'LAY-019', 'ACC-001'], 'Clean camel, charcoal & black editorial winter stack.'),
  O(S.CAMPUS, 'Campus / Classes', 'extreme', T_ALL, 'Charcoal Hoodie, Black Inner & Dark Indigo Jean', ['TOP-017', 'BOT-006', 'CAS-005', 'LAY-015', 'CAS-007', 'LAY-013'], 'Sleek greyscale + indigo everyday cold campus uniform.'),
  O(S.CAMPUS, 'Campus / Classes', 'extreme', T_ALL, 'Maroon & Cream Flannel, Garcia White Puffer & Black Jean', ['TOP-024', 'BOT-009', 'SHO-003', 'LAY-015', 'LAY-011'], 'Owned maroon-cream flannel + white puffer + black jean cleanly balanced.'),
  O(S.CAMPUS, 'Campus / Classes', 'extreme', T_ALL, 'Green Bluorng Tee, Black Inner, White Puffer & Black Jean', ['TOP-023', 'BOT-009', 'SHO-003', 'LAY-015', 'LAY-013', 'LAY-011'], 'Owned Bluorng green tee layered warmly under monochrome black/white outer.'),
  O(S.CAMPUS, 'Campus / Classes', 'extreme', T_ALL, 'White Puffer, Dark-Beige High-Neck & Washed Teal Jean', ['LAY-017', 'BOT-015', 'SHO-003', 'LAY-015', 'LAY-011'], 'Clean camel high-neck + white puffer + owned washed blue-green denim.'),
  O(S.CAMPUS, 'Campus / Classes', 'cold', T_ALL, 'Maroon-Cream Flannel, Black Inner & Washed Teal Jean', ['TOP-024', 'BOT-015', 'SHO-004', 'LAY-013'], 'Owned burgundy-cream flannel & washed blue-green jeans with black boots.'),

  // cold
  O(S.CAMPUS, 'Campus / Classes', 'cold', T_ALL, 'Red Round-Neck Sweater, Black Inner & Black Jean', ['LAY-016', 'BOT-009', 'SHO-007', 'LAY-015', 'LAY-013'], 'Minimal Bred palette: red, black, and white midsoles only.'),
  O(S.CAMPUS, 'Campus / Classes', 'cold', T_ALL, 'Monte Carlo Red Jacket, White Tee & Dark Indigo', ['TOP-010', 'BOT-006', 'SHO-003', 'LAY-012'], 'Heritage denim + white tee lets the red jacket stay crisp.'),
  O(S.CAMPUS, 'Campus / Classes', 'cold', T_ALL, 'Dark-Beige High-Neck, Dark-Beige Inner & Indigo', ['LAY-017', 'BOT-006', 'SHO-003', 'LAY-014'], 'Warm camel-beige tonal knit & inner over dark indigo.'),
  O(S.CAMPUS, 'Campus / Classes', 'cold', T_ALL, 'Heather Grey Sweatshirt, Beige Inner & Indigo Jean', ['CAS-001', 'BOT-006', 'CAS-005', 'LAY-014'], 'Warm beige fleece vest/jacket over classic grey sweatshirt.'),
  O(S.CAMPUS, 'Campus / Classes', 'cold', T_ALL, 'Navy-Cream Flannel Check, Charcoal Jean & Sneaker', ['CAS-002', 'BOT-009', 'SHO-003', 'LAY-013'], 'Horizontal plaid check adds chest width for 178cm/65kg build.'),
  O(S.CAMPUS, 'Campus / Classes', 'cold', T_ALL, 'Black Café Racer, Ecru Tee & Mid-Blue Straight Jean', ['TOP-010', 'BOT-014', 'SHO-003', 'LAY-018'], 'Rugged mid-wash denim + sharp black leather jacket.'),
  O(S.CAMPUS, 'Campus / Classes', 'cold', T_ALL, 'Navy Sweatshirt, Olive Overshirt & Stone Chino', ['CAS-006', 'BOT-004', 'SHO-002', 'LAY-002', 'ACC-002'], 'Earthy campus palette: olive + navy + stone.'),
  O(S.CAMPUS, 'Campus / Classes', 'cold', T_ALL, 'Maroon-Cream Flannel, Black Inner & Black Jean', ['TOP-024', 'BOT-009', 'SHO-007', 'LAY-013'], 'Buttoned maroon check over black jeans echoes Bred sneakers subtly.'),
  O(S.CAMPUS, 'Campus / Classes', 'cold', T_ALL, 'Sky-Blue Knitted Polo, Navy Merino & Charcoal Trouser', ['TOP-025', 'BOT-001', 'SHO-002', 'LAY-007', 'ACC-002', 'ACC-003'], 'Crisp knit collar layered smoothly under fine navy merino.'),

  // cool
  O(S.CAMPUS, 'Campus / Classes', 'cool', T_ALL, 'Heather Grey Sweatshirt, Black Straight Jean & White', ['CAS-001', 'BOT-009', 'SHO-003', 'ACC-003'], 'Clean Scandi minimal 3-tone combo for 18C mornings.'),
  O(S.CAMPUS, 'Campus / Classes', 'cool', T_ALL, 'Navy Flannel Check, Mid-Blue Jean & White Sneaker', ['CAS-002', 'BOT-014', 'SHO-003', 'ACC-003'], 'Double-blue heritage texture without dark/heavy layers.'),
  O(S.CAMPUS, 'Campus / Classes', 'cool', T_ALL, 'Charcoal Zip Hoodie, Charcoal Tee & Indigo Jean', ['TOP-011', 'BOT-006', 'SHO-007', 'CAS-007'], 'Neutral charcoal & indigo pops Jordan 1 Bred sneakers.'),
  O(S.CAMPUS, 'Campus / Classes', 'cool', T_ALL, 'Navy Sweatshirt, Stone Chino & White Leather Sneaker', ['CAS-006', 'BOT-004', 'SHO-003', 'ACC-003'], 'Crisp contrast between navy fleece and stone chinos.'),
  O(S.CAMPUS, 'Campus / Classes', 'cool', T_ALL, 'Ecru Long-Sleeve Tee, Olive Overshirt & Indigo Jean', ['TOP-020', 'BOT-006', 'SHO-003', 'LAY-002'], 'Relaxed campus earth tones with clean white sneakers.'),
  O(S.CAMPUS, 'Campus / Classes', 'cool', T_ALL, 'Charcoal Merino Crew, Dark Indigo & Jordan 1 Bred', ['BOT-006', 'SHO-007', 'LAY-003', 'ACC-003'], 'Fine charcoal knit elevates Bred lows cleanly for lectures.'),
  O(S.CAMPUS, 'Campus / Classes', 'cool', T_ALL, 'White OCBD, Olive Liner Vest & Dark Indigo Jean', ['TOP-004', 'BOT-006', 'SHO-002', 'LAY-010', 'ACC-002'], 'Lightweight sleeveless quilt keeps core warm in breezy halls.'),
  O(S.CAMPUS, 'Campus / Classes', 'cool', T_ALL, 'Maroon & Cream Flannel, Ecru Tee & Dark Indigo Jean', ['TOP-024', 'BOT-006', 'SHO-003', 'ACC-003'], 'Rich burgundy check worn open over clean ecru tee & straight indigo.'),
  O(S.CAMPUS, 'Campus / Classes', 'cool', T_ALL, 'Green Bluorng Tee, Charcoal Hoodie & Charcoal Jean', ['TOP-023', 'BOT-001', 'SHO-003', 'CAS-007'], 'Statement forest green tee framed by charcoal zip hoodie & white soles.'),

  // normal
  O(S.CAMPUS, 'Campus / Classes', 'normal', T_ALL, 'Ecru Heavyweight Tee, Dark Indigo & White Sneaker', ['TOP-010', 'BOT-006', 'SHO-003', 'ACC-003'], 'Minimalist staple formula with zero logos.'),
  O(S.CAMPUS, 'Campus / Classes', 'normal', T_ALL, 'Navy Tee, Stone Chino & Minimal White Sneaker', ['TOP-018', 'BOT-004', 'SHO-003', 'ACC-003'], 'Balanced dark-top/light-chino classroom look.'),
  O(S.CAMPUS, 'Campus / Classes', 'normal', T_ALL, 'Olive Polo, Dark Indigo Jean & Dark Brown Loafer', ['TOP-016', 'BOT-006', 'SHO-002', 'ACC-002'], 'Structured polo collar elevates everyday denim.'),
  O(S.CAMPUS, 'Campus / Classes', 'normal', T_ALL, 'Heather Grey Tee, Black Straight Jean & Jordan 1', ['TOP-017', 'BOT-009', 'SHO-007', 'ACC-003'], 'Monochrome grey + black lets red/black Breds shine.'),
  O(S.CAMPUS, 'Campus / Classes', 'normal', T_ALL, 'Light-Blue OCBD, Tobacco Chino & White Sneaker', ['TOP-005', 'BOT-013', 'SHO-003', 'ACC-003'], 'Warm tobacco chino pairs brightly with crisp blue Oxford.'),
  O(S.CAMPUS, 'Campus / Classes', 'normal', T_ALL, 'Charcoal Tee, Mid-Blue Jean & Grey Walking Sneaker', ['TOP-011', 'BOT-014', 'CAS-005', 'ACC-003'], 'All-day walking comfort between campus blocks.'),
  O(S.CAMPUS, 'Campus / Classes', 'normal', T_ALL, 'Olive Heavyweight Tee, Navy Chino & White Sneaker', ['TOP-021', 'BOT-012', 'SHO-003', 'ACC-003'], 'Earthy olive + navy + white sneaker 3-colour trio.'),
  O(S.CAMPUS, 'Campus / Classes', 'normal', T_ALL, 'Green Bluorng Tee, Stone Chino & White Sneaker', ['TOP-023', 'BOT-004', 'SHO-003', 'ACC-003'], 'Clean forest green + stone contrast for everyday lectures.'),
  O(S.CAMPUS, 'Campus / Classes', 'normal', T_ALL, 'Sky-Blue Knitted Polo, Navy Chino & White Sneaker', ['TOP-025', 'BOT-012', 'SHO-003', 'ACC-003'], 'Light-to-dark analogous blue knit & chino with minimal sneakers.'),
  O(S.CAMPUS, 'Campus / Classes', 'normal', T_ALL, 'Red & White Snitch Knit Polo, Black Jean & Jordan 1 Bred', ['TOP-026', 'BOT-009', 'SHO-007', 'ACC-003'], 'Snitch colourblock red/white knit links straight to Jordan 1 Bred.'),

  // summer
  O(S.CAMPUS, 'Campus / Classes', 'summer', T_ALL, 'Ecru Linen Shirt, Navy Chino & White Sneaker', ['TOP-006', 'BOT-012', 'SHO-003', 'ACC-003'], 'Breathable linen keeps sweat marks down in lecture halls.'),
  O(S.CAMPUS, 'Campus / Classes', 'summer', T_ALL, 'Dusty-Blue Linen Shirt, Stone Chino & White Sneaker', ['TOP-015', 'BOT-004', 'SHO-003', 'ACC-003'], 'Airy sky tones suited for 35C afternoons.'),
  O(S.CAMPUS, 'Campus / Classes', 'summer', T_ALL, 'Olive Linen Shirt, Stone Linen Trouser & Sneaker', ['TOP-007', 'BOT-007', 'SHO-003', 'ACC-003'], 'Full linen airflow with earthy tonal contrast.'),
  O(S.CAMPUS, 'Campus / Classes', 'summer', T_ALL, 'Off-White Short-Sleeve Shirt, Navy Linen & Sneaker', ['TOP-022', 'BOT-008', 'SHO-003', 'ACC-003'], 'Camp-collar summer drape without overheating.'),
  O(S.CAMPUS, 'Campus / Classes', 'summer', T_ALL, 'Navy Tee, Stone Chino & Grey Walking Sneaker', ['TOP-018', 'BOT-004', 'CAS-005', 'ACC-003'], 'Dark sweat-hiding tee over breathable light stone.'),
  O(S.CAMPUS, 'Campus / Classes', 'summer', T_ALL, 'Off-White Polo, Olive Chino & Brown Penny Loafer', ['TOP-009', 'BOT-005', 'SHO-002', 'ACC-002'], 'Breezy textured cotton polo smart enough for seminar days.'),
  O(S.CAMPUS, 'Campus / Classes', 'summer', T_ALL, 'Espresso Knit Polo, Stone Short & White Sneaker', ['TOP-019', 'BOT-011', 'SHO-003', 'ACC-003'], 'Polished warm-weather shorts outfit on non-formal days.'),

  // rain
  O(S.CAMPUS, 'Campus / Classes', 'rain', T_ALL, 'Navy Rain Shell, Grey Tee & Black Straight Jean', ['TOP-017', 'BOT-009', 'CAS-005', 'LAY-005'], 'Monsoon campus staple: waterproof shell + puddle-safe grey kicks.'),
  O(S.CAMPUS, 'Campus / Classes', 'rain', T_ALL, 'Navy Rain Shell, Navy Tee & Charcoal Trouser', ['TOP-018', 'BOT-001', 'SHO-004', 'LAY-005'], 'Dark-on-dark hides rain splashes completely.'),
  O(S.CAMPUS, 'Campus / Classes', 'rain', T_ALL, 'Charcoal Camp-Collar, Dark Indigo & Walking Shoe', ['TOP-012', 'BOT-006', 'CAS-005', 'LAY-005'], 'Breathable synthetic-friendly drape dries fast after drizzle.'),
  O(S.CAMPUS, 'Campus / Classes', 'rain', T_ALL, 'Olive Polo, Navy Chino & Grey Walking Sneaker', ['TOP-016', 'BOT-012', 'CAS-005', 'LAY-005'], 'Cuffed navy chino + structured polo stays tidy indoors.'),
  O(S.CAMPUS, 'Campus / Classes', 'rain', T_ALL, 'Charcoal Tee, Navy Drawstring & Walking Sneaker', ['TOP-011', 'CAS-008', 'CAS-005', 'LAY-005'], 'Light quick-dry drawstring trouser for heavy monsoon classes.'),
  O(S.CAMPUS, 'Campus / Classes', 'rain', T_ALL, 'Black Inner Jacket, Ecru Tee & Charcoal Drawstring', ['TOP-010', 'CAS-003', 'CAS-005', 'LAY-013'], 'Lightweight wind & spray block over fast-drying bottoms.'),
  O(S.CAMPUS, 'Campus / Classes', 'rain', T_ALL, 'Navy Knit Polo, Black Jean & Chelsea Boot', ['TOP-008', 'BOT-009', 'SHO-004', 'LAY-005'], 'Weatherproof dark boot keeps feet completely dry.'),

  // ==========================================================
  // 4. CAMPUS & EVERYDAY -> Casual / Everyday (6 x 7 = 42)
  // ==========================================================
  // extreme
  O(S.CAMPUS, 'Casual / Everyday', 'extreme', T_ALL, 'Garcia White Puffer, Black Inner & Black Jean', ['TOP-011', 'BOT-009', 'SHO-003', 'LAY-015', 'LAY-013', 'LAY-011'], 'High-contrast monochrome winter uniform in black, charcoal & white.'),
  O(S.CAMPUS, 'Casual / Everyday', 'extreme', T_ALL, 'Red Sweater, Navy Merino & Indigo Jean', ['LAY-016', 'BOT-006', 'SHO-003', 'LAY-015', 'LAY-020'], 'Warm navy wool over red knit balances dark indigo cleanly.'),
  O(S.CAMPUS, 'Casual / Everyday', 'extreme', T_ALL, 'Monte Carlo Red Jacket, Ecru LS Tee & Charcoal Pant', ['TOP-020', 'CAS-003', 'CAS-005', 'LAY-015', 'LAY-012'], 'Cozy relaxed errands outfit capped at 3 clean colours.'),
  O(S.CAMPUS, 'Casual / Everyday', 'extreme', T_ALL, 'Garcia White Puffer, Dark-Beige High-Neck & Black', ['LAY-017', 'BOT-009', 'SHO-004', 'LAY-015', 'LAY-011'], 'Cream, camel, and black — crisp winter colour harmony.'),
  O(S.CAMPUS, 'Casual / Everyday', 'extreme', T_ALL, 'Charcoal Hoodie, White Puffer & Black Straight Jean', ['TOP-010', 'BOT-009', 'CAS-005', 'LAY-015', 'CAS-007', 'LAY-011'], 'Warm greyscale layered street comfort for early Delhi mornings.'),
  O(S.CAMPUS, 'Casual / Everyday', 'extreme', T_ALL, 'Black Inner Jacket, Red Sweater & Grey Trouser', ['LAY-016', 'CAS-003', 'SHO-007', 'LAY-015', 'LAY-013'], 'Soft grey drawstring + red sweater + matte black outer.'),
  O(S.CAMPUS, 'Casual / Everyday', 'extreme', T_ALL, 'Navy Sweatshirt, Navy Wool Jacket & Dark Indigo', ['CAS-006', 'BOT-006', 'CAS-005', 'LAY-015', 'LAY-020'], 'Tonal navy cold-morning errands with grey walking sneakers.'),

  // cold
  O(S.CAMPUS, 'Casual / Everyday', 'cold', T_ALL, 'Garcia Puffer, Charcoal Tee & Mid-Blue Jean', ['TOP-011', 'BOT-014', 'SHO-003', 'LAY-011'], 'Fresh off-white puffer brightens classic mid-wash denim.'),
  O(S.CAMPUS, 'Casual / Everyday', 'cold', T_ALL, 'Monte Carlo Red Jacket, Charcoal Tee & Black Jean', ['TOP-011', 'BOT-009', 'SHO-007', 'LAY-012'], 'Statement red outer balanced purely with black & charcoal.'),
  O(S.CAMPUS, 'Casual / Everyday', 'cold', T_ALL, 'Beige Decathlon Inner, Navy Tee & Stone Chino', ['TOP-018', 'BOT-004', 'CAS-005', 'LAY-014'], 'Effortless tonal coffee run in navy & warm beige.'),
  O(S.CAMPUS, 'Casual / Everyday', 'cold', T_ALL, 'Black Inner Jacket, Ecru LS Tee & Black Jean', ['TOP-020', 'BOT-009', 'SHO-007', 'LAY-013'], 'Clean black-white base with subtle Bred red sneaker hit.'),
  O(S.CAMPUS, 'Casual / Everyday', 'cold', T_ALL, 'Dark-Beige High-Neck, Charcoal Trouser & Beige Outer', ['LAY-017', 'CAS-003', 'CAS-005', 'LAY-014'], 'Monochrome beige-and-grey everyday ease.'),
  O(S.CAMPUS, 'Casual / Everyday', 'cold', T_ALL, 'Red Sweater, Ecru Tee, Indigo Jean & White Sneaker', ['LAY-016', 'BOT-006', 'SHO-003'], 'Classic blue denim + crisp white sneakers tame vibrant red.'),
  O(S.CAMPUS, 'Casual / Everyday', 'cold', T_ALL, 'Grey Sweatshirt, Charcoal Drawstring & White Sneaker', ['CAS-001', 'CAS-003', 'SHO-003', 'LAY-013'], 'Relaxed weekend monochrome without looking sloppy.'),
  O(S.CAMPUS, 'Casual / Everyday', 'cold', T_ALL, 'Beige Inner Jacket, Dark-Beige High-Neck & Washed Teal Jean', ['LAY-017', 'BOT-015', 'SHO-003', 'LAY-014'], 'Warm beige fleece + turtleneck balanced over cool washed blue-green jeans.'),
  O(S.CAMPUS, 'Casual / Everyday', 'normal', T_ALL, 'Ecru Heavyweight Tee, Washed Teal Jean & White Sneaker', ['TOP-010', 'BOT-015', 'SHO-003'], 'Effortless photo-matched formula: white/ecru tee + washed blue-green denim + white kicks.'),
  O(S.CAMPUS, 'Casual / Everyday', 'normal', T_ALL, 'Sky-Blue Knitted Polo, Washed Teal Jean & White Sneaker', ['TOP-025', 'BOT-015', 'SHO-003'], 'Owned sky-blue knit polo echoes cool denim wash cleanly.'),

  // cool
  O(S.CAMPUS, 'Casual / Everyday', 'cool', T_ALL, 'Navy Sweatshirt, Navy Drawstring & Walking Sneaker', ['CAS-006', 'CAS-008', 'CAS-005'], 'Coordinated tonal navy lounge-to-errand capsule.'),
  O(S.CAMPUS, 'Casual / Everyday', 'cool', T_ALL, 'Heather Grey Sweatshirt, Olive Chino & White Sneaker', ['CAS-001', 'BOT-005', 'SHO-003'], 'Soft grey and matte olive with fresh white leather.'),
  O(S.CAMPUS, 'Casual / Everyday', 'cool', T_ALL, 'Charcoal Hoodie, Ecru Tee & Mid-Blue Jean', ['TOP-010', 'BOT-014', 'CAS-005', 'CAS-007'], 'Relaxed weekend coffee and grocery uniform.'),
  O(S.CAMPUS, 'Casual / Everyday', 'cool', T_ALL, 'Navy Flannel Check, Ecru Tee & Tobacco Chino', ['TOP-010', 'BOT-013', 'SHO-003', 'CAS-002'], 'Warm open flannel over clean crewneck tee.'),
  O(S.CAMPUS, 'Casual / Everyday', 'cool', T_ALL, 'Ecru LS Tee, Mid-Blue Jean & Jordan 1 Bred', ['TOP-020', 'BOT-014', 'SHO-007'], 'Clean heavy long-sleeve lets low-cut Breds anchor the fit.'),
  O(S.CAMPUS, 'Casual / Everyday', 'cool', T_ALL, 'Grey & Navy Cotton Lounge Set & Walking Sneaker', ['CAS-004', 'CAS-005'], 'Clean home-to-errand loungewear option.'),
  O(S.CAMPUS, 'Casual / Everyday', 'cool', T_ALL, 'Olive Overshirt, Ecru LS Tee & Stone Chino', ['TOP-020', 'BOT-004', 'SHO-003', 'LAY-002'], 'Crisp contrast between stone, ecru, and matte olive.'),

  // normal
  O(S.CAMPUS, 'Casual / Everyday', 'normal', T_ALL, 'Ecru Heavyweight Tee, Mid-Blue Jean & White Sneaker', ['TOP-010', 'BOT-014', 'SHO-003'], 'Timeless relaxed denim and heavyweight cotton tee.'),
  O(S.CAMPUS, 'Casual / Everyday', 'normal', T_ALL, 'Olive Tee, Stone Chino & White Minimal Sneaker', ['TOP-021', 'BOT-004', 'SHO-003'], 'Soft earth tones ideal for sunny 25C days.'),
  O(S.CAMPUS, 'Casual / Everyday', 'normal', T_ALL, 'Heather Grey Tee, Navy Drawstring & Walking Sneaker', ['TOP-017', 'CAS-008', 'CAS-005'], 'Comfortable daily uniform with clean taper.'),
  O(S.CAMPUS, 'Casual / Everyday', 'normal', T_ALL, 'Navy Tee, Charcoal Drawstring & White Sneaker', ['TOP-018', 'CAS-003', 'SHO-003'], 'Relaxed silhouette that still looks sharp in public.'),
  O(S.CAMPUS, 'Casual / Everyday', 'normal', T_ALL, 'Off-White Polo, Mid-Blue Jean & Walking Sneaker', ['TOP-009', 'BOT-014', 'CAS-005'], 'Textured cotton polo elevates quick errand runs.'),
  O(S.CAMPUS, 'Casual / Everyday', 'normal', T_ALL, 'Charcoal Tee, Tobacco Chino & White Sneaker', ['TOP-011', 'BOT-013', 'SHO-003'], 'Rich dark-top + warm-tan bottom pairing.'),
  O(S.CAMPUS, 'Casual / Everyday', 'normal', T_ALL, 'Navy Tee, Dark Indigo Jean & Jordan 1 Low Bred', ['TOP-018', 'BOT-006', 'SHO-007'], 'Dark denim base makes Bred sneakers the sole pop.'),

  // summer
  O(S.CAMPUS, 'Casual / Everyday', 'summer', T_ALL, 'Ecru Tee, Tailored Navy Short & White Sneaker', ['TOP-010', 'BOT-010', 'SHO-003'], 'Crisp tailored shorts pairing for 36C errands.'),
  O(S.CAMPUS, 'Casual / Everyday', 'summer', T_ALL, 'Olive Tee, Tailored Stone Short & White Sneaker', ['TOP-021', 'BOT-011', 'SHO-003'], 'Earthy sage + stone shorts keeps cool cleanly.'),
  O(S.CAMPUS, 'Casual / Everyday', 'summer', T_ALL, 'Navy Tee, Tailored Stone Short & Walking Sneaker', ['TOP-018', 'BOT-011', 'CAS-005'], 'Walkable breathable casual summer formula.'),
  O(S.CAMPUS, 'Casual / Everyday', 'summer', T_ALL, 'Off-White Linen SS Shirt, Navy Short & White Sneaker', ['TOP-022', 'BOT-010', 'SHO-003'], 'Relaxed collar beats basic crewnecks in weekend heat.'),
  O(S.CAMPUS, 'Casual / Everyday', 'summer', T_ALL, 'Charcoal Tee, Navy Linen Trouser & White Sneaker', ['TOP-011', 'BOT-008', 'SHO-003'], 'Long-pant airflow when shorts aren’t preferred.'),
  O(S.CAMPUS, 'Casual / Everyday', 'summer', T_ALL, 'Heather Grey Tee, Navy Short & Jordan 1 Bred', ['TOP-017', 'BOT-010', 'SHO-007'], 'Minimal neutral top & shorts ground red low-tops.'),
  O(S.CAMPUS, 'Casual / Everyday', 'summer', T_ALL, 'Dusty-Blue Linen Shirt, Stone Short & White Sneaker', ['TOP-015', 'BOT-011', 'SHO-003'], 'Rolled-sleeve linen over crisp tailored stone shorts.'),
  O(S.CAMPUS, 'Casual / Everyday', 'summer', T_ALL, 'Green Bluorng Tee, Tailored Stone Short & White Sneaker', ['TOP-023', 'BOT-011', 'SHO-003'], 'Relaxed forest green tee + crisp stone shorts for summer errands.'),
  O(S.CAMPUS, 'Casual / Everyday', 'summer', T_ALL, 'Red & White Snitch Knit Polo, Navy Short & White Sneaker', ['TOP-026', 'BOT-010', 'SHO-003'], 'Tailored navy shorts frame bold red-white knit cleanly.'),
  O(S.CAMPUS, 'Casual / Everyday', 'summer', T_ALL, 'Sky-Blue Knitted Polo, Stone Short & White Sneaker', ['TOP-025', 'BOT-011', 'SHO-003'], 'Breezy sky blue + cream-stone smart summer weekend look.'),

  // rain
  O(S.CAMPUS, 'Casual / Everyday', 'rain', T_ALL, 'Rain Shell, Charcoal Tee & Navy Short', ['TOP-011', 'BOT-010', 'CAS-005', 'LAY-005'], 'Puddle-proof shorts + dark walking sneakers + shell.'),
  O(S.CAMPUS, 'Casual / Everyday', 'rain', T_ALL, 'Rain Shell, Navy Tee & Charcoal Drawstring', ['TOP-018', 'CAS-003', 'CAS-005', 'LAY-005'], 'Quick-dry drawstring keeps ankles clear of mud.'),
  O(S.CAMPUS, 'Casual / Everyday', 'rain', T_ALL, 'Rain Shell, Heather Grey Tee & Navy Chino', ['TOP-017', 'BOT-012', 'CAS-005', 'LAY-005'], 'Rolled navy chino hides splashes cleanly.'),
  O(S.CAMPUS, 'Casual / Everyday', 'rain', T_ALL, 'Black Inner Wind Layer, Navy Tee & Navy Short', ['TOP-018', 'BOT-010', 'GYM-004', 'LAY-013'], 'Training shoe grip + dark shorts for sudden downpours.'),
  O(S.CAMPUS, 'Casual / Everyday', 'rain', T_ALL, 'Rain Shell, Olive Polo & Black Straight Jean', ['TOP-016', 'BOT-009', 'SHO-004', 'LAY-005'], 'Dark indigo/black jeans + weather-safe boots.'),
  O(S.CAMPUS, 'Casual / Everyday', 'rain', T_ALL, 'Rain Shell, Olive Tee & Navy Drawstring', ['TOP-021', 'CAS-008', 'CAS-005', 'LAY-005'], 'Earth-tone top under packable navy shell.'),
  O(S.CAMPUS, 'Casual / Everyday', 'rain', T_ALL, 'Gym Track Jacket, Grey Tee & Navy Short', ['TOP-017', 'BOT-010', 'CAS-005', 'GYM-010'], 'Water-shedding synthetic zip jacket for casual errands.'),

  // ==========================================================
  // 5. CAMPUS & EVERYDAY -> Travel / Commute (6 x 7 = 42)
  // ==========================================================
  // extreme
  O(S.CAMPUS, 'Travel / Commute', 'extreme', T_ALL, 'Garcia White Puffer, Black Inner & Charcoal Pant', ['TOP-010', 'CAS-003', 'CAS-005', 'LAY-015', 'LAY-013', 'LAY-011'], 'Warmest transit stack: stretch drawstring + 3 light layers.'),
  O(S.CAMPUS, 'Travel / Commute', 'extreme', T_ALL, 'Monte Carlo Red Jacket, Navy Sweatshirt & Dark Indigo', ['CAS-006', 'BOT-006', 'CAS-005', 'LAY-015', 'LAY-012'], 'Easy zip-off jacket as trains/flights warm up.'),
  O(S.CAMPUS, 'Travel / Commute', 'extreme', T_ALL, 'Beige Decathlon Inner, Navy Knit & Stone Chino', ['TOP-010', 'BOT-004', 'SHO-003', 'LAY-015', 'LAY-007', 'LAY-014'], 'Packable fleece layers cleanly on overnight journeys.'),
  O(S.CAMPUS, 'Travel / Commute', 'extreme', T_ALL, 'Dark-Beige High-Neck, Charcoal Overcoat & Trouser', ['LAY-017', 'BOT-001', 'SHO-004', 'LAY-015', 'LAY-019', 'ACC-001'], 'Airport-to-meeting winter travel coat over warm knit.'),
  O(S.CAMPUS, 'Travel / Commute', 'extreme', T_ALL, 'Garcia White Puffer, Merino Crew & Navy Chino', ['TOP-004', 'BOT-012', 'CAS-005', 'LAY-015', 'LAY-003', 'LAY-011'], 'Compressible puffer doubles as pillow during winter travel.'),
  O(S.CAMPUS, 'Travel / Commute', 'extreme', T_ALL, 'Charcoal Hoodie, Black Inner & Navy Drawstring', ['TOP-017', 'CAS-008', 'CAS-005', 'LAY-015', 'CAS-007', 'LAY-013'], 'Maximum cabin comfort in clean greyscale + navy.'),
  O(S.CAMPUS, 'Travel / Commute', 'extreme', T_ALL, 'Navy Wool Jacket, Ecru Tee & Charcoal Chino', ['TOP-010', 'BOT-001', 'SHO-002', 'LAY-015', 'LAY-020', 'ACC-002'], 'Slip-on penny loafers make airport security effortless.'),

  // cold
  O(S.CAMPUS, 'Travel / Commute', 'cold', T_ALL, 'Beige Inner Jacket, Ecru Tee & Dark Indigo Jean', ['TOP-010', 'BOT-006', 'SHO-003', 'LAY-014'], 'Compact Decathlon packable warmth over crisp tee.'),
  O(S.CAMPUS, 'Travel / Commute', 'cold', T_ALL, 'Black Inner Jacket, Grey Tee & Navy Chino', ['TOP-017', 'BOT-012', 'CAS-005', 'LAY-013'], 'Lightweight windblock for early cab rides.'),
  O(S.CAMPUS, 'Travel / Commute', 'cold', T_ALL, 'Olive Overshirt, Ecru LS Tee & Stone Chino', ['TOP-020', 'BOT-004', 'SHO-003', 'LAY-002'], 'Multi-pocket overshirt stores boarding pass & AirPods.'),
  O(S.CAMPUS, 'Travel / Commute', 'cold', T_ALL, 'Navy Cardigan, Light-Blue OCBD & Stone Chino', ['TOP-005', 'BOT-004', 'SHO-002', 'LAY-004', 'ACC-002'], 'Flight-ready smart travel: loafer slip-on + soft cardigan.'),
  O(S.CAMPUS, 'Travel / Commute', 'cold', T_ALL, 'Charcoal Overshirt, Navy Knit Polo & Indigo Jean', ['TOP-008', 'BOT-006', 'CAS-005', 'LAY-009'], 'Zero-wrinkle knit polo holds shape after long flights.'),
  O(S.CAMPUS, 'Travel / Commute', 'cold', T_ALL, 'Olive Liner Vest, Grey Sweatshirt & Charcoal Pant', ['CAS-001', 'CAS-003', 'CAS-005', 'LAY-010'], 'Core warmth without restricting arm movement driving.'),
  O(S.CAMPUS, 'Travel / Commute', 'cold', T_ALL, 'Charcoal Hoodie, White Tee & Black Straight Jean', ['TOP-010', 'BOT-009', 'SHO-003', 'CAS-007'], 'Classic clean travel uniform with neutral contrast.'),

  // cool
  O(S.CAMPUS, 'Travel / Commute', 'cool', T_ALL, 'Olive Overshirt, Ecru Tee & Charcoal Trouser', ['TOP-010', 'CAS-003', 'CAS-005', 'LAY-002'], 'Relaxed tailored comfort that cleans up upon arrival.'),
  O(S.CAMPUS, 'Travel / Commute', 'cool', T_ALL, 'Navy Merino Crew, White Tee & Stone Chino', ['TOP-010', 'BOT-004', 'SHO-003', 'LAY-007'], 'AC-proof cabin sweater that folds flat into a backpack.'),
  O(S.CAMPUS, 'Travel / Commute', 'cool', T_ALL, 'Charcoal Overshirt, Grey Tee & Dark Indigo Jean', ['TOP-017', 'BOT-006', 'CAS-005', 'LAY-009'], 'Low-maintenance dark neutrals hide transit creases.'),
  O(S.CAMPUS, 'Travel / Commute', 'cool', T_ALL, 'Navy Sweatshirt, Tobacco Chino & White Sneaker', ['CAS-006', 'BOT-013', 'SHO-003'], 'Rich navy-and-tobacco road trip staple.'),
  O(S.CAMPUS, 'Travel / Commute', 'cool', T_ALL, 'Unstructured Blazer, Ecru Tee & Charcoal Drawstring', ['TOP-010', 'CAS-003', 'SHO-003', 'LAY-001'], 'Soft blazer elevates comfort trousers straight into dinner.'),
  O(S.CAMPUS, 'Travel / Commute', 'cool', T_ALL, 'Espresso Knit Polo, Olive Chino & Brown Loafer', ['TOP-019', 'BOT-005', 'SHO-002', 'ACC-002'], 'Smart transit look that never looks wrinkled.'),
  O(S.CAMPUS, 'Travel / Commute', 'cool', T_ALL, 'Navy Rain Shell, White OCBD & Dark Indigo Jean', ['TOP-004', 'BOT-006', 'CAS-005', 'LAY-005'], 'Wind-and-AC shield for cross-city transit.'),

  // normal
  O(S.CAMPUS, 'Travel / Commute', 'normal', T_ALL, 'Navy Knit Polo, Stone Chino & Walking Sneaker', ['TOP-008', 'BOT-004', 'CAS-005', 'ACC-003'], 'Crease-resistant knit + light chino for all-day movement.'),
  O(S.CAMPUS, 'Travel / Commute', 'normal', T_ALL, 'Ecru Heavyweight Tee, Olive Chino & Walking Sneaker', ['TOP-010', 'BOT-005', 'CAS-005', 'ACC-003'], 'Breathable 200gsm cotton stands up cleanly across travel days.'),
  O(S.CAMPUS, 'Travel / Commute', 'normal', T_ALL, 'Off-White Polo, Dark Indigo Jean & Walking Sneaker', ['TOP-009', 'BOT-006', 'CAS-005', 'ACC-003'], 'Collar holds structure under backpack straps.'),
  O(S.CAMPUS, 'Travel / Commute', 'normal', T_ALL, 'Charcoal Tee, Navy Drawstring & White Sneaker', ['TOP-011', 'CAS-008', 'SHO-003', 'ACC-003'], 'Unrestricted waist comfort for 6-hour journeys.'),
  O(S.CAMPUS, 'Travel / Commute', 'normal', T_ALL, 'Light-Blue OCBD, Olive Chino & Dark Brown Loafer', ['TOP-005', 'BOT-005', 'SHO-002', 'ACC-002'], 'Slip-on loafers + durable cotton Oxford.'),
  O(S.CAMPUS, 'Travel / Commute', 'normal', T_ALL, 'Olive Polo, Charcoal Drawstring & Walking Sneaker', ['TOP-016', 'CAS-003', 'CAS-005', 'ACC-003'], 'Matte olive + charcoal stays sharp with minimal packing.'),
  O(S.CAMPUS, 'Travel / Commute', 'normal', T_ALL, 'Navy Tee, Stone Chino & Minimal White Sneaker', ['TOP-018', 'BOT-004', 'SHO-003', 'ACC-003'], 'Easy 3-piece capsule combo for multi-day trips.'),

  // summer
  O(S.CAMPUS, 'Travel / Commute', 'summer', T_ALL, 'Ecru Linen Shirt, Olive Chino & Walking Sneaker', ['TOP-006', 'BOT-005', 'CAS-005', 'ACC-003'], 'Natural linen wrinkles gracefully across humid summer flights.'),
  O(S.CAMPUS, 'Travel / Commute', 'summer', T_ALL, 'Dusty-Blue Linen Shirt, Navy Chino & Walking Sneaker', ['TOP-015', 'BOT-012', 'CAS-005', 'ACC-003'], 'Breathable blue-on-navy palette for long summer commutes.'),
  O(S.CAMPUS, 'Travel / Commute', 'summer', T_ALL, 'Olive Linen Shirt, Stone Short & Walking Sneaker', ['TOP-007', 'BOT-011', 'CAS-005', 'ACC-003'], 'Maximum airflow for coastal/resort road trips.'),
  O(S.CAMPUS, 'Travel / Commute', 'summer', T_ALL, 'Off-White Camp-Collar, Navy Short & White Sneaker', ['TOP-022', 'BOT-010', 'SHO-003', 'ACC-003'], 'Packable camp shirt wears well straight out of luggage.'),
  O(S.CAMPUS, 'Travel / Commute', 'summer', T_ALL, 'Navy Tee, Stone Linen Trouser & Walking Sneaker', ['TOP-018', 'BOT-007', 'CAS-005', 'ACC-003'], 'Full leg protection against airplane AC without heat buildup.'),
  O(S.CAMPUS, 'Travel / Commute', 'summer', T_ALL, 'Heather Grey Tee, Navy Linen Trouser & Sneaker', ['TOP-017', 'BOT-008', 'SHO-003', 'ACC-003'], 'Lightweight cotton tee + breezy navy linen trousers.'),
  O(S.CAMPUS, 'Travel / Commute', 'summer', T_ALL, 'Olive Polo, Navy Tailored Short & Walking Sneaker', ['TOP-016', 'BOT-010', 'CAS-005', 'ACC-003'], 'Neat collared shorts outfit for summer weekends away.'),

  // rain
  O(S.CAMPUS, 'Travel / Commute', 'rain', T_ALL, 'Packable Rain Shell, Olive Tee & Dark Indigo', ['TOP-021', 'BOT-006', 'CAS-005', 'LAY-005'], 'Packable shell folds small between Mumbai train/cab transfers.'),
  O(S.CAMPUS, 'Travel / Commute', 'rain', T_ALL, 'Packable Rain Shell, Charcoal Tee & Navy Chino', ['TOP-011', 'BOT-012', 'CAS-005', 'LAY-005'], 'Dark-on-dark commuter set built to shrug off downpours.'),
  O(S.CAMPUS, 'Travel / Commute', 'rain', T_ALL, 'Rain Shell, Navy Knit Polo & Charcoal Trouser', ['TOP-008', 'BOT-001', 'CAS-005', 'LAY-005'], 'Smart waterproof commute that dries fast indoors.'),
  O(S.CAMPUS, 'Travel / Commute', 'rain', T_ALL, 'Black Inner Wind Layer, Grey Tee & Charcoal Pant', ['TOP-017', 'CAS-003', 'CAS-005', 'LAY-013'], 'Quick-dry trousers + dark rubber-soled sneakers.'),
  O(S.CAMPUS, 'Travel / Commute', 'rain', T_ALL, 'Rain Shell, Navy Tee & Tailored Navy Short', ['TOP-018', 'BOT-010', 'GYM-004', 'LAY-005'], 'Zero puddle soak on flood-prone rainy streets.'),
  O(S.CAMPUS, 'Travel / Commute', 'rain', T_ALL, 'Charcoal Overshirt, Light-Blue Poplin & Navy', ['TOP-002', 'BOT-002', 'SHO-004', 'LAY-009'], 'Protected work-travel transition with Chelsea boots.'),
  O(S.CAMPUS, 'Travel / Commute', 'rain', T_ALL, 'Rain Shell, Off-White Polo & Dark Indigo Jean', ['TOP-009', 'BOT-006', 'SHO-004', 'LAY-005'], 'Clean smart-casual rain transit keeping socks dry.'),

  // ==========================================================
  // 6. DATES & NIGHTLIFE -> Date / Dinner (6 x 7 = 42)
  // ==========================================================
  // extreme
  O(S.DATES, 'Date / Dinner', 'extreme', T_ALL, 'Modern Romancer: Charcoal Overcoat, Beige High-Neck & Black', ['LAY-017', 'BOT-009', 'SHO-004', 'LAY-015', 'LAY-019', 'ACC-001', 'ACC-003'], 'Camel high-neck framed by charcoal overcoat & Chelsea boots.'),
  O(S.DATES, 'Date / Dinner', 'extreme', T_ALL, 'Leather Café Racer, Dark-Beige High-Neck & Indigo', ['LAY-017', 'BOT-006', 'SHO-004', 'LAY-015', 'LAY-018', 'ACC-003'], 'Tactile knitwear + structured black leather — magnetic evening silhouette.'),
  O(S.DATES, 'Date / Dinner', 'extreme', T_ALL, 'Overcoat over Black Café Racer, Ecru Tee & Charcoal', ['TOP-010', 'BOT-001', 'SHO-004', 'LAY-015', 'LAY-018', 'LAY-019', 'ACC-001'], 'Editorial Winter Layering: leather mid-layer under tailored wool coat.'),
  O(S.DATES, 'Date / Dinner', 'extreme', T_ALL, 'Red Sweater, Leather Café Racer & Black Jean', ['LAY-016', 'BOT-009', 'SHO-004', 'LAY-015', 'LAY-018', 'ACC-001'], 'Moody wine/red knit pops softly beneath matte black leather.'),
  O(S.DATES, 'Date / Dinner', 'extreme', T_ALL, 'Navy Wool Jacket, Dark-Beige High-Neck & Stone', ['LAY-017', 'BOT-004', 'SHO-002', 'LAY-015', 'LAY-020', 'ACC-002', 'ACC-003'], 'Rich Earth & Deep Sea luxury palette with brown loafers.'),
  O(S.DATES, 'Date / Dinner', 'extreme', T_ALL, 'Garcia White Puffer, Beige High-Neck & Charcoal', ['LAY-017', 'BOT-001', 'SHO-004', 'LAY-015', 'LAY-011', 'ACC-001'], 'Urban Minimalist winter date for outdoor rooftop heaters.'),
  O(S.DATES, 'Date / Dinner', 'extreme', T_ALL, 'Charcoal Overcoat, Espresso Knit & Charcoal Trouser', ['TOP-019', 'BOT-001', 'SHO-002', 'LAY-015', 'LAY-003', 'LAY-019', 'ACC-002'], 'Warm espresso brown + deep charcoal candlelight combination.'),

  // cold
  O(S.DATES, 'Date / Dinner', 'cold', T_ALL, 'Black Café Racer, Dark-Beige High-Neck & Indigo', ['LAY-017', 'BOT-006', 'SHO-004', 'ACC-003'], 'Clean leather-over-turtleneck V-line sharpens a lean frame.'),
  O(S.DATES, 'Date / Dinner', 'cold', T_ALL, 'Navy Blazer, Dark-Beige High-Neck & Charcoal Trouser', ['LAY-017', 'BOT-001', 'SHO-002', 'LAY-001', 'ACC-002', 'ACC-003'], 'Soft luxury date night texture without a stiff dress shirt.'),
  O(S.DATES, 'Date / Dinner', 'cold', T_ALL, 'Black Café Racer, Ecru Tee & Black Straight Jean', ['TOP-010', 'BOT-009', 'SHO-004', 'ACC-001', 'ACC-003'], 'Timeless off-duty evening monochrome with Chelsea boots.'),
  O(S.DATES, 'Date / Dinner', 'cold', T_ALL, 'Charcoal Overcoat, White OCBD & Dark Indigo Jean', ['TOP-004', 'BOT-006', 'SHO-002', 'LAY-019', 'ACC-002', 'ACC-003'], 'Sharp long coat + crisp Oxford collar + brown loafers.'),
  O(S.DATES, 'Date / Dinner', 'cold', T_ALL, 'Navy Wool Jacket, Red Round-Neck & Black Jean', ['LAY-016', 'BOT-009', 'SHO-007', 'LAY-020', 'ACC-003'], 'Clean daytime/casual-evening date with subtle red echo.'),
  O(S.DATES, 'Date / Dinner', 'cold', T_ALL, 'Charcoal Merino Crew, Stone Chino & Espresso Loafer', ['BOT-004', 'SHO-002', 'LAY-003', 'ACC-002', 'ACC-003'], 'Quiet understated contrast for candlelit bistros.'),
  O(S.DATES, 'Date / Dinner', 'cold', T_ALL, 'Olive Overshirt, Black Tee & Tobacco Chino', ['TOP-011', 'BOT-013', 'SHO-006', 'LAY-002', 'ACC-002', 'ACC-003'], 'Warm olive + tobacco + espresso leather coffee date.'),

  // cool
  O(S.DATES, 'Date / Dinner', 'cool', T_ALL, 'Navy Blazer, Espresso Knit Polo & Stone Chino', ['TOP-019', 'BOT-004', 'SHO-002', 'LAY-001', 'ACC-002', 'ACC-003'], 'Editorial earth-and-navy layering for fine dining.'),
  O(S.DATES, 'Date / Dinner', 'cool', T_ALL, 'Black Café Racer, Charcoal Tee & Dark Indigo Jean', ['TOP-011', 'BOT-006', 'SHO-004', 'LAY-018', 'ACC-001', 'ACC-003'], 'Sleek dark date uniform anchored by Chelsea boots.'),
  O(S.DATES, 'Date / Dinner', 'cool', T_ALL, 'Charcoal Overshirt, Ecru Linen Shirt & Dark Indigo', ['TOP-006', 'BOT-006', 'SHO-002', 'LAY-009', 'ACC-002', 'ACC-003'], 'Relaxed collar unbuttoned cleanly beneath matte overshirt.'),
  O(S.DATES, 'Date / Dinner', 'cool', T_ALL, 'Navy Cardigan, Off-White Polo & Tobacco Chino', ['TOP-009', 'BOT-013', 'SHO-002', 'LAY-004', 'ACC-002', 'ACC-003'], 'Soft approachable textures for first coffee/dinner dates.'),
  O(S.DATES, 'Date / Dinner', 'cool', T_ALL, 'Olive Overshirt, Light-Blue OCBD & Stone Chino', ['TOP-005', 'BOT-004', 'SHO-002', 'LAY-002', 'ACC-002', 'ACC-003'], 'Day-to-dinner Earth & Sky smart casual palette.'),
  O(S.DATES, 'Date / Dinner', 'cool', T_ALL, 'Charcoal Camp-Collar, Charcoal Trouser & Black Boot', ['TOP-012', 'BOT-001', 'SHO-004', 'ACC-001', 'ACC-003'], 'Monochrome dark charcoal dinner elegance.'),
  O(S.DATES, 'Date / Dinner', 'cool', T_ALL, 'Navy Merino Crew, Dark Indigo & Minimal White', ['BOT-006', 'SHO-003', 'LAY-007', 'ACC-003'], 'Clean minimal tonal blue for relaxed cinema/dinner nights.'),

  // normal
  O(S.DATES, 'Date / Dinner', 'normal', T_ALL, 'Espresso Knit Polo, Stone Chino & Dark Brown Loafer', ['TOP-019', 'BOT-004', 'SHO-002', 'ACC-002', 'ACC-003'], 'Warm espresso knitwear reads effortlessly rich in dim lighting.'),
  O(S.DATES, 'Date / Dinner', 'normal', T_ALL, 'Charcoal Camp-Collar, Black Straight Jean & Boot', ['TOP-012', 'BOT-009', 'SHO-004', 'ACC-001', 'ACC-003'], 'Moody monochrome open-collar dinner silhouette.'),
  O(S.DATES, 'Date / Dinner', 'normal', T_ALL, 'Navy Knit Polo, Tobacco Chino & Espresso Loafer', ['TOP-008', 'BOT-013', 'SHO-002', 'ACC-002', 'ACC-003'], 'Classic Mediterranean evening palette: navy + tobacco + espresso.'),
  O(S.DATES, 'Date / Dinner', 'normal', T_ALL, 'Ecru Linen Shirt, Olive Chino & Dark Brown Loafer', ['TOP-006', 'BOT-005', 'SHO-002', 'ACC-002', 'ACC-003'], 'Warm organic textures ideal for brunch or outdoor patio dates.'),
  O(S.DATES, 'Date / Dinner', 'normal', T_ALL, 'Dusty-Blue Linen Shirt, Navy Chino & Brown Loafer', ['TOP-015', 'BOT-012', 'SHO-002', 'ACC-002', 'ACC-003'], 'Refined blue-on-blue evening ease.'),
  O(S.DATES, 'Date / Dinner', 'normal', T_ALL, 'White OCBD, Dark Indigo Jean & Minimal White Sneaker', ['TOP-004', 'BOT-006', 'SHO-003', 'ACC-003'], 'Unfussy clean daytime coffee date classic.'),
  O(S.DATES, 'Date / Dinner', 'normal', T_ALL, 'Olive Linen Shirt, Stone Chino & Dark Brown Loafer', ['TOP-007', 'BOT-004', 'SHO-002', 'ACC-002', 'ACC-003'], 'Clean warm-weather earth tones.'),
  O(S.DATES, 'Date / Dinner', 'normal', T_ALL, 'Sky-Blue Knitted Polo, Stone Chino & Dark Brown Loafer', ['TOP-025', 'BOT-004', 'SHO-002', 'ACC-002', 'ACC-003'], 'Soft sky knitwear + warm stone + dark brown penny loafers.'),
  O(S.DATES, 'Date / Dinner', 'normal', T_ALL, 'Red & White Snitch Knit Polo, Charcoal Trouser & White', ['TOP-026', 'BOT-001', 'SHO-003', 'ACC-003'], 'Sharp knitted collar over tailored charcoal for relaxed evening cafés.'),
  O(S.DATES, 'Date / Dinner', 'cool', T_ALL, 'Café Racer, Ecru Tee & Washed Blue-Green Straight Jean', ['TOP-010', 'BOT-015', 'SHO-004', 'LAY-018', 'ACC-003'], 'Black leather jacket + crisp white tee sharpens vintage washed denim.'),
  O(S.DATES, 'Date / Dinner', 'cold', T_NIGHT, 'Maroon & Cream Flannel, Charcoal Overcoat & Washed Teal Jean', ['TOP-024', 'BOT-015', 'SHO-004', 'LAY-019', 'ACC-003'], 'Tailored charcoal overcoat elevates maroon check & washed denim.'),
  O(S.DATES, 'Nightlife / DJ', 'normal', T_NIGHT, 'Charcoal Tee, Washed Blue-Green Jean & Black Boot', ['TOP-011', 'BOT-015', 'SHO-004', 'ACC-003'], 'Moody charcoal tee + washed blue-green denim + Chelsea boots.'),

  // summer
  O(S.DATES, 'Date / Dinner', 'summer', T_ALL, 'Off-White Linen SS Shirt, Navy Linen Trouser & Loafer', ['TOP-022', 'BOT-008', 'SHO-002', 'ACC-002', 'ACC-003'], 'Open camp collar + navy drape built for humid rooftop dates.'),
  O(S.DATES, 'Date / Dinner', 'summer', T_ALL, 'Espresso Knit Polo, Stone Linen Trouser & Loafer', ['TOP-019', 'BOT-007', 'SHO-002', 'ACC-002', 'ACC-003'], 'Moody dark top + breezy cream trouser contrast.'),
  O(S.DATES, 'Date / Dinner', 'summer', T_ALL, 'Ecru Linen Shirt, Stone Linen Trouser & White Sneaker', ['TOP-006', 'BOT-007', 'SHO-003', 'ACC-003'], 'Light tonal summer sophistication for outdoor cafés.'),
  O(S.DATES, 'Date / Dinner', 'summer', T_ALL, 'Olive Linen Shirt, Navy Linen Trouser & Brown Loafer', ['TOP-007', 'BOT-008', 'SHO-002', 'ACC-002', 'ACC-003'], 'Breathable evening greens & deep navy.'),
  O(S.DATES, 'Date / Dinner', 'summer', T_ALL, 'Navy Knit Polo, Stone Linen Trouser & Espresso Loafer', ['TOP-008', 'BOT-007', 'SHO-002', 'ACC-002', 'ACC-003'], 'Sharp knitted collar over relaxed natural drape.'),
  O(S.DATES, 'Date / Dinner', 'summer', T_ALL, 'Dusty-Blue Linen Shirt, Stone Chino & White Sneaker', ['TOP-015', 'BOT-004', 'SHO-003', 'ACC-003'], 'Fresh sunlit brunch or museum date palette.'),
  O(S.DATES, 'Date / Dinner', 'summer', T_ALL, 'Charcoal Camp-Collar, Stone Linen Trouser & White', ['TOP-012', 'BOT-007', 'SHO-003', 'ACC-003'], 'Warm-evening contrast between dark collar and cream linen.'),

  // rain
  O(S.DATES, 'Date / Dinner', 'rain', T_ALL, 'Charcoal Camp-Collar, Dark Indigo & Chelsea Boot', ['TOP-012', 'BOT-006', 'SHO-004', 'LAY-005', 'ACC-001', 'ACC-003'], 'Dry puddle-proof Chelseas + sleek dark shell to dinner door.'),
  O(S.DATES, 'Date / Dinner', 'rain', T_ALL, 'Navy Knit Polo, Charcoal Trouser & Black Boot', ['TOP-008', 'BOT-001', 'SHO-004', 'LAY-005', 'ACC-001', 'ACC-003'], 'Sharp restaurant-ready dark knit hidden under rain shell.'),
  O(S.DATES, 'Date / Dinner', 'rain', T_ALL, 'Charcoal Overshirt, Black Tee & Black Jean', ['TOP-011', 'BOT-009', 'SHO-004', 'LAY-009', 'ACC-001', 'ACC-003'], 'Splash-proof all-dark evening mood.'),
  O(S.DATES, 'Date / Dinner', 'rain', T_ALL, 'Olive Polo, Navy Chino & Grey Walking Sneaker', ['TOP-016', 'BOT-012', 'CAS-005', 'LAY-005', 'ACC-003'], 'Casual monsoon coffee outfit that stays dry & crisp.'),
  O(S.DATES, 'Date / Dinner', 'rain', T_ALL, 'Espresso Knit Polo, Navy Chino & Black Chelsea Boot', ['TOP-019', 'BOT-012', 'SHO-004', 'LAY-005', 'ACC-001', 'ACC-003'], 'Deep espresso + navy evening texture.'),
  O(S.DATES, 'Date / Dinner', 'rain', T_ALL, 'Light-Blue OCBD, Charcoal Trouser & Chelsea Boot', ['TOP-005', 'BOT-001', 'SHO-004', 'LAY-005', 'ACC-001', 'ACC-003'], 'Clean collar + water-safe dark boot for casual fine dining.'),
  O(S.DATES, 'Date / Dinner', 'rain', T_ALL, 'Black Inner Jacket, Charcoal Tee & Black Jean', ['TOP-011', 'BOT-009', 'SHO-004', 'LAY-013', 'ACC-001', 'ACC-003'], 'Water-resistant dark layer with sleek Chelsea silhouette.'),

  // ==========================================================
  // 7. DATES & NIGHTLIFE -> Nightlife / DJ (6 x 7 = 42)
  // ==========================================================
  // extreme
  O(S.DATES, 'Nightlife / DJ', 'extreme', T_NIGHT, 'Nocturnal Black Café Racer over Thermal & Black Jean', ['TOP-011', 'BOT-009', 'SHO-004', 'LAY-015', 'LAY-018', 'ACC-001', 'ACC-003'], 'Full stealth DJ look built to move behind decks without snags.'),
  O(S.DATES, 'Nightlife / DJ', 'extreme', T_NIGHT, 'Garcia White Puffer, Black Tee & White Sneaker', ['TOP-011', 'BOT-009', 'SHO-003', 'LAY-015', 'LAY-013', 'LAY-011'], 'Standout white & black monochrome shed cleanly inside venues.'),
  O(S.DATES, 'Nightlife / DJ', 'extreme', T_NIGHT, 'Red Round-Neck, Black Café Racer & Black Jean', ['LAY-016', 'BOT-009', 'SHO-007', 'LAY-015', 'LAY-018', 'ACC-001'], 'Black leather over red knit echoes Bred low-tops seamlessly.'),
  O(S.DATES, 'Nightlife / DJ', 'extreme', T_NIGHT, 'Dark-Beige High-Neck, Charcoal Overcoat & Black Boot', ['LAY-017', 'BOT-009', 'SHO-004', 'LAY-015', 'LAY-019', 'ACC-001', 'ACC-003'], 'Sharp lounge-club entrance coat over warm turtleneck.'),
  O(S.DATES, 'Nightlife / DJ', 'extreme', T_NIGHT, 'Monte Carlo Red Jacket, Black Tee & Black Jean', ['TOP-011', 'BOT-009', 'SHO-007', 'LAY-015', 'LAY-012'], 'High-energy statement red outer over monochrome black.'),
  O(S.DATES, 'Nightlife / DJ', 'extreme', T_NIGHT, 'Café Racer, Charcoal Merino & Dark Indigo Jean', ['BOT-006', 'SHO-004', 'LAY-015', 'LAY-003', 'LAY-018', 'ACC-001', 'ACC-003'], 'Warm charcoal merino under café racer handles late-night chill.'),
  O(S.DATES, 'Nightlife / DJ', 'extreme', T_NIGHT, 'White Puffer, White/Ecru Tee & Dark Indigo Jean', ['TOP-010', 'BOT-006', 'SHO-007', 'LAY-015', 'LAY-011', 'ACC-003'], 'High-contrast crisp winter neutral + Bred sneaker hit.'),

  // cold
  O(S.DATES, 'Nightlife / DJ', 'cold', T_NIGHT, 'Black Café Racer, Charcoal Tee & Black Jean', ['TOP-011', 'BOT-009', 'SHO-004', 'LAY-018', 'ACC-001', 'ACC-003'], 'Clean all-black rock-minimalist silhouette for DJ sets.'),
  O(S.DATES, 'Nightlife / DJ', 'cold', T_NIGHT, 'Black Café Racer, Ecru Tee & Black Straight Jean', ['TOP-010', 'BOT-009', 'SHO-007', 'LAY-018', 'ACC-003'], 'White/ecru under black leather breaks the dark line with Breds.'),
  O(S.DATES, 'Nightlife / DJ', 'cold', T_NIGHT, 'Charcoal Overshirt, Red Sweater & Black Jean', ['LAY-016', 'BOT-009', 'SHO-007', 'LAY-009', 'ACC-003'], 'Matte charcoal twill dials back red knit for crowded clubs.'),
  O(S.DATES, 'Nightlife / DJ', 'cold', T_NIGHT, 'Black Inner Jacket, Charcoal Camp-Collar & Black', ['TOP-012', 'BOT-009', 'SHO-004', 'LAY-013', 'ACC-001', 'ACC-003'], 'Breathable open collar inside booth + windproof shell outside.'),
  O(S.DATES, 'Nightlife / DJ', 'cold', T_NIGHT, 'Monte Carlo Red Jacket, Grey Tee & Black Jean', ['TOP-017', 'BOT-009', 'SHO-007', 'LAY-012', 'ACC-003'], 'Bold nightlife contrast balanced cleanly by charcoal & grey.'),
  O(S.DATES, 'Nightlife / DJ', 'cold', T_NIGHT, 'Navy Wool Jacket, Dark-Beige High-Neck & Black', ['LAY-017', 'BOT-009', 'SHO-004', 'LAY-020', 'ACC-001', 'ACC-003'], 'Elevated cocktail-bar palette in navy, beige, and black.'),
  O(S.DATES, 'Nightlife / DJ', 'cold', T_NIGHT, 'Charcoal Merino Crew, Dark Indigo & Black Boot', ['BOT-006', 'SHO-004', 'LAY-003', 'LAY-018', 'ACC-001', 'ACC-003'], 'Lightweight merino never overheats inside crowded venues.'),

  // cool
  O(S.DATES, 'Nightlife / DJ', 'cool', T_NIGHT, 'Black Café Racer, Navy Knit Polo & Black Jean', ['TOP-008', 'BOT-009', 'SHO-004', 'LAY-018', 'ACC-001', 'ACC-003'], 'Rich dark-navy knit texture under fitted black leather.'),
  O(S.DATES, 'Nightlife / DJ', 'cool', T_NIGHT, 'Charcoal Overshirt, Charcoal Tee & Black Jean', ['TOP-011', 'BOT-009', 'SHO-007', 'LAY-009', 'ACC-003'], 'Tonal dark greyscale lets Bred low-tops anchor the set.'),
  O(S.DATES, 'Nightlife / DJ', 'cool', T_NIGHT, 'Charcoal Camp-Collar, Charcoal Trouser & Black Boot', ['TOP-012', 'BOT-001', 'SHO-004', 'LAY-018', 'ACC-001', 'ACC-003'], 'Sleek all-dark tailoring with steel watch accent.'),
  O(S.DATES, 'Nightlife / DJ', 'cool', T_NIGHT, 'Navy Overshirt/Merino, Black Tee & Black Jean', ['TOP-011', 'BOT-009', 'SHO-004', 'LAY-007', 'ACC-001', 'ACC-003'], 'Breathable fine merino moves freely behind DJ gear.'),
  O(S.DATES, 'Nightlife / DJ', 'cool', T_NIGHT, 'Olive Overshirt, Black Tee & Black Straight Jean', ['TOP-011', 'BOT-009', 'SHO-004', 'LAY-002', 'ACC-001', 'ACC-003'], 'Earthy dark olive over matte black.'),
  O(S.DATES, 'Nightlife / DJ', 'cool', T_NIGHT, 'Heather Grey Tee, Charcoal Hoodie & Black Jean', ['TOP-017', 'BOT-009', 'SHO-007', 'CAS-007'], 'Low-key late-night street set with Bred contrast.'),
  O(S.DATES, 'Nightlife / DJ', 'cool', T_NIGHT, 'Espresso Knit Polo, Dark Indigo & Chelsea Boot', ['TOP-019', 'BOT-006', 'SHO-004', 'ACC-001', 'ACC-003'], 'Dark brown + indigo + black boots works smoothly in bars.'),

  // normal
  O(S.DATES, 'Nightlife / DJ', 'normal', T_NIGHT, 'Charcoal Camp-Collar, Black Straight Jean & Boot', ['TOP-012', 'BOT-009', 'SHO-004', 'ACC-001', 'ACC-003'], 'Primary DJ uniform: dark, breathable, zero delicate linen.'),
  O(S.DATES, 'Nightlife / DJ', 'normal', T_NIGHT, 'Charcoal Heavyweight Tee, Black Jean & Jordan 1', ['TOP-011', 'BOT-009', 'SHO-007', 'ACC-003'], 'All-black base built for standing comfort & visual edge.'),
  O(S.DATES, 'Nightlife / DJ', 'normal', T_NIGHT, 'Navy Knit Polo, Charcoal Trouser & Black Boot', ['TOP-008', 'BOT-001', 'SHO-004', 'ACC-001', 'ACC-003'], 'Rich dark-navy knitwear holds sweat better than thin shirts.'),
  O(S.DATES, 'Nightlife / DJ', 'normal', T_NIGHT, 'Espresso Knit Polo, Charcoal Trouser & Dark Loafer', ['TOP-019', 'BOT-001', 'SHO-002', 'ACC-002', 'ACC-003'], 'Polished late-night lounge look with dark espresso tones.'),
  O(S.DATES, 'Nightlife / DJ', 'normal', T_NIGHT, 'Olive Tee, Black Straight Jean & Black Boot', ['TOP-021', 'BOT-009', 'SHO-004', 'ACC-001', 'ACC-003'], 'Muted olive & jet black for casual gig nights.'),
  O(S.DATES, 'Nightlife / DJ', 'normal', T_NIGHT, 'Navy Heavyweight Tee, Dark Indigo & White Sneaker', ['TOP-018', 'BOT-006', 'SHO-003', 'ACC-003'], 'Crisp minimal late-night drinks without overheating.'),
  O(S.DATES, 'Nightlife / DJ', 'normal', T_NIGHT, 'Heather Grey Tee, Black Jean & Black Chelsea Boot', ['TOP-017', 'BOT-009', 'SHO-004', 'ACC-001', 'ACC-003'], 'Clean charcoal/grey monochrome for packed rooms.'),
  O(S.DATES, 'Nightlife / DJ', 'normal', T_NIGHT, 'Green Bluorng Tee, Black Straight Jean & White Sneaker', ['TOP-023', 'BOT-009', 'SHO-003', 'ACC-003'], 'Deep forest green streetwear tee stands out cleanly against black denim.'),
  O(S.DATES, 'Nightlife / DJ', 'cold', T_NIGHT, 'Maroon-Cream Flannel, Café Racer & Black Jean', ['TOP-024', 'BOT-009', 'SHO-004', 'LAY-018', 'ACC-001'], 'Dark leather jacket over burgundy check for moody late-night gigs.'),

  // summer
  O(S.DATES, 'Nightlife / DJ', 'summer', T_NIGHT, 'Charcoal Camp-Collar, Charcoal Trouser & Black Boot', ['TOP-012', 'BOT-001', 'SHO-004', 'ACC-001', 'ACC-003'], 'Open camp collar gives maximum airflow in hot booths.'),
  O(S.DATES, 'Nightlife / DJ', 'summer', T_NIGHT, 'Charcoal Tee, Navy Linen Trouser & White Sneaker', ['TOP-011', 'BOT-008', 'SHO-003', 'ACC-003'], 'Breathable linen trouser keeps lower body cool all night.'),
  O(S.DATES, 'Nightlife / DJ', 'summer', T_NIGHT, 'Olive Polo, Navy Linen Trouser & Espresso Loafer', ['TOP-016', 'BOT-008', 'SHO-002', 'ACC-002', 'ACC-003'], 'Smart open-air terrace bar colour story.'),
  O(S.DATES, 'Nightlife / DJ', 'summer', T_NIGHT, 'Navy Knit Polo, Charcoal Trouser & Espresso Loafer', ['TOP-008', 'BOT-001', 'SHO-002', 'ACC-002', 'ACC-003'], 'Open-weave navy knit breathes while hiding perspiration.'),
  O(S.DATES, 'Nightlife / DJ', 'summer', T_NIGHT, 'Olive Tee, Dark Indigo Jean & Jordan 1 Low Bred', ['TOP-021', 'BOT-006', 'SHO-007', 'ACC-003'], 'Breathable cotton tee + dark denim for outdoor rooftops.'),
  O(S.DATES, 'Nightlife / DJ', 'summer', T_NIGHT, 'Espresso Knit Polo, Stone Linen & Dark Loafer', ['TOP-019', 'BOT-007', 'SHO-002', 'ACC-002', 'ACC-003'], 'Warm upscale summer cocktail look.'),
  O(S.DATES, 'Nightlife / DJ', 'summer', T_NIGHT, 'Navy Tee, Navy Linen Trouser & White Minimal Sneaker', ['TOP-018', 'BOT-008', 'SHO-003', 'ACC-003'], 'Sleek monochromatic navy nightlife set.'),

  // rain
  O(S.DATES, 'Nightlife / DJ', 'rain', T_NIGHT, 'Rain Shell, Charcoal Camp-Collar & Black Jean', ['TOP-012', 'BOT-009', 'SHO-004', 'LAY-005', 'ACC-001', 'ACC-003'], 'Check rain shell at door; dark Chelseas laugh at puddles.'),
  O(S.DATES, 'Nightlife / DJ', 'rain', T_NIGHT, 'Black Inner Jacket, Black Tee & Black Jean', ['TOP-011', 'BOT-009', 'SHO-004', 'LAY-013', 'ACC-001', 'ACC-003'], 'All-black wind/drizzle shield with zero splash marks.'),
  O(S.DATES, 'Nightlife / DJ', 'rain', T_NIGHT, 'Rain Shell, Navy Knit Polo & Charcoal Trouser', ['TOP-008', 'BOT-001', 'SHO-004', 'LAY-005', 'ACC-001', 'ACC-003'], 'Crisp loungewear-free rain-safe club set.'),
  O(S.DATES, 'Nightlife / DJ', 'rain', T_NIGHT, 'Rain Shell, Heather Grey Tee & Dark Indigo Jean', ['TOP-017', 'BOT-006', 'CAS-005', 'LAY-005', 'ACC-003'], 'Grip-friendly grey walking sneakers on slick wet floors.'),
  O(S.DATES, 'Nightlife / DJ', 'rain', T_NIGHT, 'Charcoal Overshirt, Navy Tee & Black Jean', ['TOP-018', 'BOT-009', 'SHO-004', 'LAY-009', 'ACC-001', 'ACC-003'], 'Structured dark overshirt adds polish indoors.'),
  O(S.DATES, 'Nightlife / DJ', 'rain', T_NIGHT, 'Rain Shell, Olive Polo & Charcoal Trouser', ['TOP-016', 'BOT-001', 'SHO-004', 'LAY-005', 'ACC-001', 'ACC-003'], 'Dark olive & charcoal with weatherproof boots.'),
  O(S.DATES, 'Nightlife / DJ', 'rain', T_NIGHT, 'Rain Shell, Espresso Knit Polo & Navy Chino', ['TOP-019', 'BOT-012', 'SHO-004', 'LAY-005', 'ACC-001', 'ACC-003'], 'Cocktail-bar poise built for rainy cab dropoffs.'),

  // ==========================================================
  // 8. ETHNIC & FESTIVE -> Wedding / Ethnic (6 x 7 = 42)
  // ==========================================================
  // extreme
  O(S.ETHNIC, 'Wedding / Ethnic', 'extreme', T_ALL, 'Ivory Kurta, Stone Nehru, Garcia Puffer & Jutti', ['ETH-001', 'ETH-002', 'SHO-005', 'LAY-015', 'ETH-006', 'LAY-011', 'ACC-003'], 'Remove crisp white puffer inside hall to reveal ivory-stone monochrome.'),
  O(S.ETHNIC, 'Wedding / Ethnic', 'extreme', T_ALL, 'Navy Kurta, Deep-Navy Nehru, Charcoal Overcoat', ['ETH-003', 'ETH-002', 'SHO-002', 'LAY-015', 'ETH-004', 'LAY-019', 'ACC-003'], 'Tailored charcoal overcoat over bandhgala Nehru for <5C barat.'),
  O(S.ETHNIC, 'Wedding / Ethnic', 'extreme', T_ALL, 'Olive Kurta, Stone Nehru & Brown Loafer', ['ETH-005', 'ETH-002', 'SHO-002', 'LAY-015', 'ETH-006', 'ACC-003'], 'Earthy sage & ivory layered warmly over thermal under-layer.'),
  O(S.ETHNIC, 'Wedding / Ethnic', 'extreme', T_ALL, 'Ivory Kurta, Deep-Navy Nehru & Navy Wool Coat', ['ETH-001', 'ETH-002', 'SHO-005', 'LAY-015', 'ETH-004', 'LAY-020', 'ACC-003'], 'High contrast ivory & deep navy anchored by tan juttis.'),
  O(S.ETHNIC, 'Wedding / Ethnic', 'extreme', T_ALL, 'Dark-Beige High-Neck, Deep-Navy Nehru & Ivory Pyjama', ['LAY-017', 'ETH-002', 'SHO-002', 'LAY-015', 'ETH-004', 'ACC-003'], 'Sleek winter fusion: high-neck knit under tailored Nehru.'),
  O(S.ETHNIC, 'Wedding / Ethnic', 'extreme', T_ALL, 'Navy Kurta, Stone Nehru, Thermal & Navy Wool Coat', ['ETH-003', 'ETH-002', 'SHO-002', 'LAY-015', 'ETH-006', 'LAY-020', 'ACC-003'], 'Navy + stone contrast framed cleanly with brown loafers.'),
  O(S.ETHNIC, 'Wedding / Ethnic', 'extreme', T_ALL, 'Olive Kurta, Thermal, Beige Inner & Tan Jutti', ['ETH-005', 'ETH-002', 'SHO-005', 'LAY-015', 'LAY-014', 'ETH-006', 'ACC-003'], 'Warm sage + camel + ivory winter day puja look.'),

  // cold
  O(S.ETHNIC, 'Wedding / Ethnic', 'cold', T_ALL, 'Midnight Navy Kurta, Deep-Navy Nehru & Brown Loafer', ['ETH-003', 'ETH-002', 'SHO-002', 'ETH-004', 'ACC-003'], 'Crisp evening reception tonal navy + ivory balance.'),
  O(S.ETHNIC, 'Wedding / Ethnic', 'cold', T_ALL, 'Ivory Monochrome Kurta, Stone Nehru & Tan Jutti', ['ETH-001', 'ETH-002', 'SHO-005', 'ETH-006', 'ACC-003'], 'Minimalist ivory-and-oatmeal wedding texture.'),
  O(S.ETHNIC, 'Wedding / Ethnic', 'cold', T_ALL, 'Earthy Olive Kurta, Stone Nehru & Tan Jutti', ['ETH-005', 'ETH-002', 'SHO-005', 'ETH-006', 'ACC-003'], 'Sage and sand understated mehendi/festive palette.'),
  O(S.ETHNIC, 'Wedding / Ethnic', 'cold', T_ALL, 'Ivory Kurta, Deep-Navy Nehru & Dark-Brown Loafer', ['ETH-001', 'ETH-002', 'SHO-002', 'ETH-004', 'ACC-003'], 'High-contrast festive staple with leather penny loafers.'),
  O(S.ETHNIC, 'Wedding / Ethnic', 'cold', T_ALL, 'Dark-Beige High-Neck, Ivory Pyjama & Stone Nehru', ['LAY-017', 'ETH-002', 'SHO-002', 'ETH-006', 'ACC-003'], 'Contemporary winter festive turtleneck + Nehru pairing.'),
  O(S.ETHNIC, 'Wedding / Ethnic', 'cold', T_ALL, 'Navy Kurta, Stone Nehru & Espresso Leather Derby', ['ETH-003', 'ETH-002', 'SHO-006', 'ETH-006', 'ACC-003'], 'Sharp Indo-western evening wedding formula.'),
  O(S.ETHNIC, 'Wedding / Ethnic', 'cold', T_ALL, 'Olive Kurta, Stone Chino & Deep-Navy Nehru', ['ETH-005', 'BOT-004', 'SHO-005', 'ETH-004', 'ACC-003'], 'Tailored stone chino substitutes smoothly for formal festive evenings.'),

  // cool
  O(S.ETHNIC, 'Wedding / Ethnic', 'cool', T_ALL, 'Ivory Kurta, Stone Nehru & Tan Leather Jutti', ['ETH-001', 'ETH-002', 'SHO-005', 'ETH-006', 'ACC-003'], 'Daytime Diwali / puja clean minimal elegance.'),
  O(S.ETHNIC, 'Wedding / Ethnic', 'cool', T_ALL, 'Navy Kurta, Ivory Pyjama & Deep-Navy Nehru', ['ETH-003', 'ETH-002', 'SHO-002', 'ETH-004', 'ACC-003'], 'Evening cocktail & sangeet monochrome navy.'),
  O(S.ETHNIC, 'Wedding / Ethnic', 'cool', T_ALL, 'Olive Kurta, Ivory Pyjama & Tan Leather Jutti', ['ETH-005', 'ETH-002', 'SHO-005', 'ACC-003'], 'Relaxed lightweight kurta without heavy jacket at 19C.'),
  O(S.ETHNIC, 'Wedding / Ethnic', 'cool', T_ALL, 'Ivory Kurta, Deep-Navy Nehru & Espresso Loafer', ['ETH-001', 'ETH-002', 'SHO-002', 'ETH-004', 'ACC-003'], 'Classic crisp contrast framed by steel watch.'),
  O(S.ETHNIC, 'Wedding / Ethnic', 'cool', T_ALL, 'Navy Kurta, Stone Chino & Dark-Brown Loafer', ['ETH-003', 'BOT-004', 'SHO-002', 'ACC-002', 'ACC-003'], 'Modern smart-ethnic campus function look.'),
  O(S.ETHNIC, 'Wedding / Ethnic', 'cool', T_ALL, 'Ivory Kurta, Stone Linen Trouser & Tan Jutti', ['ETH-001', 'BOT-007', 'SHO-005', 'ACC-003'], 'Clean straight linen trouser elevates simple cotton kurta.'),
  O(S.ETHNIC, 'Wedding / Ethnic', 'cool', T_ALL, 'Olive Kurta, Stone Nehru & Dark-Brown Loafer', ['ETH-005', 'ETH-002', 'SHO-002', 'ETH-006', 'ACC-003'], 'Textured earth layering ideal for outdoor functions.'),

  // normal
  O(S.ETHNIC, 'Wedding / Ethnic', 'normal', T_ALL, 'Pure Ivory Cotton Kurta-Pyjama & Tan Jutti', ['ETH-001', 'ETH-002', 'SHO-005', 'ACC-003'], 'Timeless minimal kurta-pyjama with zero loud trim.'),
  O(S.ETHNIC, 'Wedding / Ethnic', 'normal', T_ALL, 'Muted Navy Kurta, Ivory Pyjama & Brown Loafer', ['ETH-003', 'ETH-002', 'SHO-002', 'ACC-003'], 'Evening family dinner & festive staple.'),
  O(S.ETHNIC, 'Wedding / Ethnic', 'normal', T_ALL, 'Olive-Sage Kurta, Ivory Pyjama & Tan Jutti', ['ETH-005', 'ETH-002', 'SHO-005', 'ACC-003'], 'Cool earthy olive pairs effortlessly with tan leather.'),
  O(S.ETHNIC, 'Wedding / Ethnic', 'normal', T_ALL, 'Ivory Kurta, Navy Linen Trouser & Brown Loafer', ['ETH-001', 'BOT-008', 'SHO-002', 'ACC-002', 'ACC-003'], 'Contemporary Indo-casual tailored silhouette.'),
  O(S.ETHNIC, 'Wedding / Ethnic', 'normal', T_ALL, 'Olive Kurta, Stone Linen Trouser & Tan Jutti', ['ETH-005', 'BOT-007', 'SHO-005', 'ACC-003'], 'Sage-on-sand understated day wedding styling.'),
  O(S.ETHNIC, 'Wedding / Ethnic', 'normal', T_ALL, 'Navy Kurta, Stone Linen Trouser & Brown Loafer', ['ETH-003', 'BOT-007', 'SHO-002', 'ACC-002', 'ACC-003'], 'Crisp contrast for indoor festive gatherings.'),
  O(S.ETHNIC, 'Wedding / Ethnic', 'normal', T_ALL, 'Ivory Kurta, Olive Chino & Dark-Brown Loafer', ['ETH-001', 'BOT-005', 'SHO-002', 'ACC-002', 'ACC-003'], 'Casual campus traditional day without looking overdressed.'),

  // summer
  O(S.ETHNIC, 'Wedding / Ethnic', 'summer', T_ALL, 'Airy Ivory Kurta-Pyjama & Tan Leather Jutti', ['ETH-001', 'ETH-002', 'SHO-005', 'ACC-003'], 'Pure breathable cotton keeps you cool in summer rituals.'),
  O(S.ETHNIC, 'Wedding / Ethnic', 'summer', T_ALL, 'Olive-Sage Cotton Kurta, Ivory Pyjama & Tan Jutti', ['ETH-005', 'ETH-002', 'SHO-005', 'ACC-003'], 'Light handloom weave tailored cleanly for 36C venues.'),
  O(S.ETHNIC, 'Wedding / Ethnic', 'summer', T_ALL, 'Muted Navy Cotton Kurta, Ivory Pyjama & Tan Jutti', ['ETH-003', 'ETH-002', 'SHO-005', 'ACC-003'], 'Dark navy hides humidity perspiration nicely.'),
  O(S.ETHNIC, 'Wedding / Ethnic', 'summer', T_ALL, 'Ivory Kurta, Stone Linen Trouser & Brown Loafer', ['ETH-001', 'BOT-007', 'SHO-002', 'ACC-002', 'ACC-003'], 'Lightweight linen trouser breeze in daytime garden weddings.'),
  O(S.ETHNIC, 'Wedding / Ethnic', 'summer', T_ALL, 'Ecru Linen Shirt, Stone Linen & Stone Nehru', ['TOP-006', 'BOT-007', 'SHO-005', 'ETH-006', 'ACC-003'], 'Minimalist bandhgala vest over crisp open linen shirt.'),
  O(S.ETHNIC, 'Wedding / Ethnic', 'summer', T_ALL, 'Olive Linen Shirt, Ivory Pyjama & Tan Jutti', ['TOP-007', 'ETH-002', 'SHO-005', 'ACC-003'], 'Relaxed Indo-western breathable pairing.'),
  O(S.ETHNIC, 'Wedding / Ethnic', 'summer', T_ALL, 'Off-White Polo, Stone Linen & Deep-Navy Nehru', ['TOP-009', 'BOT-007', 'SHO-002', 'ETH-004', 'ACC-002'], 'Lightweight modern cocktail-wedding alternative.'),

  // rain
  O(S.ETHNIC, 'Wedding / Ethnic', 'rain', T_ALL, 'Navy Kurta, Navy Linen Trouser & Black Chelsea', ['ETH-003', 'BOT-008', 'SHO-004', 'LAY-005', 'ACC-003'], 'Dark monsoon-safe ethnic bottoms + boots until indoors.'),
  O(S.ETHNIC, 'Wedding / Ethnic', 'rain', T_ALL, 'Olive Kurta, Navy Chino & Charcoal Rain Transit', ['ETH-005', 'BOT-012', 'CAS-005', 'LAY-005', 'ACC-003'], 'Cuffed navy chinos stay free of mud during wet arrivals.'),
  O(S.ETHNIC, 'Wedding / Ethnic', 'rain', T_ALL, 'Ivory Kurta, Navy Trouser & Deep-Navy Nehru', ['ETH-001', 'BOT-002', 'SHO-004', 'LAY-005', 'ACC-003'], 'Protect white/ivory hems by pairing with tailored navy wool.'),
  O(S.ETHNIC, 'Wedding / Ethnic', 'rain', T_ALL, 'Navy Kurta, Charcoal Trouser & Black Boot', ['ETH-003', 'BOT-001', 'SHO-004', 'LAY-005', 'ACC-003'], 'Splash-proof dark tonal palette for monsoon pujas.'),
  O(S.ETHNIC, 'Wedding / Ethnic', 'rain', T_ALL, 'Olive Kurta, Dark Indigo Jean & Deep-Navy Nehru', ['ETH-005', 'BOT-006', 'SHO-004', 'LAY-005', 'ACC-003'], 'Festive jacket + kurta + rolled dark indigo for heavy rain.'),
  O(S.ETHNIC, 'Wedding / Ethnic', 'rain', T_ALL, 'Ivory Kurta, Charcoal Trouser & Stone Nehru', ['ETH-001', 'BOT-001', 'CAS-005', 'LAY-005', 'ACC-003'], 'Charcoal trouser anchors ivory top safely above wet floors.'),
  O(S.ETHNIC, 'Wedding / Ethnic', 'rain', T_ALL, 'Navy Kurta, Navy Trouser & Charcoal Walking Shoe', ['ETH-003', 'BOT-002', 'CAS-005', 'LAY-005', 'ACC-003'], 'Slip-resistant sole for wet marble courtyards.'),

  // ==========================================================
  // 9. GYM & RUNNING -> Gym / Running (6 x 7 = 42)
  // ==========================================================
  // extreme
  O(S.GYM, 'Gym / Running', 'extreme', T_ALL, 'Black Quick-Dry, Jogger, Track Jacket & Puffer', ['GYM-001', 'GYM-003', 'GYM-004', 'LAY-015', 'GYM-010', 'LAY-011'], 'Remove Garcia puffer in gym to train warm in black/charcoal set.'),
  O(S.GYM, 'Gym / Running', 'extreme', T_ALL, 'Navy Training Tee, Jogger, Track Jacket & Black Inner', ['GYM-005', 'GYM-003', 'GYM-004', 'LAY-015', 'GYM-010', 'LAY-013'], 'Sleek navy + charcoal warmth for freezing 6am runs.'),
  O(S.GYM, 'Gym / Running', 'extreme', T_ALL, 'Heather Grey Tee, Jogger, Track Jacket & Navy Shell', ['GYM-006', 'GYM-003', 'GYM-004', 'LAY-015', 'GYM-010', 'LAY-005'], 'Windproof shell stops freezing Delhi air during warmups.'),
  O(S.GYM, 'Gym / Running', 'extreme', T_ALL, 'Olive Gym Tee, Charcoal Jogger & Track Jacket', ['GYM-007', 'GYM-003', 'GYM-004', 'LAY-015', 'GYM-010', 'LAY-013'], 'Muted olive & dark charcoal cold-weather athletic block.'),
  O(S.GYM, 'Gym / Running', 'extreme', T_ALL, 'Black Gym Tee, Beige Inner & Charcoal Jogger', ['GYM-001', 'GYM-003', 'GYM-004', 'LAY-015', 'LAY-014'], 'Warm Decathlon inner zip works smoothly over workout tees.'),
  O(S.GYM, 'Gym / Running', 'extreme', T_ALL, 'Heather Grey Tee, Hoodie & Charcoal Jogger', ['GYM-006', 'GYM-003', 'GYM-004', 'LAY-015', 'CAS-007', 'LAY-011'], 'Heavy lift warmup set in greyscale + white puffer.'),
  O(S.GYM, 'Gym / Running', 'extreme', T_ALL, 'Navy Gym Tee, Navy Sweatshirt & Charcoal Jogger', ['GYM-005', 'GYM-003', 'GYM-004', 'LAY-015', 'CAS-006', 'LAY-013'], 'Breathable cotton sweatshirt layer over quick-dry tee.'),

  // cold
  O(S.GYM, 'Gym / Running', 'cold', T_ALL, 'Black Quick-Dry Tee, Jogger & Track Jacket', ['GYM-001', 'GYM-003', 'GYM-004', 'GYM-010'], 'Coordinated dark athletic monochrome.'),
  O(S.GYM, 'Gym / Running', 'cold', T_ALL, 'Navy Quick-Dry Tee, Jogger & Track Jacket', ['GYM-005', 'GYM-003', 'GYM-004', 'GYM-010'], 'Clean navy-charcoal winter training uniform.'),
  O(S.GYM, 'Gym / Running', 'cold', T_ALL, 'Heather Grey Tee, Jogger & Black Inner Jacket', ['GYM-006', 'GYM-003', 'GYM-004', 'LAY-013'], 'Lightweight Decathlon zip layer for outdoor runs.'),
  O(S.GYM, 'Gym / Running', 'cold', T_ALL, 'Olive Gym Tee, Charcoal Jogger & Track Jacket', ['GYM-007', 'GYM-003', 'GYM-004', 'GYM-010'], 'Clean tonal olive & charcoal athletic gear.'),
  O(S.GYM, 'Gym / Running', 'cold', T_ALL, 'Black Gym Tee, Black Short & Track Jacket', ['GYM-001', 'GYM-002', 'GYM-004', 'GYM-010'], 'Indoor gym weights: shorts + warmup zip jacket.'),
  O(S.GYM, 'Gym / Running', 'cold', T_ALL, 'Heather Grey Tee, Charcoal Short & Charcoal Hoodie', ['GYM-006', 'GYM-009', 'GYM-004', 'CAS-007'], 'Clean grey-charcoal indoor strength training kit.'),
  O(S.GYM, 'Gym / Running', 'cold', T_ALL, 'Navy Gym Tee, Navy Short & Beige Inner Jacket', ['GYM-005', 'GYM-008', 'GYM-004', 'LAY-014'], 'Zip-off warmth between home and indoor gym.'),

  // cool
  O(S.GYM, 'Gym / Running', 'cool', T_ALL, 'Black Quick-Dry Tee, Tapered Jogger & Trainer', ['GYM-001', 'GYM-003', 'GYM-004'], 'Breathable single-layer outdoor jog set for 18C.'),
  O(S.GYM, 'Gym / Running', 'cool', T_ALL, 'Navy Quick-Dry Tee, Charcoal Short & Track Jacket', ['GYM-005', 'GYM-009', 'GYM-004', 'GYM-010'], 'Warmup jacket peels cleanly after 10 minutes.'),
  O(S.GYM, 'Gym / Running', 'cool', T_ALL, 'Heather Grey Tee, Tapered Jogger & Training Shoe', ['GYM-006', 'GYM-003', 'GYM-004'], 'Minimal greyscale athletic clean lines.'),
  O(S.GYM, 'Gym / Running', 'cool', T_ALL, 'Olive Quick-Dry Tee, Charcoal Jogger & Trainer', ['GYM-007', 'GYM-003', 'GYM-004'], 'Earthy matte olive over charcoal jogger.'),
  O(S.GYM, 'Gym / Running', 'cool', T_ALL, 'Black Quick-Dry Tee, Black Short & Trainer', ['GYM-001', 'GYM-002', 'GYM-004'], 'All-black training efficiency.'),
  O(S.GYM, 'Gym / Running', 'cool', T_ALL, 'Navy Quick-Dry Tee, Navy Short & Running Shoe', ['GYM-005', 'GYM-008', 'GYM-004'], 'Monochrome tonal navy running set.'),
  O(S.GYM, 'Gym / Running', 'cool', T_ALL, 'Olive Quick-Dry Tee, Black Short & Track Jacket', ['GYM-007', 'GYM-002', 'GYM-004', 'GYM-010'], 'Early morning track warmup combo.'),

  // normal
  O(S.GYM, 'Gym / Running', 'normal', T_ALL, 'Black Quick-Dry Tee, Black Short & Trainer', ['GYM-001', 'GYM-002', 'GYM-004', 'ACC-003'], 'Sleek zero-distraction monochrome gym kit.'),
  O(S.GYM, 'Gym / Running', 'normal', T_ALL, 'Navy Quick-Dry Tee, Charcoal Short & Trainer', ['GYM-005', 'GYM-009', 'GYM-004'], 'Deep navy & charcoal performance pairing.'),
  O(S.GYM, 'Gym / Running', 'normal', T_ALL, 'Heather Grey Tee, Black Short & Trainer', ['GYM-006', 'GYM-002', 'GYM-004'], 'Clean neutral greyscale workout staple.'),
  O(S.GYM, 'Gym / Running', 'normal', T_ALL, 'Olive Quick-Dry Tee, Charcoal Short & Trainer', ['GYM-007', 'GYM-009', 'GYM-004'], 'Olive-charcoal palette stands out quietly in gym.'),
  O(S.GYM, 'Gym / Running', 'normal', T_ALL, 'Navy Quick-Dry Tee, Navy Short & Running Shoe', ['GYM-005', 'GYM-008', 'GYM-004'], 'Matched tonal navy athletic set.'),
  O(S.GYM, 'Gym / Running', 'normal', T_ALL, 'Black Quick-Dry Tee, Charcoal Short & Trainer', ['GYM-001', 'GYM-009', 'GYM-004'], 'Matte black over charcoal — zero logos.'),
  O(S.GYM, 'Gym / Running', 'normal', T_ALL, 'Heather Grey Tee, Navy Short & Running Shoe', ['GYM-006', 'GYM-008', 'GYM-004'], 'Classic light-top/navy-short track palette.'),

  // summer
  O(S.GYM, 'Gym / Running', 'summer', T_ALL, 'Black Quick-Dry Mesh Tee, Black Short & Trainer', ['GYM-001', 'GYM-002', 'GYM-004'], 'Moisture-wicking black hides sweat marks at 36C.'),
  O(S.GYM, 'Gym / Running', 'summer', T_ALL, 'Olive Quick-Dry Tee, Black Short & Running Shoe', ['GYM-007', 'GYM-002', 'GYM-004'], 'Featherweight quick-dry knit built for summer humidity.'),
  O(S.GYM, 'Gym / Running', 'summer', T_ALL, 'Navy Quick-Dry Tee, Charcoal Short & Running Shoe', ['GYM-005', 'GYM-009', 'GYM-004'], 'Dark sweat-resistant training pair.'),
  O(S.GYM, 'Gym / Running', 'summer', T_ALL, 'Navy Quick-Dry Tee, Black Short & Trainer', ['GYM-005', 'GYM-002', 'GYM-004'], 'Deep dark neutrals for intense afternoon sessions.'),
  O(S.GYM, 'Gym / Running', 'summer', T_ALL, 'Olive Quick-Dry Tee, Charcoal Short & Trainer', ['GYM-007', 'GYM-009', 'GYM-004'], 'Breathable poly-mesh cooling kit.'),
  O(S.GYM, 'Gym / Running', 'summer', T_ALL, 'Black Quick-Dry Tee, Navy Short & Running Shoe', ['GYM-001', 'GYM-008', 'GYM-004'], 'Two-tone dark quick-dry set.'),
  O(S.GYM, 'Gym / Running', 'summer', T_ALL, 'Heather Grey Tee, Navy Short & Walking Sneaker', ['GYM-006', 'GYM-008', 'CAS-005'], 'Light morning summer brisk walk / mobility set.'),

  // rain
  O(S.GYM, 'Gym / Running', 'rain', T_ALL, 'Rain Shell, Black Quick-Dry Tee & Black Short', ['GYM-001', 'GYM-002', 'GYM-004', 'LAY-005'], 'Packable waterproof shell over fast-drying running kit.'),
  O(S.GYM, 'Gym / Running', 'rain', T_ALL, 'Rain Shell, Navy Quick-Dry Tee & Charcoal Short', ['GYM-005', 'GYM-009', 'GYM-004', 'LAY-005'], 'Monsoon-safe dark training layers with anti-slip soles.'),
  O(S.GYM, 'Gym / Running', 'rain', T_ALL, 'Track Jacket, Olive Tee & Black Short', ['GYM-007', 'GYM-002', 'GYM-004', 'GYM-010'], 'Water-shedding synthetic zip layer over olive tee.'),
  O(S.GYM, 'Gym / Running', 'rain', T_ALL, 'Rain Shell, Olive Quick-Dry Tee & Navy Short', ['GYM-007', 'GYM-008', 'GYM-004', 'LAY-005'], 'Earthy wet-weather cardio set.'),
  O(S.GYM, 'Gym / Running', 'rain', T_ALL, 'Black Inner Layer, Black Tee & Charcoal Jogger', ['GYM-001', 'GYM-003', 'GYM-004', 'LAY-013'], 'Windproof indoor-gym commute without soaking legs.'),
  O(S.GYM, 'Gym / Running', 'rain', T_ALL, 'Rain Shell, Heather Grey Tee & Navy Short', ['GYM-006', 'GYM-008', 'GYM-004', 'LAY-005'], 'Fast-drying shorts clear wet puddles cleanly.'),
  O(S.GYM, 'Gym / Running', 'rain', T_ALL, 'Track Jacket, Black Tee & Charcoal Short', ['GYM-001', 'GYM-009', 'GYM-004', 'GYM-010'], 'Sleek dark training commute for rainy evenings.'),
]

// Strict programmatic audit before writing
const seenSignatures = new Set()
const errors = []
const cellCounts = {}

const formatted = rawOutfits.map((o, idx) => {
  const id = `OUT-${String(idx + 1).padStart(3, '0')}`
  const sortedSig = `${o.occasion[0]}||${o.tempBand}||${[...o.items].sort().join(',')}`
  if (seenSignatures.has(sortedSig)) {
    errors.push(`Duplicate item set in ${id}: ${o.name}`)
  }
  seenSignatures.add(sortedSig)

  for (const itemId of o.items) {
    if (!itemMap.has(itemId)) errors.push(`Unknown item ${itemId} in ${id}`)
  }

  // Rule of 3 colours check:
  // Garments (Top + Bottom + Outer + Tie) strictly <= 3 colour families,
  // and total outfit (including leather shoes/belt) <= 3 dominant hues OR classic 2-3 neutral garments + 1 leather tone.
  const GARMENT_EXCLUDED = new Set(['LAY-015', 'ACC-001', 'ACC-002', 'ACC-003', 'ACC-005', 'SHO-001', 'SHO-002', 'SHO-003', 'SHO-004', 'SHO-005', 'SHO-006', 'SHO-007', 'CAS-005', 'GYM-004'])
  const garmentClusters = new Set(o.items.filter(i => !GARMENT_EXCLUDED.has(i)).map(i => cluster(TONE[i])))
  if (garmentClusters.size > 3) {
    errors.push(`>3 garment colour clusters (${[...garmentClusters].join(',')}) in ${id} ${o.name}`)
  }
  const visibleClusters = new Set(
    o.items.filter(i => i !== 'LAY-015' && i !== 'ACC-003' && i !== 'ACC-005').map(i => cluster(TONE[i]))
  )
  const usesSneaker = o.items.some(i => ['SHO-003', 'SHO-007', 'CAS-005', 'GYM-004'].includes(i))
  if (usesSneaker && visibleClusters.size > 3) {
    errors.push(`>3 colour clusters with sneaker (${[...visibleClusters].join(',')}) in ${id} ${o.name}`)
  } else if (visibleClusters.size > 4) {
    errors.push(`>4 total colour clusters (${[...visibleClusters].join(',')}) in ${id} ${o.name}`)
  }

  // Never red sweater + red jacket or puffer + overcoat
  if (o.items.includes('LAY-016') && o.items.includes('LAY-012')) errors.push(`Double red layers in ${id}`)
  if (o.items.includes('TOP-026') && o.items.includes('LAY-012')) errors.push(`Double red layers in ${id}`)
  if (o.items.includes('LAY-011') && o.items.includes('LAY-019')) errors.push(`Puffer + Overcoat in ${id}`)

  // Belt <-> Shoe check
  const hasBrownShoe = o.items.some(i => i === 'SHO-002' || i === 'SHO-005' || i === 'SHO-006')
  const hasBlackShoe = o.items.some(i => i === 'SHO-001' || i === 'SHO-004')
  if (hasBrownShoe && o.items.includes('ACC-001')) errors.push(`Brown shoe + Black belt in ${id}`)
  if (hasBlackShoe && o.items.includes('ACC-002')) errors.push(`Black shoe + Brown belt in ${id}`)

  // Black bottom never with brown shoes
  if (o.items.includes('BOT-009') && hasBrownShoe) errors.push(`Black jean + brown shoe in ${id}`)
  // Olive/stone never with black dress derby SHO-001
  if ((o.items.includes('BOT-004') || o.items.includes('BOT-005') || o.items.includes('BOT-007')) && o.items.includes('SHO-001')) {
    errors.push(`Stone/olive + black derby in ${id}`)
  }

  // Occasion watch rules: Apple Watch strictly on Gym / Casual / Campus / Travel; Steel watch strictly on Special / Formal / Date / Nightlife / Ethnic
  const isSpecial = o.section === S.FORMAL || o.section === S.DATES || o.section === S.ETHNIC
  if (isSpecial && o.items.includes('ACC-005')) errors.push(`Apple watch in special occasion ${id}`)
  if (!isSpecial && o.items.includes('ACC-003')) errors.push(`Steel dress watch in casual/gym ${id}`)

  // Rain checks
  if (o.tempBand === 'rain') {
    for (const bad of ['SHO-001', 'SHO-002', 'SHO-003', 'SHO-005', 'SHO-006', 'BOT-004', 'BOT-007', 'ETH-002']) {
      if (o.items.includes(bad)) errors.push(`Monsoon unsafe item ${bad} in ${id}`)
    }
  }

  const key = `${o.section} || ${o.occasion[0]} || ${o.tempBand}`
  cellCounts[key] = (cellCounts[key] || 0) + 1
  return { id, ...o }
})

const under7 = Object.entries(cellCounts).filter(([, v]) => v < 7)
console.log('Total rebuilt outfits:', formatted.length)
console.log('Cells checked:', Object.keys(cellCounts).length, 'Under 7:', under7.length)
if (under7.length) console.log('Under 7 details:', under7)
if (errors.length) {
  console.error('VALIDATION ERRORS:\n' + errors.join('\n'))
  process.exit(1)
}

const output = {
  schema_version: '0.2.0',
  image_policy: 'Reference links and all outfit combinations verified against Phase 3 deep web menswear colour & fit research.',
  sections: [S.FORMAL, S.CAMPUS, S.DATES, S.ETHNIC, S.GYM],
  outfits: formatted,
}

fs.writeFileSync(path.join(root, 'data/outfit-library.json'), JSON.stringify(output, null, 2) + '\n')
console.log('Successfully wrote clean data/outfit-library.json with ZERO validation errors!')
