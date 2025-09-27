class MathGame {
    constructor() {
        this.currentGame = 'multiplication';
        this.difficulty = 'medium';
        this.score = 0;
        this.correctAnswers = 0;
        this.totalQuestions = 0;
        this.highscore = localStorage.getItem('mathHighscore') || 0;
        this.currentQuestion = null;
        
        this.initializeElements();
        this.setupEventListeners();
        this.updateDisplay();
        this.generateQuestion();
    }

    initializeElements() {
        this.questionElement = document.getElementById('question');
        this.answerInput = document.getElementById('answer');
        this.checkBtn = document.getElementById('checkBtn');
        this.nextBtn = document.getElementById('nextBtn');
        this.scoreElement = document.getElementById('score');
        this.correctElement = document.getElementById('correct');
        this.totalElement = document.getElementById('total');
        this.highscoreElement = document.getElementById('highscore');
        this.feedbackElement = document.getElementById('feedback');
        this.progressElement = document.getElementById('progress');
        this.multiplicationBtn = document.getElementById('multiplicationBtn');
        this.divisionBtn = document.getElementById('divisionBtn');
        this.difficultySelect = document.getElementById('difficulty');
    }

    setupEventListeners() {
        this.checkBtn.addEventListener('click', () => this.checkAnswer());
        this.nextBtn.addEventListener('click', () => this.nextQuestion());
        this.answerInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.checkAnswer();
        });
        
        this.multiplicationBtn.addEventListener('click', () => this.setGame('multiplication'));
        this.divisionBtn.addEventListener('click', () => this.setGame('division'));
        this.difficultySelect.addEventListener('change', (e) => {
            this.difficulty = e.target.value;
            this.generateQuestion();
        });
    }

    setGame(gameType) {
        this.currentGame = gameType;
        this.multiplicationBtn.classList.toggle('active', gameType === 'multiplication');
        this.divisionBtn.classList.toggle('active', gameType === 'division');
        this.generateQuestion();
    }

    getNumberRange() {
        const ranges = {
            easy: { min: 1, max: 5 },
            medium: { min: 1, max: 10 },
            hard: { min: 1, max: 15 }
        };
        return ranges[this.difficulty];
    }

    generateQuestion() {
        const range = this.getNumberRange();
        
        if (this.currentGame === 'multiplication') {
            const num1 = Math.floor(Math.random() * (range.max - range.min + 1)) + range.min;
            const num2 = Math.floor(Math.random() * (range.max - range.min + 1)) + range.min;
            this.currentQuestion = {
                text: `${num1} × ${num2} = ?`,
                answer: num1 * num2
            };
        } else {
            // Für Division: erst Multiplikation, dann umdrehen
            const num1 = Math.floor(Math.random() * (range.max - range.min + 1)) + range.min;
            const num2 = Math.floor(Math.random() * (range.max - range.min + 1)) + range.min;
            const result = num1 * num2;
            this.currentQuestion = {
                text: `${result} ÷ ${num1} = ?`,
                answer: num2
            };
        }
        
        this.questionElement.textContent = this.currentQuestion.text;
        this.answerInput.value = '';
        this.answerInput.focus();
        this.hideFeedback();
        this.checkBtn.style.display = 'block';
        this.nextBtn.style.display = 'none';
    }

    checkAnswer() {
        const userAnswer = parseInt(this.answerInput.value);
        
        if (isNaN(userAnswer)) {
            this.showFeedback('Bitte gib eine Zahl ein!', 'incorrect');
            return;
        }

        this.totalQuestions++;
        
        if (userAnswer === this.currentQuestion.answer) {
            this.score += 10;
            this.correctAnswers++;
            this.showFeedback('🎉 Richtig! Super gemacht! 🎉', 'correct');
            this.playSound('correct');
        } else {
            this.showFeedback(`Leider falsch. Richtige Antwort: ${this.currentQuestion.answer}`, 'incorrect');
            this.playSound('incorrect');
        }

        this.updateHighscore();
        this.updateDisplay();
        this.checkBtn.style.display = 'none';
        this.nextBtn.style.display = 'inline-block';
    }

    nextQuestion() {
        this.generateQuestion();
        this.updateProgress();
    }

    showFeedback(message, type) {
        this.feedbackElement.textContent = message;
        this.feedbackElement.className = `feedback ${type}`;
    }

    hideFeedback() {
        this.feedbackElement.textContent = '';
        this.feedbackElement.className = 'feedback';
    }

    updateDisplay() {
        this.scoreElement.textContent = this.score;
        this.correctElement.textContent = this.correctAnswers;
        this.totalElement.textContent = this.totalQuestions;
        this.highscoreElement.textContent = this.highscore;
        this.updateProgress();
    }

    updateProgress() {
        const progress = this.totalQuestions > 0 ? (this.correctAnswers / this.totalQuestions) * 100 : 0;
        this.progressElement.style.width = `${progress}%`;
    }

    updateHighscore() {
        if (this.score > this.highscore) {
            this.highscore = this.score;
            localStorage.setItem('mathHighscore', this.highscore);
        }
    }

    playSound(type) {
        // Einfache Sound-Effekte mit Web Audio API
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        if (type === 'correct') {
            oscillator.frequency.setValueAtTime(523.25, audioContext.currentTime); // C5
            oscillator.frequency.setValueAtTime(659.25, audioContext.currentTime + 0.1); // E5
            gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.3);
        } else {
            oscillator.frequency.setValueAtTime(220, audioContext.currentTime); // A3
            gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.5);
        }
    }
}

// Spiel starten wenn die Seite geladen ist
document.addEventListener('DOMContentLoaded', () => {
    new MathGame();
});
