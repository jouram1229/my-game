const dateElement = document.querySelector("#today-date");
const accentButton = document.querySelector("#accent-button");
const pickButton = document.querySelector("#pick-button");
const pickResult = document.querySelector("#pick-result");

const gameTitles = ["리그 오브 레전드", "오버워치", "롤토체스"];
const accentColors = [
  { main: "#f4cf62", soft: "rgba(244, 207, 98, 0.13)" },
  { main: "#75d6b2", soft: "rgba(117, 214, 178, 0.13)" },
  { main: "#ff8e9e", soft: "rgba(255, 142, 158, 0.13)" }
];
let accentIndex = 0;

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
