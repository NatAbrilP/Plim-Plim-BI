import { cp, mkdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { SYNC_SOURCE, SYNC_TARGET } from '../src/config/dataMapping.js'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const source = path.resolve(root, SYNC_SOURCE)
const target = path.resolve(root, SYNC_TARGET)

await mkdir(target, { recursive: true })
await cp(source, target, { recursive: true })
console.log(`Datos procesados sincronizados en ${path.relative(root, target)}`)
