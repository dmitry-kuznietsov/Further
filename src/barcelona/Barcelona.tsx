import {useEffect,useRef,useState} from 'react'
import {base,route} from '../model.ts'
import {Brand,ThemeControl} from '../GuideUI.tsx'
import {Budget} from '../Budget.tsx'
import {lastCity,newPlan,storageKey,validPlan,type TripPlan} from '../budget.ts'
import {transfers} from '../transfers.ts'
import {stories} from './content.ts'
import {image} from './routes.ts'
import {Icon,Symbols} from './Icon.tsx'
import {Walks} from './Walks.tsx'
import {Credits} from './Details.tsx'

const spain=route('countries','spain')
function Header(){
 const [open,menu]=useState(false)
 const header=useRef<HTMLElement>(null)
 useEffect(()=>{
  if(!open)return
  const outside=(e:PointerEvent)=>{if(!header.current?.contains(e.target as Node))menu(false)}
  const escape=(e:KeyboardEvent)=>{if(e.key==='Escape'){menu(false);document.getElementById('burger')?.focus()}}
  document.addEventListener('pointerdown',outside)
  document.addEventListener('keydown',escape)
  return ()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',escape)}
 },[open])
 return <header ref={header} className="wrap top" id="top">
  <Brand/>
  <nav aria-label="Разделы путеводителя" id="menu" className={open?'open':''} onClick={()=>menu(false)}>
   <a href={spain}>Испания</a><a href="#route">Маршруты</a><a href="#districts">Где жить</a>
   <a href="#food">Что попробовать</a><a href="#budget">Бюджет</a><a href="#airports">Транспорт</a>
  </nav>
  <div className="top-tools"><ThemeControl/>
   <a className="pill primary" href={base+'?to=BCN#flight-search'}>Найти рейс</a>
   <button id="burger" aria-controls="menu" aria-expanded={open} aria-label="Меню" onClick={()=>menu(!open)}>
    <svg viewBox="0 0 24 24"><path d="M3 6h18M3 12h18M3 18h18"/></svg>
   </button>
  </div>
 </header>
}

function Cover(){
 return <section className="hero" aria-labelledby="name">
  <img className="cover" src={image('cover')} alt="Панорама Барселоны с башнями Саграда Фамилия, морем и мозаикой парка Гуэль" fetchPriority="high" width="2172" height="724"/>
  <div className="hero-copy">
   <a className="region" href={spain}><span className="flag"/>Испания · Каталония</a>
   <h1 id="name">Барселона<span>.</span></h1>
   <p>Пять прогулок и 21 место — от мозаик&nbsp;Гауди до&nbsp;рыбацких улочек Барселонеты.</p>
   <a className="pill hero-link" href="#route"><Icon id="map-icon"/>Собрать маршрут</a>
  </div>
 </section>
}

function Story({id}:{id:keyof typeof stories}){
 const [index,show]=useState(0)
 const items=stories[id], [name,title,copy,photo]=items[index]
 const food=id==='food'
 return <section id={id} aria-labelledby={id+'-title'}>
  <h2 id={id+'-title'}>{food?'Что ':'Где '}<span>{food?'попробовать?':'жить?'}</span></h2>
  <div className="local">
   <div className="pict"><img loading="lazy" src={image(photo)} alt={food?title:name}/></div>
   <div className="local-body">
    <div className="choices" role="group" aria-labelledby={id+'-title'}>
     {items.map(([label],i)=><button key={label} onClick={()=>show(i)} aria-pressed={i===index}>{label}</button>)}
    </div>
    <div aria-live="polite"><h3>{title}</h3><p>{copy}</p></div>
   </div>
  </div>
 </section>
}

function CityBudget(){
 const [plan,set]=useState(()=>newPlan('barcelona'))
 const [saved,remember]=useState<TripPlan>()
 const [error,fail]=useState(false)
 const key=storageKey('barcelona')
 useEffect(()=>{
  try{
   const previous:unknown=JSON.parse(localStorage.getItem(key)||'null')
   if(validPlan(previous)){set(previous);remember(previous)}
  }catch{}
 },[key])
 function save(){
  try{
   localStorage.setItem(key,JSON.stringify(plan))
   localStorage.setItem(lastCity,'barcelona')
   remember(plan);fail(false)
  }catch{fail(true)}
 }
 return <Budget cityGuide name="Барселона" slug="barcelona" plan={plan}
  change={change=>{set(p=>({...p,...change}));fail(false)}}
  active={JSON.stringify(saved)===JSON.stringify(plan)} save={save} error={error}/>
}

function Airport(){
 return <section className="section" id="airports" aria-labelledby="airport-title">
  <div className="section-head"><h2 id="airport-title">Из аэропорта <span>в город</span></h2></div>
  <div className="airport">
   <div><div className="smalltitle">Эль-Прат · BCN</div>
    <h3>На метро до площади Каталонии</h3>
    <p>В терминалах T1 и T2 садитесь на линию L9 Sud. На станции Torrassa пересядьте на красную линию L1 в сторону Fondo и выходите на Catalunya.</p>
    <p>Обычный разовый билет на станциях аэропорта не действует. Если у вас нет подходящего проездного, купите Airport Ticket.</p>
   </div>
   <div className="airlinks">
    <a className="pill primary" href={transfers.BCN.url} target="_blank" rel="noreferrer">Метро и билеты</a>
    <a href="https://www.aena.es/en/josep-tarradellas-barcelona-el-prat/getting-there/trains.html" className="link" target="_blank" rel="noreferrer">Вариант на поезде R2 Nord</a>
   </div>
  </div>
 </section>
}

export function Barcelona(){
 return <>
  <Symbols/><a href="#route" className="skip">Перейти к прогулкам</a><Header/>
  <main className="wrap" id="main">
   <Cover/><Walks/>
   <div className="section guide-pair"><Story id="districts"/><Story id="food"/></div>
   <CityBudget/><Airport/>
  </main>
  <footer className="wrap">
   <a className="brand" href="#top"><img src={base+'assets/further-mark.svg'} width="34" height="34" alt=""/><span>Further<b>.</b></span></a>
   <a href={spain}>Гид по Испании</a><Credits/><a href="#top">Наверх</a>
  </footer>
 </>
}
