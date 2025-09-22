/* Snake Game — By Azlan
   Single-player classic snake.
   Save as script.js and ensure it's included after the canvas in HTML.
*/

(() => {
  const canvas = document.getElementById('gameCanvas');
  const scoreEl = document.getElementById('score');
  const startBtn = document.getElementById('startBtn');
  const pauseBtn = document.getElementById('pauseBtn');
  const restartBtn = document.getElementById('restartBtn');

  const ctx = canvas.getContext('2d', { alpha: false });

  // Game settings
  const GRID_COUNT = 20;          // number of cells per row/column
  let speed = 8;                  // cells per second (snake moves)
  const INITIAL_LENGTH = 4;

  // State
  let lastTime = 0;
  let delta = 0;
  let running = false;
  let paused = false;

  let cellSize = 20; // computed later
  let snake = [];
  let dir = { x: 1, y: 0 }; // initial direction (right)
  let nextDir = { x: 1, y: 0 };
  let apple = null;
  let score = 0;

  // Handle high-DPI to make canvas crisp
  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.floor(rect.width * dpr);
    canvas.height = Math.floor(rect.height * dpr);
    cellSize = Math.floor(canvas.width / GRID_COUNT);
    // adjust height to keep square cells (force canvas height = width)
    canvas.height = canvas.width;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw(); // redraw on resize
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  // Utility: random grid position not on snake
  function randomPos() {
    while (true) {
      const x = Math.floor(Math.random() * GRID_COUNT);
      const y = Math.floor(Math.random() * GRID_COUNT);
      if (!snake.some(s => s.x === x && s.y === y)) return { x, y };
    }
  }

  // Start / Reset
  function init() {
    snake = [];
    for (let i = INITIAL_LENGTH - 1; i >= 0; i--) {
      snake.push({ x: i, y: 0 });
    }
    dir = { x: 1, y: 0 };
    nextDir = { x: 1, y: 0 };
    apple = randomPos();
    score = 0;
    scoreEl.textContent = score;
    speed = 8;
  }

  // Game loop timing logic: move at fixed speed (cells per second)
  function gameLoop(timestamp) {
    if (!running) return;
    if (paused) {
      lastTime = timestamp;
      requestAnimationFrame(gameLoop);
      return;
    }

    if (!lastTime) lastTime = timestamp;
    const elapsed = (timestamp - lastTime) / 1000;
    lastTime = timestamp;
    delta += elapsed;

    const secondsPerMove = 1 / speed;
    if (delta >= secondsPerMove) {
      delta -= secondsPerMove;
      update();
    }
    draw();
    requestAnimationFrame(gameLoop);
  }

  // Update game state (movement, collisions)
  function update() {
    // apply buffered direction if valid (no 180-degree turn)
    if ((nextDir.x !== -dir.x || nextDir.y !== -dir.y)) {
      dir = nextDir;
    }

    const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

    // collision with walls => game over
    if (head.x < 0 || head.x >= GRID_COUNT || head.y < 0 || head.y >= GRID_COUNT) {
      gameOver();
      return;
    }

    // collision with self
    if (snake.some(segment => segment.x === head.x && segment.y === head.y)) {
      gameOver();
      return;
    }

    snake.unshift(head);

    // apple eaten?
    if (apple && head.x === apple.x && head.y === apple.y) {
      score += 10;
      scoreEl.textContent = score;
      apple = randomPos();
      // increase speed slightly every few apples
      if (score % 50 === 0) speed = Math.min(speed + 1, 20);
    } else {
      snake.pop(); // move forward: remove tail
    }
  }

  function gameOver() {
    running = false;
    paused = false;
    alert(`Game Over — Score: ${score}`);
  }

  // Draw grid, snake, apple
  function draw() {
    // clear
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // background
    drawRoundedRect(0, 0, canvas.width, canvas.height, 8);
    ctx.fillStyle = '#071220';
    ctx.fill();

    // add subtle grid lines (optional)
    ctx.save();
    ctx.globalAlpha = 0.06;
    ctx.strokeStyle = '#9fb0d1';
    ctx.lineWidth = 1;
    for (let i = 0; i <= GRID_COUNT; i++) {
      const pos = i * cellSize;
      // vertical lines
      ctx.beginPath();
      ctx.moveTo(pos + 0.5, 0);
      ctx.lineTo(pos + 0.5, canvas.height);
      ctx.stroke();
      // horizontal lines
      ctx.beginPath();
      ctx.moveTo(0, pos + 0.5);
      ctx.lineTo(canvas.width, pos + 0.5);
      ctx.stroke();
    }
    ctx.restore();

    // draw apple
    if (apple) {
      fillCell(apple.x, apple.y, '#ff4d6d', true);
    }

    // draw snake (head distinct)
    snake.forEach((s, i) => {
      if (i === 0) fillCell(s.x, s.y, '#7ef9c8', true);
      else fillCell(s.x, s.y, '#1ee2a1', false);
    });
  }

  function fillCell(gridX, gridY, color, glow = false) {
    const x = gridX * cellSize;
    const y = gridY * cellSize;
    const pad = Math.max(1, Math.floor(cellSize * 0.07));
    ctx.save();
    if (glow) {
      ctx.shadowColor = color;
      ctx.shadowBlur = Math.max(6, cellSize * 0.12);
    } else {
      ctx.shadowBlur = 0;
    }
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x + pad, y + pad, cellSize - pad * 2, cellSize - pad * 2, Math.max(4, cellSize * 0.12));
    ctx.fill();
    ctx.restore();
  }

  // minimal roundedRect polyfill for older browsers if needed
  CanvasRenderingContext2D.prototype.roundRect = CanvasRenderingContext2D.prototype.roundRect || function (x, y, w, h, r) {
    if (typeof r === 'number') r = { tl: r, tr: r, br: r, bl: r };
    this.beginPath();
    this.moveTo(x + r.tl, y);
    this.lineTo(x + w - r.tr, y);
    this.quadraticCurveTo(x + w, y, x + w, y + r.tr);
    this.lineTo(x + w, y + h - r.br);
    this.quadraticCurveTo(x + w, y + h, x + w - r.br, y + h);
    this.lineTo(x + r.bl, y + h);
    this.quadraticCurveTo(x, y + h, x, y + h - r.bl);
    this.lineTo(x, y + r.tl);
    this.quadraticCurveTo(x, y, x + r.tl, y);
    this.closePath();
  };

  // draw rounded rectangle background wrapper (optional)
  function drawRoundedRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.roundRect(x + 4, y + 4, w - 8, h - 8, r);
    ctx.fillStyle = '#06121a';
    ctx.fill();
  }

  // Input: keyboard
  window.addEventListener('keydown', (e) => {
    if (!running && (e.key === 'ArrowUp' || e.key === 'ArrowDown' || e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
      startGame();
    }
    switch (e.key) {
      case 'ArrowUp':    setNextDir(0, -1); break;
      case 'ArrowDown':  setNextDir(0, 1); break;
      case 'ArrowLeft':  setNextDir(-1, 0); break;
      case 'ArrowRight': setNextDir(1, 0); break;
      case ' ':
        if (running) togglePause();
        break;
    }
  });

  // On-screen mobile controls
  document.querySelectorAll('.mobile-controls .dir').forEach(btn => {
    btn.addEventListener('touchstart', (ev) => {
      ev.preventDefault();
      const d = btn.dataset.dir;
      setNextDirFromString(d);
      if (!running) startGame();
    }, { passive: false });

    btn.addEventListener('click', () => {
      const d = btn.dataset.dir;
      setNextDirFromString(d);
      if (!running) startGame();
    });
  });

  function setNextDirFromString(s) {
    switch (s) {
      case 'up': setNextDir(0, -1); break;
      case 'down': setNextDir(0, 1); break;
      case 'left': setNextDir(-1, 0); break;
      case 'right': setNextDir(1, 0); break;
    }
  }

  function setNextDir(x, y) {
    // prevent reversing into itself immediately if length>1
    if (snake.length > 1 && x === -dir.x && y === -dir.y) return;
    nextDir = { x, y };
  }

  // Buttons
  startBtn.addEventListener('click', () => startGame());
  pauseBtn.addEventListener('click', () => togglePause());
  restartBtn.addEventListener('click', () => {
    init();
    if (!running) {
      startGame();
    }
  });

  function startGame() {
    if (running) return;
    init();
    running = true;
    paused = false;
    lastTime = 0;
    delta = 0;
    requestAnimationFrame(gameLoop);
  }

  function togglePause() {
    if (!running) return;
    paused = !paused;
    pauseBtn.textContent = paused ? 'Resume' : 'Pause';
  }

  // Touch swipe support (simple)
  let touchStart = null;
  canvas.addEventListener('touchstart', (e) => {
    const t = e.touches[0];
    touchStart = { x: t.clientX, y: t.clientY };
  }, { passive: true });

  canvas.addEventListener('touchend', (e) => {
    if (!touchStart) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStart.x;
    const dy = t.clientY - touchStart.y;
    if (Math.abs(dx) > Math.abs(dy)) {
      if (dx > 20) setNextDir(1, 0);
      else if (dx < -20) setNextDir(-1, 0);
    } else {
      if (dy > 20) setNextDir(0, 1);
      else if (dy < -20) setNextDir(0, -1);
    }
    touchStart = null;
    if (!running) startGame();
  }, { passive: true });

  // initialize but do NOT start automatically
  init();
  draw();

  // Helpful developer keys in console:
  window.__snakeGame = {
    start: startGame,
    stop: () => { running = false; },
    setSpeed(s) { speed = s; },
    getState() { return { snake, apple, score, running, speed }; }
  };

})();
