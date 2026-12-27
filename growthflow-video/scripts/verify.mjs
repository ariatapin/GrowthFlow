import { existsSync, readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import assert from 'node:assert/strict'

const tools = 'node_modules/@remotion'
const platform = readdirSync(tools).find((name) => name.startsWith('compositor-'))
const probe =
  platform && join(tools, platform, process.platform === 'win32' ? 'ffprobe.exe' : 'ffprobe')
const video = 'out/GrowthFlow-LinkedIn.mp4'
const thumbnail = 'out/GrowthFlow-Thumbnail.png'
const output = execFileSync(
  probe && existsSync(probe) ? probe : 'ffprobe',
  [
    '-v',
    'error',
    '-count_frames',
    '-show_entries',
    'stream=codec_type,codec_name,width,height,avg_frame_rate,r_frame_rate,nb_frames,nb_read_frames,duration,pix_fmt:format=duration,size',
    '-of',
    'json',
    video,
  ],
  { encoding: 'utf8', windowsHide: true },
)
const { streams, format } = JSON.parse(output)
const v = streams.find((s) => s.codec_type === 'video')
assert.deepEqual([v.width, v.height, v.codec_name], [1080, 1350, 'h264'])
// FFprobe names full-range 8-bit 4:2:0 yuvj420p.
assert.match(v.pix_fmt, /^yuvj?420p$/)
assert.equal(v.avg_frame_rate, '30/1')
assert.equal(v.r_frame_rate, '30/1')
assert.equal(Number(v.nb_frames), 900)
assert.equal(Number(v.nb_read_frames), 900)
assert.equal(Number(v.duration), 30)
assert.equal(Number(format.duration), 30)
const png = readFileSync(thumbnail)
assert.equal(png.toString('hex', 0, 8), '89504e470d0a1a0a')
const dimensions = [png.readUInt32BE(16), png.readUInt32BE(20)]
assert.deepEqual(dimensions, [1080, 1350])
const audioTracks = streams.filter((s) => s.codec_type === 'audio').length
if (!JSON.parse(readFileSync('audio.json', 'utf8')).sounds.length) assert.equal(audioTracks, 0)
// Decode every frame, including transitions. Leave the intentional fade to black out of the contrast check.
const ffmpeg = probe && existsSync(probe) ? probe.replace('ffprobe', 'ffmpeg') : 'ffmpeg'
const frames = execFileSync(
  ffmpeg,
  [
    '-v',
    'error',
    '-i',
    video,
    '-an',
    '-vf',
    'scale=108:135',
    '-pix_fmt',
    'rgb24',
    '-f',
    'image2pipe',
    '-vcodec',
    'rawvideo',
    'pipe:1',
  ],
  { maxBuffer: 48 * 1024 * 1024, windowsHide: true },
)
const stride = 108 * 135 * 3
assert.equal(frames.byteLength, 900 * stride)
const flatFrames = []
for (let i = 0; i < 885; i++) {
  let dark = 255,
    light = 0
  for (let n = i * stride; n < (i + 1) * stride; n += 3) {
    const luma = (frames[n] + 2 * frames[n + 1] + frames[n + 2]) / 4
    dark = Math.min(dark, luma)
    light = Math.max(light, luma)
  }
  if (light - dark < 24) flatFrames.push(i)
}
assert.deepEqual(flatFrames, [])
const result = {
  video,
  format,
  stream: v,
  audioTracks,
  thumbnail,
  dimensions,
  flatFramesBeforeFade: flatFrames,
}
console.log(result)
writeFileSync('out/verification.json', JSON.stringify(result, null, 2) + '\n')
