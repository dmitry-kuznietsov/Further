import {hydrateRoot} from 'react-dom/client'
import {France} from './France.tsx'
import './country-guide.css'

hydrateRoot(document.getElementById('france-guide')!,<France/>)
