import * as L from 'leaflet'
import type {Stop} from '../model.ts'
import {duration} from '../itinerary.ts'
import {mapTiles} from './routes.ts'
import streetData from './streets.json'

const streets=streetData as [string,number,number,number][]
const xy=(p:Stop):L.LatLngTuple=>[p.lat,p.lng]

// Each local 1024 px raster corresponds to an OpenFreeMap z14 cell at zoom 16.
export function createMap(element:HTMLElement,select:(id:string)=>void,tileError:()=>void){
 let list:Stop[]=[]
 let focused=''
 let markers:Record<string,L.Marker>={}
 const map=L.map(element,{scrollWheelZoom:false,zoomSnap:.25,zoomDelta:1,maxBoundsViscosity:1,zoomControl:false,minZoom:14,maxZoom:17.5,attributionControl:false})
 const limits=L.latLngBounds(map.unproject([8288*1024,6117*1024],16),map.unproject([8293*1024,6122*1024],16));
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
   const p=map.latLngToContainerPoint(pt),a=r*Math.PI/180,width=title.length*(type==='area-name'?7:5.7);
   const x=Math.abs(Math.cos(a))*width/2+12,y=Math.abs(Math.sin(a))*width/2+11;
   if(p.x<x-8||p.y<y||p.x>size.x-x+8||p.y>size.y-y-16)return;
   if(taken.some(b=>Math.abs(p.x-b[0])<x+b[2]&&Math.abs(p.y-b[1])<y+b[3]))return;
   taken.push([p.x,p.y,x,y]);
   const span=document.createElement('span');span.textContent=title;span.style.transform=`translate(-50%,-50%) rotate(${r}deg)`;
   L.marker(pt,{icon:L.divIcon({className:type,html:span,iconSize:[0,0]}),keyboard:false,interactive:false,pane:'text'}).addTo(labels)
  }
  const areas:[number,number,string][]=[[41.3825,2.1753,'Gòtic'],[41.3855,2.1824,'El Born'],[41.3802,2.1893,'Barceloneta'],[41.3766,2.1823,'Port Vell'],[41.3801,2.1692,'El Raval'],[41.4056,2.1584,'Gràcia'],[41.3995,2.1652,'Eixample'],[41.409,2.175,'Sagrada Família'],[41.411,2.1502,'La Salut'],[41.3658,2.1602,'Montjuïc'],[41.3737,2.1612,'Poble-sec'],[41.3908,2.1895,'Parc de la Ciutadella'],[41.389,2.164,'Universitat'],[41.4007,2.18,'Fort Pienc'],[41.3686,2.1425,'La Font de la Guatlla']];
  for(const [lat,lon,name] of areas)label([lat,lon],name,0,'area-name');
  if(z>14.1)for(const [n,x,y,r] of streets)label(map.unproject([8288*1024+x/4,6117*1024+y/4],16),n.replace('Avinguda ','Av. ').replace('Carrer ','C. '),r,'street-label')
 }
 function fit(){
  if(!element.offsetWidth||!list.length)return

  if(list.length===1){map.setView(xy(list[0]),16,{animate:false});return}
  const padding=map.getSize().x<425?34:53;
  map.fitBounds(list.map(xy),{paddingTopLeft:[padding,61],paddingBottomRight:[padding,58],maxZoom:16.5,animate:false});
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
   marker.bindPopup(label,{offset:[0,-10],closeButton:false})
   marker.on('click',()=>select(p.id))
  })
  separatePins()
  streetLabels()
 }
 map.on('click',()=>select(''))
 const observer=new ResizeObserver(()=>{
  if(!element.offsetWidth)return
  map.invalidateSize({pan:false})
  if(!focused)fit()
 })
 observer.observe(element)
 return {update,focus,remove(){observer.disconnect();map.remove()}}
}
