import {catalogUrl} from '../shared/model.ts'

// Without JS all the static links remain visible and the button stays hidden.
export function initCatalog(root:HTMLElement){
 const more=root.querySelector<HTMLButtonElement>('.catalog-more')
 const extra=root.querySelectorAll<HTMLElement>('[data-extra-city]')
 function expand(show:boolean){
  if(!more)return
  for(const item of extra)item.hidden=!show
  more.hidden=show
  more.setAttribute('aria-expanded',String(show))
 }
 more?.addEventListener('click',()=>{
  expand(true)
  const first=extra[0].querySelector<HTMLAnchorElement>('.travel-card')!
  first.focus({preventScroll:true})
  first.scrollIntoView({block:'nearest'})
 })
 let frame=0
 function restore(){
  cancelAnimationFrame(frame)
  const url=new URL(location.href)
  if(url.searchParams.has('country')||url.searchParams.has('view')){
   url.searchParams.delete('country')
   url.searchParams.delete('view')
   history.replaceState(history.state,'',url)
  }
  const saved=location.hash==='#destinations'?history.state?.catalog:null
  const card=document.getElementById(saved?.card||location.hash.slice(1))
  if(!card?.matches('a.travel-card')||!root.contains(card))return
  if(saved?.expanded||card.closest('[data-extra-city]'))expand(true)
  frame=requestAnimationFrame(()=>{
   card.focus({preventScroll:true})
   if(saved?.card)window.scrollTo({top:saved.y,behavior:'instant'})
   else card.scrollIntoView({block:'start',behavior:'instant'})
  })
 }
 expand(false)
 restore()
 window.addEventListener('popstate',restore)
 window.addEventListener('hashchange',restore)
 window.addEventListener('pageshow',e=>{if(e.persisted)restore()})
 root.addEventListener('click',e=>{
  const card=e.target instanceof Element?e.target.closest('a.travel-card'):null
  if(!card||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.defaultPrevented)return
  history.replaceState({...history.state,catalog:{y:window.scrollY,card:card.id,expanded:more?.hidden}},'',catalogUrl())
 })
}
