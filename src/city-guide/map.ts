import * as L from 'leaflet'
import type {Stop} from '../shared/model.ts'
import {duration} from '../planner/itinerary.ts'
import type {MapData} from './guide.ts'

const xy=(p:Stop):L.LatLngTuple=>[p.lat,p.lng]

// Each local 1024 px raster corresponds to an OpenFreeMap z14 cell at zoom 16.
export function createMap(element:HTMLElement,select:(id:string)=>void,tileError:()=>void,
 {areas,left,top,columns=5,rows=5}:MapData,mapTiles:string,streetData:(string|number)[][]){
 const streets=streetData as [string,number,number,number][]
 let list:Stop[]=[]
 let focused=''
 let markers:Record<string,L.Marker>={}
 // Long walks need zoom 13 on phones. Keep the raster large enough to fill
 // the entire viewport on wider displays, rounding up to a Leaflet zoom step.
 const zoomSnap=.25
 function minZoom(){
  const scale=Math.max(element.clientWidth/columns,element.clientHeight/rows)/1024
  return Math.max(13,16+Math.ceil(Math.log2(scale)/zoomSnap)*zoomSnap)
 }
 const map=L.map(element,{scrollWheelZoom:false,zoomSnap,zoomDelta:1,maxBoundsViscosity:1,zoomControl:false,minZoom:minZoom(),maxZoom:17.5,attributionControl:false})
 const limits=L.latLngBounds(map.unproject([left*1024,top*1024],16),map.unproject([(left+columns)*1024,(top+rows)*1024],16));
 map.setMaxBounds(limits);
 L.tileLayer(mapTiles,{tileSize:1024,minNativeZoom:16,maxNativeZoom:16,maxZoom:18,noWrap:true,bounds:limits,keepBuffer:1}).on("tileerror",tileError).addTo(map);
 L.control.zoom({position:'topleft',zoomInTitle:'Приблизить',zoomOutTitle:'Отдалить'}).addTo(map);
 L.control.attribution({prefix:false}).addAttribution('<a href="https://openfreemap.org/" target="_blank" rel="noreferrer">OpenFreeMap</a> · <a href="https://openmaptiles.org/" target="_blank" rel="noreferrer">OpenMapTiles</a> · <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap</a>').addTo(map);
 const pane=map.createPane('text');pane.style.zIndex='350';pane.style.pointerEvents='none';
 const labels=L.layerGroup().addTo(map),routeLayer=L.layerGroup().addTo(map);
 map.on('moveend',streetLabels);
 map.on('zoomend',separatePins);

 function streetLabels(){
  labels.clearLayers();
  const z=map.getZoom(),area=map.getBounds(),size=map.getSize();
  const taken=[[34,52,22,44],[size.x-34,34,22,22],...list.map(p=>{const b=map.latLngToContainerPoint(xy(p));return [b.x,b.y,17,17]})];
  function label(pt:L.LatLngTuple|L.LatLng,title:string,r:number,type:string){
   if(!area.contains(pt))return;
   const p=map.latLngToContainerPoint(pt),a=r*Math.PI/180,width=title.length*(type==='area-name'?9:6.4);
   const x=Math.abs(Math.cos(a))*width/2+12,y=Math.abs(Math.sin(a))*width/2+11;
   if(p.x<x||p.y<y||p.x>size.x-x||p.y>size.y-y-16)return;
   if(taken.some(b=>Math.abs(p.x-b[0])<x+b[2]&&Math.abs(p.y-b[1])<y+b[3]))return;
   taken.push([p.x,p.y,x,y]);
   const span=document.createElement('span');span.textContent=title;span.style.transform=`translate(-50%,-50%) rotate(${r}deg)`;
   L.marker(pt,{icon:L.divIcon({className:type,html:span,iconSize:[0,0]}),keyboard:false,interactive:false,pane:'text'}).addTo(labels)
  }
  for(const [lat,lon,name] of areas)label([lat,lon],name,0,'area-name');
  if(z>14.1)for(const [n,x,y,r] of streets)label(map.unproject([left*1024+x/4,top*1024+y/4],16),n.replace('Avinguda ','Av. ').replace('Carrer ','C. ').replace(/^Calle (de (la )?|del )?/, 'C. ').replace(/^Avenida /,'Av. '),r,'street-label')
 }
 function fit(){
  if(!element.offsetWidth||!list.length)return

  if(list.length===1){map.setView(xy(list[0]),16,{animate:false});return}
  const size=map.getSize(),padding=size.x<425?34:53,topPad=61,bottomPad=58
  const bounds=L.latLngBounds(list.map(xy))
  // Only reserve extra space when a pin would sit under a corner control.
  // Allow for its radius and the offset applied to nearby pins below.
  const zoom=Math.min(16.5,map.getBoundsZoom(bounds,false,L.point(padding*2,topPad+bottomPad)))
  const origin=map.project(bounds.getCenter(),zoom).subtract(size.divideBy(2))
  const crowded=list.some(stop=>{
   const {x,y}=map.project(xy(stop),zoom).subtract(origin)
   return (x<86&&y<128)||(x>size.x-88&&y<88)
  })
  map.fitBounds(bounds,{paddingTopLeft:[padding,crowded?112:topPad],paddingBottomRight:[padding,crowded?65:bottomPad],maxZoom:16.5,animate:false})
 }
 // The old town has two stops less than 120 m apart. Offset just the
 // round labels on the overview, keeping the route and popups georeferenced.
 function separatePins(){
  const points=Object.values(markers).map(m=>({m,at:map.latLngToLayerPoint(m.getLatLng()),dx:0,dy:0}));
  for(let i=0;i<points.length;i++)for(let j=i+1;j<points.length;j++){
   const a=points[i],b=points[j],gap=a.at.distanceTo(b.at);
   if(gap>36)continue;
   const offset=(37-gap)/2;
   const x=(b.at.x-a.at.x)/(gap||1), y=(b.at.y-a.at.y)/(gap||1);
   a.dx-=x*offset;a.dy-=y*offset;b.dx+=x*offset;b.dy+=y*offset;
  }
  for(const {m,dx,dy} of points){
   const node=m.getElement();
   if(node){node.style.marginLeft=Math.round(dx-16)+'px';node.style.marginTop=Math.round(dy-16)+'px'}
  }
 }

 function highlight(id:string){
  focused=id
  for(const [key,m] of Object.entries(markers)){
   m.getElement()?.classList.toggle('highlight',key===id)
   m.setZIndexOffset(key===id?500:0)
  }
 }
 function focus(id:string){
  highlight(id)
  const marker=markers[id]
  if(marker){
   map.setView(marker.getLatLng(),Math.max(16.5,map.getZoom()),{animate:false})
   marker.openPopup()
  }else{
   map.closePopup()
   fit()
  }
 }
 function update(stops:Stop[]){
  list=stops;markers={};focused=''
  routeLayer.clearLayers()
  if(!list.length){labels.clearLayers();return}
  fit()
  if(list.length>1){
   L.polyline(list.map(xy),{color:'#fff',weight:6,opacity:.85,interactive:false}).addTo(routeLayer)
   L.polyline(list.map(xy),{color:'#147cab',weight:3.5,dashArray:'6 7',interactive:false}).addTo(routeLayer)
  }
  list.forEach((p,i)=>{
   const icon=L.divIcon({html:String(i+1),className:'marker',iconSize:[32,32],iconAnchor:[16,16]})
   const marker=L.marker(xy(p),{icon,title:p.name,alt:p.name,keyboard:true}).addTo(routeLayer)
   markers[p.id]=marker
   const label=document.createElement('div'),name=document.createElement('strong')
   name.textContent=p.name
   label.append(name,document.createElement('br'),duration([p])+' на осмотр')
   marker.bindPopup(label,{offset:[0,-10],closeButton:false,maxWidth:235})
   marker.on('click',()=>select(p.id))
  })
  separatePins()
  streetLabels()
 }
 map.on('click',()=>select(''))
 const observer=new ResizeObserver(()=>{
  if(!element.offsetWidth)return
  map.invalidateSize({pan:false})
  map.setMinZoom(minZoom())
  if(focused)focus(focused)
  else fit()
 })
 observer.observe(element)
 return {update,focus,remove(){
  observer.disconnect()
  map.off('moveend',streetLabels)
  map.off('zoomend',separatePins)
  map.remove()
 }}
}
