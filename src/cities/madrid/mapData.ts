export const mapData = {
 left:8021, top:6176,
 areas:[
  [40.4172,-3.7037,'Sol'],[40.4139,-3.6975,'Las Letras'],[40.4117,-3.7114,'La Latina'],
  [40.4167,-3.7112,'Palacio'],[40.4267,-3.7055,'Malasaña'],[40.4162,-3.6812,'El Retiro'],
  [40.4026,-3.7048,'Arganzuela'],[40.409,-3.7009,'Lavapiés'],[40.3965,-3.6999,'Chopera'],
  [40.4049,-3.7188,'Imperial'],[40.4231,-3.6984,'Chueca'],[40.4255,-3.7166,'Argüelles'],
  [40.4262,-3.6838,'Salamanca'],[40.4073,-3.6917,'Atocha'],[40.3973,-3.7203,'Comillas'],
  [40.4109,-3.7288,'Puerta del Ángel'],[40.3949,-3.7044,'Madrid Río']
 ] as [number,number,string][],
 loadStreets:()=>import('./streets.json')
}
