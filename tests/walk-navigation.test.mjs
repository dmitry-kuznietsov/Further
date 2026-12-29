import {test} from 'node:test'
import assert from 'node:assert/strict'
import {cities} from '../src/data/cities.ts'
import {guides} from '../src/data/guides.ts'
import {walks} from '../src/data/walks.ts'
import {route,site} from '../src/shared/model.ts'
import {directions,routeData,selection} from '../src/city-guide/routes.ts'
import {pointLink,selectedStops} from '../src/planner/itinerary.ts'

// Single-day pages open individual OSM pins. Upgraded guides must keep the same first walk.
test('every city has a map destination for each stop and a distinct saved selection per day',()=>{
 const keys=new Set()
 for(const {slug,dayCount} of cities){
  const guide=guides[slug]
  const days=walks[slug]??[guide]
  assert.equal(days.length,dayCount??1,slug)
  assert.deepEqual(guide.stops,days[0].stops,slug)
  for(const [index,{stops}] of days.entries()){
   const key=walks[slug]?routeData(slug).walkKey(index):'further-walk-'+slug
   assert.ok(!keys.has(key),key)
   keys.add(key)
   for(const stop of stops){
    const pin=new URL(pointLink(stop))
    assert.equal(pin.origin,'https://www.openstreetmap.org')
    assert.equal(pin.searchParams.get('mlat'),String(stop.lat))
    assert.equal(pin.searchParams.get('mlon'),String(stop.lng))
    assert.equal(pin.hash,'#map=17/'+stop.lat+'/'+stop.lng)
   }
  }
 }
})

for(const slug of Object.keys(walks)){
 test(slug+' keeps every subset of stops in walking order on direct day links',()=>{
  const {days,dayIndex}=routeData(slug)
  for(const [index,{stops}] of days.entries()){
   const url=new URL(route('cities',slug)+'?day='+(index+1)+'#route',site)
   assert.equal(dayIndex(url.search),index)
   // Include empty days, individual places, shortened walks and all intermediate waypoints.
   for(let mask=0;mask<2**stops.length;mask++){
    const subset=stops.filter((_,i)=>mask&(1<<i))
    const saved=subset.map(s=>s.id).reverse()
    const chosen=selectedStops(stops,selection(stops,saved))
    const href=directions(chosen)
    const points=subset.map(s=>s.lat+','+s.lng)
    if(!points.length){
     assert.equal(href,undefined)
     continue
    }
    const {origin,pathname,searchParams:q}=new URL(href)
    assert.equal(origin,'https://www.google.com')
    assert.equal(q.get('api'),'1')
    if(points.length===1){
     assert.equal(pathname,'/maps/search/')
     assert.equal(q.get('query'),points[0])
    }else{
     assert.equal(pathname,'/maps/dir/')
     assert.equal(q.get('travelmode'),'walking')
     assert.equal(q.get('origin'),points[0])
     assert.equal(q.get('destination'),points.at(-1))
     assert.equal(q.get('waypoints'),points.slice(1,-1).join('|')||null)
    }
   }
  }
 })
}

test('Lisbon retains saved first-day stops and a local visitor link for every walk',()=>{
 const {days,walkKey}=routeData('lisbon')
 assert.equal(walkKey(0),'further-walk-lisbon')
 assert.deepEqual(days[0].stops.map(s=>s.id),['sol','luzia','se','comercio','ribeira'])
 for(const {link,stops} of days){
  assert.ok(link?.[0])
  assert.equal(new URL(link[1]).protocol,'https:')
  for(const {name,lat,lng} of stops){
   assert.ok(lat>38.68&&lat<38.74&&lng> -9.22&&lng< -9.12,name)
  }
 }
})

test('Paris preserves the original walk and its saved stops alongside the four new routes',()=>{
 const {days,walkKey}=routeData('paris')
 assert.equal(walkKey(0),'further-walk-paris')
 assert.deepEqual(days[0].stops.map(s=>s.id),['notre-dame','saint-louis','rosiers','vosges','bastille'])
 assert.deepEqual(days.map(d=>d.stops.length),[5,4,4,4,4])
 for(const {link,stops} of days){
  assert.ok(link?.[0])
  assert.equal(new URL(link[1]).protocol,'https:')
  for(const {name,lat,lng} of stops){
   assert.ok(lat>48.83&&lat<48.90&&lng>2.27&&lng<2.39,name)
  }
 }
})
