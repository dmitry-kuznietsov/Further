import {test} from 'node:test'
import assert from 'node:assert/strict'
import {cities} from '../src/data/cities.ts'
import {airport,airports,lookup,day,airlineUrl} from '../src/flights/airports.ts'
test('European airports and concrete city choices',()=>{
 assert.equal(airports.length,new Set(airports.map(a=>a.code)).size)
 for(const code of ['HND','DXB','IST','TYO','FUE','ROM','PAR']) assert.ok(!airport(code))
 for(const city of cities) for(const code of city.airports) assert.ok(airport(code),code)
 assert.deepEqual(lookup('ROM').map(a=>a.code),['FCO','CIA'])
 assert.ok(lookup('Рим').find(a=>a.code==='FCO'))
 assert.equal(lookup('Токио').length,0)
})
test('airlines only receive validated airports, dates, passenger counts',()=>{
 const trip={from:'SOF',to:'FCO',out:day(7),back:day(10),adults:2,round:true}
 for(const type of ['ryanair','wizz']){
  for(const bad of [{from:'DXB'},{to:'ROM'},{to:'SOF'},{back:day(2)},{out:day(-1)},{adults:9}])
   assert.equal(airlineUrl(type,{...trip,...bad}),null)
  for(const round of [true,false]){
   const link=airlineUrl(type,{...trip,round})
   assert.ok(link.includes('SOF')&&link.includes('FCO')&&link.includes(day(7)))
   assert.equal(link.includes(day(10)),round)
   assert.ok(link.includes(type==='wizz'?'/2/0/0/null':'adults=2'))
  }
 }
})
import {countries} from '../src/data/countries.ts'
test('every country has guides, airport country matches, identifiers are unique',()=>{
 for(const data of [cities,countries])assert.equal(new Set(data.map(x=>x.slug)).size,data.length)
 for(const country of countries)assert.ok(cities.some(c=>c.country===country.slug))
 for(const city of cities){
   const country=countries.find(c=>c.slug===city.country)
   assert.ok(country)
   for(const code of city.airports)assert.equal(airport(code).cc,country.code)
 }
})
import {guides} from '../src/data/guides.ts'
import {transfers} from '../src/data/transfers.ts'
import {duration,selectedStops} from '../src/planner/itinerary.ts'
test('each guide has distinct locations, timing and transport sources',()=>{
 for(const c of cities){
   const stops=guides[c.slug].stops
   assert.ok(stops.length>=4)
   assert.equal(new Set(stops.map(s=>s.id)).size,stops.length)
   for(const s of stops)assert.ok(s.minutes>0&&s.lat>35&&s.lat<60&&s.lng>-12&&s.lng<25)
   for(const code of c.airports)assert.ok(transfers[code].url.startsWith('https://'))
 }
})
test('selected stops keep editorial order and sum visit times only',()=>{
 const stops=guides.rome.stops
 assert.equal(duration(selectedStops(stops,[])),'—')
 assert.equal(duration(selectedStops(stops,['trevi'])),'25 мин')
 const chosen=selectedStops(stops,['pantheon','trevi'])
 assert.equal(chosen[0].id,'trevi')
 assert.equal(duration(chosen),'1 ч 10 мин')
})

import {walks} from '../src/data/walks.ts'
test('each Spanish city has five separate walks with 21 unique local places',()=>{
 const stops=new Set()
 for (const slug of ['barcelona','madrid']){
  const days=walks[slug]
  const city=cities.find(c=>c.slug===slug)
  assert.equal(days.length,5)
  assert.equal(city.dayCount,days.length)
  assert.deepEqual(guides[slug].days,days)
  assert.deepEqual(guides[slug].stops,days[0].stops)
  const locations=days.flatMap(day=>day.stops)
  assert.equal(locations.length,21)
  assert.equal(new Set(locations.map(p=>p.name)).size,21)
  assert.equal(new Set(locations.map(p=>p.id)).size,21)
  for(const d of days){
   assert.ok(d.title && d.overview && d.stops.length>=4)
   for(const p of d.stops){
    assert.ok(p.note && p.minutes>0 && !stops.has(p.lat+","+p.lng))
    stops.add(p.lat+","+p.lng)
    const [lat,lng]=slug==='barcelona'?[41.39,2.16]:[40.41,-3.70]
    assert.ok(Math.abs(lat-p.lat)<.05&&Math.abs(lng-p.lng)<.05,p.name)
   }
  }
 }
})

import {newPlan,validPlan,estimate} from '../src/planner/budget.ts'
test('the budget charges rooms per night and airfares once per traveller',()=>{
 const trip={people:3,days:5,prices:{room:120,food:30,transit:5,sights:15,flight:100}}
 assert.equal(validPlan(trip),true)
 assert.deepEqual(estimate(trip),{
  nights:4,rooms:2,total:2010,each:670,
  costs:{room:960,food:450,transit:75,sights:225,flight:300}
 })
 assert.equal(estimate({...trip,people:1,days:2}).total,320)
 assert.equal(estimate({...trip,people:2,days:3}).total,740)
 assert.equal(estimate(newPlan('madrid')).costs.flight,0)
 assert.notEqual(estimate(newPlan('barcelona')).total,estimate(newPlan('madrid')).total)
})
test('invalid saved expenses or route lengths are ignored',()=>{
 const base=newPlan('barcelona')
 for(const bad of [null,{}, {people:0},{people:9},{days:4},{prices:null},{prices:{...base.prices,room:-1}}]){
  assert.equal(validPlan(bad),false)
  if(bad&&Object.keys(bad).length)assert.equal(validPlan({...base,...bad}),false)
 }
})

test('both Rome destinations pass real airport codes and preserve the trip for each airline',()=>{
 const rome=cities.find(city=>city.slug==='rome')
 assert.deepEqual(rome.airports,['FCO','CIA'])
 assert.equal(rome.dayCount,guides.rome.days.length)
 for(const to of rome.airports){
  const trip={from:'SOF',to,out:day(14),back:day(19),adults:3,round:true}
  for(const airline of ['wizz','ryanair']){
   const href=airlineUrl(airline,trip)
   for(const expected of ['SOF',to,trip.out,trip.back])assert.ok(href.includes(expected))
   assert.ok(href.includes(airline==='wizz'?'/3/0/0/null':'adults=3'))
  }
 }
})

test('Lisbon budget uses the same room and passenger rules on all three stays',()=>{
 const trip=newPlan('lisbon')
 assert.equal(estimate(trip).total,984)
 for(const days of [2,3,5]){
  const {costs,rooms,total}=estimate({...trip,days,people:3})
  assert.equal(rooms,2)
  assert.equal(costs.room,2*(days-1)*126)
  assert.equal(total,costs.room+days*3*(73+25+24))
 }
})

test('Paris supports three distinct airport transfers and plans for all three stays',()=>{
 const paris=cities.find(city=>city.slug==='paris')
 assert.equal(paris.country,'france')
 assert.deepEqual(paris.airports,['CDG','ORY','BVA'])
 for(const code of paris.airports){
  assert.ok(transfers[code].linkLabel)
  assert.ok(transfers[code].note.length>30)
 }
 const plan=newPlan('paris')
 assert.equal(estimate(plan).total,1626)
 for(const days of [2,3,5]){
  const {costs,rooms,total}=estimate({...plan,days,people:3,prices:{...plan.prices,flight:99}})
  assert.equal(rooms,2)
  assert.equal(costs.room,2*(days-1)*306)
  assert.equal(total,costs.room+days*3*(72+21+76)+3*99)
 }
})
