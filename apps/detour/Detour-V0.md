# Detour V0 · Mobile prototype and launch brief

VideoTopicGraph  /  31 December 2026

[Prototype branch](https://github.com/sidphbot/VideoTopicGraph/tree/prototype/detour-atlas-v0/apps/detour)

## Where does a blue sunset lead?

Detour turns a spare minute into a trail of questions. Read one answer, choose one of three connections, then zoom out to see where you went.

### Product promise

Find a surprising fact, check the source and decide which question deserves the next minute. Start in astronomy and end up thinking about photography.

### What is live

120 connected ideas across 12 subjects. The 36 discoveries are entry points within that set. Every idea offers three next questions. All three Pro modes are open for testing.

### Audience

Start with curious people looking for a short break. Test the same question with learners, professionals and older readers.

Serve this directory over HTTP on a development machine. Use HTTPS for phone caching. The hosted preview is owner-only.

## From a fact to a map

A card answers the question immediately. The map lets a curious reader explore the relationships behind it. Use this sequence for a one-minute product demo.

### 1   Begin with Mars

Open the first discovery. Read the short answer about dust and blue light. Tap Source to see the NASA reference and the review status. Go deeper adds a second explanation.

### 2   Take a detour

Tap View map. Mars sits in the middle. Tap White balance on Mars in orange. The camera question becomes the center. Tap the center to read it and choose the checker-shadow question.

### 3   Change the scale

Use minus to see ten ideas in the current subject, then again for all twelve subjects. Tap a subject and an idea to zoom in. The list below the map includes additional incoming connections.

### 4   Keep a thought

Bookmark a card. My idea saves a note or marks the idea familiar. Open Library to revisit saved ideas, notes, a reading trail or familiarity marks. Export library creates a JSON copy.

> Suggested invitation    “Try to get from a blue sunset to a question about your own eyes. Which turn would you take?”  Let the reader choose without prompting.

## How much surprise feels right?

Everyone can edit the mix. Ask a reader to pick a starting point, change one setting and see if they can explain the next suggestion.

### A starting point, freely chosen

Open to anything starts broad. Kids and teens get playful or technical topics with save-based learning disabled and history initially off. Learners can start with STEM. Professionals get a broad mix.

### Depth and comfort

Later life and 80+ start with larger text. Quiet curiosity favors mind, senses, nature, history and arts. Quick, Guided and In depth change presentation for any reader. These are presets on the same text.

### How Surprise me works

Close aims for 7 favorite, 2 related and 1 wild card per ten. Balanced uses 5 / 3 / 2. Roam uses 2 / 3 / 5. Available unseen cards take priority. Random shuffles eligible cards. Muting applies to Surprise.

### Let the reader steer

Save-based learning is opt-in. Two qualifying saves can add a topic. Why this? shows the reason. A swipe left requests another card. Following a link always opens that exact question.

> Keep preferences free. Reset settings, forget learned interests or clear the trail from Preferences. Explicit bookmarks remain available when reading history is off.

## Three ways to follow the same idea

All three modes are unlocked. Both 35-second films use mobile browser captures, narration and selectable English captions.

### Hidden connection

Six sets. Guess what links a siren, a planet and rain. Reveal the Doppler shift and inspect the evidence.

### Change one thing

Six experiments. Rotate the direction of the rain. The radial speed falls to zero while the actual speed stays fixed.

### Missing piece

Choose up to six of 38 supported goals. Change what is familiar and the shared prerequisite updates.

[Detour-Walkthrough.mp4](Detour-Walkthrough.mp4) — A discovery, the map and preferences

[Detour-Pro.mp4](Detour-Pro.mp4) — A puzzle, a prediction and a learning goal

DemoForge is the short name for the tech-demo-auto-recorder workflow. The videos use real mobile browser captures with edited timing and touch indicators.

## What we can promise today

Use the pilot to test a specific behavior. Once someone has their answer, will they choose to follow a connection and find their way back?

### Suggested listing

“One question, three ways forward. Discover why sunsets can look blue on Mars, follow the light into a camera, then see the path on a map.” Use “Try a detour” as the call to action.

### Evidence standard

Each of the 120 entries includes a reference and an AI source check. The set has 67 distinct source URLs, including page anchors. Thirteen entries include math. No human expert has signed off. Avoid claims of expert approval or proven learning gains.

### Local behavior

The app uses local rules and browser storage. There is no inference service or analytics SDK. The private host handles access. Source sites require a connection. Initial HTTPS loads attempt to cache the text and artwork. Storage may be cleared or evicted.

### Scope boundary

V0 has one local library and JSON export. Defer graph creation, restore, cloud sync, custom media, video ingestion and a store launch. The child and teen choices configure reading preferences. They do not certify age suitability or enforce parental controls.

### Pilot design

Recruit 20 people for seven days with appropriate permissions. Alternate the order of ordinary trails and Pro routes. Ask for voluntary counts of returns and whether they can describe a connection the next day. Keep private topics and notes out of reports.

> Decision rule    Look for 6 of 20 participants to reuse a filter on another day and two useful results for 80% of attempted settings. Both are proposed targets. V0 provides no usage results.

## The 36 opening questions

Select a question to open its supporting reference. The other 84 ideas deepen or connect these starting points. The subject labels match the app.

### Astronomy

- [Why can a sunset look blue on Mars?](https://science.nasa.gov/solar-system/planets/mars/what-does-a-sunrise-sunset-look-like-on-mars/)
- [How can the Moon be out in the daytime?](https://science.nasa.gov/image-article/apod-2025-april-12-moon-near-the-edge/)
- [How could a star give away a planet we cannot see?](https://science.nasa.gov/solar-system/skywatching/night-sky-network/may2025-night-sky-notes/)

### Physics

- [Why can you hear someone around a corner?](https://msl.cs.uiuc.edu/vr/vrbook.pdf#page=165)
- [Why does a siren sound lower as it passes?](https://science.nasa.gov/universe/exoplanets/whats-out-there-the-exoplanet-sky-so-far/)
- [If you send one photon at a time through two slits, what builds up on the screen?](https://www.animations.physics.unsw.edu.au/jw/light/youngs-experiment-single-photons.html)

### Earth

- [Can rain move fast while weather radar reads zero radial speed?](https://www.weather.gov/media/tbw/workouts/2022jan25_ww_radarSatellite.pdf#page=21)
- [How do rocks preserve a record of Earth’s magnetic field?](https://pubs.usgs.gov/cp/41/report.pdf#page=11)
- [Why do we see a flash of lightning before we hear thunder?](https://www.weather.gov/safety/lightning-science-thunder)

### Computing

- [How does a camera find a face in a crowd?](https://ai.google.dev/edge/mediapipe/solutions/vision/face_detector)
- [How does a maps app decide which road is fastest?](https://blog.google/products-and-platforms/products/maps/google-maps-101-how-ai-helps-predict-traffic-and-determine-routes/)
- [Can a neural network get the answer right for the wrong reason?](https://arxiv.org/abs/1811.12231)

### Mind

- [Why do I hear my name in a noisy room?](https://pubmed.ncbi.nlm.nih.gov/32833466/)
- [How do researchers test whether we recognize faces better than names?](https://pubmed.ncbi.nlm.nih.gov/30369295/)
- [Why does my recorded voice sound like someone else?](https://www.u-tokyo.ac.jp/focus/en/features/z1304_00237.html)

### Nature

- [How does an octopus change its appearance?](https://ocean.si.edu/ocean-life/invertebrates/how-octopuses-and-squids-change-color)
- [How do birds sleep on a branch without falling?](https://pubmed.ncbi.nlm.nih.gov/22539208/)
- [How does a sunflower keep track of the Sun?](https://www.ucdavis.edu/news/sunflowers-move-clock)

## The 36 opening questions

Select a question to open its supporting reference. The other 84 ideas deepen or connect these starting points. The subject labels match the app.

### Senses

- [Why does mint feel cold?](https://www.ncbi.nlm.nih.gov/books/NBK5238/)
- [Why do onions make you cry?](https://news.wisc.edu/curiosities-why-do-onions-make-us-cry-when-we-cut-them/)
- [Why does a blocked nose make food taste different?](https://www.nidcd.nih.gov/health/taste-disorders)

### Arts

- [Can recorded laughter change how funny a joke seems?](https://www.ucl.ac.uk/news/2019/jul/canned-laughter-works-finds-ucl-led-study-dad-jokes)
- [Why does the same note sound different on a flute and a piano?](https://openstax.org/books/college-physics-ap-courses/pages/17-6-hearing)
- [How can two gray squares be identical and look different?](https://redwood.berkeley.edu/wp-content/uploads/2024/08/prob-models.pdf)

### History

- [How can researchers estimate the age of a footprint in sediment?](https://www.usgs.gov/publications/independent-age-estimates-resolve-controversy-ancient-human-footprints-white-sands)
- [How can anyone read a language that nobody speaks?](https://www.britishmuseum.org/sites/default/files/2022-10/Hieroglyphs_unlocking_ancient_Egypt_large_print_guide_The_British_Museum.pdf)
- [How could sailors find their position before GPS?](https://www.rmg.co.uk/stories/maritime-history/traditional-ways-determine-ships-position)

### Geography

- [Why do so many cities sit on rivers?](https://www.usgs.gov/educational-resources/rates-trends-causes-and-consequences-urban-land-use-change-united-states)
- [Why can you cross a border and go back a day?](https://oceanservice.noaa.gov/facts/international-date-line.html)
- [Why do Greenland and Africa look so similar in size on some maps?](https://sciencedemonstrations.fas.harvard.edu/presentations/mercator-projection)

### Puzzles

- [Why does a spinning football curve?](https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/lift-of-a-soccer-ball/)
- [How many people does it take to make a shared birthday likely?](https://math.hmc.edu/funfacts/birthday-problem/)
- [Should you switch doors if the host reveals a goat?](https://discovery.cs.illinois.edu/guides/Classic-Problems/Monty-Hall-Problem-Interactive-Game-and-Solution/)

### Society

- [Why can two people pay different fares for the same flight?](https://newsroom.haas.berkeley.edu/research/why-the-hunt-for-the-cheapest-plane-ticket-is-a-waste-of-your-time/)
- [How do researchers measure perceived waiting time?](https://www.cts.umn.edu/news-pubs/news/2015/january/transit)
- [Can adding a third option change which price people choose?](https://people.duke.edu/~jch8/bio/Papers/HuberPaynePutoJMR%202014.pdf)

