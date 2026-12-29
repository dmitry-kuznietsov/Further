import {useLayoutEffect,useRef,useState} from 'react'
import {english,home} from '../shared/model.ts'
import {defaultOrder,moveDay,replaceWalk} from './schedule.ts'
import {Budget} from './Budget.tsx'
import {euros} from './money.ts'
import {countPlaces} from '../shared/GuideUI.tsx'
import {estimate,lengths,type Stay} from './budget.ts'
import {duration,selectedStops} from './itinerary.ts'
import type {SavedTrip} from './useSavedTrip.ts'
import {useGuide,type Guide} from '../city-guide/guide.ts'
import {Icon} from '../city-guide/Icon.tsx'
import '../styles/guide/trip-plan.css'

const advice:Record<Guide['slug'],(days:Stay)=>string>={
 porto:()=>'У моста Луиша I два уровня. С верхнего вы выйдете к саду Морру, с нижнего попадёте прямо на набережную Гаи. Выберите берег для ужина до спуска.',
 florence:()=>'Сначала выберите время входа в Уффици и галерею Академии. Оставьте их на разные дни, чтобы между музеями успеть погулять вдоль Арно.',
 munich:()=>'Начните с Мариенплац и по дороге к рынку выберите место для обеда. Если пойдёт дождь, в конструкторе можно поменять Английский сад на Музейный квартал.',
 stockholm:()=>'Для острова Юргорден выберите один большой музей и оставьте время на берег. Музей «Васа» и Скансен можно разнести по разным дням.',
 krakow:()=>'Если хотите пройти вдоль Вислы, поставьте прогулки по Казимежу и Подгуже рядом. Берега соединяет пешеходный мост отца Бернатека.',
 london:()=>'Для Вестминстерского аббатства оставьте утро или первую половину дня. Если внутри идёт служба, начните с прогулки по парку Сент-Джеймс. Время посещения уточните на сайте аббатства.',
 venice:()=>'Прогулки удобно делить по районам. Время входа в базилику и Дворец дожей проверьте заранее. Если приезжаете без ночёвки, уточните на сайте города, действует ли в этот день сбор за посещение.',
 milan:()=>'Если хотите увидеть «Тайную вечерю», сначала выберите время посещения. В конструкторе поставьте прогулку по Корсо Маджента на тот же день.',
 copenhagen:()=>'У Тиволи несколько сезонов и перерывы между ними. Сверьте календарь до поездки. Если парк закрыт, выберите на этот день прогулку по Слотсхольмену.',
 athens:days=>days===2?'Первый день отдайте Акрополю и улицам Плаки, второй начните у Древней агоры. Если захочется к морю, после обеда отправляйтесь на набережную в Пирее.':'На открытом холме мало тени. Если откажетесь от подъёма, начните с музея и пройдите вокруг склона по пешеходной улице Дионисиу Ареопагиту.',
 amsterdam:days=>days===2?'В первый день пройдите от вокзала до Девяти улиц. Если на выходные хочется добавить музеи, поменяйте вторую прогулку на третью. После Музейной площади отдохните в Вонделпарке.':'Не планируйте прогулку по Йордану и несколько больших музеев подряд. Для Дома Анны Франк заранее проверьте доступные сеансы.',
 vienna:days=>days===2?'В первый день пройдите по центру до Музейного квартала. Во второй выберите один дворец — Бельведер ради живописи или Шёнбрунн ради парка.':'Для Бельведера оставьте следующее утро. Перед визитом уточните, в каком из дворцов проходит интересующая выставка.',
 prague:days=>days===2?'После спуска от Града к Карлову мосту выберите, где провести второе утро. Для прогулки по Йозефову оставьте второй маршрут, для панорам Влтавы переключитесь на пятый.':'Если хотите увидеть пустой Карлов мост, начните на рассвете в Старом городе и пройдите этот маршрут в обратном направлении. Учтите подъём к Граду.',
 budapest:days=>days===2?'Начните на набережной Пешта и у базилики. Если не успеете к бастиону до заката, перенесите подъём на утро второго дня. Вечер можно оставить для купален.':'От моста к бастиону путь идёт вверх. Если хочется избежать лестниц, проверьте городской автобус до Замковой горы.',
 berlin:days=>days===2?'В первый день соедините Бранденбургские ворота с Музейным островом. Второй посвятите дворам Митте. Если останутся силы, проведите вечер в одном из кафе Кройцберга.':'Для посещения купола Рейхстага проверьте возможность предварительной регистрации. На острове выберите один музей и уточните, какие залы открыты.',
 barcelona:()=>'Заранее выберите время входа в Саграда Фамилия. Во второй день начните с комплекса Сан-Пау и оставьте время на прогулку до базилики.',
 madrid:()=>'Проверьте часы работы Прадо и Королевского дворца на выбранные даты. Если во дворце приём, поменяйте первые две прогулки местами.',
 rome:days=>'Сначала выберите время входа в Колизей и музеи Ватикана.'+(days>2?' Для галереи Боргезе тоже нужна предварительная запись.':''),
 lisbon:days=>'Для Белена выделите отдельный день. Заранее проверьте часы посещения монастыря Жеронимуш.'+(days===5?' На холм к замку удобнее подняться утром.':''),
 paris:days=>'Лувр закрыт по вторникам. Если вы приезжаете в понедельник, начните с музея, а прогулку по островам оставьте на завтра.'+(days===5?' Для подъёма на Эйфелеву башню заранее выберите время входа.':'')
}

type Props={trip:SavedTrip}

function SaveControls({trip,compact=false}:Props&{compact?:boolean}){
 const {active,saved,change,save,remove,error}=trip
 return <div className="trip-save">
  <button className="pill primary" id={compact?'savePlan':'saveBudget'} disabled={active} onClick={save}>
   {active?<Icon id="check"/>:<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3.5h12v17l-6-4-6 4z"/></svg>}
   {active?(compact?'Сохранено':'План и бюджет сохранены'):saved?'Сохранить изменения':compact?'Сохранить план':'Сохранить план и бюджет'}
  </button>
  {saved&&<div className="trip-edits">
   <a className="source" href={home+'#trips'}>Мои поездки</a>
   {!active&&<button className="source" onClick={()=>change(saved)}>Вернуть сохранённый план</button>}
   <button className="source" onClick={remove} aria-label="Удалить сохранённый план и бюджет">Удалить</button>
  </div>}
  {error&&<p className="caption" role="status">Не удалось изменить сохранённый план в этом браузере.</p>}
 </div>
}

export type PickerTarget={slot:number}|{walk:number}
type PlanProps=Props&{picker:PickerTarget|null;setPicker:(target:PickerTarget|null)=>void}
type PickerProps=Props&{target:PickerTarget;close:()=>void;choose:(slot:number,walk:number)=>void}

function WalkInfo({walk,trip}:{walk:number}&Props){
 const {days}=useGuide()
 const stops=selectedStops(days[walk].stops,trip.selected[walk])
 return <span className="walk-info">
  <Icon id="pin"/>{stops.length?countPlaces(stops.length):'Места не выбраны'}
  {stops.length>0&&<><Icon id="clock"/>{duration(stops)}</>}
 </span>
}

function WalkPicker({trip,target,close,choose}:PickerProps){
 const dialog=useRef<HTMLDialogElement>(null)
 const {cards,days,image}=useGuide()
 const {order,days:count}=trip.plan
 const adding='walk' in target
 const options=adding?order.slice(0,count):defaultOrder()
 useLayoutEffect(()=>{
  const el=dialog.current!
  el.showModal()
  return ()=>el.close()
 },[])
 return <dialog id="walk-picker" ref={dialog} aria-labelledby="picker-title" aria-describedby="picker-help"
  onCancel={close} onClick={e=>{if(e.target===e.currentTarget)close()}}>
  <div className="picker-heading">
   <div>
    <h3 id="picker-title">{adding?'На какой день?':'День '+(target.slot+1)+' · Выберите прогулку'}</h3>
    <p id="picker-help">{adding?
     'Выберите, какую прогулку заменит «'+cards[target.walk].title+(english?'”.':'».'):
     'Если прогулка уже в плане, дни поменяются местами.'}</p>
   </div>
   <button type="button" className="planner-icon" aria-label="Закрыть" onClick={close}><Icon id="cross"/></button>
  </div>
  <div className="picker-options">
   {options.map(walk=>{
    const slot=order.indexOf(walk)
    const current=!adding&&slot===target.slot
    return <button type="button" key={walk} data-walk={walk+1} disabled={current}
     aria-current={current?'true':undefined}
     onClick={()=>adding?choose(slot,target.walk):choose(target.slot,walk)}>
     <img src={image(cards[walk].photo)} alt="" width="68" height="68"/>
     <span className="picker-title">
      <strong>{days[walk].title}</strong>
      <WalkInfo trip={trip} walk={walk}/>
     </span>
     <span className="picker-tag">{current?<><Icon id="check"/>Выбрано</>:
       slot<count?(adding?'День ':'Обмен с днём ')+(slot+1):'Выбрать'}</span>
    </button>
   })}
  </div>
 </dialog>
}

export function TripPlan({trip,picker,setPicker}:PlanProps){
 const {days,slug,airports,cards,image}=useGuide()
 const {plan,change,selected}=trip
 const {order}=plan
 const schedule=order.slice(0,plan.days)
 const stops=schedule.flatMap(walk=>selectedStops(days[walk].stops,selected[walk]))
 const custom=order.some((walk,i)=>walk!==i)
 const [tip,copy]=custom?cards[order[0]].tip:['Перед поездкой',advice[slug](plan.days)]
 const details=useRef<HTMLDetailsElement>(null)
 const [announcement,announce]=useState('')
 const {total}=estimate(plan)
 const people=['одного','двоих','троих','четверых','пятерых','шестерых','семерых','восьмерых'][plan.people-1]
 function apply(next:number[],slot:number,action:'up'|'down'|'replace'){
  change({order:next})
  announce('День '+(slot+1)+' · '+days[next[slot]].title)
  const fromWalk=picker&&'walk' in picker
  setPicker(null)
  details.current!.open=true
  requestAnimationFrame(()=>{
   const row=document.querySelectorAll<HTMLElement>('#timeline > li')[slot]
   const button=row.querySelector<HTMLButtonElement>('[data-action="'+action+'"]:enabled')??
    row.querySelector<HTMLButtonElement>('[data-action="replace"]')!
   button.focus({preventScroll:true})
   row.scrollIntoView({block:fromWalk?'center':'nearest'})
  })
 }
 return <section id="plan" className="trip-plan" aria-labelledby="planTitle">
  <div className="trip-bar">
   <h2 id="planTitle"><Icon id="cal"/>План поездки</h2>
   <div className="choices" id="trip-length" role="group" aria-label="Длительность поездки">
    {lengths.map(d=><button key={d} aria-pressed={d===plan.days} onClick={()=>{
     change({days:d});details.current!.open=true
    }}>{d} {d===5?'дней':'дня'}</button>)}
   </div>
   <a className="trip-price" href="#budget"><span>Бюджет на {people}</span><strong>{euros(total)}</strong></a>
   <SaveControls trip={trip} compact/>
  </div>
  <details ref={details} open>
   <summary>
    <strong>Маршрут по дням</strong>
    <span aria-live="polite">{countPlaces(stops.length)}{stops.length>0&&' · '+duration(stops)+' на осмотр'}</span>
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
   </summary>
   <div className="trip-body">
    <div className="trip-days">
     <ol id="timeline">
      {schedule.map((walk,slot)=>{
       const title=days[walk].title
       return <li key={slot} data-walk={walk+1}>
        <a href={'?day='+(walk+1)+'#route'} title="Открыть прогулку на карте">
         <img src={image(cards[walk].photo)} alt="" width="84" height="76" loading="lazy"/>
         <span className="trip-description">
          <span className="trip-number">День {slot+1}</span>
          <span className="trip-day">{title}</span>
          <WalkInfo walk={walk} trip={trip}/>
         </span>
        </a>
        <div className="day-actions">
         <button type="button" className="replace-walk" data-action="replace" aria-haspopup="dialog"
          aria-label={'Заменить прогулку на день '+(slot+1)+' · '+title} onClick={()=>setPicker({slot})}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h17m-4-4 4 4-4 4M21 17H4m4-4-4 4 4 4"/></svg>
          Заменить
         </button>
         <button type="button" className="planner-icon" data-action="up" disabled={slot===0}
          title="На день раньше" aria-label={'На день раньше · '+title}
          onClick={()=>apply(moveDay(order,slot,slot-1),slot-1,'up')}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 14 6-6 6 6"/></svg>
         </button>
         <button type="button" className="planner-icon" data-action="down" disabled={slot===schedule.length-1}
          title="На день позже" aria-label={'На день позже · '+title}
          onClick={()=>apply(moveDay(order,slot,slot+1),slot+1,'down')}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 10 6 6 6-6"/></svg>
         </button>
        </div>
       </li>
      })}
     </ol>
     <div className="trip-note">
      <span>Время на осмотр без переходов и очередей.</span>
      {custom&&<button type="button" className="source" id="reset-order"
       onClick={()=>{
        change({order:defaultOrder()})
        announce('Исходный порядок восстановлен')
        details.current?.querySelector('summary')?.focus()
       }}>Вернуть исходный порядок</button>}
     </div>
    </div>
    <aside>
     <h3>{tip}</h3>
     <p>{copy}</p>
     <p className="caption">Сохраните план, чтобы вернуться к нему в этом браузере. Отмеченные места сохраняются автоматически.</p>
     <a className="source" href={home+'#trips'}>Мои поездки</a>
     <a className="source" href="#budget">Рассчитать бюджет</a>
     <a className="source" href="#airports">{airports.length===1?'Из аэропорта в город':'Выбрать аэропорт'}</a>
    </aside>
   </div>
  </details>
  <span className="plan-announcement" role="status">{announcement}</span>
  {picker&&<WalkPicker target={picker} trip={trip} close={()=>setPicker(null)}
   choose={(slot,walk)=>apply(replaceWalk(order,slot,walk),slot,'replace')}/>}
 </section>
}

export function CityBudget({trip}:Props){
 const {slug,info}=useGuide()
 return <Budget name={info.name} slug={slug} plan={trip.plan} change={trip.change}>
  <SaveControls trip={trip}/>
 </Budget>
}
