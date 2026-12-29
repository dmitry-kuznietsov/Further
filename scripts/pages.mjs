// GitHub Pages serves the root of master. Only copy the generated pages and bundles.
// Original photos, airport data, design drafts and source files stay in place.
import {cp, writeFile, readdir} from 'node:fs/promises'
for(const item of await readdir('dist')){
  if(['assets','airport-catalog.json','favicon-further.svg'].includes(item))continue
  await cp('dist/'+item,item,{recursive:true})
}
await writeFile('.nojekyll','\n')
