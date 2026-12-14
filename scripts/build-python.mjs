import { execFileSync } from 'node:child_process'
import { build } from 'esbuild'
import { copyFile, mkdir, rm, writeFile } from 'node:fs/promises'
import pkg from '../package.json' with { type: 'json' }

const stage = 'build/python'
const dir = stage + '/wordcut'
await rm(stage, { recursive: true, force: true })
await mkdir(dir, { recursive: true })
await mkdir('build/release', { recursive: true })
await copyFile('python/wordcut/__init__.py', dir + '/__init__.py')
await writeFile(dir + '/py.typed', '')
await copyFile('python/README.md', stage + '/README.md')
await copyFile('python/pyproject.toml', stage + '/pyproject.toml')
await copyFile('LICENSE', stage + '/LICENSE')
await copyFile('node_modules/zod/LICENSE', dir + '/ZOD-LICENSE.txt')
await writeFile(stage + '/VERSION', pkg.version + '\n')
const engine = await build({
  entryPoints: ['tools/cli.ts'],
  outfile: dir + '/engine.mjs',
  platform: 'node',
  format: 'esm',
  bundle: true,
  target: 'node22',
  metafile: true,
})
for (const item of Object.values(engine.metafile.outputs))
  for (const [name, file] of Object.entries(item.inputs)) {
    if (name.startsWith('node_modules/') && !name.startsWith('node_modules/zod/') && file.bytesInOutput > 0)
      throw Error('Check third-party license for ' + name)
  }
execFileSync(
  process.env.PYTHON || 'python3',
  [
    '-m',
    'pip',
    'wheel',
    '--no-deps',
    '--no-index',
    '--no-build-isolation',
    '--disable-pip-version-check',
    '--wheel-dir',
    'build/release',
    stage,
  ],
  { stdio: 'inherit' },
)
