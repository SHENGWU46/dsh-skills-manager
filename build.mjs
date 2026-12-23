import { build } from 'esbuild'
import pkg from './package.json' with { type: 'json' }

// DSH owns React and resolves the shared runtime through its module loader.
await build({
  entryPoints: ['src/client.tsx'],
  outfile: pkg.exports['./client'],
  bundle: true,
  format: 'cjs',
  external: ['react', 'react/jsx-runtime'],
  jsx: 'automatic',
  banner: { js: 'window.__ModuleLoader__.load({id:' + JSON.stringify(pkg.name) +
    ', factory(require) { const module = { exports: {} };' },
  footer: { js: 'return module.exports; }, meta: () => ({}) });' },
})
