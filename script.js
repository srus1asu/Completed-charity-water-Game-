// Confetti effect
function launchConfetti() {
  const canvas = document.getElementById('confetti-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  // Set canvas size to window
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  canvas.style.display = 'block';
  // Confetti parameters
  const confettiCount = 120;
  const confettiColors = ['#FFC907', '#2E9DF7', '#4FCB53', '#FF902A', '#F5402C'];
  const confetti = [];
  for (let i = 0; i < confettiCount; i++) {
    confetti.push({
      x: Math.random() * canvas.width,
      y: Math.random() * -canvas.height,
      r: 6 + Math.random() * 8,
      d: 2 + Math.random() * 3,
      color: confettiColors[Math.floor(Math.random() * confettiColors.length)],
      tilt: Math.random() * 10 - 5,
      tiltAngle: 0,
      tiltAngleIncremental: (Math.random() * 0.07) + 0.05
    });
  }
  let angle = 0;
  let frame = 0;
  function drawConfetti() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    angle += 0.01;
    for (let i = 0; i < confetti.length; i++) {
      let c = confetti[i];
      c.y += (Math.cos(angle + c.d) + 1 + c.d / 2);
      c.x += Math.sin(angle);
      c.tiltAngle += c.tiltAngleIncremental;
      c.tilt = Math.sin(c.tiltAngle) * 15;
      ctx.beginPath();
      ctx.lineWidth = c.r;
      ctx.strokeStyle = c.color;
      ctx.moveTo(c.x + c.tilt + c.r / 3, c.y);
      ctx.lineTo(c.x + c.tilt, c.y + c.tilt + c.r);
      ctx.stroke();
    }
    frame++;
    if (frame < 120) {
      requestAnimationFrame(drawConfetti);
    } else {
      canvas.style.display = 'none';
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }
  drawConfetti();
}
// Modal popup logic for charity: water info
window.addEventListener('DOMContentLoaded', () => {
  const modal = document.getElementById('cw-modal');
  const closeBtn = document.getElementById('cw-modal-close');
  const startBtn = document.getElementById('start-game');
  // Show modal on load
  modal.style.display = 'flex';
  // Close modal on X click
  closeBtn.onclick = () => { modal.style.display = 'none'; };
  // Start game and close modal when Start Game is clicked
  startBtn.addEventListener('click', () => {
    modal.style.display = 'none';
    startGame();
  });
});
// Resets the game state and UI
function resetGame() {
  // Always clear previous intervals and reset state
  clearInterval(spawnInterval);
  clearInterval(timerInterval);
  gameActive = false;
  score = 0;
  timer = 30;
  updateScoreDisplay();
  updateTimerDisplay();
  createGrid();
  document.getElementById('achievements').style.display = 'none';
  // Hide confetti if showing
  const canvas = document.getElementById('confetti-canvas');
  if (canvas) {
    canvas.style.display = 'none';
    const ctx = canvas.getContext('2d');
    ctx && ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
  // Hide modal if open
  const modal = document.getElementById('cw-modal');
  if (modal) modal.style.display = 'none';
  // Immediately start a new game
  startGame();
}

// Winning and losing messages
const WIN_MESSAGES = [
  "Amazing! You quenched the quest!",
  "Victory! You're a water hero!",
  "You did it! Water champion!",
  "Fantastic! You collected enough cans!",
  "Winner! The world is hydrated!"
];
const LOSE_MESSAGES = [
  "Try again! The quest continues.",
  "So close! Give it another shot.",
  "Don't give up! Hydration awaits.",
  "Almost there! Try once more.",
  "Keep going! You can do it!"
];

// Display a message in the achievements area
function showEndMessage(isWin) {
  const msgArr = isWin ? WIN_MESSAGES : LOSE_MESSAGES;
  const msg = msgArr[Math.floor(Math.random() * msgArr.length)];
  const achievements = document.getElementById('achievements');
  achievements.textContent = msg;
  achievements.style.display = 'block';
}
// Game configuration and state variables
const GOAL_CANS = 25;        // Total items needed to collect
let currentCans = 0;         // Current number of items collected
let score = 0;               // Score: +1 per can clicked
let gameActive = false;      // Tracks if game is currently running
let spawnInterval;          // Holds the interval for spawning items
let timer = 30;             // Timer in seconds
let timerInterval;          // Interval for timer countdown
// Updates the timer display in the DOM
function updateTimerDisplay() {
  document.getElementById('timer').textContent = timer;
}

// Creates the 3x3 game grid where items will appear
function createGrid() {
  const grid = document.querySelector('.game-grid');
  grid.innerHTML = ''; // Clear any existing grid cells
  for (let i = 0; i < 9; i++) {
    const cell = document.createElement('div');
    cell.className = 'grid-cell'; // Each cell represents a grid square
    grid.appendChild(cell);
  }
}

// Ensure the grid is created when the page loads
createGrid();

// Spawns a new item in a random grid cell
function spawnWaterCan() {
  if (!gameActive) return; // Stop if the game is not active
  const cells = document.querySelectorAll('.grid-cell');
  // Clear all cells before spawning a new water can or obstacle
  cells.forEach(cell => (cell.innerHTML = ''));

  // Select a random cell for the water can
  const canCell = cells[Math.floor(Math.random() * cells.length)];

  // 60% chance to spawn an obstacle in a different cell
  let obstacleCell = null;
  if (Math.random() < 0.6 && cells.length > 1) {
    // Pick a different cell for the obstacle
    let availableCells = Array.from(cells).filter(cell => cell !== canCell);
    obstacleCell = availableCells[Math.floor(Math.random() * availableCells.length)];
  }

  // Water can element
  canCell.innerHTML = `
    <div class="water-can-wrapper">
      <div class="water-can"></div>
    </div>
  `;
  const can = canCell.querySelector('.water-can');
  if (can) {
    can.addEventListener('click', () => {
      score++;
      updateScoreDisplay();
      can.parentElement.remove();
      // No immediate respawn; let interval handle it
    });
  }

  // Obstacle element (red can with icon)
  if (obstacleCell) {
    obstacleCell.innerHTML = `
      <div class="water-can-wrapper">
        <div class="obstacle-can">&#9888;</div>
      </div>
    `;
    const obstacle = obstacleCell.querySelector('.obstacle-can');
    if (obstacle) {
      obstacle.addEventListener('click', () => {
        score = Math.max(0, score - 1);
        updateScoreDisplay();
        obstacle.parentElement.remove();
        // No immediate respawn; let interval handle it
      });
    }
  }
}

// Updates the score display in the DOM
function updateScoreDisplay() {
  document.getElementById('current-cans').textContent = score;
}

// Initializes and starts a new game
function startGame() {
  // Always clear previous intervals and reset state
  clearInterval(spawnInterval);
  clearInterval(timerInterval);
  gameActive = true;
  createGrid(); // Set up the game grid
  score = 0;
  updateScoreDisplay();
  timer = 30;
  updateTimerDisplay();
  spawnInterval = setInterval(spawnWaterCan, 1000); // Spawn water cans every second
  timerInterval = setInterval(() => {
    timer--;
    updateTimerDisplay();
    if (timer <= 0) {
      endGame();
    }
  }, 1000);

  // Hide achievement message at game start
  document.getElementById('achievements').style.display = 'none';
}

function endGame() {
  gameActive = false; // Mark the game as inactive
  clearInterval(spawnInterval); // Stop spawning water cans
  clearInterval(timerInterval); // Stop the timer

  // Show win/lose message
  const isWin = score >= 20;
  showEndMessage(isWin);
  if (isWin) {
    launchConfetti();
  }
}

// Set up click handler for the reset button
document.getElementById('reset-game').addEventListener('click', resetGame);
