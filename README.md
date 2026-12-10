# Turan Ahmadli — JARVIS-Inspired Personal Portfolio

A responsive, cinematic engineering portfolio using a premium burgundy, metallic gold, and JARVIS cyan interface. It includes a Canvas-based Resume Quest exploration game with a closed-helmet red and gold armored character.

## Resume Quest

- Premium 2.5D flying armored character
- Closed helmet with cyan eyes and glowing chest reactor
- Blue-white dual thruster effects
- Cinematic nighttime burgundy city and parallax lighting
- Four holographic resume stations
- Progress, mini-map, badges, restart, fullscreen, and mission completion
- No weapons, combat, or enemies
- The uploaded side-profile photograph is no longer used in the game

## Project Records

- Digital Logic Gates
- Hour of Code
- Robotics and Autonomous Navigation

Project descriptions, technologies, contributions, and verified video links are included on the Projects page.

## Pages

- `index.html` — Home page and featured missions
- `about.html` — Education, skills, languages, interests, and profile
- `projects.html` — Mission Archive for Project 1, Hour of Code, and Robotics
- `resume-game.html` — Interactive Resume Quest mini-game

## Features

- Futuristic JARVIS-inspired visual system
- Animated HUD profile presentation
- Responsive desktop and mobile navigation
- Replaceable profile and project photographs
- Expandable project mission details
- Resume Quest Canvas mini-game
- Four interactive resume stations
- Progress tracking, achievement badges, restart, and completion state
- Keyboard and touchscreen flight controls
- Reusable Web Audio API sound system
- Speaker enable/mute control saved with `localStorage`
- GitHub Pages-compatible relative file paths
- Reduced-motion accessibility support

## Resume Quest Controls

- `W` / `S` — Fly up/down
- `A` / `D` — Fly left/right
- Arrow keys — Alternative flight controls
- `E` — Interact with a nearby station
- `Escape` — Close an information panel
- Mobile — On-screen directional and interaction buttons

## Technologies

- HTML5
- CSS3
- Vanilla JavaScript
- HTML Canvas 2D
- Web Audio API
- Local static assets

No React, backend, database, or external JavaScript framework is used.

## File Structure

```text
project 4/
├── index.html
├── about.html
├── projects.html
├── resume-game.html
├── css/
│   ├── style.css
│   ├── about.css
│   ├── projects.css
│   └── resume-game.css
├── js/
│   ├── main.js
│   ├── audio.js
│   └── resume-game.js
├── images/
└── README.md
```

## Run Locally

Open `index.html` directly, or serve the folder with a local static server:

```powershell
python -m http.server 5500
```

Then visit:

```text
http://localhost:5500/
```

## Deploy to GitHub Pages

1. Confirm the Git branch and remote repository.
2. Commit and push the final website to the repository.
3. Open repository **Settings**.
4. Select **Pages**.
5. Under **Build and deployment**, choose **Deploy from a branch**.
6. Select the publishing branch and `/ (root)` folder.
7. Save and wait for GitHub Pages to publish the site.

Because paths are relative, the site should work from a repository subpath when published by GitHub Pages.

## Replacing Personal Images

Place or replace images in the existing `images/` root folder only:

- `images/profile.jpg.png` — profile photograph
- `images/project1.jpg.png` — Project 1 photograph
- `images/project2.jpg.png` — Hour of Code photograph
- `images/project3.jpg.png` — Robotics photograph

Do not rename uploaded files unless the HTML and README references are updated at the same time.

## Missing Content

The three project records contain the verified descriptions, technologies, contributions, and video links supplied for the project. Future academic, work-experience, or project additions should only be included after verification.

The GitHub footer currently links to GitHub until the final repository URL is supplied.

## AI Assistance

This portfolio was developed with assistance from GitHub Copilot as a coding and documentation tool. The student remains responsible for reviewing, verifying, and submitting the final content.

## Exporting the AI Conversation

Keep the complete approved development conversation available in the AI chat interface. Export or save the conversation as Markdown according to the export function provided by the chat service or VS Code environment. This README does not fabricate or substitute for the real conversation history.

## JARVIS Security Intro

The Home page includes a fictional fullscreen JARVIS authorization sequence with diagnostic messages, HUD rings, scanning animation, a 0–100% authorization progress indicator, and a red-to-green clearance state.

- The intro appears only once per browser session.
- `sessionStorage` prevents it from replaying during internal navigation.
- Skip Intro is available.
- Speech synthesis uses an available professional English browser voice.
- Voice and Web Audio effects respect the saved mute preference.

## JARVIS Voice Recording Analysis

Source: `assets/audio/JARVIS START UP.mp4` (16.91 seconds). The MP4 was transcribed locally and split with FFmpeg; no third-party audio was downloaded or republished.

| Extracted file | Original timestamp | Local transcription | Website event |
|---|---|---|---|
| `jarvis-introduction.wav` | 00:04.440–00:09.600 | “Now me to introduce myself. I am Charvis, a virtual artificial intelligence,” | Welcome reveal and introduction state |
| `jarvis-systems-operational.wav` | 00:10.340–00:15.160 | “importing all preferences from home interface. Systems are now fully operational.” | Access confirmation and mission success |

The available recording does not contain a clearly matching “initializing authorization protocol” or “access granted” phrase, so those states use the existing electronic scan and authorization sounds. Browser-generated speech remains a fallback when a recording file is unavailable.
