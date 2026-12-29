import {walks as spain} from './spain.ts'
import {romeWalks} from './rome/walks.ts'
import {lisbonWalks} from './lisbon/walks.ts'
import {parisWalks} from './paris/walks.ts'

export const walks={...spain,rome:romeWalks,lisbon:lisbonWalks,paris:parisWalks}
export type GuideCity=keyof typeof walks
