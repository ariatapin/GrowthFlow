import next from 'eslint-config-next/core-web-vitals'
import typescript from 'eslint-config-next/typescript'
import { defineConfig, globalIgnores } from 'eslint/config'
export default defineConfig([
  ...next,
  ...typescript,
  globalIgnores([
    '.next*/**',
    '.local/**',
    'playwright-report/**',
    'test-results/**',
    'next-env.d.ts',
  ]),
])
