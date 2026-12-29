export const mapData={
 left:8295,top:5634,columns:6,rows:4,
 areas:[
  [48.86038,2.36074,'Le Marais'],[48.8556,2.34487,'Île de la Cité'],[48.85157,2.35754,'Île Saint-Louis'],
  [48.85357,2.36997,'Bastille'],[48.8648,2.3372,'Palais-Royal'],[48.88765,2.34164,'Montmartre'],
  [48.8486,2.34252,'Quartier latin'],[48.85443,2.33371,'Saint-Germain-des-Prés'],[48.85055,2.33874,'Odéon'],
  [48.8664,2.292,'Chaillot'],[48.8593,2.3065,'Gros-Caillou'],[48.85837,2.31288,'Invalides'],
  [48.88218,2.33708,'Pigalle'],[48.87075,2.33245,'Opéra'],[48.87083,2.30349,'Champs-Élysées'],
  [48.8606,2.35164,'Beaubourg'],[48.86237,2.34531,'Les Halles'],[48.86817,2.34862,'Sentier'],
  [48.868,2.36351,'République'],[48.87173,2.38508,'Belleville'],[48.86043,2.37554,'Popincourt'],
  [48.8575,2.28098,'Passy'],[48.84651,2.2907,'Grenelle'],[48.84348,2.3283,'Montparnasse'],
  [48.88636,2.32146,'Batignolles'],[48.88371,2.30299,'Plaine de Monceau'],[48.88394,2.34937,'Barbès'],
  [48.85185,2.30477,'École Militaire'],[48.841,2.34,'Val-de-Grâce']
 ] as [number,number,string][],
 loadStreets:()=>import('./streets.json')
}
