import { Meal } from './types';
export function calculateDistance(a:number,b:number,c:number,d:number){const R=6371, p=Math.PI/180, x=(c-a)*p, y=(d-b)*p; const q=Math.sin(x/2)**2+Math.cos(a*p)*Math.cos(c*p)*Math.sin(y/2)**2; return R*2*Math.atan2(Math.sqrt(q),Math.sqrt(1-q));}
export function distanceLabel(km?:number){if(km===undefined)return ''; return km<1?`${Math.round(km*1000)} m`:`${km.toFixed(1)} km`;}
export function directionsUrl(meal:Meal){return `https://www.google.com/maps/dir/?api=1&destination=${meal.latitude},${meal.longitude}`;}
