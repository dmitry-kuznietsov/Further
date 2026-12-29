import {catalogUrl} from './model.ts'

// The cards are rendered at build time. Only navigation history needs client JS.
export function initCatalog(root:HTMLElement){
 let frame=0
 function restore(){
  cancelAnimationFrame(frame)
  const url=new URL(location.href)
  if(url.searchParams.has('country')||url.searchParams.has('view')){
   url.searchParams.delete('country')
   url.searchParams.delete('view')
   history.replaceState(history.state,'',url)
  }
  const saved=history.state?.catalog
  if(saved?.card&&location.hash==='#destinations'){
   frame=requestAnimationFrame(()=>{
    const card=document.getElementById(saved.card)
    if(!card||!root.contains(card))return
    card.focus({preventScroll:true})
    window.scrollTo({top:saved.y,behavior:'instant'})
   })
  }
 }
 restore()
 window.addEventListener('popstate',restore)
 root.addEventListener('click',e=>{
  const card=e.target instanceof Element?e.target.closest('a.travel-card'):null
  if(!card||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.defaultPrevented)return
  history.replaceState({...history.state,catalog:{y:window.scrollY,card:card.id}},'',catalogUrl())
 })
}
