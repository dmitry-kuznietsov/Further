import {walks as spain} from './spain.ts'
import {romeWalks} from './rome/walks.ts'

export const walks={...spain,rome:romeWalks}
export type GuideCity=keyof typeof walks
