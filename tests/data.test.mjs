import {test} from 'node:test'
import assert from 'node:assert/strict'
import {cities} from '../src/cities.ts'
import {airport,airports,lookup,day,airlineUrl} from '../src/airports.ts'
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
import {countries} from '../src/countries.ts'
test('every country has guides, airport country matches, identifiers are unique',()=>{
 for(const data of [cities,countries])assert.equal(new Set(data.map(x=>x.slug)).size,data.length)
 for(const country of countries)assert.ok(cities.some(c=>c.country===country.slug))
 for(const city of cities){
   const country=countries.find(c=>c.slug===city.country)
   assert.ok(country)
   for(const code of city.airports)assert.equal(airport(code).cc,country.code)
 }
})
import {guides} from '../src/guides.ts'
import {transfers} from '../src/transfers.ts'
import {duration,selectedStops} from '../src/itinerary.ts'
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
