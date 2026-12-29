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
