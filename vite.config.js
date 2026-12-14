import {defineConfig} from 'vite'
import {evidenceFiles} from './scripts/evidence.mjs'

// Only display optional archive scans that the editor has supplied locally.
export default defineConfig({
  define:{__NANJING_PLATES__:JSON.stringify(evidenceFiles)}
})
