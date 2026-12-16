import {hamburg,hub} from './geography.js';
export const DISTRICTS=['hafencity','jungfernstieg','berliner-tor'];
export const DISTRICT_FARE=100;
export function districtTravelStatus(s,key){
 if(s.city!=='hamburg'||!DISTRICTS.includes(key)||!Object.hasOwn(hamburg().hubs,key))return 'unknown';
 if(s.mission||s.story.active||s.exploration)return 'objective';
 if(s.wanted>0)return 'wanted';
 if(s.health<=0||s.vehicle<=0)return 'disabled';
 if(Math.abs(s.speed)>1.5)return 'moving';
 const p=hub(key);if(Math.hypot(s.x-p.x,s.z-p.z)<40)return 'here';
 if(s.cash<DISTRICT_FARE)return 'cash';
 return 'ok';
}
export function travelDistrict(s,key){
 const status=districtTravelStatus(s,key);if(status!=='ok')return status;
 const map=hamburg(),p=hub(key),node=map.hubs[key].node,edge=map.roads.find(r=>r.drive!==false&&(r.a===node||r.b===node)&&(r.oneway===1?r.a===node:r.oneway===-1?r.b===node:true));
 if(!edge)return 'unknown';
 const other=map.nodes[edge.a===node?edge.b:edge.a];
 s.cash-=DISTRICT_FARE;s.x=s.carX=p.x;s.z=s.carZ=p.z;s.heading=s.carHeading=Math.atan2(-(other[0]-p.x),-(other[1]-p.z));s.speed=0;s.inCar=true;s.result=null;s.navigation=null;s.navIndex=0;
 return 'ok';
}
