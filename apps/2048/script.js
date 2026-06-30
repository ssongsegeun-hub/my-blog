const boardSize = 4;
let board = [];
let score = 0;
let bestScore = Number(localStorage.getItem('2048-best') || 0);
let isGameOver = false;
let hasWon = false;

const boardEl = document.getElementById('board');
const scoreEl = document.getElementById('score');
const bestEl = document.getElementById('best');
const statusEl = document.getElementById('status');
const newGameButton = document.getElementById('new-game');

function init() {
  board = Array.from({ length: boardSize }, () => Array(boardSize).fill(0));
  score = 0;
  isGameOver = false;
  hasWon = false;
  updateScore();
  addRandomTile();
  addRandomTile();
  render();
  setStatus('새 게임을 시작해 보세요.', '');
}

function updateScore() {
  scoreEl.textContent = score;
  bestEl.textContent = bestScore;
}

function setStatus(message, tone = '') {
  statusEl.textContent = message;
  statusEl.className = 'status';
  if (tone === 'success') statusEl.classList.add('status--success');
  if (tone === 'danger') statusEl.classList.add('status--danger');
}

function addRandomTile() {
  const emptyCells = [];
  board.forEach((row, r) => {
    row.forEach((cell, c) => {
      if (cell === 0) emptyCells.push([r, c]);
    });
  });

  if (!emptyCells.length) return;
  const [r, c] = emptyCells[Math.floor(Math.random() * emptyCells.length)];
  board[r][c] = Math.random() < 0.9 ? 2 : 4;
}

function render() {
  boardEl.innerHTML = '';
  board.forEach((row) => {
    row.forEach((cell) => {
      const tile = document.createElement('div');
      tile.className = `tile${cell ? '' : ' tile--empty'}`;
      tile.dataset.value = cell || '';
      tile.textContent = cell || '';
      tile.animate(
        [
          { transform: 'scale(0.9)', opacity: 0.7 },
          { transform: 'scale(1)', opacity: 1 }
        ],
        { duration: 180, easing: 'ease-out' }
      );
      boardEl.appendChild(tile);
    });
  });
}

function move(direction) {
  if (isGameOver) return;

  const moved = moveBoard(direction);
  if (!moved) {
    if (isBoardFull()) {
      isGameOver = true;
      setStatus('게임 오버! 새 게임을 시작하세요.', 'danger');
    }
    return;
  }

  addRandomTile();
  render();

  if (board.some((row) => row.some((cell) => cell >= 2048)) && !hasWon) {
    hasWon = true;
    setStatus('2048을 만들었습니다! 계속 도전해 보세요.', 'success');
    return;
  }

  if (!canMove()) {
    isGameOver = true;
    setStatus('게임 오버! 새 게임을 시작하세요.', 'danger');
  } else {
    setStatus('좋아요! 계속 진행해 보세요.', '');
  }
}

function moveBoard(direction) {
  const boardCopy = board.map((row) => [...row]);
  const lines = [];

  if (direction === 'left' || direction === 'right') {
    for (let r = 0; r < boardSize; r++) {
      const row = board[r];
      const filtered = row.filter((cell) => cell !== 0);
      const merged = mergeLine(filtered, direction === 'right');
      const newRow = Array(boardSize).fill(0);
      if (direction === 'left') {
        merged.forEach((cell, i) => newRow[i] = cell);
      } else {
        merged.forEach((cell, i) => newRow[boardSize - 1 - i] = cell);
      }
      lines.push(newRow);
    }
    board = lines;
  } else {
    for (let c = 0; c < boardSize; c++) {
      const col = board.map((row) => row[c]);
      const filtered = col.filter((cell) => cell !== 0);
      const merged = mergeLine(filtered, direction === 'down');
      const newCol = Array(boardSize).fill(0);
      if (direction === 'up') {
        merged.forEach((cell, i) => newCol[i] = cell);
      } else {
        merged.forEach((cell, i) => newCol[boardSize - 1 - i] = cell);
      }
      for (let r = 0; r < boardSize; r++) {
        board[r][c] = newCol[r];
      }
    }
  }

  return JSON.stringify(board) !== JSON.stringify(boardCopy);
}

function mergeLine(line, reverse) {
  const values = reverse ? [...line].reverse() : [...line];
  const merged = [];
  let skipNext = false;

  for (let i = 0; i < values.length; i++) {
    if (skipNext) {
      skipNext = false;
      continue;
    }
    const current = values[i];
    const next = values[i + 1];
    if (current && next === current) {
      const sum = current * 2;
      merged.push(sum);
      score += sum;
      bestScore = Math.max(bestScore, score);
      localStorage.setItem('2048-best', bestScore);
      updateScore();
      skipNext = true;
    } else {
      merged.push(current);
    }
  }

  while (merged.length < boardSize) merged.push(0);
  return reverse ? merged.reverse() : merged;
}

function isBoardFull() {
  return board.every((row) => row.every((cell) => cell !== 0));
}

function canMove() {
  for (let r = 0; r < boardSize; r++) {
    for (let c = 0; c < boardSize; c++) {
      const cell = board[r][c];
      if (cell === 0) return true;
      if (r < boardSize - 1 && board[r + 1][c] === cell) return true;
      if (c < boardSize - 1 && board[r][c + 1] === cell) return true;
    }
  }
  return false;
}

window.addEventListener('keydown', (event) => {
  const keyMap = {
    ArrowLeft: 'left',
    ArrowRight: 'right',
    ArrowUp: 'up',
    ArrowDown: 'down'
  };
  const direction = keyMap[event.key];
  if (direction) {
    event.preventDefault();
    move(direction);
  }
});

let touchStartX = 0;
let touchStartY = 0;
boardEl.addEventListener('touchstart', (event) => {
  const touch = event.touches[0];
  touchStartX = touch.clientX;
  touchStartY = touch.clientY;
}, { passive: true });

boardEl.addEventListener('touchend', (event) => {
  const touch = event.changedTouches[0];
  const deltaX = touch.clientX - touchStartX;
  const deltaY = touch.clientY - touchStartY;
  if (Math.abs(deltaX) > Math.abs(deltaY)) {
    move(deltaX > 0 ? 'right' : 'left');
  } else {
    move(deltaY > 0 ? 'down' : 'up');
  }
});

newGameButton.addEventListener('click', init);

init();
updateScore();
