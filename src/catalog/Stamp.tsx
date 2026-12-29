import type {ReactNode} from 'react'
import type {City} from '../shared/model.ts'

// The 21 scallops of the Barcelona postcard, drawn with two smooth curves per wave
// in tenths of a unit instead of repeating a 360-point outline on every card.
const edge='M936 480c0 25-33 38-37 63s24 48 17 71-43 27-54 50 9 52-5 73-49 13-66 31-7 53-27 69-50-2-72 10-22 48-45 57-48-16-73-11-35 40-60 42-41-30-66-32-45 27-69 22-31-41-54-50-51 12-73 0-17-48-36-64-53-3-70-21-2-50-16-71-50-19-61-41 13-49 6-73-42-32-46-57 27-43 27-68-31-43-27-68 38-33 46-57-17-50-6-73 47-20 61-41-1-53 16-71 50-6 70-21 14-51 36-64 50 9 73 0 29-44 54-50 44 24 69 22 41-34 66-32 36 36 60 42 49-21 73-11 23 44 45 57 53-5 72 10 10 50 27 69 52 10 66 31-6 51 5 73 46 26 54 50-20 46-17 71 37 38 37 63z'

const icons:Record<string,ReactNode>={
 porto:<>
  <path d="M25 25h46M28 42h40M29 42V25m38 17V25M30 42q18-30 36 0M38 31v-6m20 6v-6M48 27v-2"/>
  <path d="M28 49q5-4 10 0t10 0t10 0t10 0"/>
 </>,
 stockholm:<path d="M29 39h38l-8 9H37zM33 35 46 17v18zM52 22l10 13H52zM28 53q5-4 10 0t10 0t10 0t10 0"/>,
 krakow:<path d="M27 50h42M31 49V28l6-14 6 14v21m-12-20h12M53 49V33h12v16m-12-17q-2-5 6-10 8 5 6 10m-6-10v-4M43 40l5-6 5 6m-16-5v5m22-2v4"/>,
 florence:<path d="M28 51h40m-36-1V39h32v11M33 38q0-12 15-19 15 7 15 19M48 19v-5m0 6q-8 8-8 18m8-18q8 8 8 18M39 45v5m9-5v5m9-5v5"/>,
 munich:<path d="M26 50h44m-39-1V30h11v19m12 0V30h11v19M31 29q-3-7 5.5-11 8.5 4 5.5 11m12 0q-3-7 5.5-11 8.5 4 5.5 11M36.5 18v-3m23 3v-3M42 39l6-7 6 7m-17-3v5m22-5v5M48 45v4"/>,
 barcelona:<>
  <path d="M27 43q5-4 10 0t10 0t10 0t10 0M30 50q4.25-3.5 8.5 0t8.5 0t8.5 0t8.5 0"/>
  <path d="M36 37a12 12 0 0 1 24 0M48 20v-5m-8 7-2.5-4m-3.5 10-5-3m2 11-5-1m30-13 2.5-4m3.5 10 5-3m-2 11 5-1"/>
 </>,
 rome:<path d="M28 49V26q8-6 20-7v6h6v4l14 3v17q-20 6-40 0ZM28 37q19-7 40 0M34 50v-6a3 3 0 0 1 6 0v7m5 1v-9a3 3 0 0 1 6 0v9m5-1v-7a3 3 0 0 1 6 0v6M33 31v-1a2.4 2.4 0 0 1 4.8 0v1M42 29v-1a2.4 2.4 0 0 1 4.8 0v1"/>,
 lisbon:<>
  <path d="m48 24-7-5 7-4 7 4-7 5M33 35h30M43 25v10m10-10v10M38 47l-4 5m24-5 4 5M29 30v6m38-6v6"/>
  <rect x="33" y="24" width="30" height="23" rx="5"/>
  <circle cx="48" cy="41" r="2.3"/>
 </>,
 paris:<path d="M48 14v5m-3 0h6M46 19c-1 14-4 23-14 32h8a8 8 0 0 1 16 0h8C54 42 51 33 50 19M41 32h14M37 40h22m-14-1 6-7m0 7-6-7"/>,
 madrid:<>
  <path d="m29 29 5 16h28l5-16-11 7-8-13-8 13-11-7ZM35 51h26M48 35v4"/>
  <circle cx="48" cy="19" r="2.6"/><circle cx="27" cy="25" r="2"/><circle cx="69" cy="25" r="2"/>
 </>,
 athens:<path d="m28 28 20-10 20 10H28Zm3 5h34M34 33v13m9-13v13m10-13v13m9-13v13M31 46h34m-38 5h42M47 24h2"/>,
 amsterdam:<>
  <circle cx="32" cy="43" r="9"/><circle cx="64" cy="43" r="9"/>
  <path d="M64 43 54 20h8M32 43l9-13h17L46 43H32Zm14 0-7-19m-4 0h8"/>
 </>,
 vienna:<>
  <path d="M42 45V23l19-5v22M42 29l19-5M28 26h6m-3-3v6"/>
  <ellipse cx="36.5" cy="46" rx="5.5" ry="4.3" transform="rotate(-20 36.5 46)" fill="currentColor"/>
  <ellipse cx="55.5" cy="41" rx="5.5" ry="4.3" transform="rotate(-20 55.5 41)" fill="currentColor"/>
 </>,
 prague:<path d="M27 34h42m-42 5h42M29 46a9.5 7 0 0 1 19 0 9.5 7 0 0 1 19 0M32 34v-9l5-8 5 8v9M31 25h12m-6 4v1M55 34v-4h5v4M28 51q5-3 10 0t10 0t10 0t10 0"/>,
 budapest:<path d="M37 32c-7-6 5-9 0-14m11 14c-8-7 6-11 0-17m11 17c-7-6 5-9 0-14M28 40q5-4 10 0t10 0t10 0t10 0M28 49q5-4 10 0t10 0t10 0t10 0"/>,
 london:<>
  <path d="M37 51h22M40 51V27l8-10 8 10v24M38 27h20M48 13v5M44 46v4m8-4v4"/>
  <circle cx="48" cy="36" r="6"/><path d="M48 33v3l3 1"/>
 </>,
 venice:<>
  <path d="M25 35q4 10 13 10h19q8 0 12-15l-5 5q-15 7-39 0Zm10 3 6-7h10l6 7M65 34l-2-12 5 1-3 5M29 51q5-4 10 0t10 0t10 0t9 0M31 22l22 24"/>
 </>,
 milan:<>
  <path d="M28 51h40m-38 0V30l4 4 5-11 3 6 6-12 6 12 3-6 5 11 4-4v21M48 17v-4M39 51V34m18 17V34M45 51v-7l3-3 3 3v7M34 41v4m28-4v4"/>
  <circle cx="48" cy="33" r="3"/>
 </>,
 copenhagen:<>
  <path d="M28 46h40m-39-1V30l6-6 6 6v15m0-14V23l7-7 7 7v22m0-15 6-6 6 6v15M35 32v2m0 5v2m13-16v2m0 5v2m0 5v5m13-12v2m0 5v2M28 51q5-3 10 0t10 0t10 0t10 0"/>
 </>,
 berlin:<path d="M27 26h42l-3 6H30ZM32 22h32M40 22v-5l4 2h8l4-2v5M48 19v-5M31 32v18m6-18v18m7-18v18m8-18v18m7-18v18m6-18v18M27 51h42"/>
}

export function Stamp({city}:{city:City}){
 return <svg className="stamp" viewBox="0 0 96 96" aria-hidden="true">
  <path fill="var(--stamp)" stroke="#fff9dc" strokeWidth="26" transform="scale(.1)" d={edge}/>
  <g color="#183e58" stroke="currentColor" fill="none" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
   {icons[city.slug]}
  </g>
  <text x="49" y="71" textAnchor="middle" fill="#183e58" fontFamily="Onest, sans-serif" fontWeight="850" fontSize="18" letterSpacing="1.7">{city.code}</text>
 </svg>
}
