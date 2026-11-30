// ===================================================================
//  game.js: all the game code lives here.
//
//  How a game works, in one sentence:
//  about 60 times every second we (1) UPDATE where everything is,
//  then (2) DRAW everything on the screen. That repeating cycle is
//  called the "game loop".
//
//  Try changing the numbers in SETTINGS below, save, and refresh the
//  page to see what happens!
// ===================================================================

// ----- SETTINGS: easy things to tweak -----
const SETTINGS = {
  playerSpeed: 300,      // how fast the player moves (pixels per second)
  playerSize: 22,        // the player's radius (half its width)
  playerColor: "#4dd2ff",
  starSize: 14,
  starColor: "#ffd84d",
  roundSeconds: 30,      // how long each round lasts
};

// ----- Set up the drawing area (the canvas) -----
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d"); // ctx is the "pen" we draw with

const scoreText = document.getElementById("score");
const bestText = document.getElementById("best");
const startScreen = document.getElementById("start-screen");
const playButton = document.getElementById("play-button");

// Make the canvas match the screen size, and stay sharp on phone screens
function resizeCanvas() {
  const scale = window.devicePixelRatio || 1;
  canvas.width = window.innerWidth * scale;
  canvas.height = window.innerHeight * scale;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

function screenWidth() { return window.innerWidth; }
function screenHeight() { return window.innerHeight; }

// ----- The things in our game -----
const player = { x: 0, y: 0 };
let star = { x: 0, y: 0 };
let score = 0;
let best = loadBest();
let timeLeft = SETTINGS.roundSeconds;
let playing = false;
bestText.textContent = "Best: " + best;

function placeStar() {
  const margin = 40;
  star = {
    x: margin + Math.random() * (screenWidth() - margin * 2),
    y: margin + 50 + Math.random() * (screenHeight() - margin * 2 - 50),
  };
}

// ===================================================================
//  CONTROLS: keyboard on a computer, finger drag on a phone
// ===================================================================

// Keyboard: remember which keys are held down right now
const keysDown = {};
window.addEventListener("keydown", (e) => {
  keysDown[e.key.toLowerCase()] = true;
  if (e.key.startsWith("Arrow")) e.preventDefault(); // stop page scrolling
  if (!playing && (e.key === "Enter" || e.key === " ")) startGame();
});
window.addEventListener("keyup", (e) => {
  keysDown[e.key.toLowerCase()] = false;
});

// Touch / mouse: a "virtual joystick". Put your finger down anywhere,
// then drag in the direction you want to move.
const joystick = { active: false, startX: 0, startY: 0, x: 0, y: 0 };
const JOYSTICK_RADIUS = 60;

canvas.addEventListener("pointerdown", (e) => {
  joystick.active = true;
  joystick.startX = joystick.x = e.clientX;
  joystick.startY = joystick.y = e.clientY;
});
canvas.addEventListener("pointermove", (e) => {
  if (!joystick.active) return;
  joystick.x = e.clientX;
  joystick.y = e.clientY;
});
function releaseJoystick() { joystick.active = false; }
canvas.addEventListener("pointerup", releaseJoystick);
canvas.addEventListener("pointercancel", releaseJoystick);
canvas.addEventListener("pointerleave", releaseJoystick);

// Combine keyboard + joystick into one direction (dx, dy), each -1 to 1
function getInputDirection() {
  let dx = 0;
  let dy = 0;
  if (keysDown["arrowleft"] || keysDown["a"]) dx -= 1;
  if (keysDown["arrowright"] || keysDown["d"]) dx += 1;
  if (keysDown["arrowup"] || keysDown["w"]) dy -= 1;
  if (keysDown["arrowdown"] || keysDown["s"]) dy += 1;

  if (joystick.active) {
    const jx = joystick.x - joystick.startX;
    const jy = joystick.y - joystick.startY;
    const dist = Math.hypot(jx, jy);
    if (dist > 8) { // ignore tiny wiggles
      const strength = Math.min(dist, JOYSTICK_RADIUS) / JOYSTICK_RADIUS;
      dx += (jx / dist) * strength;
      dy += (jy / dist) * strength;
    }
  }

  // Stop diagonal movement from being faster than straight movement
  const length = Math.hypot(dx, dy);
  if (length > 1) { dx /= length; dy /= length; }
  return { dx, dy };
}

// ===================================================================
//  STARTING AND ENDING A ROUND
// ===================================================================
function startGame() {
  player.x = screenWidth() / 2;
  player.y = screenHeight() / 2;
  score = 0;
  timeLeft = SETTINGS.roundSeconds;
  scoreText.textContent = "Stars: 0";
  placeStar();
  playing = true;
  startScreen.style.display = "none";
}

function endGame() {
  playing = false;
  if (score > best) {
    best = score;
    saveBest(best);
    bestText.textContent = "Best: " + best;
  }
  startScreen.querySelector("h1").textContent = "Time's up!";
  startScreen.querySelector("p").textContent = "You collected " + score + " stars.";
  playButton.textContent = "Play again";
  startScreen.style.display = "flex";
}

playButton.addEventListener("click", startGame);

// Save the best score in the browser so it's still there next time
function loadBest() {
  try { return Number(localStorage.getItem("dcc-best")) || 0; } catch { return 0; }
}
function saveBest(value) {
  try { localStorage.setItem("dcc-best", value); } catch { /* not allowed, that's ok */ }
}

// ===================================================================
//  1) UPDATE: move things and check what happened
//     "dt" = how many seconds passed since the last frame (about 0.016)
// ===================================================================
function update(dt) {
  if (!playing) return;

  // Move the player
  const { dx, dy } = getInputDirection();
  player.x += dx * SETTINGS.playerSpeed * dt;
  player.y += dy * SETTINGS.playerSpeed * dt;

  // Keep the player on the screen
  const r = SETTINGS.playerSize;
  player.x = Math.max(r, Math.min(screenWidth() - r, player.x));
  player.y = Math.max(r, Math.min(screenHeight() - r, player.y));

  // Did the player touch the star?
  const distance = Math.hypot(player.x - star.x, player.y - star.y);
  if (distance < SETTINGS.playerSize + SETTINGS.starSize) {
    score += 1;
    scoreText.textContent = "Stars: " + score;
    placeStar();
  }

  // Count down the timer
  timeLeft -= dt;
  if (timeLeft <= 0) endGame();
}

// ===================================================================
//  2) DRAW: paint everything on the screen
// ===================================================================
function draw() {
  // Clear the screen with the background colour
  ctx.fillStyle = "#1b1f3a";
  ctx.fillRect(0, 0, screenWidth(), screenHeight());

  if (playing) {
    drawStar(star.x, star.y, SETTINGS.starSize);
    drawPlayer();
    drawTimer();
    if (joystick.active) drawJoystick();
  }
}

function drawPlayer() {
  ctx.fillStyle = SETTINGS.playerColor;
  ctx.beginPath();
  ctx.arc(player.x, player.y, SETTINGS.playerSize, 0, Math.PI * 2);
  ctx.fill();

  // Two little eyes so it looks like a character
  ctx.fillStyle = "#1b1f3a";
  ctx.beginPath();
  ctx.arc(player.x - 7, player.y - 5, 3.5, 0, Math.PI * 2);
  ctx.arc(player.x + 7, player.y - 5, 3.5, 0, Math.PI * 2);
  ctx.fill();
}

function drawStar(x, y, size) {
  ctx.fillStyle = SETTINGS.starColor;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    const radius = i % 2 === 0 ? size : size / 2.2;
    ctx.lineTo(x + Math.cos(angle) * radius, y + Math.sin(angle) * radius);
  }
  ctx.closePath();
  ctx.fill();
}

function drawTimer() {
  ctx.fillStyle = timeLeft < 5 ? "#ff6b6b" : "#ffffff";
  ctx.font = "bold 20px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(Math.ceil(timeLeft) + "s", screenWidth() / 2, 30);
}

function drawJoystick() {
  ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(joystick.startX, joystick.startY, JOYSTICK_RADIUS, 0, Math.PI * 2);
  ctx.stroke();

  // The knob follows your finger but stays inside the ring
  let kx = joystick.x - joystick.startX;
  let ky = joystick.y - joystick.startY;
  const dist = Math.hypot(kx, ky);
  if (dist > JOYSTICK_RADIUS) {
    kx = (kx / dist) * JOYSTICK_RADIUS;
    ky = (ky / dist) * JOYSTICK_RADIUS;
  }
  ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
  ctx.beginPath();
  ctx.arc(joystick.startX + kx, joystick.startY + ky, 24, 0, Math.PI * 2);
  ctx.fill();
}

// ===================================================================
//  THE GAME LOOP: runs update + draw over and over, forever
// ===================================================================
let lastTime = performance.now();
function gameLoop(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.1); // cap it if the tab was hidden
  lastTime = now;
  update(dt);
  draw();
  requestAnimationFrame(gameLoop);
}
requestAnimationFrame(gameLoop);
