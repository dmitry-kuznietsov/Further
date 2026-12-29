import {hydrateRoot} from 'react-dom/client'
import {Barcelona} from './Barcelona.tsx'
import './city.css'

hydrateRoot(document.getElementById('barcelona-guide')!, <Barcelona/>)
