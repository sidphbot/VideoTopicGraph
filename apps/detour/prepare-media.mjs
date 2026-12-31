// Build a standalone copy outside this public repository.
import {execFileSync} from 'node:child_process'
import {copyFileSync, existsSync, mkdirSync, writeFileSync} from 'node:fs'
import {join, resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {discoveries} from './discoveries.mjs'

const [input, output] = process.argv.slice(2)
if (!input || !output) throw Error('Usage: node prepare-media.mjs <originals> <new-output-folder>')
const target = resolve(output)
if (existsSync(target)) throw Error('Choose a new, empty output location.')
const sources = discoveries.map(d=>join(input,d.source))
const missing = sources.filter(f=>!existsSync(f))
if (missing.length) throw Error('Missing originals:\n'+missing.join('\n'))
const root=fileURLToPath(new URL('.',import.meta.url))
const media=join(target,'media')
mkdirSync(media,{recursive:true})
for (const name of ['index.html','detour.css','detour.mjs','discoveries.mjs','icons.mjs','graph.mjs','mark.svg','mary.webp']) {
  copyFileSync(join(root,name),join(target,name))
}
const run = args=>execFileSync('ffmpeg',['-nostdin','-loglevel','error',...args],{stdio:'inherit'})
for (const [i,d] of discoveries.entries()) {
  const name=join(media,d.id)
  console.log(`${i+1}/${discoveries.length}  ${d.source}`)
  run(['-threads','3','-i',sources[i],'-filter_threads','1','-vf','fps=24,scale=432:768:flags=fast_bilinear,setsar=1',
    '-map','0:v:0','-map','0:a:0','-map_metadata','-1','-c:v','libx264','-preset','veryfast','-threads','2',
    '-crf','23','-maxrate','750k','-bufsize','1200k','-pix_fmt','yuv420p','-g','48',
    '-c:a','aac','-b:a','64k','-ac','2','-movflags','+faststart',name+'.mp4'])
  run(['-threads','2','-ss',String(d.still),'-i',name+'.mp4','-frames:v','1','-quality','83',name+'.webp'])
}
writeFileSync(join(target,'assets.mjs'),`export const videos = new Set(${JSON.stringify(discoveries.map(d=>d.id))})\n`)
console.log('Private build ready in',target)
