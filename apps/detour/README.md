# Detour V1

Open the static app in this directory over HTTPS. On a workstation with Python 3, run `python3 -m http.server 8000 --bind 127.0.0.1` here and visit [localhost](http://127.0.0.1:8000). Use HTTPS for a phone deployment so verification, service workers and Web Crypto are available. Serve .mjs as JavaScript. No server API, AI provider or account service is required by the app. A private deployment may have its own access check.

## First trip

1. Open a card and follow a question, or select Map. Tap a neighbor to change focus and the center to read. Zoom out for collections and subjects. Use List links to open a preview.
2. Tap the atlas count to see what is stored, download a subject, pause network access or check for a new edition. Open Search and browse collections to try Learning machines, Paths to orbit or Bird silhouettes.
3. In Library, open the active project's name to start another. On a card, My idea lets you write, link a file or keep a personal revision. Use Connect to preview a typed link to a different project.
4. Save your trail, then try Lead me to… for a path to another idea. The time setting is a target. Longer paths include a warning. A missing pack can be queued.
5. The seven route modes are unlocked during testing. The 120 starter ideas underpin Round trip and Surprise radius. Missing piece uses 38 goals. No hindsight has four historical football finals. Other collections can be explored via Discover, Map, Search and Lead me to….
6. Test restore before relying on local storage. Browser storage can be evicted. Export your projects before clearing site data or changing devices. Export includes public IDs and edition references. Optional encryption uses Web Crypto with PBKDF2 and AES-GCM. Keep the password separately. Only include attachments you have permission to export, up to 5 MB combined. The local working database is not password-protected.

## Published edition 1.5

The starter atlas has 120 public ideas and 36 discovery entry points. The edition catalog points at 73 additional text packs. Altogether there are 12,000 distinct IDs, 3,600 discovery entry points and 36,000 directed choices across 12 subjects. Questions reuse templates within some collections. Counts include 1,053 chess openings with board states and 429 country time series. The atlas is designed for navigation and learning tests. Automated checks and linked evidence do not imply expert sign-off. See [credits and reuse terms](credits.txt) before redistribution.

The app reads the manifest on startup and checks it on foregrounding and every two minutes while visible with downloads allowed. It keeps public content in IndexedDB and private projects in local browser storage. The optional local video feature scores words from authorized captions or a title. No remote transcription, channel scraping or model inference runs. Opening a source or linked video contacts the destination. Serving a pack exposes the requested pack to its host. The Wi-Fi switch pauses downloads if the browser cannot identify its network.

## Validate and extend

Use Node 22 or later. Run `node check.mjs` for the starter pack, `node audit.mjs` for the full graph and pack hashes, and `node pack-test.mjs` for interrupted transfers and offline retrieval.

To get full public records run `node edition-tool.mjs export fresh.jsonl`. This writes to a new file. To append reviewed material run `node edition-tool.mjs append checked.jsonl` in a clean working copy. A line must supply an unused lowercase permanent id with a subject prefix, a unique title, q, a, detail, source, an HTTPS url, group, tags, a discovery boolean, three distinct links, bridge equal to the last link and a reason in why. Link into the existing graph. Check the evidence and attribution separately before publication. Run all checks again and inspect the new edition in a staging copy. Publish all new packs and the catalog before edition.json or deploy the directory atomically. Retain the old pack files while clients update. The append command never publishes or rewrites private content.

## Release boundaries

English test build. The age presets adjust defaults and provide selected word guides. The expanded material still needs age-specific editorial review. The runtime holds an update that would drop an ID until an explicit migration is available. App payments, native packages, cross-device synchronization, optional language models and a human return-use study are outside this build. The two dated product proposals and recordings from the V0 branch are retained for context.

