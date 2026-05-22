/**
 * Neon Tic-Tac-Toe - Frontend Logic
 * Includes game loop, state persistence, synth audio generation, side selection, and smart AI mechanics.
 */

// --- Game Configurations & State ---
let board = Array(9).fill(null);
let currentPlayer = 'X'; // Player X starts first
let isGameActive = true;
let gameMode = 'pvp'; // 'pvp' or 'pvc'
let playerSide = 'X'; // Default side in PVC: Player plays as X
let soundMuted = false;
let scores = {
    x: 0,
    o: 0,
    draw: 0
};

// Winning lines (all possible 3-in-a-row paths)
const WINNING_COMBINATIONS = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
    [0, 4, 8], [2, 4, 6]             // Diagonals
];

// --- Audio Synthesizer (Web Audio API) ---
// Note: We initialize the AudioContext lazily on user interaction to avoid browser restrictions.
let audioCtx = null;

function initAudio() {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
}

/**
 * Play a synthesized sound effect using Web Audio API
 * @param {string} type - The type of sound ('move_x', 'move_o', 'win', 'draw', 'reset', 'ai_think')
 */
function playSound(type) {
    if (soundMuted) return;
    
    try {
        initAudio();
        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }

        const now = audioCtx.currentTime;
        const masterVolume = audioCtx.createGain();
        masterVolume.gain.setValueAtTime(0.12, now); // Control global volume to prevent loud pops
        masterVolume.connect(audioCtx.destination);

        if (type === 'move_x') {
            // High-pitched bright synth click (Cyan X vibe)
            const osc = audioCtx.createOscillator();
            const gainNode = audioCtx.createGain();
            
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(600, now);
            osc.frequency.exponentialRampToValueAtTime(1000, now + 0.08);
            
            gainNode.gain.setValueAtTime(1, now);
            gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
            
            osc.connect(gainNode);
            gainNode.connect(masterVolume);
            
            osc.start(now);
            osc.stop(now + 0.08);
            
        } else if (type === 'move_o') {
            // Slightly deeper round hollow pop (Magenta O vibe)
            const osc = audioCtx.createOscillator();
            const gainNode = audioCtx.createGain();
            
            osc.type = 'sine';
            osc.frequency.setValueAtTime(450, now);
            osc.frequency.exponentialRampToValueAtTime(250, now + 0.1);
            
            gainNode.gain.setValueAtTime(1.2, now);
            gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
            
            osc.connect(gainNode);
            gainNode.connect(masterVolume);
            
            osc.start(now);
            osc.stop(now + 0.1);
            
        } else if (type === 'win') {
            // Uplifting retro arcade win fanfare
            const notes = [261.63, 329.63, 392.00, 523.25]; // C4, E4, G4, C5
            const duration = 0.12;
            
            notes.forEach((freq, idx) => {
                const osc = audioCtx.createOscillator();
                const gainNode = audioCtx.createGain();
                
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(freq, now + idx * duration);
                
                gainNode.gain.setValueAtTime(0, now);
                gainNode.gain.linearRampToValueAtTime(1, now + idx * duration + 0.01);
                gainNode.gain.exponentialRampToValueAtTime(0.01, now + idx * duration + duration - 0.02);
                
                osc.connect(gainNode);
                gainNode.connect(masterVolume);
                
                osc.start(now + idx * duration);
                osc.stop(now + idx * duration + duration);
            });
            
        } else if (type === 'draw') {
            // Descending "sad trombone" style retro drone
            const osc = audioCtx.createOscillator();
            const gainNode = audioCtx.createGain();
            
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(220, now);
            osc.frequency.linearRampToValueAtTime(110, now + 0.4);
            
            gainNode.gain.setValueAtTime(1, now);
            gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.45);
            
            osc.connect(gainNode);
            gainNode.connect(masterVolume);
            
            osc.start(now);
            osc.stop(now + 0.45);
            
        } else if (type === 'reset') {
            // Retro laser sweep-up
            const osc = audioCtx.createOscillator();
            const gainNode = audioCtx.createGain();
            
            osc.type = 'sine';
            osc.frequency.setValueAtTime(300, now);
            osc.frequency.exponentialRampToValueAtTime(1200, now + 0.2);
            
            gainNode.gain.setValueAtTime(1, now);
            gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
            
            osc.connect(gainNode);
            gainNode.connect(masterVolume);
            
            osc.start(now);
            osc.stop(now + 0.2);

        } else if (type === 'ai_think') {
            // Soft digital mechanical tick
            const osc = audioCtx.createOscillator();
            const gainNode = audioCtx.createGain();
            
            osc.type = 'sine';
            osc.frequency.setValueAtTime(800, now);
            
            gainNode.gain.setValueAtTime(0.3, now);
            gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.03);
            
            osc.connect(gainNode);
            gainNode.connect(masterVolume);
            
            osc.start(now);
            osc.stop(now + 0.03);
        }
    } catch (e) {
        console.warn("Audio synthesis error, Web Audio API might be restricted or unsupported:", e);
    }
}

// --- DOM Cache Elements ---
const cells = document.querySelectorAll('.cell');
const statusBanner = document.getElementById('game-status');
const pvpBtn = document.getElementById('btn-pvp');
const pvcBtn = document.getElementById('btn-pvc');
const sideSelectContainer = document.getElementById('side-select-container');
const playXBtn = document.getElementById('btn-play-x');
const playOBtn = document.getElementById('btn-play-o');
const soundBtn = document.getElementById('btn-sound');
const soundIcon = document.getElementById('sound-icon');
const restartBtn = document.getElementById('btn-restart');
const resetScoresBtn = document.getElementById('btn-reset-scores');

// Overlay elements
const boardOverlay = document.getElementById('board-overlay');
const overlayTitle = document.getElementById('overlay-title');
const overlaySubtitle = document.getElementById('overlay-subtitle');
const overlayIcon = document.getElementById('overlay-icon');
const overlayRestartBtn = document.getElementById('btn-overlay-restart');

const scoreXEl = document.getElementById('score-x');
const scoreOEl = document.getElementById('score-o');
const scoreDrawEl = document.getElementById('score-draw');

const nameXEl = document.querySelector('#card-x .player-name');
const nameOEl = document.querySelector('#card-o .player-name');

const cardX = document.getElementById('card-x');
const cardO = document.getElementById('card-o');
const cardDraw = document.getElementById('card-draw');

// --- Initialization & Scoring Setup ---
function loadScores() {
    const savedScores = localStorage.getItem('neon_ttt_scores');
    if (savedScores) {
        try {
            scores = JSON.parse(savedScores);
        } catch(e) {
            console.error("Error loading persisted scores, resetting...", e);
        }
    }
    
    const savedSide = localStorage.getItem('neon_ttt_side');
    if (savedSide && (savedSide === 'X' || savedSide === 'O')) {
        playerSide = savedSide;
    }
    
    updateScoreUI();
    updateSideUI();
}

function saveScores() {
    localStorage.setItem('neon_ttt_scores', JSON.stringify(scores));
}

function saveSide() {
    localStorage.setItem('neon_ttt_side', playerSide);
}

function updateScoreUI() {
    scoreXEl.textContent = scores.x;
    scoreOEl.textContent = scores.o;
    scoreDrawEl.textContent = scores.draw;
    
    // Label Scoreboard labels based on Game Mode and Side Choice
    if (gameMode === 'pvc') {
        if (playerSide === 'X') {
            nameXEl.textContent = 'Player X';
            nameOEl.textContent = 'CPU (O)';
        } else {
            nameXEl.textContent = 'CPU (X)';
            nameOEl.textContent = 'Player O';
        }
    } else {
        nameXEl.textContent = 'Player X';
        nameOEl.textContent = 'Player O';
    }
}

function updateSideUI() {
    if (playerSide === 'X') {
        playXBtn.classList.add('active');
        playOBtn.classList.remove('active');
    } else {
        playXBtn.classList.remove('active');
        playOBtn.classList.add('active');
    }
}

// --- Game Logic functions ---

/**
 * Switches the current player turn.
 * Triggers AI moves if vs Computer mode and CPU's turn.
 */
function switchTurn() {
    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
    
    const gameBoard = document.getElementById('game-board');
    
    // Manage active state layout glows on scoreboard cards
    if (currentPlayer === 'X') {
        cardX.classList.add('active');
        cardO.classList.remove('active');
        cardDraw.classList.remove('active');
        
        const label = (gameMode === 'pvc' && playerSide === 'O') ? 'CPU (X)' : 'Player X';
        statusBanner.innerHTML = `<span class="status-player-x">${label}</span>'s Turn`;
    } else {
        cardX.classList.remove('active');
        cardO.classList.add('active');
        cardDraw.classList.remove('active');
        
        const label = (gameMode === 'pvc' && playerSide === 'X') ? 'CPU (O)' : 'Player O';
        statusBanner.innerHTML = `<span class="status-player-o">${label}</span>'s Turn`;
    }
    
    // PVC Turn processing:
    if (gameMode === 'pvc' && currentPlayer !== playerSide && isGameActive) {
        gameBoard.classList.add('cpu-turn');
        triggerAIMove();
    } else {
        gameBoard.classList.remove('cpu-turn');
    }
}

/**
 * Checks if there is a winner or a draw.
 * @returns {object|null} result - Details of victory or draw, or null if game continues.
 */
function checkGameStatus() {
    // 1. Check for a winner
    for (let combo of WINNING_COMBINATIONS) {
        const [a, b, c] = combo;
        if (board[a] && board[a] === board[b] && board[a] === board[c]) {
            return { type: 'win', winner: board[a], combination: combo };
        }
    }
    
    // 2. Check for a draw (no empty cells left)
    if (!board.includes(null)) {
        return { type: 'draw' };
    }
    
    return null;
}

/**
 * Handles cell selection by players.
 * @param {number} index - Index of the selected board cell (0-8)
 */
function handleCellClick(index) {
    // Prevent moves if cell is occupied, game is inactive, or it is CPU's turn
    if (board[index] || !isGameActive) return;
    if (gameMode === 'pvc' && currentPlayer !== playerSide) return;

    makeMove(index);
}

/**
 * Commit move to state and update UI.
 * @param {number} index - Board index
 */
function makeMove(index) {
    board[index] = currentPlayer;
    const cell = cells[index];
    
    // Render dynamic marker
    cell.classList.add(currentPlayer.toLowerCase());
    cell.setAttribute('aria-label', `Cell ${index + 1}, player ${currentPlayer}`);
    
    // Play sound based on active player
    playSound(currentPlayer === 'X' ? 'move_x' : 'move_o');
    
    // Verify status
    const status = checkGameStatus();
    if (status) {
        endGame(status);
    } else {
        switchTurn();
    }
}

/**
 * Handles Game ending logic (Win / Draw)
 */
function endGame(status) {
    isGameActive = false;
    
    cardX.classList.remove('active');
    cardO.classList.remove('active');
    cardDraw.classList.remove('active');
    
    document.getElementById('game-board').classList.remove('cpu-turn');

    if (status.type === 'win') {
        const winnerSymbol = status.winner;
        
        // Highlight winning tiles
        status.combination.forEach(idx => {
            cells[idx].classList.add(`win-highlight-${winnerSymbol.toLowerCase()}`);
        });

        // Update scores
        if (winnerSymbol === 'X') {
            scores.x++;
            cardX.classList.add('active');
            const winnerLabel = (gameMode === 'pvc' && playerSide === 'O') ? 'CPU (X)' : 'Player X';
            statusBanner.innerHTML = `🏆 <span class="status-player-x">${winnerLabel}</span> Wins!`;
            
            // Set up victory overlay properties
            const overlayTitleText = (gameMode === 'pvc') ? (playerSide === 'X' ? 'VICTORY!' : 'CPU DEFEAT') : 'PLAYER X WINS!';
            overlayTitle.textContent = overlayTitleText;
            overlaySubtitle.textContent = `Completed 3-in-a-row with X!`;
            overlayIcon.textContent = (gameMode === 'pvc' && playerSide === 'O') ? '🤖' : '🏆';
            boardOverlay.style.setProperty('--overlay-neon', 'var(--neon-cyan)');
            boardOverlay.style.setProperty('--overlay-neon-glow', 'var(--neon-cyan-glow)');
        } else {
            scores.o++;
            cardO.classList.add('active');
            const winnerLabel = (gameMode === 'pvc' && playerSide === 'X') ? 'CPU (O)' : 'Player O';
            statusBanner.innerHTML = `🏆 <span class="status-player-o">${winnerLabel}</span> Wins!`;
            
            // Set up victory overlay properties
            const overlayTitleText = (gameMode === 'pvc') ? (playerSide === 'O' ? 'VICTORY!' : 'CPU DEFEAT') : 'PLAYER O WINS!';
            overlayTitle.textContent = overlayTitleText;
            overlaySubtitle.textContent = `Completed 3-in-a-row with O!`;
            overlayIcon.textContent = (gameMode === 'pvc' && playerSide === 'X') ? '🤖' : '🏆';
            boardOverlay.style.setProperty('--overlay-neon', 'var(--neon-magenta)');
            boardOverlay.style.setProperty('--overlay-neon-glow', 'var(--neon-magenta-glow)');
        }
        
        saveScores();
        updateScoreUI();
        playSound('win');
        
    } else if (status.type === 'draw') {
        scores.draw++;
        cardDraw.classList.add('active');
        statusBanner.innerHTML = `<span class="status-draw">🤝 Match Drawn!</span>`;
        
        overlayTitle.textContent = 'DRAW MATCH';
        overlaySubtitle.textContent = 'The board is completely locked!';
        overlayIcon.textContent = '🤝';
        boardOverlay.style.setProperty('--overlay-neon', 'var(--neon-yellow)');
        boardOverlay.style.setProperty('--overlay-neon-glow', 'var(--neon-yellow-glow)');
        
        saveScores();
        updateScoreUI();
        playSound('draw');
    }
    
    // Display the overlay screen
    setTimeout(() => {
        if (!isGameActive) {
            boardOverlay.classList.add('active');
        }
    }, 400);
}

/**
 * Resets the 3x3 board for a new round
 */
function restartMatch() {
    board.fill(null);
    isGameActive = true;
    currentPlayer = 'X';
    
    const gameBoard = document.getElementById('game-board');
    gameBoard.classList.remove('cpu-turn');
    
    // Dismiss overlay
    boardOverlay.classList.remove('active');
    
    // Reset Board grid cells in UI
    cells.forEach(cell => {
        cell.className = 'cell'; // clears 'x', 'o', and 'win-highlight-*' classes
        cell.removeAttribute('aria-label');
    });
    
    updateScoreUI();
    
    if (gameMode === 'pvc' && playerSide === 'O') {
        // CPU starts as X
        cardX.classList.add('active');
        cardO.classList.remove('active');
        cardDraw.classList.remove('active');
        statusBanner.innerHTML = `<span class="status-player-x">CPU (X)</span> is thinking...`;
        gameBoard.classList.add('cpu-turn');
        triggerAIMove();
    } else {
        // Human X starts
        cardX.classList.add('active');
        cardO.classList.remove('active');
        cardDraw.classList.remove('active');
        const label = (gameMode === 'pvc') ? 'Player X' : 'Player X';
        statusBanner.innerHTML = `<span class="status-player-x">${label}</span>'s Turn`;
    }
    
    playSound('reset');
}

/**
 * Hard Reset scores and clear LocalStorage.
 */
function resetScores() {
    scores = { x: 0, o: 0, draw: 0 };
    saveScores();
    updateScoreUI();
    restartMatch();
}

// --- Smart AI Engine (Heuristics) ---

/**
 * Triggers the AI's move phase with visual and audio response.
 */
function triggerAIMove() {
    // Artificial timeout so AI move is pleasant to read
    setTimeout(() => {
        if (!isGameActive) return;
        
        const aiIndex = getBestMove();
        makeMove(aiIndex);
    }, 650);
}

/**
 * Smart Heuristic Choice Maker.
 * Checks for wins first, then blocks opponent wins, then takes center/corners.
 */
function getBestMove() {
    const cpuSide = playerSide === 'X' ? 'O' : 'X';
    const humanSide = playerSide;
    
    // 1. Look for Win: Can CPU win in this turn?
    for (let combo of WINNING_COMBINATIONS) {
        const cpuMoves = combo.filter(idx => board[idx] === cpuSide);
        const emptyMoves = combo.filter(idx => board[idx] === null);
        if (cpuMoves.length === 2 && emptyMoves.length === 1) {
            return emptyMoves[0];
        }
    }
    
    // 2. Look for Block: Is human about to win? Block them.
    for (let combo of WINNING_COMBINATIONS) {
        const humanMoves = combo.filter(idx => board[idx] === humanSide);
        const emptyMoves = combo.filter(idx => board[idx] === null);
        if (humanMoves.length === 2 && emptyMoves.length === 1) {
            return emptyMoves[0];
        }
    }
    
    // 3. Strategic: Take the center cell if open
    const CENTER_CELL = 4;
    if (board[CENTER_CELL] === null) {
        return CENTER_CELL;
    }
    
    // 4. Strategic: Take opposite corners if possible, or any available corners
    const CORNERS = [0, 2, 6, 8];
    const availableCorners = CORNERS.filter(idx => board[idx] === null);
    
    // Simple double-check for special diagonal setups:
    // If player holds opposite corners, take a side edge (1, 3, 5, 7) to block fork setups
    if (board[0] === humanSide && board[8] === humanSide && board[4] === cpuSide) {
        const EDGES = [1, 3, 5, 7];
        const availableEdges = EDGES.filter(idx => board[idx] === null);
        if (availableEdges.length > 0) return availableEdges[Math.floor(Math.random() * availableEdges.length)];
    }
    if (board[2] === humanSide && board[6] === humanSide && board[4] === cpuSide) {
        const EDGES = [1, 3, 5, 7];
        const availableEdges = EDGES.filter(idx => board[idx] === null);
        if (availableEdges.length > 0) return availableEdges[Math.floor(Math.random() * availableEdges.length)];
    }
    
    // Otherwise pick an open corner
    if (availableCorners.length > 0) {
        return availableCorners[Math.floor(Math.random() * availableCorners.length)];
    }
    
    // 5. Fallback: Choose any remaining spot randomly
    const remainingIndices = [];
    board.forEach((val, idx) => {
        if (val === null) remainingIndices.push(idx);
    });
    return remainingIndices[Math.floor(Math.random() * remainingIndices.length)];
}

// --- Settings & UI Interaction Handlers ---

function updateModeSelector(mode) {
    gameMode = mode;
    
    if (mode === 'pvp') {
        pvpBtn.classList.add('active');
        pvcBtn.classList.remove('active');
        sideSelectContainer.classList.add('hidden');
    } else {
        pvpBtn.classList.remove('active');
        pvcBtn.classList.add('active');
        sideSelectContainer.classList.remove('hidden');
    }
    
    restartMatch();
}

function updateSideSelector(side) {
    playerSide = side;
    saveSide();
    updateSideUI();
    restartMatch();
}

function toggleSound() {
    soundMuted = !soundMuted;
    
    if (soundMuted) {
        soundIcon.textContent = '🔇';
        soundBtn.setAttribute('aria-label', 'Sound muted, click to unmute');
    } else {
        soundIcon.textContent = '🔊';
        soundBtn.setAttribute('aria-label', 'Sound active, click to mute');
        playSound('move_x');
    }
}

// --- Event Listeners ---

// Cell click actions
cells.forEach((cell, idx) => {
    cell.addEventListener('click', () => {
        initAudio();
        handleCellClick(idx);
    });
    
    cell.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            initAudio();
            handleCellClick(idx);
        }
    });
});

// Settings & controls click triggers
pvpBtn.addEventListener('click', () => {
    initAudio();
    updateModeSelector('pvp');
});

pvcBtn.addEventListener('click', () => {
    initAudio();
    updateModeSelector('pvc');
});

playXBtn.addEventListener('click', () => {
    initAudio();
    updateSideSelector('X');
});

playOBtn.addEventListener('click', () => {
    initAudio();
    updateSideSelector('O');
});

soundBtn.addEventListener('click', () => {
    initAudio();
    toggleSound();
});

restartBtn.addEventListener('click', () => {
    initAudio();
    restartMatch();
});

resetScoresBtn.addEventListener('click', () => {
    initAudio();
    resetScores();
});

// Bind Overlay play again button
overlayRestartBtn.addEventListener('click', () => {
    initAudio();
    restartMatch();
});

// --- Page Load Actions ---
document.addEventListener('DOMContentLoaded', () => {
    loadScores();
    updateModeSelector(gameMode);
    
    // Warm up audio context on body pointer interactions
    document.body.addEventListener('click', initAudio, { once: true });
});
