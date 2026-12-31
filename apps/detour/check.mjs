import assert from 'node:assert/strict'
import {test} from 'node:test'
import {execFileSync} from 'node:child_process'
import {existsSync, readFileSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {discoveries} from './discoveries.mjs'
import {feed, cards, neighbor, route, search, surprise, tours} from './graph.mjs'

test('30 different sources, 90 labeled edges, no dead ends',()=>{
  assert.equal(discoveries.length,30)
  assert.equal(cards.size,30)
  assert.equal(new Set(discoveries.map(d=>d.source)).size,30)
  for(const d of discoveries) {
    assert.match(d.id,/^[a-z]+$/)
    assert.ok(d.teaser && d.answer && d.title && d.by)
    assert.ok(d.seconds>=15 && d.seconds<=45 && d.still<d.seconds)
    assert.equal(d.links.length,3)
    assert.equal(new Set(d.links.map(([id])=>id)).size,3)
    for (const [id,q] of d.links) {
      assert.ok(cards.has(id) && id!==d.id)
      assert.ok(q.endsWith('?'))
    }
  }
})
test('every story can reach all others by branching',()=>{
  for (const id of feed) {
    const reached=new Set([id])
    for(const n of reached) for(const [to] of cards.get(n).links) reached.add(to)
    assert.equal(reached.size,cards.size,id)
  }
})
test('guided trails follow real edges and run about three minutes',()=>{
  for (const {ids} of Object.values(tours)) {
    assert.equal(ids.length,new Set(ids).size)
    const seconds=ids.reduce((sum,id)=>sum+cards.get(id).seconds,0)
    assert.ok(Math.abs(seconds-180)<=10)
    ids.slice(1).forEach((to,i)=>assert.ok(cards.get(ids[i]).links.some(([id])=>id===to)))
  }
})
test('deep links, history fallback, wraparound and search',()=>{
  assert.equal(route('#discover/not-found','town').id,'town')
  assert.equal(route('#discover/zipper/drift').tour,null)
  assert.equal(neighbor(route('#discover/mary/drift'),1),'franklin')
  assert.equal(neighbor(route(''),-1),feed.at(-1))
  assert.equal(neighbor(route('#discover/'+feed.at(-1)),1),feed[0])
  assert.deepEqual(search('History','NYOS').map(d=>d.id),['nyos'])
  assert.equal(search('Machines','NYOS').length,0)
  assert.equal(surprise('mary',feed.slice(0,-1)),feed.at(-1))
})
if(process.argv[2]) test('all video and still assets match the private build',async()=>{
  const directory=resolve(process.argv[2])
  const {videos}=await import(pathToFileURL(join(directory,'assets.mjs')))
  assert.equal(videos.size,cards.size)
  for(const d of discoveries){
    const base=join(directory,'media',d.id)
    assert.ok(videos.has(d.id) && existsSync(base+'.webp'))
    assert.equal(readFileSync(base+'.webp').toString('ascii',8,12),'WEBP')
    const streams=JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-of','json',base+'.mp4'])).streams
    const [video,audio]=streams
    assert.deepEqual([video.width,video.height,video.codec_name,video.pix_fmt,audio.codec_name],[432,768,'h264','yuv420p','aac'])
    assert.ok(Math.abs(+video.duration-d.seconds)<0.6,d.id)
    assert.ok(Math.abs(+video.duration-audio.duration)<0.3,d.id)
  }
})
