# Detour

A mobile-first experiment for VideoTopicGraph. Start with one question, watch a short, then pick one of three questions or swipe vertically. Explore supports topic filters, search and two guided trails. My trail records the last 300 stops. Bookmarks and history stay in local storage on this device. No account, external scripts, API keys or existing services are required.

## Try it locally

From this directory, run the following commands with Node 20+ and Python 3.

```sh
node check.mjs
python3 -m http.server 8080 --bind 127.0.0.1
```

Open http://127.0.0.1:8080 in a browser. Use up and down to switch discoveries. Tap the book to read the explanation or choose a question under Rabbit holes. A hash such as `#discover/mary/drift` starts the six-stop guided trail.

## Build the video edition

The public checkout runs in reading mode. Original video files, extracted stills and the private deployment are separate from this public repository. The ship cover is an original AI illustration. Only distribute media you have permission to share.

Place the 30 original portrait MP4s together in a private folder using the `source` filenames in `discoveries.mjs`. The following build requires FFmpeg with libx264, AAC and WebP support, and ffprobe. Use a fresh output directory outside the repository.

```sh
node prepare-media.mjs /path/to/originals /tmp/detour-video
node check.mjs /tmp/detour-video
python3 -m http.server 8080 --bind 127.0.0.1 --directory /tmp/detour-video
```

The result is a static site. Serve it from a private HTTPS host with MP4 byte ranges and JavaScript MIME types for .mjs files. Each film plays inline at 432 × 768 with its original sound. The first play is intentional. After that, navigation attempts playback where browser preferences permit it. Tap to pause, adjust sound or choose a branch. Phone playback opens the question sheet at the end.

## Edit the graph

`discoveries.mjs` provides the feed order, stable IDs, short answers, links to evidence, and three manually curated question edges per stop. `graph.mjs` holds routing, search, surprise selection and guided trails. The graph is editorial and runs independently of the ingestion and embedding services. The attention games are scripted puzzles. Historical entries distinguish evidence from speculation.

Run `node check.mjs` after making changes. It verifies source uniqueness, reachability from every start, guided path edges, routing and search. Passing the video build directory also checks each file, track and duration.
