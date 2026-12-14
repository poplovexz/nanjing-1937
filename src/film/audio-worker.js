import {soundscape} from './sound.js'
const pcm=soundscape()
self.postMessage(pcm,[pcm.buffer])
