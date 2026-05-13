const state = {
  grid: 3,
  score: 0,
  timeLeft: 30,
  isPlaying: false,
  timerId: null,
  moleInterval: null,
};

const DOM = {
  grid: document.getElementById('game-grid'),
  score: document.getElementById('score'),
  timer: document.getElementById('timer'),
  startBtn: document.getElementById('start-btn'),
  restartBtn: document.getElementById('restart-btn'),
  gameOver: document.getElementById('game-over'),
  finalScore: document.getElementById('final-score'),
  modeBtns: document.querySelectorAll('.mode-btn'),
};

function createGrid(size) {
  DOM.grid.className = `grid-${size}`;
  DOM.grid.innerHTML = '';
  const total = size * size;

  for (let i = 0; i < total; i++) {
    const hole = document.createElement('div');
    hole.className = 'hole';
    hole.dataset.index = i;

    const mole = document.createElement('div');
    mole.className = 'mole';
    hole.appendChild(mole);

    hole.addEventListener('click', () => whack(i));
    hole.addEventListener('touchstart', (e) => {
      e.preventDefault();
      whack(i);
    }, { passive: false });

    DOM.grid.appendChild(hole);
  }
}

function getHole(index) {
  return DOM.grid.children[index];
}

function getMole(index) {
  return getHole(index).querySelector('.mole');
}

function showMole(index) {
  const mole = getMole(index);
  const hole = getHole(index);
  if (!mole || hole.classList.contains('whacked')) return;
  mole.classList.add('active');
}

function hideMole(index) {
  const mole = getMole(index);
  const hole = getHole(index);
  if (!mole) return;
  mole.classList.remove('active');
  hole.classList.remove('whacked');
}

function whack(index) {
  if (!state.isPlaying) return;

  const mole = getMole(index);
  const hole = getHole(index);
  if (!mole || !mole.classList.contains('active')) return;
  if (hole.classList.contains('whacked')) return;

  hole.classList.add('whacked');
  state.score += 1;
  DOM.score.textContent = state.score;

  setTimeout(() => hideMole(index), 150);
}

function randomMole() {
  const total = state.grid * state.grid;
  const index = Math.floor(Math.random() * total);
  showMole(index);

  setTimeout(() => {
    hideMole(index);
  }, 800 + Math.random() * 600);
}

function spawnMoles() {
  if (!state.isPlaying) return;
  randomMole();
  const delay = Math.max(300, 800 - state.score * 5 + Math.random() * 400);
  state.moleInterval = setTimeout(spawnMoles, delay);
}

function updateTimer() {
  DOM.timer.textContent = state.timeLeft;
  if (state.timeLeft <= 0) {
    endGame();
    return;
  }
  state.timeLeft -= 1;
}

function startGame() {
  resetGame();
  state.isPlaying = true;
  DOM.startBtn.disabled = true;
  DOM.modeBtns.forEach(btn => btn.style.pointerEvents = 'none');

  state.timerId = setInterval(updateTimer, 1000);
  spawnMoles();
}

function endGame() {
  state.isPlaying = false;
  clearInterval(state.timerId);
  clearTimeout(state.moleInterval);

  DOM.finalScore.textContent = state.score;
  DOM.gameOver.classList.remove('hidden');
}

function resetGame() {
  state.score = 0;
  state.timeLeft = 30;
  DOM.score.textContent = '0';
  DOM.timer.textContent = '30';
  DOM.gameOver.classList.add('hidden');
  DOM.startBtn.disabled = false;
  DOM.modeBtns.forEach(btn => btn.style.pointerEvents = 'auto');

  clearInterval(state.timerId);
  clearTimeout(state.moleInterval);

  for (let i = 0; i < state.grid * state.grid; i++) {
    hideMole(i);
  }
}

function setMode(size) {
  if (state.isPlaying) return;
  state.grid = size;
  DOM.modeBtns.forEach(btn => {
    btn.classList.toggle('active', parseInt(btn.dataset.grid) === size);
  });
  createGrid(size);
}

function init() {
  DOM.modeBtns.forEach(btn => {
    btn.addEventListener('click', () => setMode(parseInt(btn.dataset.grid)));
  });

  DOM.startBtn.addEventListener('click', startGame);
  DOM.restartBtn.addEventListener('click', () => {
    resetGame();
    startGame();
  });

  setMode(3);
}

document.addEventListener('DOMContentLoaded', init);
