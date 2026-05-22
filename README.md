# Neon Grid Tic-Tac-Toe

A modern, responsive, and visual-heavy Tic-Tac-Toe web game featuring a glowing dark-neon aesthetic, synthesized retro sound effects, score tracking, and a smart AI opponent. Built using a **Python Flask** backend and **Vanilla HTML/CSS/JavaScript** frontend.

---

## 🚀 Features

- **Cyberpunk Dark Theme:** Sleek dark card layout with glowing neon animations, custom neon SVGs for game pieces, and fluid scaling transitions.
- **Synthesized Audio Engine:** Immersive 8-bit style sound effects generated on the fly via the browser's **Web Audio API** (requires no external audio assets). Includes unique tones for player moves, wins, draws, resets, and AI moves.
- **Smart AI Opponent (vs CPU):** Play against a heuristic-driven AI that dynamically looks to win, block your paths, control the center/corners, and counter diagonal fork traps. Includes an artificial delay to simulate "thinking" time.
- **Scoreboard Persistence:** Keeps track of Player X wins, Player O/CPU wins, and draws. Saved directly to browser `localStorage` to persist across page reloads.
- **Fully Accessible & Responsive:** Full grid and button layout support keyboard navigation, interactive scale indicators, and seamless layout adaptation from desktop to mobile screens.

---

## 📂 Folder Structure

```
d:/Projects/Tic-Tac-Toe/
├── app.py                  # Python Flask server (serves html page and static assets)
├── requirements.txt        # Backend dependencies (Flask)
├── README.md               # Setup and gameplay documentation (this file)
├── templates/
│   └── index.html          # Main HTML structures (scoreboard, control panel, 3x3 board)
└── static/
    ├── style.css           # Styling system, responsive grid layouts, and neon glow keyframes
    └── script.js           # Game loops, smart AI choice logic, and audio synthesizer
```

---

## 🛠️ Step-by-Step Setup Guide

Follow these steps to run the game locally on your Windows environment:

### Prerequisites
Make sure you have **Python 3.x** installed. You can check this by running `python --version` in your terminal.

### 1. Set Up a Virtual Environment (Recommended)
Open your terminal (PowerShell or Command Prompt) in the project directory `d:\Projects\Tic-Tac-Toe` and run:
```powershell
python -m venv venv
```

### 2. Activate the Virtual Environment
Activate the environment to keep your global libraries clean:
- **PowerShell:**
  ```powershell
  .\venv\Scripts\Activate.ps1
  ```
- **Command Prompt (CMD):**
  ```cmd
  .\venv\Scripts\activate.bat
  ```

### 3. Install Dependencies
Install the required packages listed in `requirements.txt`:
```powershell
pip install -r requirements.txt
```

### 4. Run the Flask Server
Run the Flask application:
```powershell
python app.py
```
You should see output indicating that the server is running on local address:
```
* Running on http://127.0.0.1:5000
```

### 5. Access the Game
Open your web browser and navigate to:
**[http://127.0.0.1:5000](http://127.0.0.1:5000)** or **[http://localhost:5000](http://localhost:5000)**

---

## 🎮 How to Play

1. **Choose Game Mode:**
   - **PvP (Player vs Player):** Take turns placing X and O markers locally with a friend on the same computer.
   - **vs CPU:** Test your strategy against a smart computer opponent (Computer plays as O).
2. **Placing Pieces:** Click or tap any empty grid cell. You can also navigate the cells using the `Tab` key and press `Enter` or `Space` to place a mark.
3. **Sound Effects:** Click the Sound icon (🔊/🔇) to toggle sound effects.
4. **Action Controls:**
   - **Restart Match:** Clears the 3x3 board and begins a fresh round.
   - **Reset Scores:** Wipes scoreboard data from `localStorage` and resets match history to `0`.

---

## 🔮 Optional Future Enhancements

If you are looking to build upon this project for portfolio upgrades, here are several recommended features:
- **Online Multiplayer (WebSockets):** Implement Flask-SocketIO to enable peer-to-peer real-time matches over the internet.
- **Multiple AI Difficulties:** Implement a standard Minimax algorithm with adjustable search depth for Easy, Medium, and Impossible settings.
- **Custom Board Sizes:** Extend the grid and check matching algorithms to support 4x4 or 5x5 grids (e.g., Gomoku/Tic-Tac-Toe variants).
- **Match Replays:** Allow players to view a step-by-step replay of their last game with custom forward/back controls.
