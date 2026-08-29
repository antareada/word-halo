# Word Halo

## Overview

Word Halo is an interactive typography web app that lets users enter a large headline and surround it with smaller words or phrases. The orbiting text follows the headline’s outer contour, creating a responsive typographic composition instead of a fixed text block.

## Features

- User-defined orbit words or phrases, entered with commas or line breaks
- No fixed maximum number of orbit words
- Up to 13 characters per orbit item
- Dynamic contour wrapping around the main headline
- Live headline editing and headline scale control
- Orbit density control that follows the entered list size
- Configurable ink colors
- Responsive layout that adapts to window size
- Adaptive sizing and additional rings for dense word lists
- Collision avoidance between orbit items
- Collision avoidance between orbit items and the headline
- Clipping protection within the preview stage

## Live Demo

[Live Demo](https://antareada.github.io/word-halo/)

## How to Run Locally

Word Halo is a static HTML/CSS/JavaScript project with no build step or package installation required.

Open `index.html` directly in a web browser. No local server is required.

## How to Use

1. Edit the **Headline** field to change the main type shape.
2. Adjust **Headline scale** to change the headline size.
3. Enter orbit words or phrases in the **Orbit words** field, separated by commas or line breaks.
4. Keep each orbit item within the 13-character limit.
5. Adjust **Orbit density** and choose an ink color as needed.

The contour and orbit positions recalculate automatically when the headline, scale, color, orbit list, density, or window size changes.

## Built with OpenAI Codex

OpenAI Codex was used as the coding agent to build Word Halo and iteratively improve its interaction, responsive behavior, and dense-layout handling.

## Verification with Kane CLI

Kane CLI was used throughout development to test the application in a real browser, not only as a final validation step. The closed-loop workflow was:

1. Codex implemented a change.
2. Kane CLI tested the behavior in the browser.
3. Kane exposed failures or layout issues.
4. Codex fixed the implementation.
5. Kane reran the same scenario until it passed.

Concrete findings from development included:

- Kane found missing orbit words in an early dense-layout scenario.
- Kane found a styling issue where the selected ink color could be overridden.
- After the fixed orbit-word limit was removed, Kane stress-tested the app with 120 orbit words.
- Dense-layout verification progressed from 70 rendered, to 94, to 113, and finally 120/120 rendered.
- The final 120-word scenario passed with no missing orbit words and no headline or word-to-word collisions.
- Kane separately verified the 13-character boundary without clipping.

## Hackathon

Word Halo was created for the Kane CLI Online Hackathon. It is an interactive contour-based typography tool built with OpenAI Codex as the coding agent and tested through a Codex + Kane CLI development loop. Kane’s browser findings directly led to iterative fixes for dense placement, stale rendering, color handling, and layout capacity.

## Repository Structure

```text
index.html    # Self-contained HTML, CSS, and JavaScript application
README.md     # Project documentation
```
