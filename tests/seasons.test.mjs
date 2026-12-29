import {test} from 'node:test'
import assert from 'node:assert/strict'
import {access} from 'node:fs/promises'
import {walks} from '../src/walks.ts'
import {seasons} from '../src/city-guide/seasons.ts'

for(const [slug,days] of Object.entries(walks)){
 test(slug+' has four seasonal tips linked to named stops in its own walks',async()=>{
  const {source,periods}=seasons[slug]
  assert.equal(new URL(source[1]).protocol,'https:')
  assert.ok(source[0])
  assert.equal(periods.length,4)
  for(const {title,text,stop,temperatures} of periods){
   assert.ok(title&&text)
   const matches=days.flatMap(day=>day.stops).filter(p=>p.id===stop)
   assert.equal(matches.length,1,stop)
   assert.ok(matches[0].name)
   if(temperatures){
    const [min,max]=temperatures
    assert.ok(0<=min&&min<max&&max<=30)
   }else await access('assets/'+slug+'/'+stop+'.webp')
  }
 })
}

test('Barcelona and Madrid use their own quarterly temperature ranges',()=>{
 assert.deepEqual(seasons.barcelona.periods.map(p=>p.temperatures),[[6,15],[13,21],[19,28],[9,18]])
 assert.deepEqual(seasons.madrid.periods.map(p=>p.temperatures),[[4,12],[12,23],[18,30],[7,14]])
})
