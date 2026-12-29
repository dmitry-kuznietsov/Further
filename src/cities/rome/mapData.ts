export const mapData={
 left:8758,top:6086,
 areas:[
  [41.8919,12.4907,'Foro Romano'],[41.8965,12.495,'Monti'],[41.8999,12.4857,'Trevi'],
  [41.8884,12.4687,'Trastevere'],[41.894,12.4776,'Sant’Angelo'],[41.8971,12.4717,'Parione'],
  [41.9002,12.4784,'Pigna'],[41.9092,12.4665,'Prati'],[41.9036,12.4608,'Borgo'],
  [41.9035,12.4518,'Vaticano'],[41.9138,12.4855,'Villa Borghese'],[41.9072,12.4774,'Campo Marzio'],
  [41.8994,12.4911,'Quirinale'],[41.8889,12.4867,'Palatino'],[41.8829,12.4813,'Aventino'],
  [41.8794,12.4746,'Testaccio'],[41.89,12.4625,'Gianicolo'],[41.887,12.4977,'Celio']
 ] as [number,number,string][],
 loadStreets:()=>import('./streets.json')
}
