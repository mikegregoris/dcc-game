# DCC Game

Mobile game for Ryan's DEAR project. It runs in any web browser, on a phone or a computer, with nothing to install.

Right now it's a small starter demo: move the blue character around and collect as many stars as you can in 30 seconds. It's meant to be a starting point that we change into whatever game we decide to make.

## How to play

- **On a computer:** use the arrow keys or W A S D.
- **On a phone or tablet:** put your finger anywhere on the screen and drag in the direction you want to go. A joystick appears under your finger.

## How to open the game

### Option 1: on your own computer (quickest)

1. On the GitHub page for this project, click the green **Code** button, then **Download ZIP**.
2. Unzip the folder.
3. Double-click `index.html`. It opens in your web browser and you can play.

### Option 2: a web link that works on any phone (GitHub Pages)

This gives the game its own web address that you can open on a phone or share with friends. You only need to set it up once:

1. Go to the project on GitHub: https://github.com/mikegregoris/dcc-game
2. Click **Settings** (top of the page), then **Pages** (in the left menu).
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
4. Set **Branch** to **main** and the folder to **/ (root)**, then click **Save**.
5. Wait a minute or two and refresh. GitHub shows the link at the top of that page. It will be:
   **https://mikegregoris.github.io/dcc-game/**

Every time a change is merged into `main`, the link updates by itself within a couple of minutes.

> Note: GitHub Pages is free for public projects. If this project is private, either make it public (Settings → General → Danger Zone → Change visibility) or use Option 1.

## What the files do

| File | What it's for |
|------|---------------|
| `index.html` | The web page itself. The browser opens this first. |
| `style.css` | How the page looks: colours, fonts, sizes. |
| `game.js` | All of the game code: movement, controls, scoring, drawing. |

The easiest place to start experimenting is the **SETTINGS** section at the top of `game.js`. Try changing `playerSpeed` or `roundSeconds`, save the file, and refresh the browser.

## How to ask for changes

Just describe what you want in plain words in the Claude project chat. For example:

- "Make it a space game where you dodge asteroids."
- "Add enemies that chase the player."
- "Make the character a cat instead of a circle."
- "Add a sound when you collect a star."

Claude makes the change and opens a **pull request** on GitHub.

### What's a pull request, and how do I merge it?

A pull request (PR) is a proposed change. Nothing changes in the real game until you say yes. To accept it:

1. Open the link to the pull request.
2. Read the description, and look at the **Files changed** tab if you're curious.
3. Click the green **Merge pull request** button, then **Confirm merge**.

That's it. The change is now part of the game, and the GitHub Pages link updates a couple of minutes later.
