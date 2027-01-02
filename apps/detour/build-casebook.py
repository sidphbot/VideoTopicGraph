"""Compile the offline casebook from a checkout of the Detour V1 data. python3 build-casebook.py [dist]"""
from pathlib import Path
import math,random,re,sys,json,collections,itertools
root=Path(sys.argv[1] if len(sys.argv)>1 else '.')
load=lambda f:json.loads((root/f).read_text())
raw=load('atlas.json')+[n for pack in load('edition.json')['packs'] for n in load(pack['file'])]
db={n['id']:n for n in raw}
rnd=random.Random(137)
L=collections.defaultdict(list)
routes=set()
used=set()
def pick(prefix,check=lambda n:True):
 a=[n for n in raw if n['id'].startswith(prefix) and check(n)]
 rnd.shuffle(a);return a
def name(n):return n['title']
def place(n):return n['tags'][0]
def nums(s):return [float(z.replace(',','')) for z in re.findall(r'(?<![A-Za-z])\d[\d,]*(?:\.\d+)?',s)]
def nice(v,p=2):return f'{v:,.{p}f}'.rstrip('0').rstrip('.') if p else f'{v:,.0f}'
def money(v):return '$'+nice(v,0)
def pairs(rows,good=lambda a,b:True):
 rows=rows[:]
 while rows:
  a=rows.pop()
  j=next((i for i,b in enumerate(rows) if good(a,b)),None)
  if j is not None:yield a,rows.pop(j)
def quiz(n,q,right,wrong,why=None,vis=None):
 assert right!=wrong and right and wrong,(right,wrong,q)
 return [n['id'],q,str(right),str(wrong),why or n['a']]+([vis] if vis else [])
def comp(n,q,x,y,a,b,explain=None,vis=None):
 assert x!=y
 return quiz(n,q,a if x>y else b,b if x>y else a,explain,vis)
def yn(n,q,test,explain,vis=None):return quiz(n,q,'Yes' if test else 'No','No' if test else 'Yes',explain,vis)
def put(cat,lv,title,hook,a,b,c,finish):
 sig=tuple(sorted([a[0],b[0],c[0]]))
 if sig in routes or title in used or len(title)>95:return
 routes.add(sig);used.add(title)
 L[cat].append([lv,title,hook,[a,b,c],finish])
def val(n,year=2023):
 c=n['chart']
 if year in c['years']:return c['values'][c['years'].index(year)]
def count(v):return f'{int(v):,}'
def line(n):return ['line',n['chart']['years'][0],n['chart']['years'][-1],n['chart']['values']]
def bar(a,b,x,y,unit):return ['bars',str(a),str(b),x,y,unit]
def by(k):return {place(n):n for n in pick(k)}
land=by('gwland');city=by('hwcity');flags=by('awflag');pops=by('mdp');gdps=by('mdg')
def height(n):return float(n['formula'].split('=')[-1].split()[0].replace(',',''))
for t,g in land.items():
 if t not in flags or t not in city:continue
 f,c=flags[t],city[t]; cap=name(c).removesuffix(' in words')
 alt=rnd.choice([k for k in city if k!=t and k in land and k in flags and height(land[k])!=height(g) and 24<len(flags[k]['a'].split('2020. ')[-1])<120 and flags[k]['a'].split('2020. ')[-1]!=f['a'].split('2020. ')[-1]])
 if len(cap)>32:continue
 d=height(g);other=height(land[alt])
 spec=f['a'].split('2020. ')[-1].replace(t,'the destination')
 if t in spec or len(spec)<20:continue
 put('Border clues',1,f'The customs stamp from {cap}',f'A travel journal names {cap}, describes a flag and sketches a mountain. One stamp could restore its missing country.',
 quiz(c,f'Which of the two 2020 capital entries tells the story of {cap}?',t,alt),
 quiz(f,f'The sketch from {cap} is damaged. Which description matches its 2020 flag record?',spec,flags[alt]['a'].split('2020. ')[-1].replace(alt,'the destination')[:250],f['a']),
 comp(g,f'The final page compares relief. Where is the vertical span greater?',d,other,t,alt,f'{t} spans {nice(d)} m. The 2020 profile for {alt} gives {nice(other)} m.',bar(t,alt,d,other,'m')),
 f'The stamp belongs to {t}. Its vertical span comes from two elevations, not just the height of the highest point. {g["formula"]}.')
 L['Border clues'][-1][3][2].extend([None]*(6-len(L['Border clues'][-1][3][2]))+[[land[alt]['id']]])
for a,b in pairs([v for t,v in pops.items() if val(v,1960) and val(v) and t in gdps and val(gdps[t])],lambda a,b: abs(val(a)/val(b)-1)>.05 and abs(val(a)/val(a,1960)-val(b)/val(b,1960))>.12):
 A,B=place(a),place(b);r,s=val(a)/val(a,1960),val(b)/val(b,1960)
 x,y=val(a),val(b);m,n=val(gdps[A]),val(gdps[B]);flip=(x>y)!=(r>s)
 if m==n:continue
 put('Population puzzles',2,(f'The smaller giant · {A}' if flip else f'{A} and {B} in fast forward'),f'Two maps show {A} and {B} at the same scale. In a third map, each place starts with exactly 100 dots in 1960.',
 comp(b,'Which had more residents in 2023?',x,y,A,B,f'{A} had {count(x)} residents and {B} had {count(y)} in the World Bank estimates.',bar(A,B,x,y,'people')),
 comp(a,'Which grows by the bigger factor if both start at 100?',r,s,A,B,f'Scale the 1960 populations to 100. By 2023, {A} reaches {nice(100*r,1)} dots and {B} reaches {nice(100*s,1)}.',bar(A,B,100*r,100*s,'index')),
 comp(gdps[A],'Switch the map to output per resident in 2023. Which now ranks higher?',m,n,A,B,f'The figures in current US dollars are {money(m)} for {A} and {money(n)} for {B}.',bar(A,B,m,n,'USD'))+[[gdps[B]['id']]],
 f'{A if x>y else B} had more residents. {A if r>s else B} had the larger growth factor. Scaling both places to 100 removes the effect of their different starting populations.')
for t,g in gdps.items():
 p=pops.get(t)
 if not p or not val(g) or not val(g,2000) or not val(p,2000) or not val(p) or t not in land:continue
 u=val(g);old=val(g,2000);pp=val(p)/val(p,2000);growth=u/old;total=growth*pp
 if abs(growth-1)<.06 or abs(pp-1)<.04 or abs(total-2)<.04:continue
 terr=land[t];delta=height(terr)
 put('Changing scale',3,f'Can you redraw {t}?',f'A mapmaker replaces the terrain of {t} with a landscape of money. Each resident gets a tower as tall as that year’s output per person.',
 yn(terr,f'First check the real terrain. Does the listed high-to-low span exceed {nice(3000 if delta>1500 else 500)} m?',delta>(3000 if delta>1500 else 500),terr['a']),
 yn(p,'Would the map need more towers in 2023 than in 2000?',pp>1,f'{count(val(p,2000))} residents became {count(val(p))}. One tower per person changes the count by a factor of {nice(pp)}.',line(p)),
 yn(g,'In current US dollars, would all the towers together exceed twice their 2000 total?',total>2,f'Each tower goes from {money(old)} to {money(u)} on average. Multiply the height factor by the population factor to get {nice(total)}× overall.',line(g)),
 f'{t} combines a population factor of {nice(pp)} with {nice(growth)}× the output per resident. Even a striking change in current dollars can reflect prices and exchange rates.')
# Salary distribution case files.
def salaries(n):return [int(s.replace(',','')) for s in re.findall(r'\$([0-9,]+)',n['a'])]
for a,b in pairs(pick('mdj',lambda n:len(salaries(n))==3 and len(name(n))<38),lambda a,b:salaries(a)[0]!=salaries(b)[0] and salaries(a)[2]!=salaries(b)[2] and salaries(a)[2]-salaries(a)[1]!=salaries(b)[2]-salaries(b)[1]):
 A,B=name(a),name(b);m,l,h=salaries(a);n,k,j=salaries(b)
 c=next(x for x in pick('mdj') if len(salaries(x))==3 and x not in [a,b] and len(name(x))<32 and salaries(x)[1]!=l)
 C=name(c);d=salaries(c)[1]
 put('Hidden spreads',2,f'What the median hides · {A}',f'The US survey from 2010–12 puts {A} and {B} on two lines. One number per major would hide most of the story.',
 comp(a,'Which had higher median earnings among full-time, year-round workers?',m,n,A,B,f'The median for {A} was {money(m)}. For {B} it was {money(n)}.',bar(A,B,m,n,'USD')),
 comp(b,'Which middle half covered a wider range of earnings?',h-l,j-k,A,B,f'{A} spanned {money(l)} to {money(h)}. {B} spanned {money(k)} to {money(j)}. Subtract the endpoints.',bar(A,B,h-l,j-k,'USD')),
 comp(c,f'Add {C}. Which had a higher lower quartile?',l,d,A,C,f'The quarter marks were {money(l)} for {A} and {money(d)} for {C}.'),
 f'The middle half for {A} stretched across {money(h-l)}, compared with {money(j-k)} for {B}. A group median cannot predict a particular graduate’s outcome.')
# Astronomy
for a,b in pairs(pick('sxpl',lambda n:n['tags'][1]=='transit depth' and n['a'].startswith('About ')),lambda a,b: nums(a['a'])[0]!=nums(b['a'])[0]):
 def disks(n):
  match=re.search(r'radius of ([\d,.]+) Earth radii and its star a radius of ([\d,.]+)',n['a'])
  return [float(s.replace(',','')) for s in match.groups()] if match else (0,0)
 x,y=disks(a);u,v=disks(b)
 if min(x,y,u,v)<=0 or x==u or y==v:continue
 A,B=name(a),name(b);r,t=100*(x/y)**2,100*(u/v)**2
 if abs(r-t)<.002:continue
 put('Planet shadows',2,f'The deeper eclipse · {A}',f'{A} and {B} each cross their own star. An observer wants the larger dip in brightness. Should they just bet on the bigger planet?',
 comp(a,'Which planet has the larger radius?',x,u,A,B,f'{A} measures {x} Earth radii, compared with {u} for {B}.',bar(A,B,x,u,'Earth radii')),
 comp(b,'Which planet orbits the smaller star?',v,y,A,B,f'The host of {A} measures {y} Earth radii and the host of {B} measures {v}.',bar(A,B,y,v,'Earth radii')),
 comp(db['s6'],'Assume uniformly bright disks and a full crossing. Which planet dims its star more?',r,t,A,B,f'Square each planet-to-star radius ratio. {A} hides about {nice(r,4)}% of its star. {B} hides {nice(t,4)}%.',bar(A,B,round(r,4),round(t,4),'%')),
 f'{A if r>t else B} wins the shadow contest. '+('Here the smaller planet blocks the larger share of light because its star is so much smaller.' if (x>u)!=(r>t) else 'The larger planet wins here, but the result depends on the sizes of both stars.'))
for a,b in pairs(pick('sxpl',lambda n:n['tags'][1]=='ellipses'),lambda a,b:nums(a['a'])[0]!=nums(b['a'])[0]):
 def eccentric(n):return float(re.search('eccentricity of ([0-9.]+),',n['a']).group(1))
 x,y=eccentric(a),eccentric(b);A,B=name(a),name(b)
 if x==y:continue
 r=(1+x)/(1-x);s=(1+y)/(1-y)
 put('Eccentric orbits',3,f'Two seasons on {A}',f'Imagine two probes tracing the ellipses of {A} and {B}. Which probe sees the greater change in its distance from the star?',
 comp(a,'Which orbit departs farther from a circle?',x,y,A,B,f'The orbital eccentricities are {x} for {A} and {y} for {B}. Zero would give a circle.'),
 comp(b,'Scale both long axes to the same length. Which passes closer to its star?',x,y,A,B,f'In units of the semimajor axis, the near distances are {nice(1-x,4)} and {nice(1-y,4)}. Subtract eccentricity from one.',bar(A,B,round(1-x,4),round(1-y,4),'relative distance')),
 quiz(db['s2'],f'What is the far-to-near distance ratio for {A}?',nice(r,2)+'×',nice(s,2)+'×',f'Use the orbit in the first clue. (1 + {x}) ÷ (1 − {x}) gives about {nice(r)}. The other ratio belongs to {B}.',bar(A,B,round(r,2),round(s,2),'ratio')),
 f'{A if x>y else B} takes the more uneven journey. A distance ratio still leaves room for orbits of very different actual sizes.')
for a,b in pairs(pick('sxpl',lambda n:n['tags'][1]=='speed of light'),lambda a,b:nums(a['a'])[0]!=nums(b['a'])[0]):
 A,B=name(a),name(b);x,y=nums(a['a'])[0],nums(b['a'])[0]
 if x==y:continue
 deadline=round(x+y,1)
 put('Interstellar mail',1,f'The reply from {A}',f'Two radio messages leave Earth together for {A} and {B}. Allow {deadline} years for a round trip, with an instant reply and no relative motion.',
 comp(a,'Which system receives the message first?',y,x,A,B,f'The catalog distances are {x} and {y} light-years. One light-year takes a radio wave one year to cross.',bar(A,B,x,y,'light-years')),
 yn(b,f'Could a return signal from {B} reach Earth before the deadline?',2*y<deadline,f'Twice {y} gives a journey of about {nice(2*y)} years.'),
 quiz(db['s3'],'Which delay separates the two replies?',nice(2*abs(x-y))+' years',nice(abs(x-y))+' years',f'Both the outgoing and incoming legs contribute. The return gap is twice the one-way gap of {nice(abs(x-y))} years.'),
 f'Only {A if x<y else B} meets the deadline. The trip to {A} and back takes roughly {nice(2*x)} years even with zero waiting time.')

def groups(rows,key):
 d=collections.defaultdict(list)
 for n in rows:d[key(n)].append(n)
 return d
def triples(rows):
 # contrast first two, keep third as a fresh challenger
 for i in range(0,len(rows)-2,3):yield rows[i:i+3]
def gap(a,b):return abs(a-b)>max(abs(a),abs(b))*.01
def parse_rows(pref,pat,cond=lambda n:True):
 out=[]
 for n in pick(pref,cond):
  match=re.search(pat,n['a'])
  if match:
   n['_']=[float(x.replace(',','')) for x in match.groups()]
   out.append(n)
 return out
def fmt(x):return nice(x,3)
def debate(a,b,c,cat,lv,heading,hook,ask,measure,unit,result,low=False):
 A,B,C=map(name,[a,b,c]);x,y,z=map(measure,[a,b,c])
 if len({A,B,C})!=3 or len({round(v,3) for v in [x,y,z]})!=3 or max(len(t) for t in (A,B,C))>42:return
 win=(min if low else max)(zip([x,y,z],[A,B,C]))[1]
 hot=A if (x<y)==low else B
 w=x if hot==A else y
 put(cat,lv,heading,hook,quiz(a,ask[0],fmt(x)+' '+unit,fmt(y)+' '+unit),
 comp(b,ask[1],-x if low else x,-y if low else y,A,B,b['a'],bar(A,B,x,y,unit)),
 comp(c,ask[2],-w if low else w,-z if low else z,hot,C,c['a'],bar(hot,C,w,z,unit)),result.format(win=win,lo=fmt(min(x,y,z)),hi=fmt(max(x,y,z))))
for a,b,c in triples(parse_rows('sxpl',r'equilibrium temperature (?:near|of|around) ([\d,]+) kelvin')):
 A,B,C=map(name,[a,b,c]);debate(a,b,c,'Heat detectives',2,f'A cold case on {A}',f'Three planets, three heat estimates. Find the coldest world by the simple equilibrium model before anyone mistakes it for a weather forecast.',
 [f'Which temperature belongs to {A}?',f'Would {B} have a lower model temperature than {A}? Choose the cooler planet.',f'One reading remains. Does {C} displace the colder of the first two? Pick the coldest.'],lambda n:n['_'][0],'K','{win} has the lowest estimate at {lo} K, against {hi} K for the warmest. An atmosphere could change the surface temperature.',True)
for a,b,c in triples(parse_rows('sxpl',r'orbital timescale of about ([\d,.]+) days')):
 A,B,C=map(name,[a,b,c])
 debate(a,b,c,'Wobble watch',1,f'The pulse of {A}',f'A telescope has a fixed number of nights. Seek the fastest repeating Doppler signal among {A}, {B} and {C}.',
 [f'Which interval fits a cycle of {A}?','Which planet finishes its orbit more often in the same interval?',f'Add {C} to the schedule. Who repeats fastest?'],lambda n:n['_'][0],'days','{win} has a period of about {lo} days, versus {hi} at the other extreme. More cycles can help confirm a signal, but strength and noise still matter.',True)
for a,b in pairs(parse_rows('sxhip',r'B−V color index of .+? is (-?[\d.]+),'),lambda a,b:abs(a['_'][0]-b['_'][0])>.05):
 A,B=name(a).split(' · ')[0],name(b).split(' · ')[0];x,y=a['_'][0],b['_'][0]
 put('Star colors',2,f'Blue light from {A}',f'Someone removed the labels from two star portraits. The surviving numbers compare the light through blue and visual filters.',
 quiz(a,f'Which B−V reading belongs to {A}?',str(x),str(y)),
 comp(b,f'{B} scores {y}. Lower B−V means bluer. Which star looks bluer?',y,x,A,B,b['a']),
 quiz(db['a3'],f'Can these two color indices alone tell us which star looks brighter overall?','No, a color ratio loses the overall scale','Yes, the bluer star must be brighter',f'{A} and {B} differ in color index by {fmt(abs(x-y))}. Multiplying both filter fluxes by the same factor preserves their ratio.'),
 f'{A if x<y else B} has the higher blue-to-visual ratio. To sort the portraits by brightness you still need an actual brightness measurement.')
for a,b,c in triples(parse_rows('sxsky',r'roughly ([\d.]+)° (?:south|north) of the celestial equator')):
 A,B,C=map(name,[a,b,c]);debate(a,b,c,'Hidden skies',2,f'The last glimpse of {A}',f'Walk from the equator away from each object’s hemisphere. Which target drops permanently below a flat horizon after the shortest journey?',
 [f'How many degrees from the celestial equator is {A}?',f'Which of the first two objects is farther from the celestial equator?',f'{C} joins the observing list. Which object disappears first on its own route?'],lambda n:n['_'][0],'degrees','{win} sits farthest from the celestial equator at {hi}°. Subtract that angle from 90° for the limiting latitude in the opposite hemisphere.')
for a,b in pairs(parse_rows('sxsky',r'axes span ([\d.]+) arcminutes and ([\d.]+) arcminutes'),lambda a,b:a['_'][0]!=b['_'][0] and gap(a['_'][0]/a['_'][1],b['_'][0]/b['_'][1])):
 A,B=name(a),name(b);x,y=a['_'];u,v=b['_']
 put('Sky portraits',2,f'The stretched portrait of {A}',f'An astronomer crops {A} and {B} to the same width. One now looks surprisingly thin. Which one?',
 comp(a,'Which object spans more sky along its long axis?',x,u,A,B,f'{A} spans {x} arcminutes along its long axis. {B} spans {u}.',bar(A,B,x,u,'arcmin')),
 comp(b,'Which has the larger ratio of long to short axis?',x/y,u/v,A,B,f'{A} measures {x} by {y} arcminutes. {B} measures {u} by {v}. Their ratios are {fmt(x/y)} and {fmt(u/v)}.'),
 quiz(db['a7'],'Do these outlines uniquely determine the three-dimensional shapes?','No, tilt can change the apparent shape','Yes, a thin image requires a thin object','A round disk viewed at an angle can have an elliptical outline. The photograph preserves a particular view.'),
 f'{A if x/y>u/v else B} looks thinner after resizing. A shape ratio survives a change of scale even when the absolute dimensions disappear.')
for a,b,c in triples(parse_rows('sxsky',r'listed scale of ([\d.]+) arcminutes')):
 A,B,C=map(name,[a,b,c]);debate(a,b,c,'Moon rulers',1,f'How wide is {A}?','Use a full Moon as a ruler. Its apparent diameter here is 30 arcminutes. Find the object with the greatest apparent span.',
 [f'How wide does {A} look?',f'Which covers a larger fraction of a lunar diameter, {A} or {B}?',f'Could {C} take the lead? Pick the widest view.'],lambda n:n['_'][0],'arcmin','{win} spans {hi} arcminutes. This is a measurement of direction on the sky. You also need distance to recover physical width.')
# Storm data
def hurricane(n):return name(n).replace('Hurricane ','')
storms=parse_rows('exh',r'peaks both show (\d+) millibars.+?registered (\d+) knots, compared with (\d+) knots')
for a,b in pairs(storms,lambda a,b:a['_'][0]!=b['_'][0] and abs(a['_'][1]-a['_'][2])!=abs(b['_'][1]-b['_'][2])):
 A,B=hurricane(a),hurricane(b);p,x,y=a['_'];q,u,v=b['_']
 put('Storm twins',2,f'The barometer fooled us · {A}',f'Start with {A}. Find its pressure twin in the archive and compare the mismatch with a second pair led by {B}.',
 quiz(a,f'Which pressure reading links {A} with its twin?',fmt(p)+' mb',fmt(q)+' mb'),
 comp(b,'Which matched-pressure pair had the larger wind gap?',abs(x-y),abs(u-v),A+' pair',B+' pair',b['a'],bar(A,B,abs(x-y),abs(u-v),'knots apart')),
 quiz(db['e6'],f'Can you reconstruct an exact wind speed from the {fmt(p)} mb pressure alone?', 'No, the matched records disagree','Yes, every pressure has one wind speed',f'The first pair had {fmt(x)} and {fmt(y)} knots at the same pressure. Instruments measure different aspects of a storm.'),
 f'At {fmt(p)} mb, even a perfect pressure reading leaves an ambiguity of {fmt(abs(x-y))} knots in this pair. Wind is a separate observation.')
for a,b in pairs(parse_rows('exh',r'wind rose from (\d+) to (\d+) knots'),lambda a,b:a['_'][1]!=b['_'][1] and a['_'][1]-a['_'][0]!=b['_'][1]-b['_'][0]):
 x,y=a['_'];u,v=b['_'];A,B=hurricane(a),hurricane(b)
 c=next(n for n in storms if n['_'][1]!=max(y,v))
 put('Rapid changes',2,f'The 24-hour race · {A}',f'{A} and {B} both gained strength in one day. Which gained more, and which ended with stronger winds?',
 comp(a,'Which record ends with the faster sustained wind?',y,v,A,B,f'{A} ended at {fmt(y)} knots and {B} at {fmt(v)} knots.',bar(A,B,y,v,'knots')),
 comp(b,f'Wind speeds started at {fmt(x)} and {fmt(u)} knots respectively. Which storm gained more?',y-x,v-u,A,B,b['a'],bar(A,B,y-x,v-u,'gain in knots')),
 yn(c,f'Does the peak listed for {hurricane(c)} exceed both ending speeds?',c['_'][1]>max(y,v),c['a']),
 f'{A if y-x>v-u else B} gained more in a day. {A if y>v else B} finished with higher winds. A final speed and the change in speed answer different questions.')
for a,b in pairs(parse_rows('exh',r'shifted only ([\d,]+) km.*?about (\d+) km/h'),lambda a,b:a['_'][0]!=b['_'][0] and a['_'][1]!=b['_'][1]):
 A,B=hurricane(a),hurricane(b);x,y=a['_'];u,v=b['_']
 put('Still storms',1,f'The storm that barely moved · {A}',f'The records for {A} and {B} give a six-hour displacement and a wind speed. How can one storm be slow and fast at once?',
 comp(a,'Which center moved less in six hours?',u,x,A,B,f'The centers shifted by {x:g} km and {u:g} km.',bar(A,B,x,u,'km')),
 comp(b,'Which had the faster sustained wind at the selected point?',y,v,A,B,f'{A} had winds near {y:g} km/h and {B} near {v:g} km/h.',bar(A,B,y,v,'km/h')),
 quiz(db['e0'],f'Which speed describes the movement of the center of {A}?',nice(x/6)+' km/h',nice(y)+' km/h',f'Divide the displacement of {x:g} km by six hours. The {y:g} km/h reading describes air flowing around the storm.'),
 f'A weather map can show {A} moving only {nice(x/6)} km/h while the air around it moves much faster. Keep the two reference points separate.')
# Art and preservation
def plain(n):return len(name(n))<38
frames=parse_rows('awt',r'measures ([\d,]+) mm\. Tate records ([\d,]+) mm',plain)
for a,b in pairs(frames,lambda a,b:a['_'][0]!=b['_'][0] and a['_'][1]!=b['_'][1] and a['_'][1]-a['_'][0]!=b['_'][1]-b['_'][0]):
 x,y=a['_'];u,v=b['_'];A,B=name(a),name(b)
 c=next(n for n in frames if n not in [a,b] and n['_'][1]!=max(y,v))
 put('Gallery crates',1,f'The crate for “{A}”',f'A packing list for “{A}” and “{B}” lost its frame measurements. The handler measured only the longest side of each support.',
 comp(a,'Before framing, which support has the longer side?',x,u,A,B,f'Tate lists {x:g} and {u:g} mm respectively.',bar(A,B,x,u,'mm')),
 comp(b,'Which work gains more span from its frame?',y-x,v-u,A,B,f'The framed spans are {y:g} and {v:g} mm. Subtract the unframed spans to compare the extra length.',bar(A,B,y-x,v-u,'extra mm')),
 yn(c,f'A third work, “{name(c)}”, arrives in its frame. Does its span exceed both?',c['_'][1]>max(y,v),c['a']),
 f'The longest frame measures {max(y,v,c["_"][1]):g} mm. That sets one minimum dimension for packing. You still need the depth, width and padding allowance.')
for a,b,c in triples(parse_rows('awt',r'long edge of the support measures ([\d,]+) mm, while the short one measures ([\d,]+)',plain)):
 A,B,C=map(name,[a,b,c]);debate(a,b,c,'Optical tricks',2,f'The missing edge of “{A}”',f'A gallery has resized three images to the same long edge. Find the most elongated original before the labels go to print.',
 [f'How many times as long as its short edge is “{A}”?','Which support has the higher long-to-short ratio?',f'Add “{C}”. Which would look thinnest after resizing?'],lambda n:round(n['_'][0]/n['_'][1],2),'×','“{win}” has a ratio near {hi}. A rectangular image can keep that ratio on a screen while losing every clue to its physical size.')
for a,b,c in triples(parse_rows('awt',r'to (\d{4}) and records an acquisition year of (\d{4})',plain)):
 A,B,C=map(name,[a,b,c]);debate(a,b,c,'Gallery time',1,f'The long wait for “{A}”',f'Three Tate entries have two dates apiece. Match each creation year to the year of acquisition to find the longest wait.',
 [f'What is the difference between the two year labels for “{A}”?','Which work waited longer to enter the collection?',f'Consider “{C}” as well. Which wait is longest?'],lambda n:n['_'][1]-n['_'][0],'years','“{win}” has a gap of {hi} calendar years. A catalog acquisition date tells you when the work entered a particular collection.')

# Natural history
for a,b,c in triples(parse_rows('nlpm',r'home range of approximately ([\d,.]+) hectares')):
 A,B,C=map(name,[a,b,c])
 debate(a,b,c,'Invisible fences',2,f'Following the {A}',f'Three animal ranges must fit on a field map. Replace each area with a square and compare the sides.',
 [f'How wide is one side of the square for the {A}, rounded here to three decimals in kilometers?',f'Sketch the {B} beside it. Which species needs the longer side?',f'Add the {C}. Which square wins?'],lambda n:round(math.sqrt(n['_'][0]/100),3),'km','The {win} needs the longest side at about {hi} km. Double a square’s side and the land inside quadruples. A real animal’s range can have a very different outline.')
for a,b,c in triples(parse_rows('nlpm',r'compilation gives ([\d,]+) months')):
 A,B,C=map(name,[a,b,c]);debate(a,b,c,'Animal records',1,f'Older than a {A}?','Three files from the same mammal survey use months instead of birthdays. Find the longest recorded lifespan in this set.',
 [f'Which maximum does the survey record for the {A}?','Which has the longer recorded lifespan?',f'Include the {C}. Which record is longest?'],lambda n:n['_'][0],'months','The {win} reached a recorded {hi} months. A record is sensitive to observation effort. It cannot tell you the usual lifespan.')
for a,b in pairs(parse_rows('nlpm',r'Gestation takes about ([\d,.]+) days.*?about ([\d,.]+) days'),lambda a,b:a['_'][0]!=b['_'][0] and sum(a['_'])!=sum(b['_'])):
 A,B=name(a),name(b);x,y=a['_'];u,v=b['_']
 c=next(n for n in pick('blpm') if n['a'].startswith('The two milestones') and 'years' not in n['a'] and 'days and' in n['a'] and len(nums(n['a']))>=3)
 put('Growing up',1,f'Two clocks for the {A}',f'The clock starts before birth for a {A} and a {B}. At birth it resets. Put the two intervals back together.',
 comp(a,'Which has the longer gestation in the survey?',x,u,A,B,f'The recorded estimates are {x:g} days for the {A} and {u:g} for the {B}.',bar(A,B,x,u,'days')),
 comp(b,'Add the time from birth to weaning. Who takes longer overall?',x+y,u+v,A,B,f'Add {y:g} and {v:g} days respectively. The totals come to about {fmt(x+y)} and {fmt(u+v)} days.',bar(A,B,x+y,u+v,'days')),
 quiz(c,f'The {name(c)} file reports two milestones after birth. Which event starts the gap measured there?','Eye opening','Conception'),
 f'In these records, the {A if x+y>u+v else B} has the longer combined interval. A number of days means little until you know which event started the clock.')
social=parse_rows('blpm',r'estimate is ([\d,.]+) individuals.*?mass of ([\d,.]+) kg')
for a,b in pairs(social,lambda a,b:a['_'][0]!=b['_'][0] and a['_'][1]!=b['_'][1] and gap(math.prod(a['_']),math.prod(b['_']))):
 A,B=name(a),name(b);x,y=a['_'];u,v=b['_']
 c=next(k for k in social if k not in [a,b] and gap(math.prod(k['_']),max(x*y,u*v)))
 put('Animal crowds',2,f'A crowd of {A}',f'The {A} and {B} files give adult masses and average group sizes. Which hypothetical group would tip a giant scale?',
 comp(a,'Which species has the larger group-size estimate?',x,u,A,B,f'The estimates are {x:g} for {A} and {u:g} for {B}. Averages can include fractions.',bar(A,B,x,u,'individuals')),
 comp(b,'Give every member the adult mass. Which group weighs more?',x*y,u*v,A,B,f'Adult masses are {y:g} and {v:g} kg. Using the displayed figures gives about {nice(x*y)} and {nice(u*v)} kg.',bar(A,B,round(x*y,2),round(u*v,2),'kg')),
 yn(c,f'Would a {name(c)} group outweigh both on the same assumptions?',math.prod(c['_'])>max(x*y,u*v),c['a']),
 f'The heaviest of the three hypothetical groups is {max([(x*y,A),(u*v,B),(math.prod(c["_"]),name(c))])[1]}. A real group can contain young animals with very different masses.')
birds=groups(pick('nlav',lambda n:'formula' in n and len(name(n))<38),lambda n:n['formula'].split(' ≈')[0].split(' =')[0])
for ratio,rows in birds.items():
 left,right=ratio.lower().split(' ÷ ')
 for n in rows:n['_']=[float(x) for x in re.findall(r'([\d.]+) mm',n['a'])]
 for a,b,c in triples([n for n in rows if len(n['_'])==2 and min(n['_'])>0]):
  A,B,C=map(name,[a,b,c])
  x,y=a['_'];u,v=b['_'];j,k=c['_']
  if x==u or not gap(x/y,u/v) or not gap(max(x/y,u/v),j/k):continue
  top=A if x/y>u/v else B
  put('Bird silhouettes',2,f'Out of proportion · {A}',f'Resize each bird until its {right} is exactly 100 units. Which bird now has the greatest {left}?',
  comp(a,f'Before resizing, who leads in {left}?',x,u,A,B,f'The records give {x:g} mm for the {A} and {u:g} mm for the {B}.',bar(A,B,x,u,'mm')),
  comp(b,f'Divide by {right}, then multiply by 100. Which takes the lead?',x/y,u/v,A,B,f'The reference lengths are {y:g} and {v:g} mm. That puts the scaled measurements at {nice(100*x/y)} and {nice(100*u/v)}.',bar(A,B,round(100*x/y,2),round(100*u/v,2),'scaled units')),
  comp(c,f'The {C} measures {j:g} mm against {k:g} mm. Which wins on the same scale?',max(x/y,u/v),j/k,top,C,c['a']),
  f'The {top if max(x/y,u/v)>j/k else C} leads at {nice(100*max(x/y,u/v,j/k))} units. Changing the scale lets you compare proportions independently of absolute size.')
families=groups(pick('nlav',lambda n:n['a'].startswith('Take ') and 'middle value is' in n['a']),lambda n:re.search('by (.*?)\\.',n['a']).group(1))
for trait,rows in families.items():
 def measure(n):return [float(x.replace(',',''))*(1000 if unit=='kg' else 1) for x,unit in re.findall(r'([\d,.]+) (mm|kg|g)\b',n['a'])]
 for n in rows:n['_']=measure(n)
 for a,b,c in triples([n for n in rows if len(n['_'])==2 and min(n['_'])>0]):
  A,B,C=map(name,[a,b,c])
  debate(a,b,c,'Field notes',3,f'An unusual {A}',f'Read the {trait} of three birds relative to each file’s own comparison group. A ratio above one means above its middle value.',
  [f'What multiple of the reference value fits the {A}?','Which bird reaches the higher multiple of its own midpoint?',f'Include the {C}. Which bird has the greatest multiple?'],lambda n:round(n['_'][1]/n['_'][0],3),'×','The {win} reaches {hi}× its comparison midpoint. The group behind that midpoint matters when comparing birds from different families.')
# Kitchen detective. All values per 100 g, no dietary recommendation.
foods=groups(pick('flfd',lambda n:len(name(n))<=30),lambda n:n['tags'][1])
for trait,rows in foods.items():
 for n in rows:
  matches=re.findall(r'([\d,.]+) (mg|µg|kcal|g|mcg)\b',n['a'].replace(' 100 g',''))
  if len(matches)==2:n['_']=(float(matches[0][0].replace(',','')),matches[0][1])
 for a,b,c in triples([n for n in rows if n.get('_') and n['_'][0]>0]):
  A,B,C=map(name,[a,b,c]);(x,U),(y,V),(z,W)=[n['_'] for n in [a,b,c]]
  if U!=V or U!=W or x==y or min(x,y)*2==max(x,y) or x+y==z*2:continue
  hi,lo=(A,B) if x>y else (B,A)
  put('Kitchen lab',1,f'The missing label · {A}',f'The labels on {A.lower()} and {B.lower()} give {trait} per 100 g. The portions on the scale do not match.',
  comp(a,f'At equal weight, which has more {trait}?',x,y,A,B,f'Per 100 g the listed amounts are {x:g} {U} and {y:g} {U}, respectively.',bar(A,B,x,y,U)),
  comp(b,f'Now compare 50 g of {hi.lower()} with 100 g of {lo.lower()}. Which portion supplies more?',max(x,y)/2,min(x,y),hi,lo,f'Halving the portion halves the amount. Compare {fmt(max(x,y)/2)} {U} with {fmt(min(x,y))} {U}.'),
  comp(c,f'Compare a 50–50 mixture of those foods with the same weight of {C.lower()}. Which has more {trait}?',(x+y)/2,z,'The mixture',C,f'Per 100 g, the mix averages {fmt((x+y)/2)} {U}. The third entry lists {fmt(z)} {U}.',bar('Mixture',C,round((x+y)/2,3),z,U)),
  f'In this comparison, {hi.lower()} led by concentration. A portion scales that figure by weight, while an equal mixture takes the mean of both figures.')
# Mineral structure and perception
for a,b,c in triples(parse_rows('pxm',r'It contributes about ([\d.]+)%')):
 A,B,C=map(name,[a,b,c]);debate(a,b,c,'Crystal water',2,f'Water locked in {A}',f'Three crystals look dry. The dot in an ideal formula can hide water. Compare equal 100 g samples of {A}, {B} and {C}.',
 [f'How much formula water is represented in the {A} sample?',f'Which of the first two holds more water by mass?',f'Count {C} too. Which mineral takes first place?'],lambda n:n['_'][0],'g','For {win}, the ideal formula assigns {hi} grams out of 100 to water. A formula records composition even when no droplets are visible.')
for a,b,c in triples(parse_rows('pxm',r'oxygen supplies ([\d.]+)%')):
 A,B,C=map(name,[a,b,c]);debate(a,b,c,'Mineral scales',2,f'What weighs down {A}?','A curator allows you to compare ideal mineral formulas by mass. Look for the largest oxygen contribution in equal samples.',
 [f'What is oxygen’s mass share in {A}?',f'Would {A} or {B} contain more oxygen in a 100 g specimen?',f'Add {C}. Which specimen contains the most oxygen?'],lambda n:n['_'][0],'%','Oxygen accounts for {hi}% of {win} in the ideal formula. Count the atoms and weight them by atomic mass before comparing percentages.')
for a,b in pairs(parse_rows('pxm',r'about ([\d.]+)%\. A single formula unit of .*? contains (\d+) atoms\. (\d+) are oxygen'),lambda a,b:a['_'][0]!=b['_'][0] and a['_'][2]!=b['_'][2]):
 A,B=name(a),name(b);x,t,k=a['_'];y,u,j=b['_']
 c=next(n for n in pick('pxm') if n['tags'][2]=='polymorphs')
 put('Crystal twins',3,f'Counting oxygen in {A}',f'Compare {A} and {B} one formula unit at a time. Then bring equal masses to the scale. Can counting atoms alone predict the result?',
 comp(a,'Which ideal formula contains more oxygen atoms?',k,j,A,B,f'{a["formula"]} contains {k:g} oxygen atoms. {b["formula"]} contains {j:g}.',bar(A,B,k,j,'atoms')),
 comp(b,'Which has the higher oxygen mass percentage?',x,y,A,B,f'{A} contains {x}% oxygen by mass, {B} contains {y}%. Other elements contribute different masses.',bar(A,B,x,y,'%')),
 quiz(c,f'A third card describes {name(c)}. Is its ideal formula enough to tell it apart from its twin?','No, the arrangement matters','Yes, the ratio is unique',c['a']),
 f'The mineral with the higher oxygen mass fraction is {A if x>y else B}. A formula gives counts, atomic weights turn counts into masses, and crystal arrangement can distinguish an otherwise identical pair.')
words=pick('flln',lambda n:n['a'].startswith(('Lancaster participants','On a scale from')))
for n in words:
 m=re.search(r'through (.+?), with an average of ([\d.]+) out of 5\. The next highest score was ([\d.]+) for (.*?)\.',n['a'])
 o=re.search(r'scored ([\d.]+) for (.+?) and ([\d.]+) for (.+?)\.',n['a'])
 if m:n['_']=(m[1],float(m[2]),m[4],float(m[3]))
 if o:n['_']=(o[2],float(o[1]),o[4],float(o[3]))
for a,b,c in triples([n for n in words if n.get('_') and n['_'][1]>n['_'][3]]):
 def word(n):return re.search('“.*?”',n['a'])[0]
 A,B,C=map(word,[a,b,c]);x,y,z=[round(n['_'][1]-n['_'][3],3) for n in [a,b,c]]
 if len({x,y,z})<3:continue
 put('Mind’s eye',1,f'What does {A} feel like?',f'People rated words by the senses they evoke. Which of {A}, {B} and {C} leaned most strongly toward one sense over the runner-up?',
 quiz(a,f'Which sense led the ratings for {A}?',a['_'][0].capitalize(),a['_'][2].capitalize()),
 quiz(b,f'For {B}, which came first?',b['_'][0].capitalize(),b['_'][2].capitalize()),
 comp(c,f'{A} has a gap of {x} and {B} a gap of {y}. For {C}, subtract {c["_"][3]} from {c["_"][1]}. Which wins?',max(x,y),z,A if x>y else B,C,c['a']),
 f'{max([(x,A),(y,B),(z,C)])[1]} had the widest gap at {max(x,y,z)} points. These are averages of people’s associations with a word, not measurements of the object itself.')

# Sport and discrete puzzles
def scores(n):return [(int(a),int(b)) for a,b in re.findall(r'(\d+)–(\d+) vs',n['detail'])]
def game(n):return '   '.join(f'{a}–{b}' for a,b in scores(n))
def goal(n):return sum(x-y for x,y in scores(n))
def shut(n):return sum(y==0 for x,y in scores(n))
def wins(n):return sum(x>y for x,y in scores(n))
for a,b in pairs(pick('rw',lambda n:len(scores(n))>=3),lambda a,b:a['tags'][3]==b['tags'][3] and goal(a)!=goal(b) and wins(a)!=wins(b)):
 A,B=a['tags'][2],b['tags'][2];yr=a['tags'][3]
 third=[n for n in pick('rw') if n['tags'][3]==yr and n not in [a,b] and scores(n) and shut(n)!=max(shut(a),shut(b))]
 if not third:continue
 c=third[0];C=c['tags'][2]
 put('Lost scoreboards',1,f'{yr} · Can {A} beat the numbers?',f'Rebuild a tiny World Cup table. Each team’s score comes first. Ignore shootouts and use every match listed for each side.',
 quiz(a,f'{A} played these scores. {game(a)}. How many wins?',str(wins(a)),str(wins(b)),a['detail']),
 comp(b,f'{B} recorded {game(b)}. Who had a better total goal difference?',goal(a),goal(b),A,B,f'Goals for minus goals against gives {goal(a):+d} for {A} and {goal(b):+d} for {B}.'),
 yn(c,f'{C} posted {game(c)}. Did it keep more clean sheets than either team?',shut(c)>max(shut(a),shut(b)),f'Count matches where the second number is zero. {A} had {shut(a)}, {B} had {shut(b)} and {C} had {shut(c)}.'),
 f'{A if wins(a)>wins(b) else B} won more games. {A if goal(a)>goal(b) else B} led on goal difference. A big winning margin can swing the second measure without adding another win.')
def square(s):return (ord(s[0])-97,int(s[1])-1)
def man(n):
 x,y=square(n['board'][2]);return n['board'][0][y*8+x]
def length(n):
 x,y=square(n['board'][2]);u,v=square(n['board'][3]);return (x-u)**2+(y-v)**2
roles=dict(zip('pnbrqk',['pawn','knight','bishop','rook','queen','king']))
for fam,rows in groups(pick('rc',lambda n:len(name(n))<62 and man(n).lower() in 'nbrqpk' and 'castling' not in n['a']),lambda n:n['tags'][1]).items():
 for a,b in pairs(rows,lambda a,b:man(a).lower()!=man(b).lower() and length(a)!=length(b)):
  c=next((x for x in rows if x not in [a,b] and x['board'][3] not in [a['board'][3],b['board'][3]]),None)
  if not c:continue
  start,end=a['board'][2:];s,t=b['board'][2:];j,k=c['board'][2:]
  put('Chess forensics',2,f'{name(a)} · {start} to {end}',f'Three opening records from {fam} are mixed up. Reconstruct the final moves. Measure straight distances between the centers of squares.',
  quiz(a,f'The piece left {start} for {end}. What stood on {start}?',roles[man(a).lower()].title(),roles[man(b).lower()].title(),a['a'],['board',a['board'][0],start,end]),
  comp(b,f'The next line ends with {s} to {t}. Which move covered more straight-line distance?',length(a),length(b),start+' → '+end,s+' → '+t,f'In square widths, the distances are {nice(math.sqrt(length(a)))} and {nice(math.sqrt(length(b)))}. '+b['a'],['board',b['board'][0],s,t]),
  quiz(c,f'The last record moves from {j} to {k}. Which color moved?', 'White' if man(c).isupper() else 'Black','Black' if man(c).isupper() else 'White',c['a'],['board',c['board'][0],j,k]),
  f'The first piece was a {roles[man(a).lower()]}. All three positions belong to {fam}. The opening family leaves room for different continuations.')
# History
def spaceyear(n):
 m=re.search(r'(?:Selected in |selection in )(\d{4})',n['a'])
 yr=re.findall(r'in (\d{4})',n['a'])
 if m and len(yr)>=2:return int(yr[-1])-int(m[1])
def hours(n):return float(n['formula'].split(' h')[0].replace(',',''))
for a,b in pairs(pick('hwfly',lambda n:spaceyear(n)!=None),lambda a,b:spaceyear(a)!=spaceyear(b) and hours(a)!=hours(b) and a['tags'][1]!=b['tags'][1]):
 A,B=name(a),name(b);x,y=spaceyear(a),spaceyear(b)
 c=next(n for n in pick('hwfly') if n not in [a,b] and n['tags'][2] not in [a['tags'][2],b['tags'][2]] and hours(n)!=max(hours(a),hours(b)))
 put('Flight records',1,f'A ticket to {a["tags"][2]}',f'Match {A} to a subject of study, compare calendar gaps with {B}, then find the longest flight in three logs.',
 quiz(a,f'Which undergraduate field is listed for {A}?',a['tags'][1],b['tags'][1]),
 comp(b,'Who had the larger gap between the selection year and the flight year?',x,y,A,B,f'{A} has a difference of {x} calendar years, {B} has {y}. These are differences between year labels.',bar(A,B,x,y,'years')),
 yn(c,f'Did {name(c)} spend longer on {c["tags"][2]} than either of those flights?',hours(c)>max(hours(a),hours(b)),f'The three flights lasted {hours(a):g}, {hours(b):g} and {hours(c):g} hours, in order.'),
 f'{max([(hours(n),n["tags"][2]) for n in (a,b,c)])[1]} is the longest of the three. A mission duration covers just one flight. Career time in space can span many launches.')
sites=pick('hwun')+pick('gwun')
def ins(n):
 m=re.search(r'date (\d{4}) marks',n['a']);return int(m[1]) if m else None
for a,b in pairs([n for n in sites if ins(n) and len(name(n))<40],lambda a,b:ins(a)!=ins(b) and a['tags'][1]!=b['tags'][1]):
 A,B=name(a),name(b);x,y=ins(a),ins(b);C=a['tags'][1]
 c=next((n for n in sites if n['tags'][1]==C and n not in [a,b] and len(name(n))<46),None)
 if not c:continue
 put('Two dates',1,f'The two dates of {A}',f'The museum label for {A} gives a recent date beside a much older story. Search the World Heritage records for the reason.',
 quiz(a,f'Does {x} identify construction or entry on a list?','Entry on the list','Original construction'),
 comp(b,f'Which property entered the list earlier, {A} or {B}?',y,x,A,B,b['a']),
 quiz(c,f'Which other property shares the country listed for {A}?',name(c),B,f'{A} and {name(c)} are listed under {C}. {B} is under {b["tags"][1]}.'),
 f'The dates of recognition differ by {abs(x-y)} calendar years. That gap cannot tell you which place was built first.')
for a,b,c in triples([n for n in sites if n['a'].startswith('One answer is') and len(name(n))<42]):
 A,B,C=map(name,[a,b,c])
 if len({n['tags'][1] for n in (a,b,c)})<3:continue
 def hid(n):return n['q'].replace('Where does UNESCO discuss','Which entry discusses')
 put('Heritage hunt',1,f'A trail through {a["tags"][1]} and {b["tags"][1]}','The names have slipped off three heritage entries. Match the first two sets of quoted keywords to the corresponding atlas records. Then locate the third.',
 quiz(a,hid(a),A,B),
 quiz(b,hid(b),B,C),
 quiz(c,f'Which country does the list associate with {C}?',c['tags'][1],a['tags'][1],f'{C} appears under {c["tags"][1]}. '+c['a']),
 f'The three stops are {A}, {B} and {C}. Keywords help find candidates, but they can describe more than one place. The listing identifies the property.')
# Perception, language and computing
languages=groups([n for n in pick('blg') if ' · ' in name(n)],lambda n:n['tags'][1])
for group,rows in languages.items():
 lang=lambda n:name(n).split(' · ')[0]
 for a,b,c in triples(rows):
  A,B,C=map(lang,[a,b,c])
  def hint(n):return name(n).split(' · ')[1]
  if len({hint(n) for n in (a,b,c)})<3:continue
  put('Lost in translation',2,f'What {A} can say',f'Three field notes about {group} lost their headings. Match the wording of each observation to a heading from the language atlas.',
  quiz(a,f'Which heading fits this {A} observation? '+a['a'].split('. ')[0]+'.',hint(a),hint(b),a['detail'].split('. ')[0]+'.'),
  quiz(b,f'The next file is {B}. '+b['a'].split('. ')[0]+'. Which heading fits?',hint(b),hint(c),b['detail'].split('. ')[0]+'.'),
  quiz(c,f'Which region appears in the record for {C}?',c['tags'][-1],next(t for t in ['Africa','Eurasia','Australia','North America'] if t!=c['tags'][-1]),f'{C} is indexed under {c["tags"][-1]}. '+c['a']),
  f'{A} illustrates “{hint(a)}”, {B} illustrates “{hint(b)}” and {C} illustrates “{hint(c)}”. These are attested examples. They leave open what other constructions each language permits.')
for a,b,c in triples(pick('ccfmt')):
 A,B,C=[name(n).split(' ')[-1] for n in (a,b,c)]
 def num(n):return int(re.search(r'with (\d+) different entries',n['a'])[1])
 if not all(re.search(r'with (\d+) different entries',n['a']) for n in [a,b,c]) or num(a)==num(b):continue
 if set(a['tags'][1:3]) & set(b['tags'][1:3]):continue
 put('File detectives',2,f'The trouble with {A}',f'A code editor has to label three filenames ending in {A}, {B} and {C}. All it can see is the suffix. Is that enough?',
 quiz(a,f'Which name appears in the catalog sample for {A}?',a['tags'][1],b['tags'][1]),
 comp(b,'Which ending has more possible entries in this snapshot?',num(a),num(b),A,B,b['a'],bar(A,B,num(a),num(b),'entries')),
 yn(c,f'Can the suffix {C} alone uniquely identify one catalog entry?',num(c)==1,c['a']),
 f'Even {A} has {num(a)} entries in the catalog. A classifier can use the contents or project context to resolve ambiguity that filenames leave behind.')
web=[n for n in pick('ccweb') if len(n['a'])<310 and not re.search('deprecated|obsolete|non-standard|experimental',n['a'],re.I)]
def clean(n):
 t=name(n).split(' · ')[-1]
 text=n['a'].split('. ',1)[-1] if n['a'].startswith(t+' is a CSS') else n['a']
 return re.sub(re.escape(t.strip('<>')), '…',text,flags=re.I) if len(t.strip('<>'))>2 else text
for cat,rows in groups(web,lambda n:n['tags'][1]).items():
 for a,b,c in triples(rows):
  A,B,C=[name(n).split(' · ')[-1] for n in (a,b,c)]
  if min(map(len,[A,B,C]))<3 or any(len(clean(n))<22 for n in [a,b,c]):continue
  if len({A,B,C})!=3:continue
  put('Missing web labels',3,f'{A} or {B}?',f'A web reference about {cat} lost three labels. Identify the entries from the remaining descriptions.',
  quiz(a,'Which entry matches? '+clean(a),A,B),
  quiz(b,'Which label belongs here? '+clean(b),B,C),
  quiz(c,'One last label. '+clean(c),C,A),
  f'The missing labels are {A}, {B} and {C}. The last one is an example of a {c["tags"][0]} {c["tags"][2]}. Compare the three definitions before choosing one for a page.')

# Stable release order spreads subjects and keeps each author's original case ID.
levels={'Border clues':'g','Population puzzles':'m','Changing scale':'m','Hidden spreads':'m','Planet shadows':'s','Eccentric orbits':'s','Interstellar mail':'s','Heat detectives':'s','Wobble watch':'s','Star colors':'s','Hidden skies':'s','Sky portraits':'s','Moon rulers':'s','Storm twins':'e','Rapid changes':'e','Still storms':'e','Gallery crates':'a','Optical tricks':'a','Gallery time':'a','Invisible fences':'n','Animal records':'n','Growing up':'n','Animal crowds':'n','Bird silhouettes':'n','Field notes':'n','Kitchen lab':'f','Crystal water':'p','Mineral scales':'p','Crystal twins':'p','Mind’s eye':'f','Lost scoreboards':'r','Chess forensics':'r','Flight records':'h','Two dates':'h','Heritage hunt':'g','Lost in translation':'b','File detectives':'c','Missing web labels':'c'}
rng=random.Random(613)
def starts(steps):
 return [s[0] for s in steps]
def ok(d):
 lv,title,hook,steps,finish=d
 if re.search(r'\b(?:None|NaN|undefined|nan)\b',str(d)):return False
 if len(set(starts(steps)))!=3 or any(len(str(k))>340 or not str(k).strip() for s in steps for k in s[1:5]):return False
 if any(len(str(k))>145 for s in steps for k in s[2:4]):return False
 if any('…' in str(k) for s in steps for k in s[2:4]):return False
 if re.search('bioweapon|pornograph|suicide|tobacco|narcotic|sexually|masturb|rape\\b|porn\\b|genital|cocaine|heroin',str(d),re.I):return False
 return True
# Rank the counterintuitive cases first, then interleave domains.
for cat,v in L.items():
 v[:]=[d for d in v if ok(d)]
 rng.shuffle(v)
 if cat=='Planet shadows':v.sort(key=lambda d:'smaller planet' not in d[4])
 if cat=='Population puzzles':v.sort(key=lambda d:'smaller giant' not in d[1])
 if cat=='Kitchen lab':v.sort(key=lambda d:d[3][0][2]==d[3][1][2])
 if cat in ['Lost scoreboards','Rapid changes','Gallery crates','Bird silhouettes']:v.sort(key=lambda d:d[3][0][2]==d[3][1][2])
 if cat=='Missing web labels':v.sort(key=lambda d:sum(len(s[1]) for s in d[3]))
order=[];seen=collections.Counter();refs={};selected=collections.Counter()
def add(cat,d):
 lv,title,hook,steps,finish=d
 for s in steps:
  for k in [s[0]]+(s[6] if len(s)>6 else []):
   n=db[k];refs[k]=[name(n),n['source'],n['url']];seen[k]+=1
  if len(s)>5 and s[5] and s[5][0]=='board':
   board=s[5]
   assert len(board[1])==64 and man(db[s[0]])!='.'
 order.append([cat,levels[cat],lv,title,hook,steps,finish])
 selected[cat]+=1
assert sum(map(len,L.values()))>=1000
while len(order)<1000:
 cats=[c for c in levels if L[c]]
 rng.shuffle(cats)
 cats.sort(key=lambda k:(selected[k],levels[k]==(order[-1][1] if order else '')))
 for cat in cats:
  d=min(L[cat][:10],key=lambda d:sum(seen[k] for k in starts(d[3])))
  L[cat].remove(d);add(cat,d)
  if len(order)==1000:break
assert len(order)==len(set(t[3] for t in order))==1000
assert all(v[2].startswith('https://') for v in refs.values())
def js(v):return json.dumps(v,ensure_ascii=False,separators=(',',':'),allow_nan=False)
data='// Detour 1.13. Stable indices 12–1011. Rebuild only against atlas 1.5.\nexport const evidence='+js(refs)+'\nexport const files=[\n'+',\n'.join(js(r) for r in order)+'\n]\n'
(root/'casebook.mjs').write_text(data)
print('Cases',len(order),'Sources',len(refs),'Bytes',len(data.encode()),'per topic',dict(selected))

