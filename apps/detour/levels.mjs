// The question and subject are present in the small offline catalog too.
export const levels=['All levels','Beginner','Intermediate','Advanced']
const groups=[
 /^(?:s0|s1|s5|s7|s8|s9|p0|p1|e2|e7|e8|n[0124578]|b[0125]|f[012369]|a[025]|g[0149]|h[01]|m[1358]|c0|r7)$/,
 /^(?:s[23]|p[24679]|r[128]|c[258]|h[34]|e[69]|b[67]|g[278]|m4)$/
]
export function level(n){
 if(!n||n.local)return 0
 const {id,q,title}=n,g=n.group||''
 if(id.length===2)return groups[0].test(id)?1:groups[1].test(id)?3:2
 if(/^cml/.test(id))return /^(hidden|bias|precision|recall|accuracy|overfit)$/.test(id.slice(3))?2:3
 if(/^ccweb/.test(id))return /pseudo-|logical |writing mode|::|timeline|axis|at-rule|baseline|container quer/i.test(q+' '+title)?3:/HTML structure|Browser controls|Seeing color/.test(g)?1:2
 if(/^rc/.test(id))return /gambit|defen[cs]e.*variation|attack.*variation|counter|sacrifice/i.test(title)?3:2
 if(/^(?:pxm|sxsky|sxhip|sxpl)/.test(id))return /magnitude|density|ratio|energy|diameter|equilibrium|photon|decrease|flux|mass|formula|brightness|orbit|oxygen|angular|velocity|temperature|gravit|distance|carbon/i.test(q)?3:2
 if(/^(?:awf|hwn|hwc|hwfly|fll|bll|rw|exm)/.test(id))return 1
 if(/^(?:gwun|hwun|gwl|awt)/.test(id))return /marker|latitude|angle|meridian|measure|taller|kilomet|millimet|percent|scale|longer|wider|sphere|distance/i.test(q)?2:1
 if(/^blg/.test(id))return /ergativ|morph|inflex|inflect|reduplic|possess|prefix|suffix|grammatical/i.test(q)?3:2
 if(/^(?:exv|nla|nlp|blp|flf)/.test(id))return /ratio|percent|median|mass|compare|average|proportion|much|index|fraction|relative|per |times|weight|speed|square|larger|smaller|more|heavier|twice/i.test(q)?2:1
 if(/^(?:mdg|mdj)/.test(id))return /quartile|average|rate|mean|change|resident|gap|middle|spread/i.test(q)?3:2
 return 2
}
export function fits(n,choice=0){return !choice||level(n)===+choice}
export const levelMeaning=['Any question can appear.','Start with an observation or direct comparison.','Read a chart, apply a rule or connect several ideas.','Work with specialist terms, assumptions or calculations.']
