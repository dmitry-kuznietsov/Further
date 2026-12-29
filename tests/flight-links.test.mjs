import {test} from 'node:test'
import assert from 'node:assert/strict'
import {airports, airlineUrl, day, label, lookup, validate} from '../src/flights/airports.ts'
import {cities} from '../src/data/cities.ts'

test('airport search resolves exact IATA codes and all airports of each guide',()=>{
 for(const {code} of airports){
  assert.equal(lookup(' '+code.toLowerCase()+' ')[0]?.code,code)
 }
 for(const city of cities){
  const byName=lookup(city.name).map(a=>a.code)
  for(const code of city.airports){
   assert.ok(byName.includes(code),city.name+' '+code)
   assert.ok(label(code).endsWith('('+code+')'))
  }
  if(city.airports.length>1)assert.deepEqual(lookup(city.code).map(a=>a.code),city.airports)
 }
})

test('Paris includes Beauvais under the city name and local airport name',()=>{
 for(const query of ['Paris','Париж','PAR']){
  assert.deepEqual(lookup(query).map(a=>a.code).sort(),['BVA','CDG','ORY'])
 }
 assert.equal(lookup('Beauvais')[0]?.code,'BVA')
})

test('each guide airport works in either direction for one-way and return searches',()=>{
 const out=day(28), back=day(35)
 for(const city of cities)for(const code of city.airports){
  for(const [from,to] of [['SOF',code],[code,'SOF']]){
   for(const round of [true,false]){
    const adults=round?8:1
    const trip={from,to,out,back,adults,round}
    assert.equal(validate(trip),'')
    assert.equal(airlineUrl('wizz',trip),
     `https://www.wizzair.com/en-gb/booking/select-flight/${from}/${to}/${out}/${round?back:'null'}/${adults}/0/0/null`)
    const link=new URL(airlineUrl('ryanair',trip))
    assert.equal(link.origin+link.pathname,'https://www.ryanair.com/gb/en/trip/flights/select')
    const expected={
     originIata:from,destinationIata:to,adults:String(adults),teens:'0',children:'0',infants:'0',
     dateOut:out,isReturn:String(round),...(round?{dateIn:back}:{})
    }
    assert.equal(link.searchParams.size,Object.keys(expected).length)
    assert.deepEqual(Object.fromEntries(link.searchParams),expected)
   }
  }
 }
})

test('invalid calendar dates and passenger counts never reach either airline',()=>{
 const out=day(28),trip={from:'SOF',to:'LIS',out,back:day(35),adults:1,round:true}
 const impossible=out.slice(0,4)+'-02-31'
 for(const airline of ['wizz','ryanair']){
  for(const change of [{out:''},{out:impossible},{back:impossible},{back:''},{adults:0},{adults:1.5}]){
   assert.equal(airlineUrl(airline,{...trip,...change}),null)
  }
  assert.ok(airlineUrl(airline,{...trip,back:out}))
  assert.equal(airlineUrl(airline,{...trip,round:false,back:''}),airlineUrl(airline,{...trip,round:false}))
 }
})
