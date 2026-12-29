import type {ReactNode} from 'react'
import {categories,estimate,lengths,newPlan,tripCountry,type Prices,type TripPlan} from './budget.ts'
import type {GuideCity} from '../data/walks.ts'

import {english} from '../shared/model.ts'

type Kind = keyof Prices
const label:Record<Kind,string>={
 room:'Жильё',food:'Еда',transit:'Транспорт',sights:'Музеи и досуг',flight:'Перелёт'
}
const unit:Record<Kind,string>={
 room:'за номер в сутки',food:'в день на человека',transit:'в день на человека',
 sights:'в день на человека',flight:'туда и обратно на человека'
}
const plural=(n:number,single:string,pair:string,many:string)=>n+' '+(n===1?single:n<5?pair:many)
const format=new Intl.NumberFormat(english?'en-IE':'ru-RU',{maximumFractionDigits:2})
export const euros=(v:number)=>english?'€'+format.format(v):format.format(v)+' €'
type Props={
 slug:GuideCity
 name:string
 plan:TripPlan
 change:(data:Partial<TripPlan>)=>void
 children:ReactNode
}
export function Budget({slug,name,plan,change,children}:Props){
 const {days,people,prices}=plan
 const {nights,rooms,total,each,costs}=estimate(plan)
 const roomText=plural(rooms,'номер','номера','номеров')
 const nightText=plural(nights,'ночь','ночи','ночей')
 const currency=({prague:'czk',budapest:'huf',london:'gbp',copenhagen:'dkk'} as Record<string,string>)[slug]
 const source='https://www.budgetyourtrip.com/'+(slug==='prague'?'czech-republic':tripCountry(slug))+'/'+slug+(slug==='madrid'?'/':'')
 return <section className="section" id="budget" aria-labelledby="budgetTitle">
  <div className="section-head">
   <h2 id="budgetTitle">{english?'Trip':'Бюджет'} <span>поездки</span></h2>
   <div role="group" className="choices" aria-label="Количество дней для расчёта">
    {lengths.map(d=><button key={d} aria-pressed={days===d} onClick={()=>change({days:d})}>{d} {d===5?'дней':'дня'}</button>)}
   </div>
  </div>
  <div className="budget box">
   <div className="expenses">
    <div className="budget-header">
     <div><h3>{name}</h3><span>{days} {days===5?'дней':'дня'} · {nightText} · {roomText}</span></div>
     <div className="people" role="group" aria-label="Число путешественников">
      <button aria-label="Уменьшить число путешественников" disabled={people===1} onClick={()=>change({people:people-1})}>−</button>
      <strong>{english?people+(people===1?' guest':' guests'):plural(people,'человек','человека','человек')}</strong>
      <button aria-label="Увеличить число путешественников" disabled={people===8} onClick={()=>change({people:people+1})}>+</button>
     </div>
    </div>
    <p className="budget-note">Укажите свои цены. На каждых двух гостей заложен один номер.</p>
    {categories.map(key=><label key={key} className="rate">
     <span>{label[key]}<small>{unit[key]}</small></span>
     <span className="price"><input type="text" inputMode="numeric" maxLength={5}
      aria-label={label[key]+', '+unit[key]+', в евро'} value={prices[key]}
      onFocus={e=>e.target.select()}
      onChange={e=>{
       const raw=e.target.value
       if(/^\d{0,5}$/.test(raw))change({prices:{...prices,[key]:Number(raw)}})
      }}/><span>€</span></span>
    </label>)}
    <button className="source" onClick={()=>change({prices:newPlan(slug).prices})}>Сбросить цены</button>
   </div>
   <div className="estimate">
    <div aria-live="polite" aria-atomic="true">
     <div className="total-label">{people===1?'На одного':'На всю поездку'} · {prices.flight?'с перелётом':'без перелёта'}</div>
     <strong className="total">{euros(total)}</strong>
     {people>1&&<p>По {euros(each)} на человека</p>}
    </div>
    <div className="distribution" aria-hidden="true">{categories.map(key=><span key={key} style={{flexGrow:costs[key]}}/>)}</div>
    <dl>{categories.map(key=><div key={key}><dt>{label[key]}</dt><dd>{key==='flight'&&!prices.flight?'Не включён':euros(costs[key])}</dd></div>)}</dl>
    <p className="budget-note">Начальные цены взяты из <a className="source" href={source} target="_blank" rel="noreferrer">Budget Your Trip</a> за декабрь 2026 года. Это ориентир.{currency&&<> Цены пересчитаны в евро по <a className="source" href={'https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/eurofxref-graph-'+currency+'.en.html'} target="_blank" rel="noreferrer">курсу ЕЦБ</a> за тот же месяц.</>} Стоимость перелёта укажите отдельно.</p>
    {children}
    <a className="source" href="#plan">К плану поездки</a>
   </div>
  </div>
 </section>
}
