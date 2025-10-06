const player = document.getElementById('player');
const obstacle = document.getElementById('obstacle');
const scoreDisplay = document.getElementById('score');
const gameOverScreen = document.getElementById('game-over-screen');
const finalScoreDisplay = document.getElementById('final-score');
const restartButton = document.getElementById('restart-button');
const gameContainer = document.getElementById('game-container');

// Elements for UI
const startScreen = document.getElementById('start-screen');
const startButton = document.getElementById('start-button');
const instructionsScreen = document.getElementById('instructions-screen');
const instructionsButton = document.getElementById('instructions-button');
const backToMenuButton = document.getElementById('back-to-menu-button');

// ตัวแปรสำหรับขนาดสิ่งกีดขวาง
const normalObstacleHeight = 40;
const largeObstacleHeight = 60; 

let playerBottom = 0;
let isJumping = false;
let obstacleLeft = 800;
let score = 0;
let gameOver = true; 
let scoreCounted = false; // <-- NEW: ตัวแปรสำหรับนับคะแนน
let gameInterval;
let obstacleInterval; // ใช้สำหรับ setTimeout

const gameWidth = 800;
const groundHeight = 0;
const obstacleSpeed = 7; // <-- NEW: ความเร็วแครอทที่ 7

// --- ฟังก์ชันสำหรับเกม ---

function initGame() {
    player.classList.add('hidden');
    obstacle.classList.add('hidden');
    scoreDisplay.classList.add('hidden');
    gameOverScreen.classList.add('hidden');
    instructionsScreen.classList.add('hidden');
    startScreen.classList.remove('hidden'); 
}

function startGame() {
    // 1. Reset Game State
    playerBottom = 0;
    isJumping = false;
    obstacleLeft = gameWidth;
    score = 0;
    gameOver = false;
    scoreCounted = false; // <-- รีเซ็ตตัวแปรนับคะแนน
    scoreDisplay.textContent = `คะแนน: ${score}`;

    // 2. Hide UI Screens and Show Game Elements
    startScreen.classList.add('hidden');
    instructionsScreen.classList.add('hidden');
    gameOverScreen.classList.add('hidden');
    
    player.classList.remove('hidden');
    obstacle.classList.remove('hidden');
    scoreDisplay.classList.remove('hidden');

    // 3. Reset Positions and Styles
    player.style.bottom = `${playerBottom}px`;
    obstacle.style.left = `${obstacleLeft}px`;

    // 4. Start Game Loops
    clearInterval(gameInterval);
    clearTimeout(obstacleInterval); 
    gameInterval = setInterval(gameLoop, 20); 

    // เริ่มการสร้างสิ่งกีดขวาง 
    generateObstacle(); 
}

function gameLoop() {
    if (gameOver) {
        clearInterval(gameInterval);
        clearTimeout(obstacleInterval);
        return;
    }

    // Gravity
    if (playerBottom > groundHeight && !isJumping) {
        playerBottom -= 5;
        player.style.bottom = `${playerBottom}px`;
    }

    // Obstacle movement
    obstacleLeft -= obstacleSpeed; // ใช้ตัวแปรความเร็ว 7
    obstacle.style.left = `${obstacleLeft}px`;

    // NEW: การนับคะแนนเมื่อกระโดดข้ามสำเร็จ
    // นับคะแนนเมื่อสิ่งกีดขวางพ้นตำแหน่งของกระต่ายไปทางซ้ายแล้ว และยังไม่ถูกนับ
    if (obstacleLeft + obstacle.offsetWidth < player.offsetLeft && !scoreCounted) {
        score++;
        scoreDisplay.textContent = `คะแนน: ${score}`;
        scoreCounted = true; // ตั้งค่าเป็น true เพื่อไม่ให้คะแนนเพิ่มซ้ำ
    }

    // Collision detection
    const playerRect = player.getBoundingClientRect();
    const obstacleRect = obstacle.getBoundingClientRect();

    if (
        playerRect.left < obstacleRect.right &&
        playerRect.right > obstacleRect.left &&
        playerRect.top < obstacleRect.bottom &&
        playerRect.bottom > obstacleRect.top
    ) {
        endGame();
    }
}

function jump() {
    if (isJumping || gameOver) return;
    isJumping = true;
    let jumpHeight = 250; // ความสูง
    let jumpSpeed = 12;  // ความเร็วขึ้นลง
    let intervalTime = 15; // เวลาหน่วง

    // ส่วนกระโดดขึ้น
    let upInterval = setInterval(() => {
        if (playerBottom < groundHeight + jumpHeight) {
            playerBottom += jumpSpeed;
            player.style.bottom = `${playerBottom}px`;
        } else {
            clearInterval(upInterval);
            // ส่วนตกลง
            let downInterval = setInterval(() => {
                if (playerBottom > groundHeight) {
                    playerBottom -= jumpSpeed;
                    player.style.bottom = `${playerBottom}px`;
                } else {
                    clearInterval(downInterval);
                    playerBottom = groundHeight;
                    player.style.bottom = `${playerBottom}px`;
                    isJumping = false;
                }
            }, intervalTime);
        }
    }, intervalTime);
}

function generateObstacle() {
    if (gameOver) return;

    // รีเซ็ตตัวนับคะแนนสำหรับแครอทอันใหม่
    scoreCounted = false; 

    // 1. สุ่มขนาด
    const isLarge = Math.random() < 0.3; 
    let newHeight = isLarge ? largeObstacleHeight : normalObstacleHeight;
    
    // กำหนดขนาดของสิ่งกีดขวาง
    obstacle.style.height = `${newHeight}px`;
    obstacle.style.width = `${newHeight}px`;

    // รีเซ็ตตำแหน่งให้แครอทเกิดจากขวา
    obstacleLeft = gameWidth;
    obstacle.style.left = `${obstacleLeft}px`;

    // 2. ตั้งเวลารอให้แครอทอันนี้เคลื่อนที่พ้นจอ
    // คำนวณเวลาที่แครอทจะเคลื่อนที่พ้นจอ (gameWidth / (Speed * 20ms))
    const timeToClear = (gameWidth / obstacleSpeed) * 20; 

    // 3. สุ่มเวลาเกิดแครอทถัดไป: ใช้เวลาพ้นจอเป็น 'ค่าต่ำสุด' เพื่อแก้บั๊ก
    // สุ่มเพิ่มอีก 500ms ถึง 1500ms เพื่อเว้นช่องว่างระหว่างแครอท
    let nextSpawnTime = timeToClear + (Math.random() * 1000 + 500); 
    
    // ตั้งเวลาหน่วงสำหรับสิ่งกีดขวางถัดไป
    obstacleInterval = setTimeout(generateObstacle, nextSpawnTime);
}

function endGame() {
    gameOver = true;
    finalScoreDisplay.textContent = score;
    gameOverScreen.classList.remove('hidden');
    
    // ซ่อนองค์ประกอบเกมหลัก
    player.classList.add('hidden');
    obstacle.classList.add('hidden');
    scoreDisplay.classList.add('hidden');
    
    console.log("Game Over! Score:", score);
}

// --- Event Listeners ---

document.addEventListener('keydown', (event) => {
    if (event.code === 'Space' && !gameOver) {
        jump();
    }
});

// การควบคุม UI
startButton.addEventListener('click', startGame);
restartButton.addEventListener('click', startGame);

instructionsButton.addEventListener('click', () => {
    startScreen.classList.add('hidden');
    instructionsScreen.classList.remove('hidden');
});

backToMenuButton.addEventListener('click', () => {
    instructionsScreen.classList.add('hidden');
    startScreen.classList.remove('hidden');
});

// --- เริ่มต้น: เรียกฟังก์ชัน initGame เพื่อแสดงหน้าปกเกม ---
window.onload = initGame;