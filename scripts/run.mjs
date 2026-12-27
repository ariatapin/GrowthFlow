import fs from 'node:fs'
import path from 'node:path'
import { spawnSync, spawn } from 'node:child_process'
const local = path.resolve('node_modules/node-win-x64/bin/node.exe')
const runtime = process.platform === 'win32' && fs.existsSync(local) ? local : process.execPath
process.env.PATH = path.dirname(runtime) + path.delimiter + process.env.PATH
process.env.NEXT_TELEMETRY_DISABLED = '1'
process.env.CHECKPOINT_DISABLE = '1'
const cmd = process.argv[2]
process.env.NODE_ENV = cmd === 'dev' ? 'development' : cmd === 'test' ? 'test' : 'production'
function run(tool, ...args) {
  const result = spawnSync(runtime, ['node_modules/' + tool, ...args], {
    stdio: 'inherit',
    windowsHide: true,
  })
  if (result.error) throw result.error
  if (result.status !== 0) process.exit(result.status ?? 1)
}
if (cmd === 'setup' || cmd === 'demo:reset') {
  if (!fs.existsSync('.env')) fs.copyFileSync('.env.example', '.env', fs.constants.COPYFILE_EXCL)
  if (cmd === 'setup') run('prisma/build/index.js', 'generate')
  run('tsx/dist/cli.mjs', 'scripts/setup.ts', cmd)
} else if (['dev', 'start', 'build'].includes(cmd)) {
  run(
    'next/dist/bin/next',
    cmd,
    ...(cmd === 'build'
      ? ['--webpack']
      : ['--hostname', '127.0.0.1', ...(cmd === 'dev' ? ['--webpack'] : [])]),
    ...process.argv.slice(3),
  )
} else if (cmd === 'test:e2e') {
  process.env.GF_DATABASE = 'browser'
  run('tsx/dist/cli.mjs', 'scripts/setup.ts', 'setup')
  const built = fs.existsSync('.next/BUILD_ID') ? fs.statSync('.next/BUILD_ID').mtimeMs : 0
  const changed = (name) => {
    const file = fs.statSync(name)
    return file.isDirectory()
      ? fs.readdirSync(name).some((entry) => changed(path.join(name, entry)))
      : file.mtimeMs > built
  }
  if (
    !built ||
    [
      'app',
      'ui',
      'server',
      'lib',
      'prisma',
      'package-lock.json',
      'next.config.mjs',
      'tailwind.config.mjs',
      'postcss.config.mjs',
    ].some(changed)
  )
    run('next/dist/bin/next', 'build', '--webpack')
  const server = spawn(
    runtime,
    ['node_modules/next/dist/bin/next', 'start', '--hostname', '127.0.0.1', '--port', '3217'],
    { windowsHide: true, stdio: ['ignore', 'pipe', 'inherit'] },
  )
  try {
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(Error('Server uji belum siap')), 90000)
      server.on('error', reject)
      server.on('exit', () => {
        clearTimeout(timer)
        reject(Error('Server uji berhenti'))
      })
      server.stdout.on('data', (chunk) => {
        process.stdout.write(chunk)
        if (/Ready in/i.test(chunk.toString())) {
          clearTimeout(timer)
          resolve()
        }
      })
    })
    const result = spawnSync(
      runtime,
      ['node_modules/@playwright/test/cli.js', 'test', ...process.argv.slice(3)],
      { stdio: 'inherit', windowsHide: true },
    )
    if (result.error) throw result.error
    process.exitCode = result.status ?? 1
  } finally {
    server.kill()
  }
} else if (cmd === 'lint') run('eslint/bin/eslint.js', '.')
else if (cmd === 'typecheck') run('typescript/bin/tsc', '--noEmit')
else if (cmd === 'test') run('vitest/vitest.mjs', 'run', ...process.argv.slice(3))
else throw Error('Perintah tidak dikenali')
