const cells = document.querySelectorAll(".cell");
const statusText = document.getElementById("statusText");
const restartBtn = document.getElementById("restartBtn");
const modeSelect = document.getElementById("mode");
const difficultySelect = document.getElementById("difficulty");
const themeToggle = document.getElementById("themeToggle");

let options = ["", "", "", "", "", "", "", "", ""];
let currentPlayer = "X";
let running = false;
let mode = "pvp";
let difficulty = "easy";

const winConditions = [
  [0,1,2], [3,4,5], [6,7,8],
  [0,3,6], [1,4,7], [2,5,8],
  [0,4,8], [2,4,6]
];

init();

function init() {
  cells.forEach(cell => cell.addEventListener("click", cellClicked));
  restartBtn.addEventListener("click", restartGame);
  modeSelect.addEventListener("change", () => {
    mode = modeSelect.value;
    restartGame();
  });
  difficultySelect.addEventListener("change", () => {
    difficulty = difficultySelect.value;
    restartGame();
  });
  themeToggle.addEventListener("click", toggleTheme);
  statusText.textContent = `Player ${currentPlayer}'s turn`;
  running = true;
}

function cellClicked() {
  const index = this.dataset.index;
  if (options[index] !== "" || !running) return;

  updateCell(this, index);
  checkWinner();

  if (running && mode === "ai" && currentPlayer === "O") {
    setTimeout(computerMove, 500);
  }
}

function updateCell(cell, index) {
  options[index] = currentPlayer;
  cell.textContent = currentPlayer;
}

function changePlayer() {
  currentPlayer = currentPlayer === "X" ? "O" : "X";
  statusText.textContent = `Player ${currentPlayer}'s turn`;
}

function checkWinner() {
  let roundWon = false;

  for (let condition of winConditions) {
    const [a, b, c] = condition;
    if (options[a] && options[a] === options[b] && options[a] === options[c]) {
      roundWon = true;
      break;
    }
  }

  if (roundWon) {
    statusText.textContent = `Player ${currentPlayer} wins!`;
    running = false;
  } else if (!options.includes("")) {
    statusText.textContent = `Draw!`;
    running = false;
  } else {
    changePlayer();
  }
}

function restartGame() {
  options = ["", "", "", "", "", "", "", "", ""];
  currentPlayer = "X";
  running = true;
  cells.forEach(cell => cell.textContent = "");
  statusText.textContent = `Player ${currentPlayer}'s turn`;
  if (mode === "ai" && currentPlayer === "O") {
    setTimeout(computerMove, 500);
  }
}

function toggleTheme() {
  document.body.classList.toggle("light-theme");
}

// ---------------- AI Logic ------------------

function computerMove() {
  let move;
  if (difficulty === "easy") {
    move = getRandomMove();
  } else if (difficulty === "medium") {
    move = getBlockingMove() ?? getRandomMove();
  } else {
    move = getBestMove();
  }

  if (move !== null) {
    const cell = cells[move];
    updateCell(cell, move);
    checkWinner();
  }
}

function getRandomMove() {
  const empty = options.map((val, i) => val === "" ? i : null).filter(i => i !== null);
  return empty.length ? empty[Math.floor(Math.random() * empty.length)] : null;
}

function getBlockingMove() {
  // Check if AI can win first
  for (let [a, b, c] of winConditions) {
    const line = [options[a], options[b], options[c]];
    if (line.filter(val => val === "O").length === 2 && line.includes("")) {
      return [a, b, c][line.indexOf("")];
    }
  }

  // Then block player if they're about to win
  for (let [a, b, c] of winConditions) {
    const line = [options[a], options[b], options[c]];
    if (line.filter(val => val === "X").length === 2 && line.includes("")) {
      return [a, b, c][line.indexOf("")];
    }
  }

  return null;
}

// Minimax Algorithm
function getBestMove() {
  let bestScore = -Infinity;
  let move;
  for (let i = 0; i < options.length; i++) {
    if (options[i] === "") {
      options[i] = "O";
      let score = minimax(options, 0, false);
      options[i] = "";
      if (score > bestScore) {
        bestScore = score;
        move = i;
      }
    }
  }
  return move ?? getRandomMove();
}

function minimax(board, depth, isMaximizing) {
  const result = checkMiniWinner(board);
  if (result !== null) return scores[result];

  if (isMaximizing) {
    let best = -Infinity;
    for (let i = 0; i < board.length; i++) {
      if (board[i] === "") {
        board[i] = "O";
        best = Math.max(best, minimax(board, depth + 1, false));
        board[i] = "";
      }
    }
    return best;
  } else {
    let best = Infinity;
    for (let i = 0; i < board.length; i++) {
      if (board[i] === "") {
        board[i] = "X";
        best = Math.min(best, minimax(board, depth + 1, true));
        board[i] = "";
      }
    }
    return best;
  }
}

function checkMiniWinner(board) {
  for (let [a, b, c] of winConditions) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return board[a];
    }
  }
  return board.includes("") ? null : "tie";
}

const scores = {
  X: -1,
  O: 1,
  tie: 0
};
