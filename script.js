// Game state
let currentRound = 0;
let score = 0;
let timer = null;
let timeLeft = 10;
let currentQuestion = null;
let correctAnswer = null;
let missedQuestions = [];
let selectedDifficulty = null;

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
            easy: 'Easy: Both numbers are 1-5 (e.g., 3 × 4)',
            medium: 'Medium: One number is 1-5, one is 6-9 (e.g., 3 × 7)',
            hard: 'Hard: Both numbers are 6-9 (e.g., 7 × 8)'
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

function generateQuestion() {
    let num1, num2;
    
    // Generate numbers based on difficulty level
    switch(selectedDifficulty) {
        case 'easy':
            // Both numbers <= 5 (1-5)
            num1 = Math.floor(Math.random() * 5) + 1;
            num2 = Math.floor(Math.random() * 5) + 1;
            break;
        case 'medium':
            // One number > 5 (6-9), one number <= 5 (1-5)
            if (Math.random() < 0.5) {
                num1 = Math.floor(Math.random() * 5) + 1; // 1-5
                num2 = Math.floor(Math.random() * 4) + 6; // 6-9
            } else {
                num1 = Math.floor(Math.random() * 4) + 6; // 6-9
                num2 = Math.floor(Math.random() * 5) + 1; // 1-5
            }
            break;
        case 'hard':
            // Both numbers > 5 (6-9)
            num1 = Math.floor(Math.random() * 4) + 6;
            num2 = Math.floor(Math.random() * 4) + 6;
            break;
        default:
            // Fallback to easy if no difficulty selected
            num1 = Math.floor(Math.random() * 5) + 1;
            num2 = Math.floor(Math.random() * 5) + 1;
    }
    
    correctAnswer = num1 * num2;
    currentQuestion = { num1, num2 };

    // Display question
    questionText.textContent = `${num1} × ${num2} = ?`;

    // Generate answer choices
    generateAnswerChoices();
}

function generateAnswerChoices() {
    // Clear previous answers
    answersContainer.innerHTML = '';

    // Create array of possible wrong answers
    const wrongAnswers = new Set();
    while (wrongAnswers.size < 3) {
        // Generate wrong answers that are somewhat close to the correct answer
        const wrongAnswer = correctAnswer + Math.floor(Math.random() * 20) - 10;
        if (wrongAnswer !== correctAnswer && wrongAnswer > 0 && wrongAnswer <= 81) {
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
    timeLeft = 10;

    // Check if answer is correct
    if (selectedAnswer === correctAnswer) {
        score++;
        buttonElement.classList.add('correct');
        currentScoreEl.textContent = score;
    } else {
        // Track missed question
        missedQuestions.push({
            num1: currentQuestion.num1,
            num2: currentQuestion.num2,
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
    timeLeft = 10;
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
        num1: currentQuestion.num1,
        num2: currentQuestion.num2,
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
        questionText.textContent = `${q.num1} × ${q.num2} = ${q.correctAnswer}`;
        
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

