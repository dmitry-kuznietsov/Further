type Transfer={linkLabel?:string;name:string;note:string;url:string}
const paris='https://www.iledefrance-mobilites.fr/en/acceder-aux-aeroports'
export const transfers:Record<string,Transfer>={
 FCO:{linkLabel:'Расписание Trenitalia',name:'Фьюмичино',note:'Поезд Leonardo Express идёт от станции в аэропорту до вокзала Рома-Термини без пересадок.',url:'https://www.trenitalia.com/en/connections/leonardo-express.html'},
 CIA:{linkLabel:'Расписание Trenitalia',name:'Чампино',note:'По билету Ciampino Airlink садитесь на автобус у терминала. На станции Чампино пересядьте на поезд до Рома-Термини.',url:'https://www.trenitalia.com/en/connections/ciampino-airlink.html'},
 BCN:{linkLabel:'Метро и билеты',name:'Барселона — Эль-Прат',note:'Из обоих терминалов ходит метро L9 Sud. Чтобы попасть на площадь Каталонии, пересядьте на линию L1 на станции Torrassa.',url:'https://www.tmb.cat/en/visit-barcelona/public-transport/metro-airport'},
 MAD:{linkLabel:'Метро и билеты',name:'Мадрид — Барахас',note:'Линия метро 8 идёт до Nuevos Ministerios. Для терминалов 1, 2 и 3 есть общая станция, для терминала 4 — отдельная.',url:'https://www.aena.es/en/adolfo-suarez-madrid-barajas/getting-there/underground.html'},
 LIS:{linkLabel:'Транспорт из аэропорта',name:'Лиссабон — Умберту Делгаду',note:'До Байши и Шиаду поезжайте по красной линии метро до Alameda. Пересядьте на зелёную линию в сторону Cais do Sodré и выходите на Baixa-Chiado.',url:'https://www.lisbonairport.pt/en/lis/access-parking/getting-to-and-from-the-airport/public-transportation'},
 CDG:{name:'Шарль-де-Голль',note:'Поезд RER B идёт до Gare du Nord и Châtelet–Les Halles. Для терминалов 1 и 3 ищите станцию CDG 1, для терминала 2 — CDG 2 TGV.',linkLabel:'Станции RER B',url:paris},
 ORY:{name:'Орли',note:'На станции Aéroport d’Orly садитесь на линию метро 14 в сторону Saint-Denis Pleyel. До Châtelet можно доехать без пересадок.',linkLabel:'Метро из Орли',url:paris},
 BVA:{name:'Бове',note:'До Парижа отсюда ехать дольше. Сравните остановки автобуса Aérobus у Porte Maillot и La Villette и проверьте расписание на день прилёта.',linkLabel:'Рейсы Aérobus',url:'https://www.aerobus.fr/'},
 ATH:{name:'Афины — Элефтериос Венизелос',note:'Линия метро 3 связывает аэропорт с центром Афин и Пиреем.',url:'https://www.aia.gr/en/traveller/transportation-airport/public-transportation-airport'},
 AMS:{name:'Схипхол',note:'Железнодорожная станция находится под Schiphol Plaza. Для центра ищите поезд до Amsterdam Centraal.',url:'https://www.schiphol.nl/en/from-to-schiphol/by-public-transport/train/'},
 VIE:{name:'Вена — Швехат',note:'До Wien Hauptbahnhof идут Railjet и REX 7. До конца октября 2027 года из-за работ S7 доезжает только до St. Marx.',url:'https://www.wien.info/en/travel-info/arrival-departure/airport-to-center/important-information-for-airport-travellers-2026-2027-1118558'},
 PRG:{name:'Прага — Вацлав Гавел',note:'На троллейбусе 59 доезжайте до Nádraží Veleslavín, затем пересаживайтесь на линию метро A.',url:'https://www.prg.aero/en/public-transport-buses'},
 BUD:{name:'Будапешт — Ференц Лист',note:'Автобус 100E Airport Express идёт до Deák Ferenc tér. Уточните условия покупки билета перед посадкой.',url:'https://bkk.hu/en/travel-information/airport-express/'},
 BER:{name:'Берлин — Бранденбург',note:'Ищите указатели к поездам под терминалом 1. В город ходят Airport Express и региональные поезда.',url:'https://ber.berlin-airport.de/de/anreiseundabreise/oeffentlicheverkehrsmittel.html'}
}
