import {existsSync,readdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'

const dir=fileURLToPath(new URL('../public/evidence/',import.meta.url))
export const evidenceFiles=existsSync(dir)?readdirSync(dir,{withFileTypes:true})
  .filter(entry=>entry.isFile()&&/\.(png|jpg)$/i.test(entry.name))
  .map(entry=>entry.name).sort():[]
