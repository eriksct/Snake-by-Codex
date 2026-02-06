const GRID_SIZE = 20;
const TICK_MS = 120;

const boardEl = document.getElementById("board");
const scoreEl = document.getElementById("score");
const statusEl = document.getElementById("status");
const restartBtn = document.getElementById("restart");

let cells = [];
let state = null;
let timerId = null;
let running = false;

function createEmptyState() {
  const start = { x: Math.floor(GRID_SIZE / 2), y: Math.floor(GRID_SIZE / 2) };
  return {
    snake: [start, { x: start.x - 1, y: start.y }],
    dir: { x: 1, y: 0 },
    pendingDir: { x: 1, y: 0 },
    food: null,
    score: 0,
    gameOver: false,
  };
}

function isSame(a, b) {
  return a.x === b.x && a.y === b.y;
}

function inBounds(pos) {
  return pos.x >= 0 && pos.x < GRID_SIZE && pos.y >= 0 && pos.y < GRID_SIZE;
}

function placeFood(nextState) {
  const occupied = new Set(nextState.snake.map((p) => `${p.x},${p.y}`));
  const empty = [];
  for (let y = 0; y < GRID_SIZE; y += 1) {
    for (let x = 0; x < GRID_SIZE; x += 1) {
      const key = `${x},${y}`;
      if (!occupied.has(key)) empty.push({ x, y });
    }
  }
  if (empty.length === 0) {
    nextState.gameOver = true;
    return nextState;
  }
  const choice = empty[Math.floor(Math.random() * empty.length)];
  nextState.food = choice;
  return nextState;
}

function step(prev) {
  if (prev.gameOver) return prev;

  const next = {
    ...prev,
    snake: [...prev.snake],
    dir: { ...prev.pendingDir },
  };

  const head = next.snake[0];
  const nextHead = { x: head.x + next.dir.x, y: head.y + next.dir.y };

  if (!inBounds(nextHead)) {
    next.gameOver = true;
    return next;
  }

  const tail = next.snake[next.snake.length - 1];
  const hitsSelf = next.snake.some((segment, index) => {
    if (index === next.snake.length - 1) return false;
    return isSame(segment, nextHead);
  });

  if (hitsSelf) {
    next.gameOver = true;
    return next;
  }

  next.snake.unshift(nextHead);

  if (next.food && isSame(nextHead, next.food)) {
    next.score += 1;
    next.food = null;
    placeFood(next);
  } else {
    next.snake.pop();
  }

  return next;
}

function setDirection(dx, dy) {
  if (!state || state.gameOver) return;
  const current = state.dir;
  if (current.x + dx === 0 && current.y + dy === 0) return;
  state.pendingDir = { x: dx, y: dy };
}

function render() {
  const occupied = new Set(state.snake.map((p) => `${p.x},${p.y}`));
  cells.forEach((cell, idx) => {
    const x = idx % GRID_SIZE;
    const y = Math.floor(idx / GRID_SIZE);
    const key = `${x},${y}`;
    cell.classList.toggle("snake", occupied.has(key));
    cell.classList.toggle("food", state.food && state.food.x === x && state.food.y === y);
  });
  scoreEl.textContent = String(state.score);
  if (state.gameOver) {
    statusEl.textContent = "Game over · Press Restart";
  } else if (running) {
    statusEl.textContent = "Playing";
  } else {
    statusEl.textContent = "Paused · Space to resume";
  }
}

function tick() {
  state = step(state);
  render();
  if (state.gameOver) stop();
}

function start() {
  if (running) return;
  if (!state) reset();
  running = true;
  statusEl.textContent = "Playing";
  timerId = window.setInterval(tick, TICK_MS);
}

function stop() {
  running = false;
  if (timerId) {
    window.clearInterval(timerId);
    timerId = null;
  }
}

function reset() {
  stop();
  state = createEmptyState();
  placeFood(state);
  render();
}

function setupBoard() {
  const total = GRID_SIZE * GRID_SIZE;
  boardEl.innerHTML = "";
  cells = [];
  for (let i = 0; i < total; i += 1) {
    const cell = document.createElement("div");
    cell.className = "cell";
    boardEl.appendChild(cell);
    cells.push(cell);
  }
}

function handleKey(event) {
  switch (event.key) {
    case "ArrowUp":
    case "w":
    case "W":
      setDirection(0, -1);
      break;
    case "ArrowDown":
    case "s":
    case "S":
      setDirection(0, 1);
      break;
    case "ArrowLeft":
    case "a":
    case "A":
      setDirection(-1, 0);
      break;
    case "ArrowRight":
    case "d":
    case "D":
      setDirection(1, 0);
      break;
    case " ":
      if (running) {
        stop();
      } else {
        start();
      }
      break;
    default:
      break;
  }
}

restartBtn.addEventListener("click", () => {
  reset();
  start();
});

window.addEventListener("keydown", handleKey);

setupBoard();
reset();
