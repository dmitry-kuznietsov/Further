import {test} from 'node:test'
import assert from 'node:assert/strict'
import {access,readFile} from 'node:fs/promises'
import {days,selection,walkKey,dayIndex,directions,image} from '../src/barcelona/routes.ts'
import {categories,category,days as cards,stories} from '../src/barcelona/content.ts'
import {base} from '../src/model.ts'
import {storageKey} from '../src/budget.ts'

test('Barcelona day links and saved walks remain compatible',()=>{
 assert.equal(walkKey(0),'further-walk-barcelona')
 assert.equal(storageKey('barcelona'),'further-spain-trip-barcelona')
 for(const [i,d] of days.entries()){
  assert.equal(dayIndex('?day='+(i+1)),i)
  if(i)assert.equal(walkKey(i),'further-walk-barcelona-day-'+(i+1))
  const ids=d.stops.map(s=>s.id)
  assert.deepEqual(selection(d.stops,['bad-id']),ids)
  assert.deepEqual(selection(d.stops,null),ids)
  assert.deepEqual(selection(d.stops,[]),[])
  assert.deepEqual(selection(d.stops,[ids[2],ids[0],ids[2]]),[ids[0],ids[2]])
 }
 for(const v of ['','-1','6','3.5','NaN'])assert.equal(dayIndex('?day='+v),0)
})
test('the walking link uses selected stops in route order',()=>{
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
test('Barcelona includes the photos, credits, categories and local map for every walk',async()=>{
 const credits=JSON.parse(await readFile('src/barcelona/credits.json','utf8'))
 const stops=days.flatMap(day=>day.stops)
 assert.equal(cards.length,days.length)
 assert.deepEqual(Object.keys(category).sort(),stops.map(p=>p.id).sort())
 for(const p of stops){
  assert.ok(categories.slice(1).includes(category[p.id]))
  const x=Math.floor((p.lng+180)/360*16384)
  const y=Math.floor((1-Math.asinh(Math.tan(p.lat*Math.PI/180))/Math.PI)*8192)
  assert.ok(x>=8288&&x<8293&&y>=6117&&y<6122)
 }
 for(let x=8288;x<8293;x++)for(let y=6117;y<6122;y++)await access('assets/barcelona/map/'+x+'-'+y+'.webp')
 const scenes=new Set(['cover',...cards.map(o=>o.photo),...stops.map(p=>p.id),...Object.values(stories).flat().map(i=>i[3])])
 for(const name of scenes){
  await access(image(name).slice(base.length))
  if(name==='barcelona'||name==='cover')continue
  const [author,license,url]=credits[name]
  assert.ok(author&&license&&url.startsWith('https://commons.wikimedia.org/wiki/File:'))
 }
})
