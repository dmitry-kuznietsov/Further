import ts from 'typescript'
import {readFileSync} from 'node:fs'
import {resolve,relative} from 'node:path'
import {normalizePath,type Plugin} from 'vite'

// Use the same components, coordinates, ids and links for both editions.
// Only translate text nodes and literal strings. No dictionaries ship to the browser.
export function englishEdition():Plugin {
 const root=resolve('src')
 return {
  name:'further-english',
  enforce:'pre',
  transform(code,id){
   const file=normalizePath(relative(root,id))
   if(file.startsWith('../')||!/^.+\.tsx?$/.test(file)||file==='shared/redirects.ts'||!/[а-яё]/i.test(code))return
   const city=file.match(/^cities\/([^/]+)\/(?:content|walks)\.ts$/)?.[1]
   const common=['data/cities.ts','data/countries.ts','data/transfers.ts','data/weather-central.ts','data/weather-west.ts','city-guide/seasons.ts'].includes(file)
   const dictionary=city?'cities/'+city+'/en.json':common?'en/common.json':'en/ui.json'
   const path=resolve(root,dictionary)
   this.addWatchFile(path)
   const messages:Record<string,string>=JSON.parse(readFileSync(path,'utf8'))
   const source=ts.createSourceFile(file,code,ts.ScriptTarget.Latest,true)
   const edits:{from:number;to:number;value:string}[]=[]
   function visit(node:ts.Node){
    // Both language names and Russian query aliases are useful in either edition.
    if(file==='flights/airports.ts'&&ts.isVariableDeclaration(node)&&['labels','normal'].includes(node.name.getText(source)))return
    if(ts.isStringLiteral(node)||ts.isJsxText(node)){
     const text=node.text
     if(!/[а-яё]/i.test(text)||file==='shared/LanguageSwitch.tsx'&&text==='Русский')return
     const key=text.trim().replace(/\s*\n\s*/g,' ')
     const translated=messages[key]
     if(!translated)throw new Error('Missing English translation in '+dictionary+' for '+file+' / '+key)
     const value=text.replace(text.trim(),()=>translated)
     const jsx=ts.isJsxText(node)
     const quoted=JSON.stringify(value)
     edits.push({
      from:jsx?node.pos:node.getStart(source),to:node.end,
      value:jsx?value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'):
       ts.isJsxAttribute(node.parent)?'{'+quoted+'}':quoted
     })
     return
    }
    ts.forEachChild(node,visit)
   }
   visit(source)
   for(const {from,to,value} of edits.reverse())code=code.slice(0,from)+value+code.slice(to)
   return {code,map:null}
  }
 }
}
