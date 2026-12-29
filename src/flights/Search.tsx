import {useEffect,useLayoutEffect,useRef,useState} from 'react'
import {airlineUrl,airport,airports,dateOK,day,label,lookup,validate,type Trip} from './airports.ts'

import {DatePicker} from './DatePicker.tsx'
import {PassengerPicker} from './PassengerPicker.tsx'
import {withDeparture} from './flightDates.ts'
import {base,language} from '../shared/model.ts'

function Flag({cc}:{cc:string}){
 return <img className="airport-flag" alt="" width="28" height="21" src={base+'assets/flags/'+cc+'.svg'}/>
}

const popular=['SOF','BCN','LIS','FCO','BER','VIE','MAD','PRG','WAW','ATH']
const countryCodes=new Map(airports.map(a=>[a.country,a.cc]))
const countries=[...countryCodes.keys()].sort((a,b)=>a.localeCompare(b,language))
function AirportField({name,title,code,onSelect}:{name:string;title:string;code:string;onSelect:(v:string)=>void}){
 const selected=airport(code)
 const ref=useRef<HTMLInputElement>(null)
 const popup=useRef<HTMLDivElement>(null)
 const [q,setQ]=useState(''), [open,setOpen]=useState(false),[cursor,setCursor]=useState(0)
 const [all,setAll]=useState(false),[country,setCountry]=useState('')
 const list=all?countries : country? airports.filter(a=>a.country===country).map(a=>a.code)
   : q.trim()?lookup(q.trim()).map(a=>a.code):popular
 function pick(value:string){
  popup.current?.scrollTo(0,0)
  if(all){setCountry(value);setAll(false);setQ('');setCursor(0);ref.current?.focus();return}
  if(!airport(value))return
  setQ('');setCountry('');setOpen(false);onSelect(value);ref.current?.blur()
 }
 function finishTyping(){if(code)setQ('')}
 function show(){popup.current?.scrollTo(0,0);setCountry('');setOpen(true);setCursor(0);setAll(false)}
 return <div className={'search-control city-control'+(open?' is-open':'')} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget)){setOpen(false);setAll(false)}}}>
  <div className="control-copy"><label id={name+'-title'} htmlFor={name}>{title}</label>
  <label className="airport-value" htmlFor={name} title={selected&&!q?label(code):undefined}>
   {selected&&<Flag cc={selected.cc}/>}
   <input id={name} ref={ref} autoComplete="off" placeholder={name==='origin'?'Город вылета':'Город прилёта'}
   role="combobox" aria-expanded={open} aria-controls={name+'-list'} aria-autocomplete="list"
   aria-labelledby={name+'-title'} aria-describedby={selected&&!q?name+'-code':undefined}
   aria-activedescendant={open&&list.length?name+cursor:undefined} value={q||selected?.name||''}
   onFocus={e=>{show();e.target.select()}} onBlur={finishTyping} onClick={()=>{if(!open)show()}}
   onChange={e=>{
    const value=e.target.value, exact=airport(value.trim().toUpperCase())
    show();setQ(value)
    // Keep the text editable when a code is also the start of a name, e.g. LIS in Lisbon.
    onSelect(exact?.code||'')
    if(exact)setOpen(false)
   }}
   onKeyDown={e=>{
    if(e.key==='Escape'){finishTyping();setOpen(false);return}
    if(e.key==='Enter'&&!open&&code){e.preventDefault();e.currentTarget.blur();return}
    if(e.key==='Enter'&&open){e.preventDefault();if(list[cursor])pick(list[cursor]);return}
    if(!['ArrowDown','ArrowUp'].includes(e.key))return
    e.preventDefault();setOpen(true)
    const n=Math.max(0,Math.min(list.length-1,cursor+(e.key==='ArrowDown'?1:-1)))
    setCursor(n);document.getElementById(name+n)?.scrollIntoView({block:'nearest'})
   }}/>
   {selected&&!q&&<span className="airport-code" id={name+'-code'}>{selected.code}</span>}
  </label>
  </div>
  <div ref={popup} hidden={!open} className="city-menu popover" onMouseDown={e=>e.preventDefault()}>
    <div className="popover-title">{all?'Страны Европы':country|| (q?'Результаты поиска':'Популярные аэропорты')}</div>
    <div role="listbox" id={name+'-list'} aria-label={title}>
    {open&&list.map((value,i)=>{
     const a=all?null:airport(value)
     return <button key={value} role="option" aria-selected={cursor===i} id={name+i} type="button" className="city-option" tabIndex={-1} onClick={()=>pick(value)}>
      <Flag cc={a?.cc??countryCodes.get(value)!}/>
      <span className="option-name"><strong>{a?.name||value}</strong>{a&&<small>{a.country} · {a.title}</small>}</span>
      {a&&<span className="option-code">{a.code}</span>}
     </button>
    })}
    </div>
    {!list.length&&<p className="no-results">Укажите европейский город, страну или код аэропорта.</p>}
    {!all&&<button type="button" className="all-countries" onClick={()=>{ref.current?.focus();popup.current?.scrollTo(0,0);setAll(true);setCursor(0);setQ('');setCountry('')}}>Все страны Европы · {countries.length}</button>}
  </div>
 </div>
}
const initial:Trip={from:'',to:'',out:'',back:'',round:true,adults:1}
type Picker='departure'|'return'|'passenger'
function usePickerControls(){
 const [picker,setPicker]=useState<Picker|null>(null)
 const control=(kind:Picker)=>({open:picker===kind,onOpen:(open:boolean)=>setPicker(open?kind:null)})
 useLayoutEffect(()=>{
  if(!picker)return
  const wrapper=document.getElementById(picker+'-control')!
  const panel=wrapper.querySelector<HTMLElement>('.popover')!
  const position=()=>{
   const r=wrapper.getBoundingClientRect()
   const above=r.bottom+panel.offsetHeight+12>innerHeight&&r.top>panel.offsetHeight+12
   wrapper.classList.toggle('opens-above',above)
  }
  position()
  const outside=(e:Event)=>{if(!wrapper.contains(e.target as Node))setPicker(null)}
  const escape=(e:KeyboardEvent)=>{
   if(e.key==='Escape'){
    setPicker(null)
    wrapper.querySelector<HTMLButtonElement>('.control-button')?.focus({preventScroll:true})
   }
  }
  window.addEventListener('resize',position)
  document.addEventListener('pointerdown',outside)
  document.addEventListener('focusin',outside)
  document.addEventListener('keydown',escape)
  return ()=>{
   window.removeEventListener('resize',position)
   document.removeEventListener('pointerdown',outside)
   document.removeEventListener('focusin',outside)
   document.removeEventListener('keydown',escape)
  }
 },[picker])
 return control
}
export function Search(){
 const control=usePickerControls()
 const [trip,set]=useState(initial),[ready,readySet]=useState(false),[message,notify]=useState(''),[revision,bump]=useState(0)
 function patch(change:Partial<Trip>){set(t=>({...t,...change}));notify('')}
 useEffect(()=>{
  let saved:Trip=initial
  try{saved=JSON.parse(sessionStorage.getItem('further-flight')||'null')||initial}catch{}
  const to=new URLSearchParams(location.search).get('to')||''
  const out=dateOK(saved.out)&&saved.out>=day()?saved.out:day(28)
  set({...initial,...withDeparture(out,dateOK(saved.back)?saved.back:''),
    adults:Number.isInteger(saved.adults)&&saved.adults>=1&&saved.adults<=8?saved.adults:1,
    round:saved.round!==false,
    from:airport(saved.from)?.code||'',to:airport(to)?.code||airport(saved.to)?.code||''})
  readySet(true)
  if(to){
   const url=new URL(location.href)
   url.searchParams.delete('to')
   history.replaceState(history.state,'',url)
  }
 },[])
 useEffect(()=>{if(ready)try{sessionStorage.setItem('further-flight',JSON.stringify(trip))}catch{}},[trip,ready])
 const run=(type:'wizz'|'ryanair')=>{
  const link=airlineUrl(type,trip)
  if(!link){notify(validate(trip));return}
  window.open(link,'_blank','noopener,noreferrer')
  notify('Проверьте наличие рейсов у авиакомпании.')
 }
 return <form id="flight-form" onSubmit={e=>e.preventDefault()}>
  <fieldset className="trip-type"><legend className="sr-only">Тип поездки</legend>
   {[true,false].map(r=><label key={String(r)}><input type="radio" name="trip" checked={trip.round===r} onChange={()=>patch({round:r})}/><span>{r?'Туда и обратно':'В одну сторону'}</span></label>)}
  </fieldset>
  <div className="route-row">
   <AirportField key={'o'+revision} title="Откуда" name="origin" code={trip.from} onSelect={from=>patch({from})}/>
   <button type="button" aria-label="Поменять города местами" className="swap-button" onClick={()=>{patch({from:trip.to,to:trip.from});bump(n=>n+1)}}>⇄</button>
   <AirportField key={'d'+revision} title="Куда" name="destination" code={trip.to} onSelect={to=>patch({to})}/>
  </div>
  <div className={'detail-row'+(trip.round?'':' is-oneway')}>
   <DatePicker kind="departure" value={trip.out} min={ready?day():''} {...control('departure')}
    onChange={out=>patch(withDeparture(out,trip.back))}/>
   {trip.round&&<DatePicker kind="return" value={trip.back} min={trip.out} {...control('return')}
    onChange={back=>patch({back})}/>}
   <PassengerPicker value={trip.adults} onChange={adults=>patch({adults})} {...control('passenger')}/>
  </div>
  <div className="airline-actions">{(['wizz','ryanair'] as const).map(type=>
   <button type="button" key={type} className={'airline-button '+type+'-button'} onClick={()=>run(type)}>
    <span className="airline-symbol" aria-hidden="true">{type==='wizz'?'W':'R'}</span>
    <span className="airline-name">Искать на <strong>{type==='wizz'?'Wizz Air':'Ryanair'}</strong></span></button>)}</div>
  <div className="search-bottom"><p role="status" className={message&&validate(trip)?'error':''}>{message||'Цены и наличие рейсов проверяйте у авиакомпании.'}</p><span>Поиск откроется в новой вкладке</span></div>
 </form>
}
