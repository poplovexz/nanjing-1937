import {incidentConfig,scenes} from './incidents.js'

// The recordings, animated crowd and street clocks share a single cue sheet.
const {raidTime,secondDelay}=incidentConfig
export const streetBeats={raid:[raidTime,raidTime+secondDelay],attack:[4.03,4.82]}
export const routeBeats=scenes.filter(s=>s.main&&streetBeats[s.kind]).flatMap(s=>
  streetBeats[s.kind].map(time=>s.at+time-s.lead))
export const eventAir=kind=>streetBeats[kind]?kind+'-air.mp3':'side-air.mp3'
