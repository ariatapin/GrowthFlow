import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'

// Avoid silent AAC padding and preserve every original video packet.
const base = 'node_modules/@remotion'
const platform = readdirSync(base).find(name => name.startsWith('compositor-'))
const bin = platform && join(base, platform, process.platform === 'win32' ? 'ffmpeg.exe' : 'ffmpeg')
const {sounds} = JSON.parse(readFileSync('audio.json','utf8'))
const output = 'out/GrowthFlow-LinkedIn.mp4'
execFileSync(bin && existsSync(bin) ? bin : 'ffmpeg', [
  '-v', 'error', '-y', '-i', '.review/master.mp4', '-map', '0:v:0',
  ...(sounds.length ? ['-map', '0:a:0'] : ['-an']),
  '-c', 'copy', '-t', '30', '-movflags', '+faststart', output
], {windowsHide:true})
console.log('MP4:', output)
