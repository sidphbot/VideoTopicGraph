# Detour V1 · Product requirements and release plan

VideoTopicGraph  /  31 December 2026

[Prototype branch](https://github.com/sidphbot/VideoTopicGraph/tree/prototype/detour-atlas-v0/apps/detour)

## A map that remembers the fork

V1 should let someone start anywhere, understand the subject at several depths and return to a question they almost chose. This document describes proposed work beyond the phone pilot.

### The reason to return

A reader leaves a Mars sunset for color vision, saves an unfinished fork and opens a second project on cameras. Tomorrow they can resume the unanswered question or add a connection of their own.

### What changes after V0

Replace one bundled atlas with versioned public neighborhoods. Add private editing, full trails, on-demand media, age-aware explanations and routes that respect time, prior knowledge and downloaded coverage.

Target reaction, illustrative copy — “I came for a puzzle. I stayed because I could see how it all fits together.”

> Product decision    Keep the knowledge, accessibility controls and private graph tools free. Test payment for the ability to design and repeat a particular kind of exploration.

## Keep the question in view

The card is the closest view of a concept. A visitor can move from a sentence to a neighborhood, a subject and the full atlas without losing their place.

### Entry and exit

Start with an unseen, eligible question and a complete short answer. Keep Surprise and Pick a topic visible. A swipe left requests a new entry. Back returns to the last fork with its two unchosen options intact. Save and resume the whole trail.

### Map behavior

Pinch to change scale. Keep plus, minus, back, recenter and a screen-reader list. Keep the focal point steady. Show five to seven legible choices. Tap to recenter, tap the center to read and long-press a neighbor for a preview. Provide a visible equivalent for every gesture.

### Meaningful edges

Show broader parents, narrower children, prerequisites and cross-topic links with a reason for each. Keep “came from” separate. Distinguish evidence, applications, comparisons and analogies. For analogies, include where the comparison breaks down.

### Lead me to…

Choose a target. Search local reviewed edges for a short path that respects time, reading depth, known prerequisites, novelty and downloads. Explain each transition. Show the closest reached idea and a missing pack when no complete route exists.

### Acceptance test

From Mars, visit color perception, preview a camera explanation, return to the original fork and save it. After relaunch, recover the same unchosen paths, the same source revision and the same notes. Repeat using the list alone.

> Failure to avoid    A graph of hundreds of moving dots forces readers to decode the interface. Test whether a new reader can name the current idea, the previous stop and one meaningful next step.

## Choose a starting point at any age

Make subject interest, reading difficulty, session length and presentation separate choices. No birth date is needed for these presets. The same concept ID supports every layer.

### Children and teens

Begin with observation, animals, puzzles and explanations of how things work. Offer a more technical teen layer. Provide reviewed vocabulary, diagrams and trusted outbound destinations. Disable inferred interests and history by default. Keep streaks and pressure to pay out of these experiences.

### Learners and work

Let students and early-career learners opt into STEM, prerequisites, worked math or an exam topic. Give professionals a broad starting mix and quick examples across fields. Let anyone change starting points without resetting their private work.

### Later life and 80+

Offer calm pacing, high contrast, larger type, generous touch targets, read-aloud, reduced motion and a list view. Test interests in nature, history, philosophy and well-being. Separate philosophical interpretations from established observations. Hold health guidance for qualified review.

### Depth and duration

Quick gives a 25–45 word answer. Guided adds a concrete example and a suggested turn. In depth adds assumptions, symbols, a derivation or evidence limitations. Offer one-, five- and fifteen-minute trails. Keep deeper layers available outside a session limit.

### Local selection

Preserve Close, Balanced, Roam and Random. Put eligibility and unseen cards first. Add recent-topic spacing and per-session controls. Keep learned interests optional and inspectable. Provide Why this?, mute, edit, forget, pause and reset. A skip never permanently blocks an area.

> Release test    Run a complete trail with large type and reduced motion, then with keyboard and screen reader. Test separate age groups with consent. Evaluate clarity and navigation independently.

## Public knowledge, private projects

Each person can build several local graphs on top of a shared edition. Corrections can improve the underlying library without rewriting someone’s notes.

### Create and connect

Make, rename, duplicate and archive projects. Add a private idea, note, formula, attachment or source. Connect two ideas with a typed link and a short reason. Preview and confirm links across projects. Show which side owns a link before removing it.

### Store changes

Keep one copy of each public concept and a private layer for membership, notes, personal revisions and links. Keep visited, saved and familiar separate. Never infer mastery. Offer undo and explain what will disappear before deleting a project.

### Work offline

Store the catalog and pinned content in a local database with search. Show available storage and pack size. Let a reader pin a project, disable networking or choose Wi-Fi downloads. Label missing neighbors and queue them. Preserve local editing while disconnected.

### Move or restore

Export portable JSON and an optional encrypted bundle of private content, allowed media, public IDs and edition references. Restore into a temporary project. Preview duplicates and unresolved references. Offer merge, keep both or cancel. Preserve originals on failure.

### Handle updates

Check public revisions and redirects before applying changes. Preserve pinned references, show corrections, flag withdrawals and ask before replacing personal overrides. Make cross-device sync a separate opt-in decision after reliable local recovery works.

> Release test    Create two projects offline, connect them, export, restore on a fresh install and compare all notes, labels and routes. Interrupt an update and confirm the last working edition still opens.

## Scale the atlas in reviewed batches

Use cloud-assisted editorial research and verification on public material. Ship reviewed, prewritten content. The phone assembles an exploration locally.

### 01    Select topics

Expand from 120 concepts and 36 openers to 1,200 and 360, then 12,000 and 3,600. Hold a 100,000+ concept ambition behind review and demand checks. Combine public interest trends, aggregate navigation, everyday puzzles and reader tests. Preserve non-STEM breadth.

### 02    Author once

Use UTF-8 JSON Lines with permanent IDs, revisions, languages and aliases. Separate concepts, claims, questions, typed edges, formula records, sources, media and release manifests. Include three useful onward choices, their explanations and destination IDs. Count each idea once.

### 03    Verify claims

Retrieve and inspect evidence by page, figure or section. Record institution, date, scope, limitations, review state and rights. Run a second check against the source. Hold disputed items and recheck affected links. Require human specialists for high-stakes material. Publish correction history.

### 04    Verify structure

Check duplicate ideas, endpoints, direction, orphaned components and cycles in prerequisite or hierarchy edges. Keep exploratory cycles. Validate TeX, units, assumptions, worked values and tolerance. Confirm that each surprise and Pro route reaches a useful answer.

### 05    Measure cost

Track cost per accepted concept including discarded drafts and rechecks. At five minutes of human checking each, 1,200 would require 100 hours. Measure actual review effort before funding larger batches. A public model may propose an edge. A reviewer must be able to explain it.

> Scope rule    Exclude astrology, numerology and unsupported predictions. Retain astronomy, quantum physics, computing, deep learning, mind and behavior alongside the wider everyday collection.

## Download just the next neighborhood

A public pack can be replaced. A personal project belongs to the reader. Keep these concerns separate through every download and correction.

### Publish an edition

Version schemas, source manifests, migrations and validation on GitHub. Trial immutable Hugging Face dataset snapshots. Compare with object storage and a CDN for delivery. Publish byte counts, checksums, dependencies, redirects, language and review coverage per pack.

### First launch

Ship a compact starter pack. Carry the full opening index and destination previews locally. Group roughly 50–200 related ideas per download. Explain a missing pack and show its size before fetching it. Avoid speculative downloads on swipes. Keep source metadata offline.

### Safe updates

Stage and verify the full dependency set. Activate it together, retain a last-good copy and recover on interruption. Preserve private references on renames and splits. Keep corrections accessible to free users. Surface stale or withdrawn evidence wherever the claim is shown.

### Media on demand

Fetch an image, clip, diagram or audio explanation only after a tap. Store creator, license, permitted uses, attribution, language, size, alt text and a text alternative. Link out when redistribution rights are unclear. Let a reader pin or remove downloads separately.

### Privacy and devices

Requests can disclose broad interests to a host. Do not send project names, notes, search terms or routes. Offer a network-off switch. Test installed web and native storage on iOS and Android, including low storage, interrupted downloads and browser eviction.

> Release test    On a disconnected phone, read a pinned trail and its source details, edit a project and queue an unavailable idea. Reconnect once. Verify the smallest required pack arrives and edits survive.

## Sell the route controls

Keep unlimited Surprise, all facts, corrections, sources, formulas, map views, search, private graphs, accessibility, offline text, saved trails and export free. Include a rotating Pro example.

### The first three

Expand Hidden connection into topic-selectable mysteries with distinct explanations per clue. Give Change one thing a prediction step, bounds and tested outcomes. In Missing piece count only goals with one unmet hard prerequisite. Tie-break by priority, then reading time.

### Round trip and No hindsight

Round trip must leave a subject and return with a new explanation by another edge. No hindsight limits evidence and phrasing to a chosen date, excludes undated claims and reveals later discoveries only after the learner commits to a prediction.

### Prove it at home and Surprise radius

Offer reviewed low-risk activities with materials, setup time, observations and limits. Surprise radius finds the most distant subject within a chosen number of well-supported steps. Explain the jump. Reject filler links even when they improve apparent variety.

### Combine and repeat

Save presets by mood or project. Apply language, evidence, download and accessibility constraints before route style, exclusions and time. Show how many routes match, why they match and what differs on a rerun. If empty, name one constraint to relax and wait for permission.

### Commercial test

Offer a one-time €19 purchase only after the repeat-use study. Separate curiosity clicks from completed purchases. Support restoration. If users rarely rerun routes, improve coverage or keep the modes free. Test recurring payment only for demonstrated ongoing value.

> Decision rule    A core attraction is the ability to discover a worthwhile connection unexpectedly. Do not charge for basic topic controls, accessibility, sources or correcting an inaccurate suggestion.

## What ships in which order

The full experience must remain usable without an AI model. Add advanced features only when they solve a measured problem better than local graph search.

### First    Pilot decision

Run the seven-day study with 20 participants. Look for at least 6 independent return users of a custom filter and 80% of attempted settings producing two useful routes. Collect voluntary totals, next-day explanations and accessibility issues. Keep private graph content on the device.

### Next    Foundation

Build multi-project editing, typed links, view layers and verified backup before scaling the library. Ship the first 1,200 ideas once the update, correction and offline recovery tests pass. Add downloadable media and richer routes as coverage allows.

### Then    Expansion

Prioritize repeated demand and weak transitions. Aim for 12,000 ideas and at least 300 in each initial area. Try new languages and local examples with separate reviewers. Fund further growth only after measuring the editorial rejection rate, reuse and cost.

### Optional local AI

Benchmark a small quantized model against rules for finding a pathway, asking a follow-up and proposing a private link. Training can use public, approved examples on a workstation. Require links to existing IDs, a preview and user acceptance. Support removal and a complete model-free fallback.

### Later    Video ingestion

Accept user-selected files, video URLs and YouTube links. Keep the original URL and timestamp. Use authorized captions or permitted local transcription. Suggest relevant concepts locally and show supporting excerpts. Accept, edit or reject proposals into a private graph. No automatic public edits or channel imports.

> End state    A person can arrive without a question, follow an unexpected route, create a private connection and return days later with the explanation, the evidence and their own work intact.

