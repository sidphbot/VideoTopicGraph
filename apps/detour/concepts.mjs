const mint='#bcf7ae',gold='#ffb18a',ice='#a6deff'
const line=(d,c=mint,w=5)=>`<path d="${d}" fill="none" stroke="${c}" stroke-linecap="round" stroke-linejoin="round" stroke-width="${w}"/>`
const circle=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const mid=(x,y,s,size=24,c='#fff')=>text(x,y,s,size,c,'middle')
const curve=(x,y,w,h,fn,c=mint)=>line(Array.from({length:101},(_,i)=>(i?'L':'M')+(x+w*i/100).toFixed(2)+' '+(y-h*fn(i/100)).toFixed(2)).join(' '),c,5)
export function concept(n){
 const id=n.id,row=specials[id]||(id.length===2&&rows[id[0]]?.[+id[1]])
 if(!row)return
 const [a,b,c,detail,formula]=row.split('|')
 let art='',label='Concept map',xs=[135,360,585]
 const wave=['p0','p1','p2','p3','p5','p6','p8','p9','a1','a4','a5','a6','a9','b2','s2']
 if(wave.includes(id)){
 const k=wave.indexOf(id),v=[1,4,3,6,1,2,2,5,3,4,4,2,3,4,1][k],fn=t=>Math.sin(t*v*2*Math.PI),fn2=t=>Math.sin(t*(id==='a9'?1+6*t:id==='p3'||id==='p1'?v*(1.4-t*.6):id==='a6'?4:v)*2*Math.PI)
 art=line('M45 99H675','#5a9392',2)+curve(45,99,630,58,t=>id==='a4'?fn(t)*Math.exp(-2*t):['a1','b2','p6'].includes(id)?.68*fn(t)+.32*Math.sin(2.5*v*t*2*Math.PI):fn2(t),mint)
 if(['a5','a6','p6'].includes(id))art+=curve(45,99,630,30,fn,gold)
 label='Illustrative waveform'
 }else if(['cmlrelu','cmlsigmoid','cmlbias','cmllinear','cmlstep','cmlrate','cmloverfit','s6','r4','g3'].includes(id)){
 const fn=({cmlrelu:t=>Math.max(0,2*t-1),cmlsigmoid:t=>1/(1+Math.exp(6-12*t)),cmlbias:t=>t*.65+.25,cmllinear:t=>t*.57+.38,cmlstep:t=>(2*t-1)**2,cmlrate:t=>(2*t-1)**2,cmloverfit:t=>.7*(1-t)+.1,s6:t=>.91-.63*Math.max(0,Math.min(1,2.4-10*Math.abs(t-.5))),r4:t=>t*t,g3:t=>Math.cos(Math.PI*t/2)})[id]
 art=line('M60 29V175H665','#719990',3)+curve(60,171,595,132,fn)
 if(id==='cmloverfit')art+=curve(60,171,595,132,t=>.5+.45*(2*t-1)**2,gold)
 if(['cmlrelu','cmlsigmoid'].includes(id))art+=line('M357 30V180','#699d8d',2)+mid(357,200,'0',18)
 label='Shape of the relationship · schematic'
 }else if(id==='a2'){
 for(let i=0;i<2;i++)art+=`<rect x="${65+315*i}" y="25" width="270" height="160" fill="${i?'#ddd':'#333'}"/><rect x="${156+315*i}" y="61" width="88" height="88" fill="#888"/>`
 label='Identical gray squares'
 }else if(['r7','r1','c3','c1','cmlhidden','cmlattention','cmlembedding'].includes(id)){
 let nodes=id[0]==='r'?[1,2,1]:id==='cmlhidden'?[3,4,2]:id==='cmlattention'?[2,1,1]:[2,3,2]
 const pts=nodes.map((k,i)=>Array.from({length:k},(_,j)=>[xs[i],108+(j-(k-1)/2)*43]))
 for(let i=0;i<2;i++)for(let p of pts[i])for(let q of pts[i+1])art+=line('M'+p.join(' ')+'L'+q.join(' '),'#8fae8e',2.5)
 if(id[0]==='r')art+=line('M135 108H585M360 86V130',ice,2)
 for(let p of pts.flat())art+=circle(...p,13,mint)
 label=id[0]==='r'?'Worked shape · four people, six pairs':'Connection diagram'
 }else{
 const joined=!['a8','n9','g4','f2','f7','c8','b2','m6','h5','p6','h6'].includes(id)
 art=line(joined?'M185 103H305l-12 -12m12 12-12 12M410 103H530l-12 -12m12 12-12 12':'M185 103H305M410 103H530','#88b8ab',4)
 for(let i=0;i<3;i++){
 const x=xs[i],color=[gold,mint,ice][i]
 art+=circle(x,103,49,'#246462')+circle(x,103,41,color)+mid(x,114,String(i+1),32,'#122e30')
 }
 }
 art+=[a,b,c].map((s,i)=>mid(xs[i],233,s,s.length>14?21:24,[gold,mint,ice][i])).join('')
 return [draw(n.title,label,art,[a,b,c].join(' · ')),{title:formula?'Worked example':'A closer look',text:detail,formula}]
}
import {draw,text} from './visuals.mjs'
const rows={
 "s": [
  "Mars dust|Blue halo|Rust sky|Block the solar disk in the photograph. The blue region occupies only a small fraction of the sky.",
  "Daylight|Sunlit Moon|Contrast|Compare a pale disk on a bright and dark background. Its contrast changes even at fixed brightness.",
  "Approach|Blue shift|Recession|Repeated shifts of one spectral line reveal a period. Their size gives a clue to speed along the line of sight.",
  "Hot source|Cool gas|Dark lines|Matching multiple gaps in the spectrum is a stronger clue to an element than one gap alone.",
  "Scene|Filters|Camera|Each exposure can measure a different band. A color composite assigns visible colors to these measurements.",
  "Sun drops|Dust still lit|Fading glow|High dust can still intercept sunlight when the ground beneath it is dark.",
  "Full disk|Transit|Light returns|A planet with one tenth the star’s radius blocks about 1% of its light for a uniformly bright disk and full overlap.|Depth ≈ (planet radius / star radius)²",
  "Sunlight|Lunar orbit|Lit fraction|Follow one point on the Moon for a whole orbit. Sunrise and sunset move across the near side.",
  "Sun|Earth|Moon|From the Moon during a thin crescent here, Earth looks nearly full.",
  "Low Sun|Long path|Red horizon|Compare the slanted path through the atmosphere with the shorter path at noon."
 ],
 "p": [
  "Long waves|Doorway|Wide spread|A 100 Hz tone in room-temperature air has a wavelength of about 3.4 m, several doorway widths.|λ = v / f ≈ 340 / 100 m",
  "Approach|Pass|Recede|Mark the arrival times of successive crests. A shorter interval gives a higher pitch.|Frequency = 1 / interval",
  "Two slits|Path gap|Bright fringe|A difference of one whole wavelength still aligns crest with crest for coherent, in-phase sources.|Bright fringe · Δpath = mλ",
  "Short spacing|High pitch|Low pitch|Changing the interval between arrivals from 10 to 5 milliseconds doubles the frequency.|1 / 0.005 s = 200 Hz",
  "Motion|Sight line|Projection|At 60° from the line of sight the projected speed is half the total.|vᵣ = v cos θ",
  "Low pitch|Long wave|Spreading|Halving the frequency at fixed wave speed doubles the wavelength.|λ = v / f",
  "Wave A|Wave B|Sum|Two upward displacements of 2 cm each make 4 cm where the peaks meet in a linear medium.|y = y₁ + y₂",
  "Light|Detector|Count|A shorter exposure collects fewer photons on average. Random variation then becomes larger relative to the signal.|Energy per photon = hf",
  "Crest|One cycle|Next crest|Measure between adjacent troughs instead. The distances agree on a regular wave.|v = fλ",
  "Wavefront|Narrow slit|Broad pattern|Doubling the slit width draws the first dark bands toward the center in the far field.|First minimum · sin θ = λ / width"
 ],
 "e": [
  "Wind across|Radar beam|Zero radial|A second radar at a different angle could detect the motion missed by the first.",
  "Molten rock|Cooling|Magnetization|Similar directions across samples help distinguish a regional pattern from one disturbed rock.",
  "Flash|Sound travels|Thunder|At 340 m/s, a three-second lag corresponds to roughly a kilometer.|3 s × 340 m/s = 1,020 m",
  "Old polarity|Reversal|New polarity|Wider magnetic stripes can mark longer intervals, faster spreading or both.",
  "One plate|Ridge|Other plate|If each side moves away at 2 cm a year, two points that began together separate by 4 cm a year.|2 + 2 = 4 cm/year",
  "Hot channel|Expansion|Pressure pulse|Follow the disturbance into nearby air. Farther away the pulse arrives as sound.",
  "Radio pulse|Droplets|Return signal|A few large drops can contribute disproportionately to the returned power.",
  "Near segment|Far segment|Rolling sound|Two points that differ in distance by 680 m can send sounds that arrive two seconds apart.|680 m / 340 m/s = 2 s",
  "Sunlight|Air molecules|Blue sky|Looking sideways from the Sun selects light scattered into the line of sight.",
  "Radar beam|Dry air|Ground|Trace a falling drop from the height sampled by radar to a rain gauge below it."
 ],
 "c": [
  "Pixels|Candidates|Face boxes|A missed face and an extra box elsewhere could cancel out in a simple count. Compare their locations too.",
  "Start|Junctions|Destination|With nonnegative costs, extending a partial path cannot lower its accumulated cost.",
  "Training set|Shortcut|New setting|Change the background while keeping the main object fixed. A sharp change in prediction suggests a shortcut.",
  "Junction A|Road|Junction B|Add an arrow in the reverse direction for a two-way road. This changes reachability even at fixed distance.",
  "First leg|Second leg|Travel time|A two-leg route of 4 and 5 minutes beats a direct connection costing 12 minutes.|4 + 5 = 9 min · 3 min saved",
  "Past travel|Traffic|Forecast|Compare forecasts at the same hour on several days. Large errors around events may disappear in a daily average.",
  "Face box|Eye positions|Tilt|An upright rectangle can lose the tilt still visible in the line between two eye landmarks.",
  "Score 0.72|Cutoff 0.80|Hidden box|Lowering the cutoff to 0.70 would admit this candidate. Its true identity remains a separate question.|Keep if score ≥ cutoff",
  "Clue A|Clue B|Decision|Counting two clues separately can exaggerate confidence if they reflect the same observation.",
  "Example|Label|Prediction|Hold back examples from a different session. Nearly identical frames in training and testing can inflate performance."
 ],
 "b": [
  "Many voices|Familiar cue|Attention|Picking out a familiar name gives little evidence about how much of the earlier conversation you processed.",
  "Familiar face|Identity|Name|Imagine knowing where you met someone and what you discussed, yet being unable to recall their name.",
  "Voice|Air and bone|Inner ear|A microphone mainly captures sound through air. Your own head also conducts vibrations when you speak.",
  "Eardrum|Tiny bones|Inner ear|Follow the vibration across the three small bones as energy transfers from air to fluid.",
  "Other cues|Chosen task|Report|Compare watching a busy scene freely with counting one person’s movements. Which details survive?",
  "Question|Memory cue|Answer|Name the people in a photograph before looking at a list. A list changes the cues available.",
  "Vibration|Hair bundles|Nerve signals|A bundle bends as structures move relative to one another. The direction of bending matters.",
  "Base|Cochlea|Apex|Imagine a strip that changes gradually in stiffness. Different frequencies peak at different positions.",
  "Head turn|Fluid motion|Balance|Fluid initially lags behind the turning canal. This relative motion helps signal a change in rotation.",
  "Light|Master clock|Daily rhythms|Consider how dawn shifts across the seasons. A daily cue can realign an internal cycle with the outside world."
 ],
 "n": [
  "Visual scene|Skin muscles|Pattern|A pigment sac spreads as muscles pull on it. Compare many tiny patches with one broad stripe.",
  "Foot bends|Tension|Grip|Sketch a string behind a hinged joint. Bending the joint can pull the string and curl the toes.",
  "East|West|Night reset|Compare the angle of a young sunflower at sunrise and sunset for several days.",
  "Light|Thin layers|Color|Changing layer spacing can change which wavelengths reinforce each other.",
  "Contrast|Recognition|Avoidance|A predator can learn from an unpleasant encounter. Other species can copy a recognizable signal.",
  "Light cue|Inner clock|Movement|Continued daily movement under constant light would suggest a timing mechanism inside the plant.",
  "East-facing|Early warmth|Visitors|An afternoon-only count could miss the effect of morning warmth on visits.",
  "Pulse|Object|Echo|An echo returning after 0.02 seconds has traveled roughly 6.8 m. The object is halfway along that round trip.|340 × 0.02 / 2 ≈ 3.4 m",
  "Water in|Jet backward|Body forward|Follow both the water and animal. Their changes in momentum point in opposite directions.",
  "Left display|Squid|Right display|A camera on just one side could miss the simultaneous display facing the other way."
 ],
 "f": [
  "Menthol|Cold receptor|Cooling|Temperature and sensation are different measurements. Menthol can change one while the other stays almost fixed.",
  "Cells break|Irritant|Tears|Breaking cells brings chemicals together. A reaction product can travel from the cut surface through the air.",
  "Taste|Aroma|Flavor|Imagine two equally sweet candies with different fruit aromas. Which cue identifies the fruit?",
  "Capsaicin|Heat sensor|Burning|Two dishes at equal temperature can feel different because chemical sensitivity contributes to perceived heat.",
  "Dissolved food|Receptors|Signals|A visible bump and a taste bud differ in scale. Some bumps contain several buds, each containing several cells.",
  "Odor molecule|Activity|Perception|Imagine three receptor types responding weakly, strongly and weakly. Another molecule can produce a different pattern.",
  "One region|Many tastes|Sensitivity|Sensitivity differences between regions can coexist with several taste qualities detected in each.",
  "Glutamate|Taste pathway|Savory quality|Separate the savory quality of broth from saltiness and aroma. These dimensions can vary independently.",
  "Chemical cue|Sensory nerve|Tingle or burn|Compare a mint with a chili. Cooling and burning add dimensions beyond the familiar basic tastes.",
  "Bite|Heard crunch|Crispness|In a controlled comparison, keep the food fixed and vary the sound reaching the listener."
 ],
 "a": [
  "Same joke|Laughter|Rating|Compare spontaneous and posed laughs at the same volume to separate the type of laugh from the addition of sound.",
  "Same pitch|Overtones|Instrument|Listen for the start of the note as well as the strengths of the higher frequencies.",
  "Dark surround|Same gray|Light surround|The two central squares have identical fill values. Cover the surrounds to compare them in isolation.",
  "Light|Cone cells|Color match|A single wavelength and a blend can cause similar patterns of cone activity.",
  "Attack|Sustain|Decay|A plucked string starts abruptly and fades. A bow can keep supplying energy after the attack.",
  "Amplitude|Intensity|Loudness|For a traveling wave in the same medium, doubling pressure amplitude quadruples intensity. Loudness also depends on frequency.|Intensity ratio = (2 / 1)² = 4",
  "First note|Ratio|Second note|Double both frequencies of a pair and the ratio stays fixed.|440 / 220 = 880 / 440 = 2",
  "Gray patch|Correction|Appearance|Choosing a different reference changes how the entire scene is rendered, even with the same sensor readings.",
  "Spectrum A|Cones|Spectrum B|Two samples that look alike under one lamp can look different under another.",
  "Recording|Time windows|Spectrogram|A rising call leaves an upward trace on a spectrogram. A sustained pure tone leaves a horizontal band."
 ],
 "h": [
  "Track layer|Sample|Age estimate|Agreement between different materials helps test whether a sample represents the time of the footprint.",
  "One decree|Three scripts|Comparison|Names and repeated phrases provide landmarks for alignment across the inscriptions.",
  "Known fix|Course|Estimate|Wind and currents shift the path. A fresh observation of a celestial body can help constrain the estimate.",
  "Old reservoir|Water plant|Apparent age|Compare an aquatic plant with a land plant from the same layer to look for an age offset.",
  "Sunlight|Burial|Stored energy|For a given accumulated dose, doubling the dose rate halves the estimated burial time.|Time ≈ stored dose / dose rate",
  "Name A|Lion sign|Name B|A proposed sound becomes more convincing if it predicts other names correctly.",
  "Greek letters|Extra signs|Coptic|Additional signs can preserve sound distinctions that borrowed letters would otherwise miss.",
  "Known point|Speed|Expected fix|An error of one knot over six hours gives six nautical miles of error along a steady course.|1 knot × 6 hours = 6 nautical miles",
  "Aim off|Find latitude|Turn|The deliberate offset needs to exceed the error in the approach for the direction of the turn to be reliable.",
  "Weight drops|Tallow|Sample|Two sites of equal depth may have different bottoms. Combining these clues distinguishes more locations."
 ],
 "g": [
  "Producer|River route|Market|For heavy cargo a water route could be cheaper than a shorter path over land.",
  "Monday|Date line|Tuesday|Two travelers at the same instant can write different dates on either side of the boundary.",
  "Equator|Latitude 60°|Scale × 2|On a spherical Mercator map at 60°, local lengths double and areas quadruple relative to the equator.|Scale = 1 / cos(latitude)",
  "Equator|Latitude 60°|Pole|One degree along the equator spans about 111 km. At 60° the parallel has half the circumference.|111 km × cos(60°) ≈ 55.5 km",
  "Latitude|Longitude|Intersection|A parallel and a meridian intersect at one point away from the poles.",
  "West|Greenwich|East|Changing the reference meridian shifts all longitude labels together while the distances stay fixed.",
  "Island group|Date line|Shared day|Moving a calendar boundary can keep nearby communities on the same working day.",
  "Globe|Projection|Equal areas|Imagine two patches of equal area on the globe. Their outlines can stretch in different directions on a flat map.",
  "Fixed bearing|Meridians|Rhumb line|The route crosses meridians at a constant angle. Its straight line on Mercator can differ from the shortest path.",
  "Inland town|Rail junction|Coast|A new link changes the cost of moving freight even when physical distances stay fixed."
 ],
 "r": [
  "Speed|Spin|Side force|Reverse the spin while keeping the initial direction fixed. In the usual Magnus regime, the deflection should reverse.",
  "23 people|253 pairs|Match|Each pair has a small chance of matching. With uniform independent birthdays the combined probability exceeds half.|P(match) = 1 − (365 × 364 × … × 343) / 365²³",
  "Pick a door|Host reveals|Switch|With a knowledgeable host who always reveals a losing door and offers a switch, switching wins when the initial pick was wrong.|P(switch wins) = 2/3",
  "First roll|Next roll|One in six|Fix the first of two fair independent dice. Six equally likely outcomes remain.|P(second is 6 given first is 6) = 1/6",
  "Speed × 2|Same model|Drag × 4|Compare speeds of 10 and 20 m/s at fixed air density, area and drag coefficient.|Force ratio = (20 / 10)² = 4",
  "Travel|Spin axis|Lift|Draw gravity down and lift perpendicular to velocity through the air. Add their arrows to compare directions.",
  "Seams|Airflow|Drag|Changing the orientation of a seam changes where along the surface it meets the airflow.",
  "23 people|22 partners|253 pairs|Start with four people. Twelve directed greetings reduce to six distinct pairs.|Pairs = n(n − 1) / 2",
  "No matches|All outcomes|Some match|Six of 36 equally likely outcomes are doubles for two fair dice. The remaining 30 have different values.|P(different) = 1 − 6/36 = 5/6",
  "2 red, 1 blue|Remove red|One of each|Putting the red marble back restores the two-in-three chance. Keeping it changes both the numerator and denominator.|P(red again given red kept out) = 1/2"
 ],
 "m": [
  "Low fares|Tickets sold|Next price|A low fare limited to five seats can disappear after five sales even when many seats are empty.",
  "Clock time|Reported time|Difference|A 12-minute report for a 9-minute wait exceeds the actual duration by a third.|(12 − 9) / 9 ≈ 33%",
  "Two offers|Third option|Preference|A third drink almost as expensive as the large one but smaller makes one comparison especially easy.",
  "Free hour|Alternative|Value lost|Rank the alternatives first. Adding their values together would count the same hour repeatedly.",
  "Extra task|Work forgone|Relative cost|Giving up two edits per chart is a lower opportunity cost than giving up three edits per chart.",
  "Station A|Shared work|Station B|Two stations take four and six minutes. The slower station limits steady output unless tasks can move between them.",
  "Price|Features|Trade-off|Set a maximum price before looking at a third offer. Does the budget change the appeal of an extra feature?",
  "Actual wait|Rounding|Cluster at five|Waits of 8 to 12 minutes can all be reported as ten when rounding to the nearest five.",
  "Same wait|Shelter|Perception|Compare passengers with similar measured waits before considering their surroundings.",
  "Preferred time|Price rises|Alternative|A traveler with a fixed appointment may value the same time slot more than a flexible traveler."
 ]
}
const specials={
 "awhowcharcoal": "Wood|Particles|Dark trace|Lifting loose particles with a soft eraser can bring back highlights.",
 "awhowetching": "Recessed line|Trapped ink|Paper|Ink stays in the lines after the plate is wiped. Compare this with a relief block.",
 "awhowgraphite": "Layers|Flakes|Pencil mark|Compare the shine of a dense graphite patch with a soft charcoal shadow at a shallow viewing angle.",
 "awhowink": "Liquid ink|Paper fibers|Edge|Absorbent fibers can spread ink beyond the width of the pen tip.",
 "awhowlitho": "Greasy image|Damp surface|Ink transfer|Areas can share the same height and still take up ink differently.",
 "awhowpastel": "Pigment|Texture|Color layer|Gaps between pigment grains can leave the color of the paper visible.",
 "awhowscreenprint": "Mesh|Ink passes|Printed shape|A second screen can add another color in a registered position.",
 "awhowwatercolour": "Pigment|White paper|Reflection|Thin transparent layers can build color while leaving reserved white areas bright.",
 "awhowwoodcut": "Raised wood|Ink on top|Impression|A raised letter prints in reverse. Imagine turning the design over before placing the lettering.",
 "cmlaccuracy": "99 easy cases|Rare case|Zero hits|Compare accuracy separately for each group. Here the average treats each class equally.|Balanced accuracy = (1 + 0) / 2 = 50%",
 "cmlattention": "Token A|Token B|Weighted mix|A toy head attends to two scalar values. The weights sum to one.|0.75 × 2 + 0.25 × 6 = 3",
 "cmlbias": "Zero input|Offset +2|Output 2|Changing the bias shifts the line vertically at a fixed slope.|y = 4x + 2",
 "cmlembedding": "Point A|Separation|Point B|Example points (1, 2) and (4, 6) differ by three and four coordinate units.|Euclidean distance = √(3² + 4²) = 5",
 "cmlhidden": "Three inputs|Four hidden|Two outputs|Full connectivity gives twelve weights on the first step and eight on the second. Six offsets bring the total to 26.|3 × 4 + 4 × 2 + 4 + 2 = 26",
 "cmllinear": "Input x|2x + 1|6x + 7|Substitute x = 2. The first stage yields 5 and the second yields 19.|6 × 2 + 7 = 19",
 "cmlloss": "Error 1|Error 10|Squared loss|Squaring changes the relative weight of the larger error from ten times to one hundred times.|MAE = (1 + 10) / 2 = 5.5",
 "cmloverfit": "Training|Validation|Wider gap|Suppose training error falls from 8% to 2% while validation error rises from 10% to 14%.|Final gap = 14 − 2 = 12 percentage points",
 "cmlprecision": "10 alerts|8 correct|2 false alarms|Among alerts, the share of false alarms complements precision.|2 / 10 = 20%",
 "cmlrate": "Start +1|Next −1.2|Then +1.44|This oversized step changes sign and increases the distance from zero repeatedly.|xₜ₊₁ = −1.2 xₜ",
 "cmlrecall": "20 real cases|8 detected|12 missed|Using actual cases as the denominator makes the missed share the complement of recall.|Miss rate = 12 / 20 = 60%",
 "cmlrelu": "Input −2|ReLU|Output 0|A positive input of 3 passes through unchanged. The change in slope at zero creates a kink.|ReLU(3) = 3",
 "cmlsigmoid": "Score −2|Score 0|Score +2|At zero the exponential term is one, so the denominator is two. Opposite inputs give complementary outputs.|σ(−2) ≈ 0.119 · σ(0) = 0.5 · σ(2) ≈ 0.881",
 "cmlstep": "Start 3|Gradient 6|Next 2.4|Evaluate the quadratic before and after the step. This step moves downhill.|3² − 2.4² = 3.24"
}
