import {walks as spain} from './spain.ts'
import {romeWalks} from './rome/walks.ts'
import {lisbonWalks} from './lisbon/walks.ts'
import {parisWalks} from './paris/walks.ts'
import {athensWalks} from './athens/walks.ts'
import {amsterdamWalks} from './amsterdam/walks.ts'
import {viennaWalks} from './vienna/walks.ts'
import {pragueWalks} from './prague/walks.ts'
import {budapestWalks} from './budapest/walks.ts'
import {berlinWalks} from './berlin/walks.ts'
import {londonWalks} from './london/walks.ts'
import {veniceWalks} from './venice/walks.ts'
import {milanWalks} from './milan/walks.ts'
import {copenhagenWalks} from './copenhagen/walks.ts'

export const walks={...spain,rome:romeWalks,lisbon:lisbonWalks,paris:parisWalks,
 athens:athensWalks,amsterdam:amsterdamWalks,vienna:viennaWalks,prague:pragueWalks,budapest:budapestWalks,berlin:berlinWalks,
 london:londonWalks,venice:veniceWalks,milan:milanWalks,copenhagen:copenhagenWalks}
export type GuideCity=keyof typeof walks
