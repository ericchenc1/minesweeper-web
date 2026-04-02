/**
 * Minesweeper Game Logic
 * 扫雷游戏核心逻辑
 */

class Minesweeper {
  constructor(rows = 9, cols = 9, mines = 10) {
    this.rows = rows;
    this.cols = cols;
    this.mines = mines;
    this.board = [];
    this.gameOver = false;
    this.firstClick = true;
    this.flags = 0;
    this.timer = 0;
    this.timerInterval = null;
    this.revealed = 0;
  }

  init() {
    this.createEmptyBoard();
    this.render();
    this.startTimer();
  }

  createEmptyBoard() {
    this.board = [];
    for (let r = 0; r < this.rows; r++) {
      const row = [];
      for (let c = 0; c < this.cols; c++) {
        row.push({
          r, c,
          isMine: false,
          isRevealed: false,
          isFlagged: false,
          neighborMines: 0
        });
      }
      this.board.push(row);
    }
  }

  placeMines(excludeR, excludeC) {
    let placed = 0;
    while (placed < this.mines) {
      const r = Math.floor(Math.random() * this.rows);
      const c = Math.floor(Math.random() * this.cols);
      // 避免第一点击位置及其周围放置地雷
      if (Math.abs(r - excludeR) <= 1 && Math.abs(c - excludeC) <= 1) continue;
      if (!this.board[r][c].isMine) {
        this.board[r][c].isMine = true;
        placed++;
      }
    }
    this.calculateNeighborMines();
  }

  calculateNeighborMines() {
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        if (this.board[r][c].isMine) continue;
        let count = 0;
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const nr = r + dr, nc = c + dc;
            if (nr >= 0 && nr < this.rows && nc >= 0 && nc < this.cols) {
              if (this.board[nr][nc].isMine) count++;
            }
          }
        }
        this.board[r][c].neighborMines = count;
      }
    }
  }

  reveal(r, c) {
    if (this.gameOver) return;
    if (r < 0 || r >= this.rows || c < 0 || c >= this.cols) return;
    const cell = this.board[r][c];
    if (cell.isRevealed || cell.isFlagged) return;

    // 第一次点击时放置地雷
    if (this.firstClick) {
      this.placeMines(r, c);
      this.firstClick = false;
    }

    cell.isRevealed = true;
    this.revealed++;

    if (cell.isMine) {
      this.gameLost(r, c);
      return;
    }

    // 如果周围没有地雷，自动展开周围区域
    if (cell.neighborMines === 0) {
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          this.reveal(r + dr, c + dc);
        }
      }
    }

    this.checkWin();
    this.render();
  }

  toggleFlag(r, c) {
    if (this.gameOver) return;
    const cell = this.board[r][c];
    if (cell.isRevealed) return;

    if (cell.isFlagged) {
      cell.isFlagged = false;
      this.flags--;
    } else {
      cell.isFlagged = true;
      this.flags++;
    }
    this.updateMineCount();
    this.render();
  }

  checkWin() {
    const totalCells = this.rows * this.cols;
    if (this.revealed === totalCells - this.mines) {
      this.gameWon();
    }
  }

  gameLost(hitR, hitC) {
    this.gameOver = true;
    this.stopTimer();
    // 显示所有地雷
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const cell = this.board[r][c];
        if (cell.isMine) {
          cell.isRevealed = true;
        }
      }
    }
    this.board[hitR][hitC].mineHit = true;
    this.render();
    this.showOverlay('💥 游戏结束', '#e74c3c');
  }

  gameWon() {
    this.gameOver = true;
    this.stopTimer();
    this.showOverlay('🎉 胜利！', '#2ecc71');
  }

  showOverlay(text, color) {
    const overlay = document.getElementById('game-over-overlay');
    const textEl = document.getElementById('game-over-text');
    textEl.textContent = text;
    textEl.style.color = color;
    overlay.classList.remove('hidden');
  }

  hideOverlay() {
    document.getElementById('game-over-overlay').classList.add('hidden');
  }

  startTimer() {
    this.stopTimer();
    this.timer = 0;
    this.updateTimer();
    this.timerInterval = setInterval(() => {
      this.timer++;
      this.updateTimer();
    }, 1000);
  }

  stopTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }

  updateTimer() {
    document.getElementById('timer').textContent = `⏱️ ${this.timer}`;
  }

  updateMineCount() {
    const remaining = this.mines - this.flags;
    document.getElementById('mine-count').textContent = `💣 ${remaining}`;
  }

  reset() {
    this.gameOver = false;
    this.firstClick = true;
    this.flags = 0;
    this.revealed = 0;
    this.stopTimer();
    this.hideOverlay();
    this.updateMineCount();
    this.init();
  }

  render() {
    const boardEl = document.getElementById('board');
    boardEl.style.gridTemplateColumns = `repeat(${this.cols}, 1fr)`;
    boardEl.innerHTML = '';

    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const cell = this.board[r][c];
        const cellEl = document.createElement('div');
        cellEl.className = 'cell';
        cellEl.dataset.r = r;
        cellEl.dataset.c = c;

        if (cell.isRevealed) {
          cellEl.classList.add('revealed');
          if (cell.isMine) {
            cellEl.textContent = '💣';
            if (cell.mineHit) {
              cellEl.classList.add('mine-hit');
            } else {
              cellEl.classList.add('mine-reveal');
            }
          } else if (cell.neighborMines > 0) {
            cellEl.textContent = cell.neighborMines;
            cellEl.classList.add(`n${cell.neighborMines}`);
          }
        } else {
          cellEl.classList.add('hidden');
          if (cell.isFlagged) {
            cellEl.classList.add('flagged');
            cellEl.textContent = '🚩';
          }
        }

        // 事件绑定
        cellEl.addEventListener('click', () => this.reveal(r, c));
        cellEl.addEventListener('contextmenu', (e) => {
          e.preventDefault();
          this.toggleFlag(r, c);
        });

        boardEl.appendChild(cellEl);
      }
    }
  }
}

// ========== UI Initialization ==========
let game = new Minesweeper(9, 9, 10);

document.addEventListener('DOMContentLoaded', () => {
  game.init();
  game.updateMineCount();

  // 难度选择
  document.querySelectorAll('.diff-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.diff-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const rows = parseInt(btn.dataset.rows);
      const cols = parseInt(btn.dataset.cols);
      const mines = parseInt(btn.dataset.mines);
      game = new Minesweeper(rows, cols, mines);
      game.init();
      game.updateMineCount();
    });
  });

  // 重置按钮
  document.getElementById('reset-btn').addEventListener('click', () => {
    game.reset();
  });

  // 弹窗重新开始
  document.getElementById('overlay-restart').addEventListener('click', () => {
    game.reset();
  });
});
