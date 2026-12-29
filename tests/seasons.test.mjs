import {test} from 'node:test'
import assert from 'node:assert/strict'
import {cities} from '../src/data/cities.ts'
import {walks} from '../src/data/walks.ts'
import {seasons} from '../src/city-guide/seasons.ts'
import {westWeather} from '../src/data/weather-west.ts'
import {centralWeather} from '../src/data/weather-central.ts'
import {degrees,temperatureScale,quarterRanges} from '../src/city-guide/weather.ts'

const climate={...centralWeather,...westWeather}
for(const {slug} of cities){
 test(slug+' has four sourced quarters, city tips and a stable scale',()=>{
  const data=seasons[slug]
  const {source,periods}=data
  assert.ok(new Set(periods.map(({stop})=>walks[slug].findIndex(day=>day.stops.some(s=>s.id===stop)))).size>1)
  assert.equal(new URL(source[1]).protocol,'https:')
  assert.ok(source[0])
  assert.equal(periods.length,4)
  assert.equal(new Set(periods.map(p=>p.title)).size,4)
  const {ticks,offset}=temperatureScale(data)
  assert.equal(offset(ticks[0]),0)
  assert.equal(offset(ticks.at(-1)),100)
  for(const {title,text,stop,temperatures:[min,max]} of periods){
   assert.ok(title&&text)
   assert.ok(Number.isInteger(min)&&Number.isInteger(max)&&min<max)
   assert.ok(0<=offset(min)&&offset(max)<=100)
   const matches=walks[slug].flatMap(day=>day.stops).filter(p=>p.id===stop)
   assert.equal(matches.length,1,stop)
  }
  if(climate[slug])assert.deepEqual(periods.map(p=>p.temperatures),quarterRanges(climate[slug].months))
 })
}

test('Barcelona and Madrid keep their published quarterly ranges',()=>{
 assert.deepEqual(seasons.barcelona.periods.map(p=>p.temperatures),[[6,15],[13,21],[19,28],[9,18]])
 assert.deepEqual(seasons.madrid.periods.map(p=>p.temperatures),[[4,12],[12,23],[18,30],[7,14]])
})

test('normal lows and highs are averaged separately before rounding and the scale includes frost and heat',()=>{
 assert.deepEqual(quarterRanges(climate.prague.months)[0],[-1,6])
 assert.deepEqual(quarterRanges(climate.athens.months)[2],[23,33])
 assert.equal(degrees(-1),'−1°')
 assert.equal(degrees(-0),'0°')
 assert.equal(degrees(33),'+33°')
 assert.throws(()=>quarterRanges([[3,8]]))
 assert.throws(()=>quarterRanges(Array(12).fill([18,0])))
})
