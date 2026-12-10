import { cp, mkdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const source = path.resolve(root, '..', 'backend', 'data', 'processed')
const target = path.join(root, 'public', 'data', 'processed')

await mkdir(target, { recursive: true })
await cp(source, target, { recursive: true })
console.log(`Datos procesados sincronizados en ${path.relative(root, target)}`)
