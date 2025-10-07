// HTML interaksjon -----------------------------------------------------------
const canvas = document.getElementById("canvas"); // GI meg et ark
const brush = canvas.getContext("2d"); // Gi meg en malekost.

// GAME VARIABLES -------------------------------------------------------------
const MIN_SPEED = 2;
const MAX_SPEED = 4;

const PADDLE_PADDING = 10;
const PADDLE_WIDTH = 20;
const PADDLE_HEIGHT = 75;

let NPC_SPEED = 3;

const CENTER = canvas.width / 2;
const RIGHT_BORDER = canvas.width;
const LEFT_BORDER = 0;

const ball = {
  x: 310,
  y: 230,
  radius: 10,
  color: "#FFFFFF",
  speedX: 0,
  speedY: 0,
};

const paddle = {
  x: PADDLE_PADDING,
  y: 0,
  width: PADDLE_WIDTH,
  height: PADDLE_HEIGHT,
  color: "#daff33",
};

const npcPaddle = {
  x: canvas.width - PADDLE_PADDING - PADDLE_WIDTH,
  y: 0,
  width: PADDLE_WIDTH,
  height: PADDLE_HEIGHT,
  color: "#ff33e4ff",
};

const pitch = {
  x: 0,
  y: 0,
  width: canvas.width,
  height: canvas.height,
  color: "#000",
};

let npcScore = 0;
let playerScore = 0;

let gameTime = 90;
let gameRunning = true;

let npcFreeze = false; 

// GAME ENGINE ----------------------------------------------------------------
function update() {
  moveBall(ball);
  movePaddle(npcPaddle);
  keepBallOnPitch(ball);
  dealWithColision(paddle, ball);
  dealWithColision(npcPaddle, ball);
  draw();
  endGame();
  requestAnimationFrame(update);
}

function draw() {
  clearCanvas();
  drawPitch(pitch);
  drawBall(ball);
  drawPaddle(paddle);
  drawPaddle(npcPaddle);
  drawNpcScore();
  drawPlayerScore();
  drawGameTime();
}
function init() {
  centerVericalyItemIn(paddle, canvas);
  centerVericalyItemIn(npcPaddle, canvas);
  giveBallRandomSpeed(ball);
  update();
}

init();

// GAME FUNCTIONS -------------------------------------------------------------

function movePaddle(paddle) {
  //paddle.y = ball.y - paddle.height * 0.5;

  let delta = ball.y - (paddle.y + paddle.height * 0.5);
  if (delta < 0) {
    paddle.y -= NPC_SPEED;
  } else {
    paddle.y += NPC_SPEED;
  }
}

function keepBallOnPitch(ball) {
  const leftBorder = ball.radius;
  const rightBorder = canvas.width - ball.radius;
  const topBorder = 0 + ball.radius;
  const bottomBorder = canvas.height - ball.radius;

  if (ball.x < leftBorder) {
    npcScore++;
    // MÅL!!!!!!
    putBallInCenterOfPitch(ball);
    giveBallRandomSpeed(ball);
  } else if (ball.x > rightBorder) {
    playerScore++
    putBallInCenterOfPitch(ball);
    giveBallRandomSpeed(ball);
  }

  if (ball.y <= topBorder || ball.y >= bottomBorder) {
    ball.speedY = ball.speedY * -1;
  }
}

function putBallInCenterOfPitch(ball) {
  ball.x = (canvas.width - ball.radius * 2) * 0.5;
  ball.y = (canvas.height - ball.radius * 2) / 2;
}

function giveBallRandomSpeed(ball) {
  ball.speedX = randomNumberBetween(MAX_SPEED, MIN_SPEED);
  ball.speedY = randomNumberBetween(MAX_SPEED, MIN_SPEED);

  if (Math.random() > 0.5) {
    ball.speedX = ball.speedX * -1;
  }
  if (Math.random() > 0.5) {
    ball.speedY = ball.speedY * -1;
  }
}

function dealWithColision(paddle, ball) {
  const paddleTop = paddle.y;
  const paddleBottom = paddle.y + paddle.height;
  const maxBallSpeed = 15;
  let paddleBorder = paddle.x + paddle.width + ball.radius;
  let isRightSide = false;
  let isLeftSide = false;

  if (ball.x > CENTER && paddle.x > CENTER) {
    isRightSide = true;
    paddleBorder = paddle.x - ball.radius;
  } else if (ball.x < CENTER && paddle.x < CENTER) {
    isLeftSide = true;
  }

  let changeVector = false;
  if (inBounds(ball.y, paddleTop, paddleBottom)) {
    changeVector =
      (isRightSide && ball.x >= paddleBorder) ||
      (isLeftSide && ball.x <= paddleBorder);
  }

  if (changeVector && ball.speedX < maxBallSpeed) {
    ball.speedX = ball.speedX * -1.1;
    ball.speedY = ball.speedY * -1.1;

    console.log(ball.speedX);
  }
}

function moveBall(ball) {
  ball.x = ball.x + ball.speedX;
  ball.y = ball.y + ball.speedY;
}

function drawBall(ball) {
  brush.beginPath();
  brush.fillStyle = ball.color;
  brush.arc(ball.x, ball.y, ball.radius, 0, 2 * Math.PI);
  brush.fill();
}

function drawPaddle(paddle) {
  brush.fillStyle = paddle.color;
  brush.fillRect(paddle.x, paddle.y, paddle.width, paddle.height);
}

function drawPitch(pitch) {
  brush.fillStyle = pitch.color;
  brush.fillRect(pitch.x, pitch.y, pitch.width, pitch.height);

  brush.fillStyle = "white";
  brush.fillRect(pitch.width * 0.5, 0, 4, pitch.height);
}
function drawPlayerScore() {
  brush.font = "70px Serif";
  brush.fillStyle = "#FFFFFF";
   brush.fillText(playerScore, canvas.width * 0.23, 80);
} 
function drawNpcScore() {
  brush.font = "70px Serif";
  brush.fillStyle = "#FFFFFF";
   brush.fillText(npcScore, canvas.width * 0.73, 80);
} 
function drawGameTime () {
  brush.font = "20px Serif";
  brush.fillStyle = "#FFFFFF";
  brush.fillText(gameTime + " seconds left", canvas.width *0.75, 470)
}
function drawGameOver () {
  brush.font = "60px Serif";
  brush.fillStyle = "#ff0000ff";
  brush.fillText ("Final score "+ playerScore+" - "+ npcScore, canvas.width * 0.2, 240);
}

function timer (){
  if (gameRunning) {
    gameTime --;
  }
  if (gameTime <= 0) {
      gameTime = 0;
      gameRunning = false;
      endGame()
    }
  }
setInterval(timer, 1000)

function endGame() {
  if(gameTime <=0) {
    ball.speedX=0;
    ball.speedY=0;
    drawGameOver()
  }
}
 

// UTILITY FUNCTIONS ----------------------------------------------------------

canvas.addEventListener("mousemove", onMouseMove);

function onMouseMove(event) {
  paddle.y = event.offsetY;
}

function randomNumberBetween(max, min) {
  return Math.round(Math.random() * (max - min)) + min;
}

function centerVericalyItemIn(item, target) {
  item.y = target.height * 0.5 - item.height * 0.5;
}

function clearCanvas() {
  brush.clearRect(0, 0, canvas.width, canvas.height);
}

function inBounds(value, min, max) {
  return value >= min && value <= max;
}

//CHEATCODES------------------------------------------------------

document.addEventListener("keydown", (event) => {
  if (event.key === "c") {
    tpPaddleToBall();
  }
});

function tpPaddleToBall() {
  paddle.y = ball.y - paddle.height / 2; 
}

document.addEventListener("keydown", (event) => {
  if (event.key=== "l") {
    freezeNpcPaddleFor2Sec();
  }
});

function freezeNpcPaddleFor2Sec(){
  NPC_SPEED = 0;
  setTimeout(() => {
    NPC_SPEED = 3;
    
  }, 2000);
}



document.addEventListener("keydown", (event) => {
  if (event.key === "+") {
    growBall()
  }
});

function growBall(){
  const maxRadius = 100;
  if(ball.radius<maxRadius) {
    ball.radius +=5;
  }
}



document.addEventListener ("keydown", (event) => {
  if (event.key === "-") {
    shrinkBall()
  }
});

function shrinkBall(){
  const minRadius = 0.5;
  if (ball.radius>minRadius) {
    ball.radius -=5;
  }
}


