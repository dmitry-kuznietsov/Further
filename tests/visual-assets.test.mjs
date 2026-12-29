import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {airports} from '../src/flights/airports.ts'
import {cities} from '../src/data/cities.ts'
import {coverPath} from '../src/shared/model.ts'

test('every country in the airport picker has a local SVG flag',async()=>{
 const countries=new Set(airports.map(a=>a.cc))
 assert.ok(countries.size)
 for(const cc of countries){
  const flag=await readFile('assets/flags/'+cc+'.svg','utf8')
  assert.match(flag,/<svg\b[^>]*\bviewBox=[^>]+>[\s\S]+<\/svg>/,cc)
 }
})

// WebP stores dimensions in the first chunk, with a different layout for
// lossy, lossless and extended files. Read the canvas without an image decoder.
async function dimensions(path){
 const data=await readFile('assets/'+path+'.webp')
 assert.equal(data.toString('ascii',0,4),'RIFF',path)
 assert.equal(data.readUInt32LE(4)+8,data.length,path)
 assert.equal(data.toString('ascii',8,12),'WEBP',path)
 switch(data.toString('ascii',12,16)){
  case 'VP8 ':return [data.readUInt16LE(26)&0x3fff,data.readUInt16LE(28)&0x3fff]
  case 'VP8L':{
   const size=data.readUInt32LE(21)
   return [(size&0x3fff)+1,((size>>>14)&0x3fff)+1]
  }
  case 'VP8X':return [data.readUIntLE(24,3)+1,data.readUIntLE(27,3)+1]
  default:assert.fail('Unknown WebP header for '+path)
 }
}

for(const {slug} of cities){
 test(slug+' has a wide desktop panorama and a 3:1 guide illustration',async()=>{
  const [w,h]=await dimensions('banners/'+slug)
  assert.ok(w>=1920&&h>=720&&w/h>=2.3&&w/h<=2.6,'Desktop panorama '+w+'×'+h)
  const [width,height]=await dimensions(coverPath(slug))
  assert.ok(width>=1920&&height>=640&&Math.abs(width/height-3)<0.1,'Guide cover '+width+'×'+height)
 })
}
