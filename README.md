# Turan Ahmadli — JARVIS-Inspired Engineering Portfolio

## Project Overview

This is a static, responsive university portfolio for Turan Ahmadli, a Bachelor of Science in Electrical and Electronics Engineering (BSEEE) student at ADA University. It presents verified education, technical skills, project records, interests, JARVIS-style navigation, and an interactive Resume Quest mini-game.

The project does not require a backend or database.

## Website Features

- Responsive JARVIS-inspired interface
- ADA University education and BSEEE academic profile
- Technical skills organized by Engineering, Programming, Design, and Digital Tools
- Three documented university projects with photographs and videos
- Evidence-based project reflections
- Security authorization introduction
- JARVIS voice recordings and synthesized sound effects
- Saveable global mute setting
- Resume Quest keyboard and mobile controls
- Detailed, scrollable Resume Quest information panels
- Mission progress, mini-map, achievements, restart, fullscreen, and completion state
- Futuristic SVG favicon
- Reduced-motion support

## Pages

- `index.html` — Home page, featured projects, and AI assistance disclosure
- `about.html` — Education, technical skills, languages, and interests
- `projects.html` — Digital Logic Gates, Hour of Code, and Robotics records
- `resume-game.html` — Resume Quest mini-game

## Technologies

- HTML5
- CSS3
- Vanilla JavaScript
- HTML5 Canvas 2D
- Web Audio API
- Local SVG and PNG assets
- Git and GitHub

## Folder Structure

```text
project 4/
├── index.html
├── about.html
├── projects.html
├── resume-game.html
├── README.md
├── .gitignore
├── assets/
│   └── audio/
├── css/
│   ├── style.css
│   ├── intro.css
│   ├── about.css
│   ├── projects.css
│   └── resume-game.css
├── images/
└── js/
    ├── main.js
    ├── intro.js
    ├── audio.js
    └── resume-game.js
```

## Local Setup

Open `index.html` directly, or serve the project locally:

```powershell
python -m http.server 5500
```

Then open `http://127.0.0.1:5500/`.

## Resume Quest Controls

- `W` / `S` — Fly up/down
- `A` / `D` — Fly left/right
- Arrow keys — Alternative flight controls
- `E` — Interact with a nearby station
- `Escape` — Close an information panel
- On-screen controls — Mobile movement and interaction

Newly discovered stations add 25% progress. Reopening a station does not change progress again.

## Audio System

`js/audio.js` provides Web Audio effects and the JARVIS voice cache. Local voice recordings are stored in `assets/audio/`. The JARVIS voice behavior respects the saved global mute setting. Audio is activation-controlled by the browser.

## AI Assistance

AI-assisted tools supported website planning, HTML/CSS/JavaScript development, interface design, debugging, mini-game development, and testing. AI-generated suggestions were reviewed, edited, tested, and integrated under the owner's academic and technical review. AI tools did not independently create or verify personal qualifications or project results.

## Asset Attribution and Permissions

- Profile and project photographs remain original local portfolio assets.
- The pixel character and favicon are local original SVG assets.
- JARVIS voice recordings are local project assets.
- Project video links point to the linked YouTube or publication pages.

Before publishing, verify that all photographs and recordings have appropriate permission and that no private or unauthorized media is included.

## Known Limitations

- A public GitHub repository URL is pending because no valid Git remote is configured.
- Contact information is intentionally omitted until explicitly approved.
- Personal project reflections are evidence-based drafts and should be confirmed before formal academic submission.
- The existing Robotics record confirms the simple path; it does not provide evidence that an additional Complex Path was completed.
- The complete AI chat export should be saved separately and added to the submission package if required.

## GitHub Pages Deployment

1. Confirm that the repository remote is configured.
2. Commit the completed source files.
3. Push to the publication branch only with approval.
4. In GitHub repository Settings, open Pages.
5. Select the branch and `/ (root)` folder.
6. Save and wait for GitHub Pages to publish.

Use relative paths for compatibility with repository subpaths.
