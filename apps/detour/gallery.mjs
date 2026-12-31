import {photos,tone} from './portraits.mjs'
import {concept} from './concepts.mjs'
import {craft} from './studio.mjs'
import {geo,geoNote} from './geo.mjs'
import {draw,core,coreNote,xml} from './visuals.mjs'
import {sky,skyNote} from './sky.mjs'
import {life,lifeNote} from './life.mjs'
export const version=10
export const visualCount=12000
export function visual(n){
 if(!n||n.local||!n.a)return ''
 if(photos[n.id]){
 const m=photos[n.id]
 return `<figure class="licensed"><img class="pic" src="${m.file}" alt="${xml(m.alt)}"><figcaption><a href="${xml(m.page)}" rel="noopener noreferrer" target="_blank">${xml(m.credit)} ↗</a></figcaption></figure>`
 }
 return (core(n)||sky(n,draw)||life(n,draw)||geo(n,draw)||craft(n)?.[0]||concept(n)?.[0]||'').replace('#0b3435',tone(n.id)).replace('#155450',tone(n.id))
}
export function extra(n){
 return n?.local||!n?.a?null:coreNote(n)||skyNote(n)||lifeNote(n)||geoNote(n)||craft(n)?.[1]||concept(n)?.[1]
}
