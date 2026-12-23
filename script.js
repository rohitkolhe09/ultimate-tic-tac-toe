
// ======================================
// ULTIMATE TIC TAC TOE - GAME LOGIC
// ======================================

// Game elements
const cells = document.querySelectorAll(".cell");
const statusText = document.getElementById("status");

const scoreX = document.getElementById("scoreX");
const scoreO = document.getElementById("scoreO");
const scoreDraw = document.getElementById("scoreDraw");

const resetBtn = document.getElementById("resetBtn");
const newGameBtn = document.getElementById("newGameBtn");

const twoPlayerBtn = document.getElementById("twoPlayer");
const computerBtn = document.getElementById("computer");

// Game variables
let board = ["", "", "", "", "", "", "", "", ""];
let currentPlayer = "X";
let gameActive = true;
let computerMode = false;
let scores = {
    X: 0,
    O: 0,
    draw: 0
};

// Winning combinations
const winningCombinations = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6]
];

// ======================================
// SOUND EFFECTS
// ======================================

let audioContext;

function playSound(frequency = 440, duration = 0.1) {
    try {
        audioContext ||= new (
            window.AudioContext ||
            window.webkitAudioContext
        )();

        if (audioContext.state === "suspended") {
            audioContext.resume();
        }

        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();

        oscillator.connect(gain);
        gain.connect(audioContext.destination);

        oscillator.frequency.value = frequency;
        oscillator.type = "sine";

        gain.gain.setValueAtTime(
            0.08,
            audioContext.currentTime
        );

        gain.gain.exponentialRampToValueAtTime(
            0.001,
            audioContext.currentTime + duration
        );

        oscillator.start();
        oscillator.stop(
            audioContext.currentTime + duration
        );
    } catch (error) {
        console.log("Audio is unavailable.");
    }
}

// ======================================
// PLAYER MOVE
// ======================================

function handleCellClick(event) {
    const index = Number(event.currentTarget.dataset.index);

    if (!gameActive || board[index] !== "") {
        return;
    }

    if (computerMode && currentPlayer === "O") {
        return;
    }

    makeMove(index);

    if (gameActive && computerMode && currentPlayer === "O") {
        statusText.textContent = "Computer is thinking...";

        setTimeout(() => {
            if (!gameActive || !computerMode) return;

            const computerMove = getComputerMove();

            if (computerMove !== -1) {
                makeMove(computerMove);
            }
        }, 500);
    }
}

// ======================================
// MAKE A MOVE
// ======================================

function makeMove(index) {
    if (!gameActive || board[index] !== "") {
        return;
    }

    board[index] = currentPlayer;

    cells[index].textContent = currentPlayer;
    cells[index].classList.add(
        currentPlayer.toLowerCase()
    );

    cells[index].disabled = true;

    playSound(
        currentPlayer === "X" ? 500 : 650
    );

    if (checkWinner()) {
        gameActive = false;

        scores[currentPlayer]++;
        updateScores();

        statusText.textContent =
            currentPlayer + " WINS THE GAME! 🎉";

        playSound(850, 0.35);

        return;
    }

    if (!board.includes("")) {
        gameActive = false;

        scores.draw++;
        updateScores();

        statusText.textContent = "IT'S A DRAW! 🤝";

        playSound(300, 0.3);

        return;
    }

    currentPlayer = currentPlayer === "X" ? "O" : "X";

    updateStatus();
}

// ======================================
// CHECK WINNER
// ======================================

function checkWinner() {
    for (const combination of winningCombinations) {
        const [a, b, c] = combination;

        if (
            board[a] !== "" &&
            board[a] === board[b] &&
            board[b] === board[c]
        ) {
            combination.forEach(index => {
                cells[index].classList.add("winner");
            });

            return true;
        }
    }

    return false;
}

// ======================================
// COMPUTER AI
// ======================================

function getComputerMove() {

    // 1. Try to win
    let move = findWinningMove("O");

    if (move !== -1) {
        return move;
    }

    // 2. Block the player's winning move
    move = findWinningMove("X");

    if (move !== -1) {
        return move;
    }

    // 3. Take the center
    if (board[4] === "") {
        return 4;
    }

    // 4. Take a corner
    const corners = [0, 2, 6, 8];

    const availableCorners = corners.filter(
        index => board[index] === ""
    );

    if (availableCorners.length > 0) {
        return availableCorners[
            Math.floor(Math.random() * availableCorners.length)
        ];
    }

    // 5. Take any remaining space
    const availableMoves = board
        .map((value, index) => value === "" ? index : -1)
        .filter(index => index !== -1);

    if (availableMoves.length > 0) {
        return availableMoves[
            Math.floor(Math.random() * availableMoves.length)
        ];
    }

    return -1;
}

// Find a move that completes a winning combination
function findWinningMove(player) {

    for (const combination of winningCombinations) {
        const values = combination.map(
            index => board[index]
        );

        const playerCount = values.filter(
            value => value === player
        ).length;

        const emptyCount = values.filter(
            value => value === ""
        ).length;

        if (playerCount === 2 && emptyCount === 1) {
            return combination[
                values.indexOf("")
            ];
        }
    }

    return -1;
}

// ======================================
// UPDATE STATUS
// ======================================

function updateStatus() {
    if (computerMode && currentPlayer === "O") {
        statusText.textContent = "Computer's turn";
    } else {
        statusText.textContent =
            "Player " + currentPlayer + "'s turn";
    }
}

// ======================================
// UPDATE SCOREBOARD
// ======================================

function updateScores() {
    scoreX.textContent = scores.X;
    scoreO.textContent = scores.O;
    scoreDraw.textContent = scores.draw;
}

// ======================================
// RESET ROUND
// ======================================

function resetRound() {
    board = ["", "", "", "", "", "", "", "", ""];

    currentPlayer = "X";
    gameActive = true;

    cells.forEach(cell => {
        cell.textContent = "";
        cell.className = "cell";
        cell.disabled = false;
    });

    updateStatus();
}

// ======================================
// NEW GAME
// ======================================

function newGame() {
    scores = {
        X: 0,
        O: 0,
        draw: 0
    };

    updateScores();
    resetRound();
}

// ======================================
// GAME MODE SELECTION
// ======================================

twoPlayerBtn.addEventListener("click", () => {
    computerMode = false;

    twoPlayerBtn.classList.add("active");
    computerBtn.classList.remove("active");

    newGame();
});

computerBtn.addEventListener("click", () => {
    computerMode = true;

    computerBtn.classList.add("active");
    twoPlayerBtn.classList.remove("active");

    newGame();
});

// ======================================
// BUTTON EVENTS
// ======================================

cells.forEach(cell => {
    cell.addEventListener("click", handleCellClick);
});

resetBtn.addEventListener("click", resetRound);

newGameBtn.addEventListener("click", newGame);

// ======================================
// START GAME
// ======================================

updateScores();
updateStatus();

console.log("Ultimate Tic Tac Toe loaded successfully!");
