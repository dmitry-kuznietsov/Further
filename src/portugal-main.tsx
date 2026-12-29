import {hydrateRoot} from 'react-dom/client'
import {Portugal} from './Portugal.tsx'
import './country-guide.css'

hydrateRoot(document.getElementById('portugal-guide')!,<Portugal/>)
