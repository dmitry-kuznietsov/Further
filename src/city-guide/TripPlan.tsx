import {Budget,euros} from '../Budget.tsx'
import {countPlaces} from '../GuideUI.tsx'
import {estimate,lengths,type Stay} from '../budget.ts'
import {duration,selectedStops} from '../itinerary.ts'
import type {SavedTrip} from '../useSavedTrip.ts'
import {useGuide,type Guide} from './guide.ts'
import {Icon} from './Icon.tsx'
import './trip-plan.css'

const advice:Record<Guide['slug'],(days:Stay)=>string>={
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
   {!active&&<button className="source" onClick={()=>change(saved)}>Вернуть сохранённый план</button>}
   <button className="source" onClick={remove} aria-label="Удалить сохранённый план и бюджет">Удалить</button>
  </div>}
  {error&&<p className="caption" role="status">Не удалось изменить сохранённый план в этом браузере.</p>}
 </div>
}

export function TripPlan({trip}:Props){
 const {days,slug,airports}=useGuide()
 const {plan,change,selected}=trip
 const schedule=days.slice(0,plan.days).map((day,i)=>({...day,stops:selectedStops(day.stops,selected[i])}))
 const stops=schedule.flatMap(day=>day.stops)
 const {total}=estimate(plan)
 const people=['одного','двоих','троих','четверых','пятерых','шестерых','семерых','восьмерых'][plan.people-1]
 return <section id="plan" className="trip-plan" aria-labelledby="planTitle">
  <div className="trip-bar">
   <h2 id="planTitle"><Icon id="cal"/>План поездки</h2>
   <div className="choices" id="trip-length" role="group" aria-label="Длительность поездки">
    {lengths.map(d=><button key={d} aria-pressed={d===plan.days} onClick={()=>change({days:d})}>{d} {d===5?'дней':'дня'}</button>)}
   </div>
   <a className="trip-price" href="#budget"><span>Бюджет на {people}</span><strong>{euros(total)}</strong></a>
   <SaveControls trip={trip} compact/>
  </div>
  <details>
   <summary>
    <strong>Маршрут по дням</strong>
    <span aria-live="polite">{countPlaces(stops.length)}{stops.length>0&&' · '+duration(stops)+' на осмотр'}</span>
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
   </summary>
   <div className="trip-body">
    <ol id="timeline">
     {schedule.map(({title,stops},i)=><li key={title}>
      <a href={'?day='+(i+1)+'#route'}>
       <span className="trip-number">День {i+1}</span>
       <span className="trip-day">{title}</span>
       <span className="caption">{stops.length?countPlaces(stops.length)+' · '+duration(stops):'Места не выбраны'}</span>
       <Icon id="map-icon"/>
      </a>
     </li>)}
    </ol>
    <aside>
     <h3>Перед поездкой</h3>
     <p>{advice[slug](plan.days)}</p>
     <p className="caption">Время указано для выбранных мест без дороги и очередей. План и бюджет сохраняются в этом браузере. Выбор мест сохраняется отдельно для каждой прогулки.</p>
     <a className="source" href="#budget">Рассчитать бюджет</a>
     <a className="source" href="#airports">{airports.length===1?'Из аэропорта в город':'Выбрать аэропорт'}</a>
    </aside>
   </div>
  </details>
 </section>
}

export function CityBudget({trip}:Props){
 const {slug,info}=useGuide()
 return <Budget name={info.name} slug={slug} plan={trip.plan} change={trip.change}>
  <SaveControls trip={trip}/>
 </Budget>
}
