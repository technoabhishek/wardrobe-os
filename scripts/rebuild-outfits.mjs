import fs from 'fs'
import path from 'path'

const root = process.cwd()
const libraryPath = path.join(root, 'data/outfit-library.json')
const cataloguePath = path.join(root, 'data/wardrobe-catalogue.json')
const library = JSON.parse(fs.readFileSync(libraryPath, 'utf8'))
const catalogue = JSON.parse(fs.readFileSync(cataloguePath, 'utf8'))
const ids = new Set(catalogue.items.map(item => item.id))
const missing = library.outfits.flatMap(outfit => outfit.items.filter(id => !ids.has(id)).map(id => `${outfit.id}: ${id}`))

if (missing.length) {
  console.error(`Invalid curated outfit references:\n${missing.join('\n')}`)
  process.exit(1)
}

console.log(`Curated winter rotation valid: ${library.outfits.length} outfits, ${ids.size} catalogue items.`)
