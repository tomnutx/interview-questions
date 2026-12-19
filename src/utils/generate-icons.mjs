import fs from 'node:fs'
import path from 'node:path'

const dir = path.resolve('src/components/ui/icons')
const files = fs
  .readdirSync(dir)
  .filter((f) => f.endsWith('.astro'))
  .sort()

const lines = files.map((file) => {
  const name = file.replace(/\.astro$/, '')
  return `export { default as ${name} } from './${name}.astro'`
})

fs.writeFileSync(path.join(dir, 'index.ts'), lines.join('\n') + '\n')
console.log(`Generated ${files.length} icon exports`)