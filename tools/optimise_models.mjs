import {NodeIO} from '@gltf-transform/core';
import {simplify,weld} from '@gltf-transform/functions';
import {MeshoptSimplifier as S} from 'meshoptimizer';
import fs from 'fs';
await S.ready; const io=new NodeIO();
const tris=d=>d.getRoot().listMeshes().reduce((a,m)=>a+m.listPrimitives().reduce((b,p)=>b+p.getIndices().getCount()/3,0),0);
async function make(src,out,target){const d=await io.read('../glb/'+src+'.glb');const t=tris(d);
 if(t>target) await d.transform(simplify({simplifier:S,ratio:target/t,error:0.05,lockBorder:false}));
 await io.write('../out/'+out+'.glb',d);console.log(out,t,'->',tris(d),(fs.statSync('../out/'+out+'.glb').size/1e6).toFixed(1));}
const B={motel:'Tere_No_Tell_Motel',tower:'Downtown_Office_Tower',apartment:'Stucco_Apartment_Block',strip:'Commercial_Strip_Mall_Row',corner:'Corner_Store',laundry:'Coin_Laundry',warehouse:'Industrial_Warehouse_Depot',marcus:'Marcuss_Office',alexandro:'Alexandros_Office',andys:'Andys_House',house:'Suburban_House'};
for(const [k,v] of Object.entries(B)){await make(v,k,k==='motel'?90000:30000); if(k!=='motel') await make(v,k+'_far',3500);}
await make('Unattended_Roadside_Car','car',45000); await make('Unattended_Roadside_Car','car_far',9000);
await make('Player','player',1e9); await make('Andres_Smuggler_Plane','andres',1e9); await make('New_Propeller','prop',1e9);
