import test from 'node:test'
import assert from 'node:assert/strict'
import {runInNewContext} from 'node:vm'
import {cities} from '../src/data/cities.ts'
import {countries} from '../src/data/countries.ts'
import {guides} from '../src/data/guides.ts'
import {postcardStats} from '../src/catalog/postcard.ts'
import {newPlan} from '../src/planner/budget.ts'
import {duration} from '../src/planner/itinerary.ts'
import {catalogUrl,base,route} from '../src/shared/model.ts'
import {countryRedirects,redirects} from '../src/shared/redirects.ts'

function redirected(file,search='',hash=''){
 const html=redirects[file]
 const script=html.match(/<script>([\s\S]+?)<\/script>/)[1]
 let dest
 runInNewContext(script,{URLSearchParams,location:{search,hash,replace:target=>{dest=target}}})
 return dest
}

test('legacy country files lead to the relevant city or the full catalog',()=>{
 const legacy=countries.filter(c=>!['united-kingdom','denmark','poland','sweden'].includes(c.slug))
 assert.deepEqual(Object.keys(countryRedirects).sort(),legacy.map(c=>'countries/'+c.slug+'/index.html').sort())
 for(const country of legacy){
  const key='countries/'+country.slug+'/index.html'
  const html=countryRedirects[key]
  assert.match(html,/content="noindex"/)
  assert.doesNotMatch(html,/<h1|<main|<nav/)
  const choices=cities.filter(c=>c.country===country.slug)
  const target=choices.length===1?route('cities',choices[0].slug):catalogUrl()
  assert.equal(redirected(key),target)
  assert.ok(html.includes('content="0;url='+target+'"'))
 }
})
test('Spain opens the full catalog without a country filter',()=>{
 assert.equal(catalogUrl(),base+'#destinations')
 for(const hash of ['','#plan','#weather','#transport']){
  assert.equal(redirected('countries/spain/index.html','',hash),catalogUrl())
 }
 assert.deepEqual(cities.filter(c=>c.country==='spain').map(c=>c.slug).sort(),['barcelona','madrid'])
})
test('old country sections and guide bookmarks go to matching city sections',()=>{
 const france='countries/france/index.html',paris=base+'cities/paris/'
 for(const part of ['#plan','#weather','#budget','#airports','#food','#districts']){
  assert.equal(redirected(france,'',part),paris+part)
 }
 assert.equal(redirected(france,'','#transport'),paris+'#airports')
 assert.equal(redirected(france,'?day=4','#route'),paris+'?day=4#route')
 assert.equal(redirected(france,'?day=8','#cities'),paris)
 assert.equal(redirected('countries/germany/index.html','?day=3','#weather'),catalogUrl())
 assert.equal(redirected('countries/portugal/index.html','?day=1','#plan'),catalogUrl())
 assert.equal(redirected('guide.html','?city=PAR&day=5','#route'),paris+'?day=5#route')
 assert.equal(redirected('city.html','?city=ROM','#airports'),base+'cities/rome/#airports')
})
test('expanded guides keep the first route in saved order and add four walks',()=>{
 const first={
  athens:['parthenon', 'museum', 'plaka', 'winds', 'monastiraki'],
  amsterdam:['centraal', 'brouwers', 'noordermarkt', 'westerkerk', 'nine'],
  vienna:['stephansdom', 'graben', 'hofburg', 'maria', 'mq'],
  prague:['castle', 'nerudova', 'mala', 'charles', 'old-town'],
  budapest:['parliament', 'shoes', 'basilica', 'bridge', 'bastion'],
  berlin:['reichstag', 'gate', 'memorial', 'bebel', 'insel'],
 }
 for(const [slug,ids] of Object.entries(first)){
  const {days,stops}=guides[slug]
  assert.deepEqual(stops.map(p=>p.id),ids)
  assert.deepEqual(days.map(d=>d.stops.length),[5,4,4,4,4])
  for(const d of days)assert.equal(new URL(d.link[1]).protocol,'https:')
 }
})

test('city postcards show time to visit the first walk and a daily budget per traveler',()=>{
 for(const {slug} of cities){
  const {firstWalk,dailyBudget}=postcardStats(slug)
  assert.equal(firstWalk,duration(guides[slug].days[0].stops),slug)
  const {prices,days,people}=newPlan(slug)
  assert.equal(days,3)
  assert.equal(people,2)
  const roomPerDay=prices.room*(days-1)/people/days
  assert.equal(dailyBudget,Math.round(roomPerDay+prices.food+prices.transit+prices.sights),slug)
 }
})
test('postcard labels retain minutes and round the final daily estimate to whole euros',()=>{
 assert.deepEqual(postcardStats('lisbon'),{firstWalk:'3 ч 5 мин',dailyBudget:164})
 assert.deepEqual(postcardStats('prague'),{firstWalk:'4 ч 10 мин',dailyBudget:110})
 assert.deepEqual(postcardStats('berlin'),{firstWalk:'3 ч 50 мин',dailyBudget:173})
})
