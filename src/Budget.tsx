import {categories,estimate,lengths,newPlan,tripCountry,type Prices,type TripPlan} from './budget.ts'
import type {GuideCity} from './walks.ts'

type Kind = keyof Prices
const label:Record<Kind,string>={
 room:'Жильё',food:'Еда',transit:'Транспорт',sights:'Музеи и досуг',flight:'Перелёт'
}
const unit:Record<Kind,string>={
 room:'за номер в сутки',food:'в день на человека',transit:'в день на человека',
 sights:'в день на человека',flight:'туда и обратно на человека'
}
const plural=(n:number,single:string,pair:string,many:string)=>n+' '+(n===1?single:n<5?pair:many)
const format=new Intl.NumberFormat('ru-RU',{maximumFractionDigits:2})
const euros=(v:number)=>format.format(v)+' €'
type Props={
 slug:GuideCity
 name:string
 plan:TripPlan
 change:(data:Partial<TripPlan>)=>void
 active:boolean
 save:()=>void
 error:boolean
 cityGuide?:boolean
}
export function Budget({slug,name,plan,change,active,save,error,cityGuide=false}:Props){
 const {days,people,prices}=plan
 const {nights,rooms,total,each,costs}=estimate(plan)
 const roomText=plural(rooms,'номер','номера','номеров')
 const nightText=plural(nights,'ночь','ночи','ночей')
 const source='https://www.budgetyourtrip.com/'+tripCountry(slug)+'/'+slug+(slug==='madrid'?'/':'')
 return <section className="section" id="budget" aria-labelledby="budgetTitle">
  <div className="section-head">
   <h2 id="budgetTitle">Бюджет <span>поездки</span></h2>
   <div role="group" className="choices" aria-label="Количество дней для расчёта">
    {lengths.map(d=><button key={d} aria-pressed={days===d} onClick={()=>{
     change({days:d})
     if(!cityGuide)requestAnimationFrame(()=>document.getElementById('budget')?.scrollIntoView({behavior:'instant'}))
    }}>{d} {d===5?'дней':'дня'}</button>)}
   </div>
  </div>
  <div className="budget box">
   <div className="expenses">
    <div className="budget-header">
     <div><h3>{name}</h3><span>{days} {days===5?'дней':'дня'} · {nightText} · {roomText}</span></div>
     <div className="people" role="group" aria-label="Число путешественников">
      <button aria-label="Уменьшить число путешественников" disabled={people===1} onClick={()=>change({people:people-1})}>−</button>
      <strong>{plural(people,'человек','человека','человек')}</strong>
      <button aria-label="Увеличить число путешественников" disabled={people===8} onClick={()=>change({people:people+1})}>+</button>
     </div>
    </div>
    <p className="budget-note">{cityGuide?'Укажите свои цены.':'Измените суммы под свою поездку.'} На каждых двух гостей заложен один номер.</p>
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
    <p className="budget-note">{cityGuide?'Стартовые суммы рассчитаны по данным ':'Ориентир по расходам путешественников из '}<a className="source" href={source} target="_blank" rel="noreferrer">Budget Your Trip</a>{cityGuide?'. Это ориентир. Перелёт укажите отдельно.':' по состоянию на декабрь 2026 года. Цены зависят от дат. Стоимость перелёта укажите отдельно.'}</p>
    <button className="pill primary" disabled={active} onClick={save}>{cityGuide?(active?'Бюджет сохранён':'Сохранить бюджет'):(active?'Бюджет и маршрут сохранены':'Сохранить бюджет и маршрут')}</button>
    {error&&<p role="status">Браузер блокирует сохранение.</p>}
    {cityGuide?<p className="caption" role="status">{active?'Расчёт доступен в этом браузере.':''}</p>:<a className="source" href="#plan">{tripCountry(slug)==='spain'?'К выбору города и маршрута':'К маршруту по дням'}</a>}
   </div>
  </div>
 </section>
}
