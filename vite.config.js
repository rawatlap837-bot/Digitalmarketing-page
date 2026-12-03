import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

function inlineCssPlugin() {
  return {
    name: 'inline-built-css',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      const htmlAsset = bundle['index.html']
      if (!htmlAsset || typeof htmlAsset.source !== 'string') return

      let html = htmlAsset.source
      for (const [fileName, asset] of Object.entries(bundle)) {
        if (fileName.endsWith('.css') && asset.type === 'asset') {
          const css = String(asset.source)
          const linkPattern = new RegExp(`<link[^>]+href=["']/?${fileName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}["'][^>]*>`, 'i')
          if (linkPattern.test(html)) {
            html = html.replace(linkPattern, `<style>${css}</style>`)
            delete bundle[fileName]
          }
        }
      }
      htmlAsset.source = html
    },
  }
}

export default defineConfig({ plugins: [react(), inlineCssPlugin()] })
