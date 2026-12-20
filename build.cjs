const fs = require('node:fs')
const {buildSync} = require('esbuild')
const js = buildSync({entryPoints:['main.js'], bundle:true, minify:true, write:false}).outputFiles[0].text
const data = file => fs.readFileSync(file).toString('base64')
// Ravi and Pinar are licensed fonts kept out of the repo; Vazirmatn (OFL) stands in without them.
const font = (file, free) => data(fs.existsSync(file) ? file : 'fonts/vazirmatn/' + free)
const extra={}
for(const k of fs.readdirSync("assets")){if(["Color","NormalGL","Roughness"].includes(k))continue;extra[k]=k==="cake"?JSON.parse(fs.readFileSync("assets/cake")):"data:"+(k.endsWith(".jpg")?"image/jpeg":"application/octet-stream")+";base64,"+data("assets/"+k)}
const page = fs.readFileSync('template.html','utf8')
  .replace('__RAVI__', font('fonts/Ravi-VF.woff2', 'Vazirmatn-Regular.woff2'))
  .replace('__PINAR__', font('fonts/Pinar-VF.woff2', 'Vazirmatn-ExtraBold.woff2'))
  .replace('MATERIALS', JSON.stringify(['Color','NormalGL','Roughness'].map(k=>'data:image/jpeg;base64,'+data('assets/'+k))))
  .replace(/__ICON__/g, 'data:image/png;base64,' + data('icons/icon-180.png'))
    .replace('__MANIFEST__', () => 'data:application/manifest+json,' + encodeURIComponent(JSON.stringify({name:'لُژ · رزرو سینما',short_name:'لُژ',lang:'fa',dir:'rtl',display:'standalone',orientation:'portrait',background_color:'#000000',theme_color:'#000000',start_url:'./',icons:[180,512].map(n=>({src:'data:image/png;base64,'+data('icons/icon-'+n+'.png'),sizes:n+'x'+n,type:'image/png'}))})))
  .replace("__ASSETS__",()=>JSON.stringify(extra))
  // The cozy hall's textures, embedded so the file works offline.
  .replace('__HALLMAPS__',()=>JSON.stringify(Object.fromEntries(fs.readdirSync('textures').filter(k=>k.endsWith('.jpg')).map(k=>[k.slice(0,-4),'data:image/jpeg;base64,'+fs.readFileSync('textures/'+k).toString('base64')]))))
  .replace('JSBUNDLE', () => js)
const copyright = fs.readdirSync('licenses').map(file=>fs.readFileSync('licenses/'+file,'utf8')).join('\n')
fs.writeFileSync('Loge-Flow.html',page+'<!--'+copyright+'-->')
