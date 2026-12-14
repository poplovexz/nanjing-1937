import {readFile,writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {bundle,out,names} from './build.mjs'
const seal='data:image/svg+xml;base64,'+(await readFile('public/seal.svg')).toString('base64')
const page=(await bundle('film.html')).replaceAll('./seal.svg',seal)
const dest=resolve(out,names.viewer)
await writeFile(dest,page)
console.log(dest)
