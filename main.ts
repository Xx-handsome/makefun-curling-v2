import { cpSync, rmSync, realpathSync, mkdirSync, writeFileSync } from 'node:fs'
import { join, sep } from 'node:path'
import { buildDossier } from './vendor/makefun-game.ts'

const dir = process.env.MAKEFUN_OUTPUT_DIR || '/output'
mkdirSync(dir, { recursive: true })
const target = realpathSync(dir)
const folders = ['game', 'screenshots']
for (const folder of folders) {
  const source = join(import.meta.dirname, folder)
  if (target === import.meta.dirname || target === source || target.startsWith(source + sep)) {
    throw Error('Choose an output directory separate from the source')
  }
}
for (const folder of folders) {
  rmSync(join(dir, folder), { recursive: true, force: true })
  cpSync(join(import.meta.dirname, folder), join(dir, folder), { recursive: true })
}
writeFileSync(join(dir, 'dossier.json'), buildDossier(dir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000
}))
