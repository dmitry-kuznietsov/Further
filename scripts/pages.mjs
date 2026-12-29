// Pages serves the root of master. Shared assets already live at their public paths.
import {cp, writeFile, readdir, unlink} from 'node:fs/promises'

const shared=new Set(['assets','airport-catalog.json','favicon-further.svg'])
const current=new Set(await readdir('dist/static'))
if(!current.size)throw new Error('Empty dist/static. Run npm run build first.')

for(const item of await readdir('dist')){
  if(!shared.has(item))await cp('dist/'+item,item,{recursive:true})
}

// Only remove old Vite outputs after the new pages and bundles are in place.
for(const entry of await readdir('static',{withFileTypes:true})){
  if(entry.isFile()&&!current.has(entry.name)&&/-[\w-]{8}\.(?:js|css|webp|woff2)$/.test(entry.name))
    await unlink('static/'+entry.name)
}
await writeFile('.nojekyll','\n')
