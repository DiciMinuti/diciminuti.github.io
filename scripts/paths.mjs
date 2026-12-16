import { resolve } from 'node:path'

export const editor = resolve('examples')
export const modules = resolve(editor, 'demo/modules')
export const packages = {
  'file-views': editor,
  ...Object.fromEntries(['git', 'split', 'gestures', 'map'].map(name => [name, resolve(modules, name)])),
}
export const alias = Object.fromEntries(
  Object.entries(packages).map(([name, path]) => ['@fi3ld-org/' + name, resolve(path, 'src/index.ts')])
)
