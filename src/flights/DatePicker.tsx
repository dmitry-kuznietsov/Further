import {useEffect,useRef,useState,type KeyboardEvent} from 'react'
import {english} from '../shared/model.ts'
import {addDays,localDate,monthGrid} from './flightDates.ts'

const locale=english?'en-GB':'ru-RU'
const fullDate=new Intl.DateTimeFormat(locale,{dateStyle:'long'})
const shortDate=new Intl.DateTimeFormat(locale,{day:'numeric',month:'short',year:'numeric'})
const monthName=new Intl.DateTimeFormat(locale,{month:'long'})
const weekDay=new Intl.DateTimeFormat(locale,{weekday:'short'})
const titleCase=(s:string)=>s[0].toUpperCase()+s.slice(1)
const months=Array.from({length:12},(_,i)=>titleCase(monthName.format(new Date(2024,i,1))))
// 1 January 2024 was a Monday.
const week=Array.from({length:7},(_,i)=>titleCase(weekDay.format(new Date(2024,0,i+1))))
const label=(iso:string)=>shortDate.formatToParts(localDate(iso))
 .filter(part=>part.type!=='literal').map(part=>part.value.replace('.','')).join(' ')

type CalendarProps={value:string;min:string;onChange:(iso:string)=>void}
function Calendar({value,min,onChange}:CalendarProps){
 const [cursor,move]=useState(value)
 const [chooseMonth,pickMonth]=useState(false)
 const grid=useRef<HTMLDivElement>(null)
 const date=localDate(cursor),year=date.getFullYear(),month=date.getMonth()
 const first=localDate(min),minYear=first.getFullYear(),minMonth=first.getMonth()
 const {offset,days}=monthGrid(year,month)
 const atMin=year===minYear&&(chooseMonth||month===minMonth)
 const goTo=(y:number,m:number)=>{
  const {days}=monthGrid(y,m)
  move(days.includes(value)?value:days[0]<min?min:days[0])
 }
 const shift=(n:number)=>{
  if(chooseMonth)goTo(year+n,month)
  else goTo(year,month+n)
 }
 const focusGrid=useRef(true)
 useEffect(()=>{
  if(!focusGrid.current)return
  grid.current?.querySelector<HTMLButtonElement>('[tabindex="0"]')?.focus({preventScroll:true})
  focusGrid.current=false
 },[cursor,chooseMonth])
 function navigate(e:KeyboardEvent<HTMLButtonElement>){
  const step=chooseMonth?3:7
  const deltas:Record<string,number>={ArrowLeft:-1,ArrowRight:1,ArrowUp:-step,ArrowDown:step}
  const delta=deltas[e.key]
  if(!delta)return
  e.preventDefault()
  const next=chooseMonth?monthGrid(year,month+delta).days[0]:addDays(cursor,delta)
  if(next<min&&!chooseMonth)return
  if(chooseMonth&&next.slice(0,7)<min.slice(0,7))return
  focusGrid.current=true
  move(next<min?min:next)
 }
 return <>
  <div className={'calendar-head'+(chooseMonth?' calendar-year-head':'')}>
   <button type="button" disabled={atMin} aria-label={chooseMonth?'Предыдущий год':'Предыдущий месяц'} onClick={()=>shift(-1)}>‹</button>
   {chooseMonth?<strong aria-live="polite">{year}</strong>:
    <button type="button" className="calendar-month-toggle" aria-label={'Выбрать месяц и год — '+months[month]+' '+year}
     onClick={()=>{focusGrid.current=true;pickMonth(true)}}>{months[month]} {year}<span aria-hidden="true"/></button>}
   <button type="button" aria-label={chooseMonth?'Следующий год':'Следующий месяц'} onClick={()=>shift(1)}>›</button>
  </div>
  {chooseMonth?
   <div ref={grid} className="calendar-months">{months.map((name,i)=>
    <button key={i} type="button" className={'calendar-month'+(i===month?' is-current':'')} data-month={i}
     tabIndex={i===month?0:-1} onKeyDown={navigate} disabled={year===minYear&&i<minMonth}
     onClick={()=>{focusGrid.current=true;goTo(year,i);pickMonth(false)}}>{name}</button>)}</div>:
   <>
    <div className="calendar-weekdays" aria-hidden="true">{week.map(w=><span key={w}>{w}</span>)}</div>
    <div ref={grid} className="calendar-days">{days.map((iso,i)=>
     <button key={iso} type="button" className={'calendar-day'+(iso===value?' is-selected':'')}
      style={i===0?{gridColumnStart:offset+1}:undefined} data-date={iso} disabled={iso<min}
      aria-label={fullDate.format(localDate(iso))} aria-pressed={iso===value} tabIndex={iso===cursor?0:-1}
      onKeyDown={navigate} onClick={()=>onChange(iso)}>{i+1}</button>)}</div>
   </>}
  <p className="calendar-hint">{chooseMonth?'Выберите месяц, затем день':'Нажмите на месяц, чтобы быстро его изменить'}</p>
 </>
}

type DatePickerProps=CalendarProps&{kind:'departure'|'return';open:boolean;onOpen:(open:boolean)=>void}
export function DatePicker({kind,value,min,open,onOpen,onChange}:DatePickerProps){
 const trigger=useRef<HTMLButtonElement>(null)
 const departure=kind==='departure'
 const close=()=>{onOpen(false);trigger.current?.focus({preventScroll:true})}
 return <div id={kind+'-control'} className={'search-control picker-control'+(open?' is-open':'')}>
  <button type="button" className="control-button" id={kind+'-trigger'} ref={trigger}
   aria-haspopup="dialog" aria-controls={kind+'-calendar'} aria-expanded={open} onClick={()=>onOpen(!open)}>
   <span className="control-icon" aria-hidden="true">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
     <rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7.5 3v4M16.5 3v4M3 10h18M8 14h1m3 0h1m3 0h.1M8 17.5h1m3 0h1"/>
    </svg>
   </span>
   <span className="control-copy"><span className="control-label">{departure?'Вылет':'Обратно'}</span>
    <strong id={kind+'-label'}>{value?label(value):'Выбрать дату'}</strong></span>
   <span className="control-chevron" aria-hidden="true"/>
  </button>
  {open&&<div className="calendar-backdrop" onClick={close}/>}
  <div id={kind+'-calendar'} className="calendar-panel popover" role="dialog" hidden={!open}
   aria-label={departure?'Дата вылета':'Дата обратного рейса'}>
   {open&&value&&<Calendar value={value} min={min} onChange={iso=>{onChange(iso);close()}}/>}
  </div>
 </div>
}
