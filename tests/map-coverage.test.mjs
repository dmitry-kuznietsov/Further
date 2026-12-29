import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {walks} from '../src/data/walks.ts'

for(const [slug,days] of Object.entries(walks)){
 const {mapData}=await import('../src/cities/'+slug+'/content.ts')
 const {left,top,columns=5,rows=5,areas}=mapData
 // Express both geographic coordinates and street offsets in local tile units.
 const point=(lat,lng)=>[
  (lng+180)/360*16384-left,
  (1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)*8192-top
 ]
 test(slug+' street and district labels stay inside the local map',async()=>{
  const inside=(x,y)=>x>=0&&x<columns&&y>=0&&y<rows
  for(const [lat,lng,name] of areas)assert.ok(inside(...point(lat,lng)),name)
  const streets=JSON.parse(await readFile('src/cities/'+slug+'/streets.json','utf8'))
  for(const [name,x,y,angle] of streets){
   assert.ok(name.trim()&&inside(x/4096,y/4096),name)
   assert.ok(Number.isFinite(angle)&&Math.abs(angle)<=90,name)
  }
 })
 test(slug+' walks fit the phone map and individual stops can be centered',()=>{
  for(const {title,stops} of days){
   const points=stops.map(({lat,lng})=>point(lat,lng))
   // At zoom 13 a tile spans 128 px. A 320 px screen leaves 280×360 px
   // for the map before the normal fitBounds padding.
   const span=values=>Math.max(...values)-Math.min(...values)
   assert.ok(span(points.map(([x])=>x))*128<=280-2*34,title)
   assert.ok(span(points.map(([,y])=>y))*128<=360-61-58,title)
   // The largest single-column map is 722 px wide. A single stop uses zoom 16.
   for(const [i,[x,y]] of points.entries()){
    assert.ok(Math.min(x,columns-x)*1024>=722/2,stops[i].name)
    assert.ok(Math.min(y,rows-y)*1024>=520/2,stops[i].name)
   }
  }
 })
}
