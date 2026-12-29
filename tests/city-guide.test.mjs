import {test} from 'node:test'
import assert from 'node:assert/strict'
import {access,readFile} from 'node:fs/promises'
import {selection,directions,routeData} from '../src/city-guide/routes.ts'
import {cities} from '../src/data/cities.ts'
import {base} from '../src/shared/model.ts'
import {storageKey} from '../src/planner/budget.ts'

for(const {slug,country,dayCount} of cities){
const content=await import('../src/cities/'+slug+'/content.ts')
const {days,walkKey,dayIndex,image}=routeData(slug)
const {categories,category,days:cards,stories,mapData,info}=content
test(slug+' day links and saved walks remain compatible',()=>{
 assert.equal(days.length,5)
 assert.equal(dayCount,days.length)
 assert.equal(walkKey(0),'further-walk-'+slug)
 assert.equal(storageKey(slug),'further-'+country+'-trip-'+slug)
 for(const [i,d] of days.entries()){
  assert.equal(dayIndex('?day='+(i+1)),i)
  if(i)assert.equal(walkKey(i),'further-walk-'+slug+'-day-'+(i+1))
  const ids=d.stops.map(s=>s.id)
  assert.deepEqual(selection(d.stops,['bad-id']),ids)
  assert.deepEqual(selection(d.stops,null),ids)
  assert.deepEqual(selection(d.stops,[]),[])
  assert.deepEqual(selection(d.stops,[ids[2],ids[0],ids[2]]),[ids[0],ids[2]])
 }
 for(const v of ['','-1','6','3.5','NaN'])assert.equal(dayIndex('?day='+v),0)
})
test(slug+' walking link uses selected stops in route order',()=>{
 const [a,b,c,d,e]=days[0].stops
 const point=s=>s.lat+','+s.lng
 assert.equal(directions([]),undefined)
 assert.equal(new URL(directions([b])).searchParams.get('query'),point(b))
 const q=new URL(directions([a,c,d,e])).searchParams
 assert.equal(q.get('origin'),point(a))
 assert.equal(q.get('destination'),point(e))
 assert.equal(q.get('waypoints'),point(c)+'|'+point(d))
 assert.equal(q.get('travelmode'),'walking')
 assert.ok(!new URL(directions([c,d])).searchParams.has('waypoints'))
})
test(slug+' includes the photos, credits, categories and local map for every walk',async()=>{
 const credits=JSON.parse(await readFile('src/cities/'+slug+'/credits.json','utf8'))
 const stops=days.flatMap(day=>day.stops)
 const {left,top,columns=5,rows=5}=mapData
 assert.equal(cards.length,days.length)
 assert.equal(stops.length,21)
 assert.equal(new Set(stops.map(p=>p.id)).size,21)
 assert.equal(new Set(stops.map(p=>p.name)).size,21)
 assert.equal(new Set(stops.map(p=>[p.lat,p.lng].join(','))).size,21)
 for(const d of days)assert.ok(d.title&&d.overview&&d.stops.every(p=>p.note&&p.minutes>0))
 assert.equal(stories.districts.length,3)
 assert.equal(stories.food.length,3)
 assert.equal(categories[0],'Все')
 assert.ok((await readFile('src/cities/'+slug+'/streets.json','utf8')).length>1000)
 assert.deepEqual(Object.keys(category).sort(),stops.map(p=>p.id).sort())
 for(const p of stops){
  assert.ok(categories.slice(1).includes(category[p.id]))
  const x=Math.floor((p.lng+180)/360*16384)
  const y=Math.floor((1-Math.asinh(Math.tan(p.lat*Math.PI/180))/Math.PI)*8192)
  assert.ok(x>=left&&x<left+columns&&y>=top&&y<top+rows)
 }
 for(let x=left;x<left+columns;x++)for(let y=top;y<top+rows;y++)await access('assets/'+slug+'/map/'+x+'-'+y+'.webp')
 const scenes=new Set(['cover',...cards.map(o=>o.photo),...stops.map(p=>p.id),...Object.values(stories).flat().map(i=>i[3])])
 for(const name of scenes){
  await access(image(name).slice(base.length))
  if(name===slug||name==='cover')continue
  assert.ok(stops.some(p=>p.id===name)||info.extraNames[name])
  const [author,license,url]=credits[name]
  assert.ok(author&&license&&url.startsWith('https://commons.wikimedia.org/wiki/File:'))
 }
})
}

test('Madrid Río places both pedestrian bridges on their actual crossings',()=>{
 const [,toledo,arganzuela]=routeData('madrid').days[4].stops
 assert.equal(toledo.id,'toledo')
 assert.equal(arganzuela.id,'arganzuela')
 assert.ok(Math.abs(toledo.lat-40.39912)<0.0004&&Math.abs(toledo.lng+3.71513)<0.0004)
 assert.ok(Math.abs(arganzuela.lat-40.39763)<0.0004&&Math.abs(arganzuela.lng+3.71169)<0.0004)
})

test('Rome preserves the first day and links each new walk to a local destination',()=>{
 const {days}=routeData('rome')
 assert.deepEqual(days[0].stops.map(s=>s.id),['colosseum','forum','capitol','trevi','pantheon','trastevere'])
 assert.deepEqual(days.map(d=>d.stops.length),[6,4,4,4,3])
 for(const day of days){
  assert.ok(day.link?.[1].startsWith('https://'))
  for(const s of day.stops)assert.ok(Math.abs(s.lat-41.895)<.03&&Math.abs(s.lng-12.48)<.04,s.name)
 }
 assert.equal(new Set(['barcelona','madrid','rome'].map(storageKey)).size,3)
})
