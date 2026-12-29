import {Catalog} from './Catalog.tsx'
import {Spotlight} from './Spotlight.tsx'
import {Search} from '../flights/Search.tsx'

export function Home(){
 return <>
 <section className="hero shell" aria-labelledby="hero-title">
  <div className="hero-photo" role="img" aria-label="Зелёная горная долина с озером и снежными вершинами"/><div className="hero-wash"/>
  <div className="hero-topline"><span className="hero-signal"/>Путешествия начинаются с любопытства</div>
  <div className="hero-content"><p className="eyebrow">ПОРА ОТКРЫТЬ НОВОЕ</p>
   <h1 id="hero-title"><span className="hero-first-line">Не откладывай.</span><br/><em>Лети дальше.</em></h1>
   <p className="hero-copy">Выберите город в Европе, соберите свой маршрут и найдите рейс для следующей поездки.</p>
   <a className="hero-scroll" href="#destinations">Выбрать город</a></div>
 </section>
 <section className="search-section shell" id="flight-search">
  <div className="search-heading"><div><p className="eyebrow muted">ПОИСК РЕЙСОВ ПО ЕВРОПЕ</p><h2>Куда полетим<span>?</span></h2></div>
   <p>Выберите аэропорты и даты. Поиск билетов откроется на сайте авиакомпании.</p></div>
  <div id="search"><Search/></div>
 </section>
 <div id="spotlight"><Spotlight/></div>
 <section className="shell catalog" id="destinations" aria-labelledby="catalog-title"><Catalog/></section>
 <section className="shell" id="trips" aria-labelledby="trips-title">
  <noscript><h2 id="trips-title">Мои поездки</h2><p>Чтобы сохранять города и планы поездок в этом браузере, включите JavaScript.</p></noscript>
 </section>
 <section className="how-it-works shell" id="how-it-works">
  <div className="how-heading"><p className="eyebrow">ТРИ ШАГА</p><h2>От идеи<br/><em>до маршрута.</em></h2></div>
  <div className="steps">{[['Выберите город','Посмотрите идеи для поездки и откройте гид по понравившемуся городу.'],['Соберите прогулку','Отметьте интересные места в гиде и посмотрите их на карте.'],['Найдите рейс','Укажите даты и проверьте предложения Wizz Air или Ryanair.']].map(([t,d],i)=><div className="step" key={t}><span className="step-number">0{i+1}</span><h3>{t}</h3><p>{d}</p></div>)}</div>
 </section></>
}
