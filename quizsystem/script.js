const questions = [
  { q: "What is 2 + 2?", options: { A: "3", B: "4", C: "5", D: "6" }, answer: "B" },
  { q: "What is the capital of France?", options: { A: "Berlin", B: "Madrid", C: "Paris", D: "London" }, answer: "C" },
  { q: "Which planet is known as the Red Planet?", options: { A: "Earth", B: "Mars", C: "Jupiter", D: "Venus" }, answer: "B" }
];

let currentQuestion = 0;
let timer;
let startTime;
let timeTaken = [];

const timerDiv = document.getElementById('timer');
const questionDiv = document.getElementById('question');
const resultDiv = document.getElementById('result');
const responseArea = document.getElementById('responseArea');
const statusText = document.getElementById('statusText');

function startQuiz() {
  document.getElementById('welcome-container').classList.add('hidden');
  document.getElementById('quizContainer').classList.remove('hidden');

  const name = document.getElementById('student-name').value;
  document.getElementById('student-display').innerText = `👋 Hello, ${name}!`;
  loadQuestion();
}

function loadQuestion() {
  if (currentQuestion >= questions.length) {
    showWinners();
    return;
  }

  clearInterval(timer);
  resultDiv.textContent = "";
  if (responseArea) responseArea.innerText = "Waiting for response from clicker...";

  const qData = questions[currentQuestion];
  questionDiv.textContent = qData.q;

  document.getElementById('A').innerText = `🅰️ ${qData.options.A}`;
  document.getElementById('B').innerText = `🅱️ ${qData.options.B}`;
  document.getElementById('C').innerText = `🅲 ${qData.options.C}`;
  document.getElementById('D').innerText = `🅳 ${qData.options.D}`;

  ['A', 'B', 'C', 'D'].forEach(opt => {
    document.getElementById(opt).onclick = () => handleAnswer(opt);
  });

  startTime = new Date().getTime();
  startTimer();
}

function startTimer() {
  let timeLeft = 10;
  timerDiv.innerText = `⏳ Time Left: ${timeLeft}s`;
  timer = setInterval(() => {
    timeLeft--;
    timerDiv.innerText = `⏳ Time Left: ${timeLeft}s`;
    if (timeLeft === 0) {
      clearInterval(timer);
      handleAnswer("");
    }
  }, 1000);
}

function handleAnswer(selectedOption) {
  clearInterval(timer);
  const qData = questions[currentQuestion];
  const correct = qData.answer;

  const endTime = new Date().getTime();
  const taken = ((endTime - startTime) / 1000).toFixed(2);
  timeTaken.push({ name: "Student", time: taken, correct: selectedOption === correct });

  if (selectedOption === correct) {
    resultDiv.innerHTML = `<span style='color: green;'>✅ Correct! Time Taken: ${taken}s</span>`;
  } else {
    resultDiv.innerHTML = `<span style='color: red;'>❌ Wrong! Correct Answer: ${qData.options[correct]}</span>`;
  }

  setTimeout(() => {
    currentQuestion++;
    loadQuestion();
  }, 2000);
}

function showWinners() {
  const correctAnswers = timeTaken.filter(entry => entry.correct);
  correctAnswers.sort((a, b) => a.time - b.time);

  const leaderboardDiv = document.getElementById("leaderboard");
  let winnersHTML = "<h3>🏆 Top 3 Fastest Correct Answers 🏆</h3><div id='winner-list'>";

  const medals = ['winner-gold', 'winner-silver', 'winner-bronze'];

  for (let i = 0; i < Math.min(3, correctAnswers.length); i++) {
    winnersHTML += `<p class='${medals[i]}'>${i + 1}. Student - Time: ${correctAnswers[i].time}s</p>`;
  }

  winnersHTML += "</div>";
  leaderboardDiv.innerHTML = winnersHTML;

  document.querySelector('.quiz-container').classList.add('hidden');
  document.getElementById('result-container').classList.remove('hidden');
}


const socket = new WebSocket('ws://localhost:8080');

socket.onopen = () => {
  console.log('Connected to WebSocket');
  if (statusText) statusText.innerText = "WebSocket status: Connected ✅";
};

socket.onmessage = (event) => {
  const message = event.data.trim();
  console.log("From Arduino:", message);

  if (responseArea) {
    responseArea.innerText = "Clicker Response: " + message;
  }

  if (['A', 'B', 'C', 'D'].includes(message)) {
    handleAnswer(message);
  }
};

socket.onclose = () => {
  console.warn('WebSocket disconnected');
  if (statusText) statusText.innerText = "WebSocket status: Disconnected ❌";
};
