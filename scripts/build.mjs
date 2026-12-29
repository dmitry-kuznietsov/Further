import {build} from 'vite'
import {mkdir, writeFile, cp, readFile, access, rm} from 'node:fs/promises'
import {dirname,join} from 'node:path'
import {strict as assert} from 'node:assert'
const base = '/Further/'
const host = 'https://dmitry-kuznietsov.github.io'
const {cities}=await import('../src/data/cities.ts')
const fonts='src/styles/fonts.css'
const inputs=[fonts,'src/main.tsx',...cities.map(c=>'src/cities/'+c.slug+'/main.tsx')]
const put=async(name,body)=>{
  const path=join('dist',name)
  await mkdir(dirname(path),{recursive:true})
  await writeFile(path,body)
}
const results=[],allPaths=[]
let fontCSS
for(const language of ['ru','en']){
 const home=base+(language==='en'?'en/':'')
 const mode=language==='en'?'en':'production'
 await build({mode,build:{emptyOutDir:language==='ru',manifest:true,rollupOptions:{input:inputs}}})
 await build({mode,build:{outDir:'.render/'+language,ssr:'src/server.tsx',rollupOptions:{output:{entryFileNames:'render.mjs'}}}})
 const {paths,render,redirects,images,entryFor,coverPath}=await import('../.render/'+language+'/render.mjs')
 const manifest=JSON.parse(await readFile('dist/.vite/manifest.json','utf8'))
 allPaths.push(...paths)
 fontCSS=base+manifest[fonts].file
 const typography=await readFile('dist/'+manifest[fonts].file,'utf8')
 for(const family of ['inter','montserrat','onest']){
  for(const subset of ['latin','cyrillic']){
   const prefix=base+'static/'+family+'-'+subset+'-wght-normal-'
   assert.ok(typography.includes(prefix),'Missing local font '+family+' '+subset)
  }
 }
 if(language==='ru'){
  for(const name of [...images, 'further-mark.svg','hero-mountains-green.webp']) {
    await mkdir('dist/assets',{recursive:true})
    await cp('assets/'+name,'dist/assets/'+name)
  }
  for(const dir of [...cities.map(c=>c.slug),'flags','banners'])await cp('assets/'+dir,'dist/assets/'+dir,{recursive:true})
  for (const name of ['favicon-further.svg','airport-catalog.json']) await cp(name,'dist/'+name)
  for(const [name,html] of Object.entries(redirects))await put(name,html)
 }
 for(const path of paths){
   const main=manifest[entryFor(path)]
   const css=new Set([fontCSS])
   function styles(entry){
     for(const id of entry.imports||[])styles(manifest[id])
     for(const file of entry.css||[])css.add(base+file)
   }
   styles(main)
   const html=render(path,base+main.file,[...css])
   assert.equal((html.match(/<h1[ >]/g)||[]).length,1,path)
   assert.ok(html.includes('<meta name="description"')&&!html.includes('undefined/'),path)
   assert.ok(!html.includes('/countries/'),'Obsolete country link on '+path)
   assert.ok(html.includes('<html lang="'+language+'"')&&html.includes('class="language-switch"'),path)
   const suffix=path.slice(home.length)
   const other=(language==='en'?base:base+'en/')+suffix
   const switchUrl=html.match(/class="language-switch"[^>]*>.*?<a [^>]*href="([^"]+)"/s)?.[1]
   assert.equal(switchUrl,other,'Switch to the same page in the other language on '+path)
   assert.ok(html.includes('rel="canonical" href="'+host+path+'"'),'Canonical URL on '+path)
   for(const [,url] of html.matchAll(/<a [^>]*href="(\/Further\/[^"]*)"/g)){
     if(url===other||url.startsWith(base+'assets/'))continue
     assert.equal(url.startsWith(base+'en/'),language==='en','Mixed language links on '+path+' to '+url)
   }
   if(language==='en')assert.doesNotMatch(html.replaceAll('Русский',''),/[а-яё]/i,'Untranslated page '+path)
   if(path===home){
     assert.ok(!html.includes('country-picker')&&!html.includes('?country='),'Old country filter')
     const cards=[...html.matchAll(/<a class="travel-card postcard" href="([^"]+)"[^>]*>(.*?)<\/a>/gs)]
     assert.equal((html.match(/data-extra-city=""/g)||[]).length,Math.max(0,cities.length-9),'Show the first nine city cards')
     assert.equal(html.includes('class="catalog-more"'),cities.length>9,'More cities control')
     assert.deepEqual(cards.map(([,href])=>href).sort(),paths.filter(p=>p!==home).sort(),'A postcard for every guide')
     for(const {slug:panorama} of cities){
       await access('dist/assets/banners/'+panorama+'.webp')
     }
     const stamps=new Set()
     for(const [,href,card] of cards){
       const slug=href.split('/').at(-2)
       assert.ok(card.includes('src="'+base+'assets/'+slug+'.webp"'),'Missing city photo for '+href)
       const icon=card.match(/<svg class="stamp".*?<g [^>]+>(.+?)<\/g>/s)?.[1]
       assert.ok(icon&&!stamps.has(icon),'Missing or duplicate stamp on '+href)
       stamps.add(icon)
     }
   }else assert.ok(html.includes('id="quarter"')&&html.includes('class="season-track"'),path+' quarterly temperatures')
   if(path!==home){
     const slug=path.split('/').at(-2)
     assert.equal((html.match(/class="day"/g)||[]).length,5,path+' walk cards')
     const timeline=html.match(/<ol id="timeline">(.*?)<\/ol>/s)?.[1]??''
     const links=[...timeline.matchAll(/<li data-walk="(\d+)"><a href="\?day=(\d+)#route"/g)]
     assert.deepEqual(links.map(([,walk,id])=>[walk,id]),[['1','1'],['2','2'],['3','3']],path+' default trip')
     for(const action of ['replace','up','down'])
       assert.equal(timeline.split('data-action="'+action+'"').length-1,3,path+' planner '+action)
     const cover=base+'assets/'+coverPath(slug)+'.webp'
     assert.ok(html.includes('src="'+cover+'"')&&html.includes('property="og:image" content="'+host+cover+'"'),'Missing guide illustration on '+path)
     for(const id of ['plan','route','districts','food','weather','airports','budget'])
       assert.equal(html.split('id="'+id+'"').length,2,path+' #'+id)
   }
   await put(path.slice(base.length)+'index.html',html)
   results.push(html)
 }
}
assert.equal(new Set(allPaths).size,2*(cities.length+1))
for(const html of results){
  for(const [,url] of html.matchAll(/(?:href|src)="(\/Further\/[^"]*)"/g)){
    const path=new URL(url,host).pathname
    await access('dist/'+path.slice(base.length)+(path.endsWith('/')?'index.html':''))
  }
}
await put('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+allPaths.map(p=>'  <url><loc>'+host+p+'</loc></url>').join('\n')+'\n</urlset>\n')
await put('404.html','<!doctype html><html lang="ru"><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Страница не найдена · Further</title><link rel="stylesheet" href="'+fontCSS+'"><body style="font-size:18px;color:#33465b;text-align:center;padding:12vh 1em"><h1>Такой страницы нет</h1><a href="/Further/#destinations">Выбрать другой город</a> · <a lang="en" href="/Further/en/#destinations">Explore cities</a></body></html>')
await rm('dist/.vite',{recursive:true,force:true})
console.log('Verified',allPaths.length,'static HTML routes, internal links and assets')
