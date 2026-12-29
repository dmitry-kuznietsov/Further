import {barcelonaWalks} from '../cities/barcelona/walks.ts'
import {madridWalks} from '../cities/madrid/walks.ts'
import {romeWalks} from '../cities/rome/walks.ts'
import {lisbonWalks} from '../cities/lisbon/walks.ts'
import {parisWalks} from '../cities/paris/walks.ts'
import {athensWalks} from '../cities/athens/walks.ts'
import {amsterdamWalks} from '../cities/amsterdam/walks.ts'
import {viennaWalks} from '../cities/vienna/walks.ts'
import {pragueWalks} from '../cities/prague/walks.ts'
import {budapestWalks} from '../cities/budapest/walks.ts'
import {berlinWalks} from '../cities/berlin/walks.ts'
import {londonWalks} from '../cities/london/walks.ts'
import {veniceWalks} from '../cities/venice/walks.ts'
import {milanWalks} from '../cities/milan/walks.ts'
import {copenhagenWalks} from '../cities/copenhagen/walks.ts'
import {portoWalks} from '../cities/porto/walks.ts'
import {stockholmWalks} from '../cities/stockholm/walks.ts'
import {krakowWalks} from '../cities/krakow/walks.ts'
import {florenceWalks} from '../cities/florence/walks.ts'
import {munichWalks} from '../cities/munich/walks.ts'

export const walks={barcelona:barcelonaWalks,madrid:madridWalks,rome:romeWalks,lisbon:lisbonWalks,paris:parisWalks,
 athens:athensWalks,amsterdam:amsterdamWalks,vienna:viennaWalks,prague:pragueWalks,budapest:budapestWalks,berlin:berlinWalks,
 london:londonWalks,venice:veniceWalks,milan:milanWalks,copenhagen:copenhagenWalks,
 porto:portoWalks,stockholm:stockholmWalks,krakow:krakowWalks,florence:florenceWalks,munich:munichWalks}
export type GuideCity=keyof typeof walks
