import {build} from 'vite'
import {resolve} from 'node:path'
const entries=['index','tour','archive','film'].map(name=>resolve(name+'.html'))
await build({base:'./',build:{rolldownOptions:{input:entries}}})
