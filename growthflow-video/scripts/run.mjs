import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { spawnSync } from 'node:child_process'
const runtime = resolve('../node_modules/node-win-x64/bin/node.exe')
const node = existsSync(runtime) ? runtime : process.execPath
const edge =
  process.env.GF_BROWSER || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
const chrome = existsSync(edge)
  ? ['--browser-executable=' + edge, '--chrome-mode=chrome-for-testing']
  : []
const cmd = process.argv[2]
const cli = 'node_modules/@remotion/cli/remotion-cli.js'
mkdirSync('out', { recursive: true })
const sounds = ['music', 'click', 'success'].filter((id) =>
  existsSync('public/audio/' + id + '.mp3'),
)
const options = ['--props=audio.json', ...chrome, '--timeout=90000']
if (cmd !== 'typecheck') writeFileSync('audio.json', JSON.stringify({ sounds }))
const input = 'src/index.tsx'
const scripts = {
  studio: [cli, 'studio', input, '--port=3015', '--no-open', '--props=audio.json'],
  render: [
    cli,
    'render',
    input,
    'GrowthFlow',
    '.review/master.mp4',
    '--codec=h264',
    '--pixel-format=yuv420p',
    '--crf=16',
    '--jpeg-quality=96',
    '--overwrite',
    '--concurrency=3',
    ...(sounds.length ? [] : ['--muted']),
    ...options,
  ],
  thumbnail: [
    cli,
    'still',
    input,
    'GrowthFlow',
    'out/GrowthFlow-Thumbnail.png',
    '--frame=68',
    '--overwrite',
    ...options,
  ],
  review: [cli, 'still', input, 'Review', 'out/Review.png', '--overwrite', ...options],
  typecheck: ['node_modules/typescript/bin/tsc', '--noEmit'],
}
if (cmd === 'render') mkdirSync('.review', { recursive: true })
const result = spawnSync(node, [...scripts[cmd], ...process.argv.slice(3)], {
  stdio: 'inherit',
  windowsHide: true,
  env: { ...process.env, NODE_ENV: cmd === 'studio' ? 'development' : 'production' },
})
if (result.error) throw result.error
if (cmd === 'render' && result.status === 0) await import('./finish.mjs')
process.exitCode = result.status ?? 1
