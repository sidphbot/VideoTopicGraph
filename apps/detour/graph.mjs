import {discoveries} from './discoveries.mjs'

export const cards = new Map(discoveries.map(d => [d.id,d]))
export const feed = [...cards.keys()]
export const topics = [...new Set(discoveries.map(d=>d.topic))]
export const tours = {
  drift: {title:'From sea to space', ids:['mary','franklin','columbia','moon','bounce','race']},
  clicks: {title:'Inside a click', ids:['pen','pin','key','zipper','wall','dice','gears','bike','ratchet']}
}
export function search(topic, term) {
  const tokens = term.trim().toLowerCase().split(/\s+/)
  return discoveries.filter(d => {
    const text = [d.title,d.label,d.by,d.topic,d.teaser,d.answer].join(' ').toLowerCase()
    return (!topic || topic===d.topic) && tokens.every(t => text.includes(t))
  })
}
export function surprise(id, seen, pool=feed) {
  const others=pool.filter(x=>x!==id)
  const fresh=others.filter(x=>!seen.includes(x))
  const candidates=fresh.length?fresh:others
  return candidates[Math.floor(Math.random()*candidates.length)] || id
}
export function route(hash, last) {
  const [page, slug, name]=hash.replace(/^#/,'').split('/')
  if (['explore','saved','trail'].includes(page)) return {page}
  const id=cards.has(slug)?slug:cards.has(last)?last:feed[0]
  const tour=Object.hasOwn(tours,name) && tours[name].ids.includes(id) ? name : null
  return {page:'discover',id,tour}
}
export function neighbor({id,tour}, delta) {
  const order=tour?tours[tour].ids:feed
  return order[(order.indexOf(id)+delta+order.length)%order.length]
}
