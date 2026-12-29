import type {SyntheticEvent} from 'react'
import {base,language} from './model.ts'
import '../styles/language.css'

export function LanguageSwitch({slug}:{slug?:string}){
 const suffix=slug?'cities/'+slug+'/':''
 // The active walk can change using pushState without a page reload.
 function keepPosition(e:SyntheticEvent<HTMLAnchorElement>){
  const link=e.currentTarget
  link.search=location.search
  link.hash=location.hash
 }
 return <div className="language-switch" role="group" aria-label="Язык">
  {(['ru','en'] as const).map(lang=>{
   const title=lang==='en'?'English':'Русский'
   const code=lang.toUpperCase()
   return lang===language
    ?<span key={lang} lang={lang} aria-label={title} aria-current="true">{code}</span>
    :<a key={lang} lang={lang} hrefLang={lang} aria-label={title} title={title}
       href={base+(lang==='en'?'en/':'')+suffix} onFocus={keepPosition} onPointerDown={keepPosition} onClick={keepPosition}>{code}</a>
  })}
 </div>
}
