import test from 'node:test'
import assert from 'node:assert/strict'
import {runInNewContext} from 'node:vm'
import {cities} from '../src/cities.ts'
import {countries} from '../src/countries.ts'
import {guides} from '../src/guides.ts'
import {catalogUrl,base,route} from '../src/model.ts'
import {countryRedirects,redirects} from '../src/redirects.ts'

function redirected(file,search='',hash=''){
 const html=redirects[file]
 const script=html.match(/<script>([\s\S]+?)<\/script>/)[1]
 let dest
 runInNewContext(script,{URLSearchParams,location:{search,hash,replace:target=>{dest=target}}})
 return dest
}

test('countries are filters and all legacy country files lead to the relevant city or selection',()=>{
 assert.equal(Object.keys(countryRedirects).length,countries.length)
 for(const country of countries){
  const key='countries/'+country.slug+'/index.html'
  const html=countryRedirects[key]
  assert.match(html,/content="noindex"/)
  assert.doesNotMatch(html,/<h1|<main|<nav/)
  const choices=cities.filter(c=>c.country===country.slug)
  const target=choices.length===1?route('cities',choices[0].slug):catalogUrl(country.slug)
  assert.equal(redirected(key),target)
  assert.ok(html.includes('content="0;url='+target+'"'))
 }
})
test('Spain opens both cities together, regardless of the previous country section',()=>{
 assert.equal(catalogUrl(),base+'#destinations')
 assert.equal(redirected('countries/spain/index.html','','#plan'),base+'?country=spain#destinations')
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
 assert.equal(redirected('countries/germany/index.html','?day=3','#weather'),base+'cities/berlin/#weather')
 assert.equal(redirected('guide.html','?city=PAR&day=5','#route'),paris+'?day=5#route')
 assert.equal(redirected('city.html','?city=ROM','#airports'),base+'cities/rome/#airports')
})
test('each one-day city includes a weekend plan, seasonal tips and local transport',()=>{
 for(const city of cities.filter(c=>!c.dayCount)){
  const {visit}=guides[city.slug]
  for(const field of ['weekend','season','travel'])assert.ok(visit[field].trim(),city.slug+' '+field)
 }
})
