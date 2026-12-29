import {useEffect,useRef} from 'react'

type PassengerPickerProps={
 value:number
 onChange:(n:number)=>void
 open:boolean
 onOpen:(open:boolean)=>void
}

export function PassengerPicker({value,onChange,open,onOpen}:PassengerPickerProps){
 const trigger=useRef<HTMLButtonElement>(null)
 const panel=useRef<HTMLDivElement>(null)
 useEffect(()=>{if(open)panel.current?.focus({preventScroll:true})},[open])
 const adults=Number.isInteger(value)?Math.max(1,Math.min(8,value)):1
 const unit=adults===1?'взрослый':'взрослых'

 return <div id="passenger-control" className={'search-control picker-control'+(open?' is-open':'')}>
  <button type="button" ref={trigger} id="passenger-trigger" className="control-button"
   aria-haspopup="dialog" aria-expanded={open} aria-controls="passenger-panel" onClick={()=>onOpen(!open)}>
   <span className="control-icon" aria-hidden="true">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
     <circle cx="12" cy="7.5" r="3.75"/>
     <path d="M4.5 20.25v-1.5c0-3.1 3.36-5.25 7.5-5.25s7.5 2.15 7.5 5.25v1.5"/>
    </svg>
   </span>
   <span className="control-copy">
    <span className="control-label" id="passenger-title">Пассажиры</span>
    <strong id="passenger-label">{adults} {unit}</strong>
   </span>
   <span className="control-chevron" aria-hidden="true"/>
  </button>
  <div ref={panel} id="passenger-panel" className="passenger-panel popover" role="dialog" tabIndex={-1} aria-labelledby="passenger-title" hidden={!open}>
   <div><strong id="passenger-adults">Взрослые</strong><small>1–8</small></div>
   <div className="counter">
    <button id="passenger-minus" type="button" aria-label="Уменьшить число пассажиров"
     disabled={adults===1} onClick={()=>onChange(adults-1)}>−</button>
    <output id="passenger-count" aria-labelledby="passenger-adults" aria-live="polite">{adults}</output>
    <button id="passenger-plus" type="button" aria-label="Увеличить число пассажиров"
     disabled={adults===8} onClick={()=>onChange(adults+1)}>+</button>
   </div>
   <button id="passenger-done" type="button" className="panel-done" onClick={()=>{
    onOpen(false)
    trigger.current?.focus({preventScroll:true})
   }}>Готово</button>
  </div>
 </div>
}
