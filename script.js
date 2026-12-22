const dateElement = document.querySelector("#today-date");
const accentButton = document.querySelector("#accent-button");
const pickButton = document.querySelector("#pick-button");
const pickResult = document.querySelector("#pick-result");
const gameCanvas = document.querySelector("#game-canvas");
const ctx = gameCanvas.getContext("2d");

const gameTitles = ["리그 오브 레전드", "오버워치", "롤토체스"];
const accentColors = [
  { main: "#f4cf62", soft: "rgba(244, 207, 98, 0.13)" },
  { main: "#75d6b2", soft: "rgba(117, 214, 178, 0.13)" },
  { main: "#ff8e9e", soft: "rgba(255, 142, 158, 0.13)" }
];
let accentIndex = 0;
const keys = {
  ArrowLeft: false,
  ArrowRight: false,
  ArrowUp: false,
  ArrowDown: false
};

// 게임 화면의 좌표와 크기를 한곳에서 조정한다.
const scene = {
  width: 800,
  height: 450,
  roadY: 338,
  colors: {
    skyTop: "#68b9e8",
    skyBottom: "#d5efff",
    cloud: "rgba(255, 255, 255, 0.48)",
    building: "#7393a2",
    window: "#b9d1d9",
    road: "#777d86",
    roadEdge: "rgba(255, 255, 255, 0.62)",
    laneMark: "rgba(255, 255, 255, 0.62)",
    playerDetail: "#e9f4ff",
    obstacle: "#e34f55",
    text: "#ffffff"
  },
  clouds: [
    [
      { x: 130, y: 125, radius: 25 },
      { x: 158, y: 115, radius: 32 },
      { x: 190, y: 125, radius: 24 }
    ],
    [
      { x: 580, y: 100, radius: 25 },
      { x: 608, y: 90, radius: 32 },
      { x: 640, y: 100, radius: 24 }
    ],
    [
      { x: 690, y: 180, radius: 25 },
      { x: 718, y: 170, radius: 32 },
      { x: 750, y: 180, radius: 24 }
    ]
  ],
  buildings: [
    {
      x: 55, y: 250, width: 150, height: 88,
      windows: [
        { x: 72, y: 266, width: 18, height: 18 },
        { x: 72, y: 300, width: 18, height: 18 },
        { x: 108, y: 266, width: 18, height: 18 },
        { x: 108, y: 300, width: 18, height: 18 },
        { x: 144, y: 266, width: 18, height: 18 },
        { x: 144, y: 300, width: 18, height: 18 },
        { x: 180, y: 266, width: 18, height: 18 },
        { x: 180, y: 300, width: 18, height: 18 }
      ]
    },
    {
      x: 570, y: 232, width: 175, height: 106,
      windows: [
        { x: 590, y: 250, width: 20, height: 20 },
        { x: 590, y: 286, width: 20, height: 20 },
        { x: 626, y: 250, width: 20, height: 20 },
        { x: 626, y: 286, width: 20, height: 20 },
        { x: 662, y: 250, width: 20, height: 20 },
        { x: 662, y: 286, width: 20, height: 20 },
        { x: 698, y: 250, width: 20, height: 20 },
        { x: 698, y: 286, width: 20, height: 20 }
      ]
    }
  ],
  roadEdgeHeight: 4,
  roadMarkers: [
    { x: 24, y: 390, width: 58, height: 5 },
    { x: 136, y: 390, width: 58, height: 5 },
    { x: 248, y: 390, width: 58, height: 5 },
    { x: 360, y: 390, width: 58, height: 5 },
    { x: 472, y: 390, width: 58, height: 5 },
    { x: 584, y: 390, width: 58, height: 5 },
    { x: 696, y: 390, width: 58, height: 5 }
  ],
  player: {
    x: 370,
    y: 390,
    size: 60,
    speed: 5,
    color: "#f97316",
    details: [
      { x: 14, y: 14, size: 10 },
      { x: 36, y: 14, size: 10 }
    ]
  },
  obstacles: [
    { x: 250, y: 280, radius: 20, speed: 1.6 },
    { x: 400, y: 270, radius: 20, speed: 2 },
    { x: 520, y: 292, radius: 20, speed: 2.4 }
  ],
  countdown: { x: 28, y: 42, text: "지각까지 10초" },
  chances: { x: 772, y: 42, text: "실수 기회 3회" },
  hudFont: "700 20px sans-serif"
};

function drawCampusBackground() {
  // 하늘은 그라데이션으로 그리고, 반투명 구름을 겹쳐 수업에서 다루지 않은 표현을 더한다.
  const sky = ctx.createLinearGradient(0, 0, 0, scene.roadY);
  sky.addColorStop(0, scene.colors.skyTop);
  sky.addColorStop(1, scene.colors.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, scene.width, scene.roadY);

  ctx.fillStyle = scene.colors.cloud;
  scene.clouds.forEach((cloud) => {
    cloud.forEach(({ x, y, radius }) => {
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    });
  });

  // 멀리 있는 캠퍼스 건물을 하늘과 길 사이에 그린다.
  scene.buildings.forEach((building) => {
    ctx.fillStyle = scene.colors.building;
    ctx.fillRect(building.x, building.y, building.width, building.height);
    ctx.fillStyle = scene.colors.window;
    building.windows.forEach((window) => {
      ctx.fillRect(window.x, window.y, window.width, window.height);
    });
  });

  // 화면 아래쪽 1/4을 회색 길로 만든다.
  ctx.fillStyle = scene.colors.road;
  ctx.fillRect(0, scene.roadY, scene.width, scene.height - scene.roadY);
  ctx.fillStyle = scene.colors.roadEdge;
  ctx.fillRect(0, scene.roadY, scene.width, scene.roadEdgeHeight);
  ctx.fillStyle = scene.colors.laneMark;
  scene.roadMarkers.forEach(({ x, y, width, height }) => {
    ctx.fillRect(x, y, width, height);
  });
}

function drawGameObjects() {
  // 플레이어를 화면 아래에 주황색 사각형으로 그린다.
  ctx.fillStyle = scene.player.color;
  ctx.fillRect(scene.player.x, scene.player.y, scene.player.size, scene.player.size);
  ctx.fillStyle = scene.colors.playerDetail;
  scene.player.details.forEach(({ x, y, size }) => {
    ctx.fillRect(scene.player.x + x, scene.player.y + y, size, size);
  });

  // 플레이어가 피해야 할 빨간 원 세 개를 서로 떨어뜨려 그린다.
  ctx.fillStyle = scene.colors.obstacle;
  scene.obstacles.forEach((obstacle) => {
    ctx.beginPath();
    ctx.arc(obstacle.x, obstacle.y, obstacle.radius, 0, Math.PI * 2);
    ctx.fill();
  });

  // 시간과 남은 실수 기회를 흰 글씨로 표시한다.
  ctx.fillStyle = scene.colors.text;
  ctx.font = scene.hudFont;
  ctx.textAlign = "left";
  ctx.fillText(scene.countdown.text, scene.countdown.x, scene.countdown.y);
  ctx.textAlign = "right";
  ctx.fillText(scene.chances.text, scene.chances.x, scene.chances.y);
}

function updateObstacles() {
  scene.obstacles.forEach((obstacle) => {
    obstacle.y += obstacle.speed;

    if (obstacle.y - obstacle.radius > scene.height) {
      obstacle.y = -obstacle.radius;
      obstacle.x = obstacle.radius
        + Math.random() * (scene.width - obstacle.radius * 2);
    }
  });
}

function updatePlayer() {
  // 눌린 방향키에 따라 플레이어 위치를 바꾼다.
  if (keys.ArrowLeft) scene.player.x -= scene.player.speed;
  if (keys.ArrowRight) scene.player.x += scene.player.speed;
  if (keys.ArrowUp) scene.player.y -= scene.player.speed;
  if (keys.ArrowDown) scene.player.y += scene.player.speed;

  // 플레이어 전체가 Canvas 안에 남도록 네 경계에서 막는다.
  scene.player.x = Math.max(0, Math.min(scene.player.x, scene.width - scene.player.size));
  scene.player.y = Math.max(0, Math.min(scene.player.y, scene.height - scene.player.size));
}

function drawGamePreview() {
  drawCampusBackground();
  drawGameObjects();
}

function gameLoop() {
  // 지우기: 지난 프레임 그림을 지운다.
  ctx.clearRect(0, 0, scene.width, scene.height);

  // 계산: 장애물의 위치를 갱신하고, 화면 아래를 지나면 위쪽으로 보낸다.
  updatePlayer();
  updateObstacles();

  // 그리기: 배경과 갱신된 장애물을 다시 그린다.
  drawGamePreview();

  requestAnimationFrame(gameLoop);
}

function handleKey(event, isPressed) {
  const isMovementKey = Object.prototype.hasOwnProperty.call(keys, event.key);
  if (isMovementKey || event.key === " ") event.preventDefault();
  if (isMovementKey) keys[event.key] = isPressed;
}

window.addEventListener("keydown", (event) => handleKey(event, true));
window.addEventListener("keyup", (event) => handleKey(event, false));
window.addEventListener("blur", () => {
  Object.keys(keys).forEach((key) => {
    keys[key] = false;
  });
});

const today = new Date();
const localDate = [
  today.getFullYear(),
  String(today.getMonth() + 1).padStart(2, "0"),
  String(today.getDate()).padStart(2, "0")
].join("-");
dateElement.dateTime = localDate;
dateElement.textContent = new Intl.DateTimeFormat("ko-KR", {
  year: "numeric",
  month: "long",
  day: "numeric"
}).format(today);

accentButton.addEventListener("click", () => {
  accentIndex = (accentIndex + 1) % accentColors.length;
  const color = accentColors[accentIndex];
  document.documentElement.style.setProperty("--accent", color.main);
  document.documentElement.style.setProperty("--accent-soft", color.soft);
});

pickButton.addEventListener("click", () => {
  const randomIndex = Math.floor(Math.random() * gameTitles.length);
  pickResult.textContent = `오늘의 선택은 ${gameTitles[randomIndex]}!`;
  pickResult.classList.add("is-picked");
});

gameLoop();
