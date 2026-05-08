/* =========================
   DOM ELEMENTS
========================= */
const board = document.getElementById("board");
const statusText = document.getElementById("status");

/* =========================
   GAME STATE
========================= */
let cells = [];
let currentPlayer = "X";
let gameActive = true;
let aiMode = false;

/* =========================
   LOCAL STORAGE DATA
========================= */
let players = JSON.parse(localStorage.getItem("players")) || {
  X: "Player X",
  O: "Player O",
  draw: "It's Draw"
};

let scores = JSON.parse(localStorage.getItem("scores")) || {
  X: 0,
  O: 0,
  draw: 0
};

let leaderboard = JSON.parse(localStorage.getItem("leaderboard")) || [];

/* =========================
   START GAME (SETUP)
========================= */
function startGame(){
  const xName = document.getElementById("playerX").value || "Player X";
  const oName = document.getElementById("playerO").value || "Player O";

  players = { X: xName, O: oName };

  /* ✅ RESET SESSION DATA */
  scores = { X: 0, O: 0, draw: 0 };
  leaderboard = [];

  /* ✅ CLEAR LOCAL STORAGE */
  localStorage.removeItem("scores");
  localStorage.removeItem("leaderboard");

  /* ✅ SAVE NEW PLAYER SESSION */
  localStorage.setItem("players", JSON.stringify(players));

  /* UI CHANGES */
  document.getElementById("setup").style.display = "none";
  document.querySelector(".container").style.display = "block";

  updateScoreUI();
  displayLeaderboard();
  updateStatus();
}

/* =========================
   CREATE BOARD
========================= */
function createBoard(){
  board.innerHTML = "";
  cells = [];

  for(let i = 0; i < 9; i++){
    const cell = document.createElement("div");
    cell.classList.add("cell");
    cell.addEventListener("click", handleMove);
    board.appendChild(cell);
    cells.push(cell);
  }
}

/* =========================
   HANDLE MOVE
========================= */
function handleMove(e){
  const cell = e.target;

  if(cell.textContent || !gameActive) return;

  cell.textContent = currentPlayer;
  cell.classList.add(currentPlayer);

  checkWinner();

  if(aiMode && gameActive && currentPlayer === "O"){
    setTimeout(aiMove, 400);
  }
}

/* =========================
   AI MOVE
========================= */
function aiMove(){
  let empty = cells.filter(c => !c.textContent);
  let move = empty[Math.floor(Math.random() * empty.length)];

  move.textContent = "O";
  move.classList.add("O");

  checkWinner();
}

/* =========================
   CHECK WINNER
========================= */
function checkWinner(){
  const patterns = [
    [0,1,2],[3,4,5],[6,7,8],
    [0,3,6],[1,4,7],[2,5,8],
    [0,4,8],[2,4,6]
  ];

  for(let p of patterns){
    let [a,b,c] = p;

    if(cells[a].textContent &&
       cells[a].textContent === cells[b].textContent &&
       cells[a].textContent === cells[c].textContent){

      highlightWin(a,b,c);

      let winner = cells[a].textContent;

      statusText.textContent = players[winner] + " Wins! 🎉";

      scores[winner]++;
      saveScores();

      updateLeaderboard(players[winner]);

      gameActive = false;
      return;
    }
  }

  if(cells.every(c => c.textContent)){
    statusText.textContent = "It's a Draw!";
    scores.draw++;
    saveScores();
    gameActive = false;
    return;
  }

  currentPlayer = currentPlayer === "X" ? "O" : "X";
  updateStatus();
}

/* =========================
   UPDATE STATUS
========================= */
function updateStatus(){
  statusText.textContent = players[currentPlayer] + "'s Turn";
}

/* =========================
   WIN HIGHLIGHT
========================= */
function highlightWin(a,b,c){
  cells[a].classList.add("win");
  cells[b].classList.add("win");
  cells[c].classList.add("win");
}

/* =========================
   SCORE SYSTEM
========================= */
function saveScores(){
  localStorage.setItem("scores", JSON.stringify(scores));
  updateScoreUI();
}

function updateScoreUI(){
  document.getElementById("xScore").textContent = scores.X;
  document.getElementById("oScore").textContent = scores.O;
  document.getElementById("drawScore").textContent = scores.draw;
}

/* =========================
   LEADERBOARD
========================= */
function updateLeaderboard(name){
  let existing = leaderboard.find(p => p.name === name);

  if(existing){
    existing.wins++;
  } else {
    leaderboard.push({ name: name, wins: 1 });
  }

  leaderboard.sort((a,b) => b.wins - a.wins);
  leaderboard = leaderboard.slice(0,5);

  localStorage.setItem("leaderboard", JSON.stringify(leaderboard));
  displayLeaderboard();
}

function displayLeaderboard(){
  const list = document.getElementById("leaderboardList");
  if(!list) return;

  list.innerHTML = "";

  leaderboard.forEach((player,index)=>{
    let li = document.createElement("li");
    li.textContent = `${index+1}. ${player.name} - ${player.wins}`;
    list.appendChild(li);
  });
}

/* =========================
   CONTROLS
========================= */
function restartGame(){
  currentPlayer = "X";
  gameActive = true;
  createBoard();
  updateStatus();
}

function toggleAI(){
  aiMode = !aiMode;
  document.getElementById("aiBtn").textContent = "AI: " + (aiMode ? "ON" : "OFF");
}

/* =========================
   PARTICLE BACKGROUND
========================= */
const canvas = document.getElementById("particles");
const ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let particles = [];

for(let i=0;i<80;i++){
  particles.push({
    x:Math.random()*canvas.width,
    y:Math.random()*canvas.height,
    size:Math.random()*3,
    speedX:(Math.random()-0.5),
    speedY:(Math.random()-0.5)
  });
}

function animateParticles(){
  ctx.clearRect(0,0,canvas.width,canvas.height);

  particles.forEach(p=>{
    p.x += p.speedX;
    p.y += p.speedY;

    if(p.x<0||p.x>canvas.width) p.speedX*=-1;
    if(p.y<0||p.y>canvas.height) p.speedY*=-1;

    ctx.fillStyle = "rgba(0,198,255,0.7)";
    ctx.beginPath();
    ctx.arc(p.x,p.y,p.size,0,Math.PI*2);
    ctx.fill();
  });

  requestAnimationFrame(animateParticles);
}

/* =========================
   INIT
========================= */
createBoard();
updateScoreUI();
displayLeaderboard();
animateParticles();

/* SHOW SETUP FIRST */
document.querySelector(".container").style.display = "none";