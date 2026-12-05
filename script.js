// Game state
let currentRound = 0;
let score = 0;
let timer = null;
let timeLimit = 10;
let timeLeft = timeLimit;
let currentQuestion = null;
let correctAnswer = null;
let missedQuestions = [];
let selectedDifficulty = null;
let unusedWordProblems = [];

// DOM elements
const startScreen = document.getElementById('start-screen');
const gameScreen = document.getElementById('game-screen');
const resultScreen = document.getElementById('result-screen');
const startBtn = document.getElementById('start-btn');
const playAgainBtn = document.getElementById('play-again-btn');
const questionText = document.getElementById('question-text');
const answersContainer = document.getElementById('answers-container');
const currentScoreEl = document.getElementById('current-score');
const currentRoundEl = document.getElementById('current-round');
const timeLeftEl = document.getElementById('time-left');
const finalScoreEl = document.getElementById('final-score');
const scoreMessageEl = document.getElementById('score-message');
const missedQuestionsContainer = document.getElementById('missed-questions-container');
const difficultyDescription = document.getElementById('difficulty-description');
const timerInput = document.getElementById('timer-input');
const difficultyButtons = document.querySelectorAll('.btn-difficulty');

// Initialize game
startBtn.addEventListener('click', startGame);
playAgainBtn.addEventListener('click', () => {
    selectedDifficulty = null;
    startBtn.disabled = true;
    startBtn.textContent = 'Start Game';
    difficultyButtons.forEach(btn => btn.classList.remove('selected'));
    difficultyDescription.textContent = 'Select a difficulty level to begin';
    startGame();
});

// Difficulty selection
difficultyButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        // Remove selected class from all buttons
        difficultyButtons.forEach(b => b.classList.remove('selected'));
        // Add selected class to clicked button
        btn.classList.add('selected');
        selectedDifficulty = btn.dataset.difficulty;
        startBtn.disabled = false;
        
        // Update description
        const descriptions = {
            easy: 'Easy: Multiplication only, numbers 1-12 (e.g., 7 × 12)',
            medium: 'Medium: Multiplication and division, numbers 1-12 (e.g., 84 ÷ 7)',
            hard: 'Hard: Word problems that need multiplying or dividing'
        };
        difficultyDescription.textContent = descriptions[selectedDifficulty];
    });
});

function startGame() {
    // If coming from play again, show start screen
    if (selectedDifficulty === null) {
        currentRound = 0;
        score = 0;
        missedQuestions = [];
        showScreen('start-screen');
        return;
    }
    
    // Start the game with selected difficulty
    unusedWordProblems = [...wordProblems];
    shuffleArray(unusedWordProblems);
    timeLimit = Math.min(120, Math.max(3, parseInt(timerInput.value, 10) || 10));
    timerInput.value = timeLimit;
    currentRound = 0;
    score = 0;
    missedQuestions = [];
    showScreen('game-screen');
    nextRound();
}

function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    document.getElementById(screenId).classList.add('active');
}

function nextRound() {
    currentRound++;
    
    if (currentRound > 10) {
        endGame();
        return;
    }

    // Update UI
    currentRoundEl.textContent = currentRound;
    currentScoreEl.textContent = score;

    // Generate new question
    generateQuestion();
    startTimer();
}

const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

// Word problem templates. type 'mul': answer = a * b. type 'div': a = b * answer (a is the total).
const wordProblems = [
    { type: 'mul', text: (a, b) => `A box holds ${a} cookies. How many cookies are in ${b} boxes?` },
    { type: 'mul', text: (a, b) => `Each bus carries ${a} students. How many students can ${b} buses carry?` },
    { type: 'mul', text: (a, b) => `Maya reads ${a} pages every day. How many pages does she read in ${b} days?` },
    { type: 'mul', text: (a, b) => `A garden has ${a} rows with ${b} flowers in each row. How many flowers are there?` },
    { type: 'mul', text: (a, b) => `A pack has ${a} pencils. How many pencils are in ${b} packs?` },
    { type: 'mul', text: (a, b) => `Tom saves $${a} each week. How much does he save in ${b} weeks?` },
    { type: 'div', text: (t, n) => `${t} candies are shared equally among ${n} friends. How many candies does each friend get?` },
    { type: 'div', text: (t, n) => `${t} books are put on shelves with ${n} books on each shelf. How many shelves are needed?` },
    { type: 'div', text: (t, n) => `A teacher splits ${t} students into teams of ${n}. How many teams are there?` },
    { type: 'div', text: (t, n) => `${t} apples are packed equally into ${n} baskets. How many apples are in each basket?` },
    { type: 'div', text: (t, n) => `A baker puts ${t} muffins into trays of ${n}. How many trays does the baker fill?` },
    { type: 'mul', text: (a, b) => `A train has ${a} cars with ${b} seats in each car. How many seats are on the train?` },
    { type: 'mul', text: (a, b) => `A farmer collects ${a} eggs from each henhouse. How many eggs come from ${b} henhouses?` },
    { type: 'mul', text: (a, b) => `A sticker sheet has ${a} stickers. How many stickers are on ${b} sheets?` },
    { type: 'mul', text: (a, b) => `A swimming pool lane is ${a} meters long. How far does Lily swim if she does ${b} lengths?` },
    { type: 'mul', text: (a, b) => `A theater has ${a} rows of ${b} seats. How many people can sit in the theater?` },
    { type: 'mul', text: (a, b) => `One ticket to the zoo costs $${a}. How much do ${b} tickets cost?` },
    { type: 'div', text: (t, n) => `${t} stickers are shared equally by ${n} kids. How many stickers does each kid get?` },
    { type: 'div', text: (t, n) => `A van carries ${t} players to a tournament, ${n} players per car. How many cars are needed?` },
    { type: 'div', text: (t, n) => `A ribbon ${t} cm long is cut into pieces of ${n} cm each. How many pieces are there?` },
    { type: 'div', text: (t, n) => `${t} marbles are put equally into ${n} bags. How many marbles are in each bag?` },
    { type: 'div', text: (t, n) => `Ben has $${t} to spend on toys that cost $${n} each. How many toys can he buy?` },
    { type: 'div', text: (t, n) => `A pizza party has ${t} slices for ${n} guests, shared equally. How many slices does each guest get?` },
    { type: 'div', text: (t, n) => `Sam walks ${t} laps in ${n} days, the same number each day. How many laps does he walk per day?` }
];

function generateQuestion() {
    const a = randInt(1, 12);
    const b = randInt(1, 12);
    let text, answer;
    let isWord = false;

    if (selectedDifficulty === 'hard') {
        const tpl = unusedWordProblems.pop(); // each scenario appears at most once per game
        isWord = true;
        if (tpl.type === 'mul') {
            text = tpl.text(a, b);
            answer = a * b;
        } else {
            text = tpl.text(a * b, a);
            answer = b;
        }
    } else if (selectedDifficulty === 'medium' && Math.random() < 0.5) {
        text = `${a * b} ÷ ${a} = ?`;
        answer = b;
    } else {
        text = `${a} × ${b} = ?`;
        answer = a * b;
    }

    correctAnswer = answer;
    currentQuestion = { text, answer };

    questionText.textContent = text;
    questionText.classList.toggle('word-problem', isWord);

    generateAnswerChoices();
}

function generateAnswerChoices() {
    // Clear previous answers
    answersContainer.innerHTML = '';

    // Create array of possible wrong answers
    const wrongAnswers = new Set();
    while (wrongAnswers.size < 3) {
        // Generate wrong answers that are somewhat close to the correct answer
        const wrongAnswer = correctAnswer + randInt(-10, 10);
        if (wrongAnswer !== correctAnswer && wrongAnswer > 0) {
            wrongAnswers.add(wrongAnswer);
        }
    }

    // Combine correct and wrong answers, then shuffle
    const allAnswers = [correctAnswer, ...Array.from(wrongAnswers)];
    shuffleArray(allAnswers);

    // Create answer buttons
    allAnswers.forEach(answer => {
        const btn = document.createElement('button');
        btn.className = 'answer-btn';
        btn.textContent = answer;
        btn.addEventListener('click', () => handleAnswer(answer, btn));
        answersContainer.appendChild(btn);
    });
}

function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
}

function handleAnswer(selectedAnswer, buttonElement) {
    // Disable all buttons
    document.querySelectorAll('.answer-btn').forEach(btn => {
        btn.classList.add('disabled');
        btn.style.pointerEvents = 'none';
    });

    // Clear timer
    clearInterval(timer);
    timeLeft = timeLimit;

    // Check if answer is correct
    if (selectedAnswer === correctAnswer) {
        score++;
        buttonElement.classList.add('correct');
        currentScoreEl.textContent = score;
    } else {
        // Track missed question
        missedQuestions.push({
            text: currentQuestion.text,
            correctAnswer: correctAnswer,
            selectedAnswer: selectedAnswer
        });
        buttonElement.classList.add('incorrect');
        // Highlight correct answer
        document.querySelectorAll('.answer-btn').forEach(btn => {
            if (parseInt(btn.textContent) === correctAnswer) {
                btn.classList.add('correct');
            }
        });
    }

    // Move to next round after a short delay
    setTimeout(() => {
        nextRound();
    }, 1500);
}

function startTimer() {
    timeLeft = timeLimit;
    timeLeftEl.textContent = timeLeft;
    timeLeftEl.parentElement.classList.remove('warning');

    timer = setInterval(() => {
        timeLeft--;
        timeLeftEl.textContent = timeLeft;

        // Add warning style when time is running out
        if (timeLeft <= 3) {
            timeLeftEl.parentElement.classList.add('warning');
        }

        if (timeLeft <= 0) {
            clearInterval(timer);
            handleTimeUp();
        }
    }, 1000);
}

function handleTimeUp() {
    // Track missed question (timeout counts as incorrect)
    missedQuestions.push({
        text: currentQuestion.text,
        correctAnswer: correctAnswer,
        selectedAnswer: null // null indicates timeout
    });

    // Disable all buttons
    document.querySelectorAll('.answer-btn').forEach(btn => {
        btn.classList.add('disabled');
        btn.style.pointerEvents = 'none';
    });

    // Highlight correct answer
    document.querySelectorAll('.answer-btn').forEach(btn => {
        if (parseInt(btn.textContent) === correctAnswer) {
            btn.classList.add('correct');
        }
    });

    // Move to next round after a short delay
    setTimeout(() => {
        nextRound();
    }, 1500);
}

function endGame() {
    clearInterval(timer);
    finalScoreEl.textContent = score;
    
    // Set score message
    let message = '';
    if (score === 10) {
        message = 'Perfect! You\'re a multiplication master! 🎉';
    } else if (score >= 7) {
        message = 'Great job! You\'re doing well! 👍';
    } else if (score >= 5) {
        message = 'Good effort! Keep practicing! 💪';
    } else {
        message = 'Keep practicing! You\'ll get better! 📚';
    }
    scoreMessageEl.textContent = message;

    // Display missed questions
    displayMissedQuestions();

    showScreen('result-screen');
}

function displayMissedQuestions() {
    missedQuestionsContainer.innerHTML = '';
    
    if (missedQuestions.length === 0) {
        return;
    }

    const title = document.createElement('h2');
    title.textContent = 'Questions You Missed:';
    title.style.marginTop = '30px';
    title.style.marginBottom = '20px';
    title.style.color = '#333';
    missedQuestionsContainer.appendChild(title);

    const questionsList = document.createElement('div');
    questionsList.className = 'missed-questions-list';

    missedQuestions.forEach((q, index) => {
        const questionItem = document.createElement('div');
        questionItem.className = 'missed-question-item';
        
        const questionText = document.createElement('div');
        questionText.className = 'missed-question-text';
        questionText.textContent = q.text.endsWith(' = ?')
            ? q.text.replace('?', q.correctAnswer)
            : `${q.text} (Answer: ${q.correctAnswer})`;
        
        const answerInfo = document.createElement('div');
        answerInfo.className = 'missed-question-answer';
        if (q.selectedAnswer === null) {
            answerInfo.textContent = '⏱️ Time ran out';
            answerInfo.style.color = '#f5576c';
        } else {
            answerInfo.textContent = `You answered: ${q.selectedAnswer}`;
            answerInfo.style.color = '#f44336';
        }
        
        questionItem.appendChild(questionText);
        questionItem.appendChild(answerInfo);
        questionsList.appendChild(questionItem);
    });

    missedQuestionsContainer.appendChild(questionsList);
}

