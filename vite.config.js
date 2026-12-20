import fs from 'node:fs'
import {buildSync} from 'esbuild'
import {defineConfig} from 'vite'

// Dev server for Loge Flow: renders template.html with the same asset
// substitutions as build.cjs, but loads main.js as a live ES module.
const data = file => fs.readFileSync(file).toString('base64')
// Ravi and Pinar are licensed fonts kept out of the repo; Vazirmatn (OFL) stands in without them.
const font = (file, free) => data(fs.existsSync(file) ? file : 'fonts/vazirmatn/' + free)

// Same asset substitutions for every page (index from template.html, hall.html as is).
function fill(html) {
  const extra = {}
  for (const k of fs.readdirSync('assets')) {
    if (['Color', 'NormalGL', 'Roughness'].includes(k)) continue
    extra[k] = k === 'cake'
      ? JSON.parse(fs.readFileSync('assets/cake'))
      : 'data:' + (k.endsWith('.jpg') ? 'image/jpeg' : 'application/octet-stream') + ';base64,' + data('assets/' + k)
  }
  return html
    .replace('__RAVI__', font('fonts/Ravi-VF.woff2', 'Vazirmatn-Regular.woff2'))
    .replace('__PINAR__', font('fonts/Pinar-VF.woff2', 'Vazirmatn-ExtraBold.woff2'))
    .replace('MATERIALS', JSON.stringify(['Color', 'NormalGL', 'Roughness'].map(k => 'data:image/jpeg;base64,' + data('assets/' + k))))
    .replace(/__ICON__/g, 'data:image/png;base64,' + data('icons/icon-180.png'))
    .replace('__MANIFEST__', () => 'data:application/manifest+json,' + encodeURIComponent(JSON.stringify({name:'لُژ · رزرو سینما',short_name:'لُژ',lang:'fa',dir:'rtl',display:'standalone',orientation:'portrait',background_color:'#000000',theme_color:'#000000',start_url:'./',icons:[180,512].map(n=>({src:'data:image/png;base64,'+data('icons/icon-'+n+'.png'),sizes:n+'x'+n,type:'image/png'}))})))
    .replace('__ASSETS__', () => JSON.stringify(extra))
    // Dev: undefined, so the hall look loads its textures from /textures.
    .replace('__HALLMAPS__', 'undefined')
}
const renderTemplate = () => fill(fs.readFileSync('template.html', 'utf8')).replace('<script>JSBUNDLE</script>', '<script src="/__bundle.js"></script>')
// hall.html: free-camera view of the hall, bundled from hall.js.
const renderHall = html => fill(html).replace('<script>JSBUNDLE</script>', '<script src="/__hall.js"></script>')

// The source relies on esbuild bundling hoisting top-level let/const to var
// (several are used before their declaration), so native ES modules throw.
// Serve the same esbuild bundle as build.cjs, unminified with source maps.
function bundle(entry = 'main.js') {
  return buildSync({entryPoints: [entry], bundle: true, write: false, sourcemap: 'inline'}).outputFiles[0].text
}

export default defineConfig({
  server: {open: false, host: true},
  plugins: [{
    name: 'loge-template',
    transformIndexHtml: {order: 'pre', handler: (html, ctx) => ctx.path.endsWith('/hall.html') ? renderHall(html) : renderTemplate()},
    configureServer(server) {
      for (const [path, entry] of [['/__bundle.js', 'main.js'], ['/__hall.js', 'hall.js']])
        server.middlewares.use(path, (req, res) => {
          try {
            res.setHeader('Content-Type', 'text/javascript')
            res.setHeader('Cache-Control', 'no-store')
            res.end(bundle(entry))
          } catch (e) {
            res.statusCode = 500
            res.end('console.error(' + JSON.stringify(String(e.message)) + ')')
          }
        })
      // Posters for the 3D screen: the film CDN sends no CORS header, so WebGL can't use its
      // images directly. Fetch them here (that one host only) and serve them same-origin.
      server.middlewares.use('/__poster', async (req, res) => {
        const u = new URL(req.url, 'http://x').searchParams.get('u') || ''
        if (!u.startsWith('https://static.cdn.asset.filimo.com/')) { res.statusCode = 400; return res.end() }
        try {
          const r = await fetch(u)
          if (!r.ok) throw new Error(r.status)
          res.setHeader('Content-Type', r.headers.get('content-type') || 'image/jpeg')
          res.setHeader('Cache-Control', 'max-age=86400')
          res.end(Buffer.from(await r.arrayBuffer()))
        } catch { res.statusCode = 502; res.end() }
      })
      server.watcher.add(['template.html', 'hall.html', 'main.js', 'hall.js', 'hallfx.js', 'room.js', 'film.js', 'seatfood.js', 'snacks.js', 'assets'])
      server.watcher.on('change', f => {
        if (/(template\.html|hall\.html|main\.js|hall\.js|hallfx\.js|room\.js|film\.js|seatfood\.js|snacks\.js)$/.test(f) || f.includes('/assets/'))
          server.ws.send({type: 'full-reload'})
      })
    },
  }],
})
