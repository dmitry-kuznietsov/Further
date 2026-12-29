export const mapData={
 left:8752,top:5864,columns:4,rows:4,
 areas:[
  [45.4357,12.334,"San Marco"],
  [45.438,12.33,"San Polo"],
  [45.430,12.324,"Dorsoduro"],
  [45.444,12.335,"Cannaregio"],
  [45.435,12.355,"Castello"],
  [45.4396,12.3213,"Santa Croce"],
  [45.426,12.327,"Giudecca"]
 ] as [number,number,string][],
 loadStreets:()=>import('./streets.json')
}
