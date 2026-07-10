var questions = [
    { q: "Which planet is known as the Red Planet?", options: ["Earth", "Mars", "Jupiter", "Saturn"], answer: 1 },
    { q: "What is the capital of France?", options: ["Berlin", "London", "Madrid", "Paris"], answer: 3 },
    { q: "What is 5 + 7?", options: ["10", "11", "12", "13"], answer: 2 },
    { q: "Which ocean is the largest on Earth?", options: ["Atlantic", "Indian", "Arctic", "Pacific"], answer: 3 },
    { q: "How many bones are there in an adult human body?", options: ["186", "206", "216", "296"], answer: 1 },
    { q: "What is the hardest natural substance on Earth?", options: ["Gold", "Iron", "Diamond", "Quartz"], answer: 2 },
    { q: "Which gas do plants absorb from the atmosphere?", options: ["Oxygen", "Carbon Dioxide", "Nitrogen", "Hydrogen"], answer: 1 },
    { q: "What is the square root of 64?", options: ["6", "7", "8", "9"], answer: 2 },
    { q: "Who painted the Mona Lisa?", options: ["Van Gogh", "Picasso", "Da Vinci", "Monet"], answer: 2 },
    { q: "Which element has the chemical symbol 'O'?", options: ["Osmium", "Oxygen", "Gold", "Ozone"], answer: 1 }
];

var currentQuestionIndex = 0;
var score = 0;
var selectedAnswerIndex = null;
var studentName = ""; // Holds the student's name globally

var startScreen = document.getElementById('start-screen');
var quizScreen = document.getElementById('quiz-screen');
var resultScreen = document.getElementById('result-screen');
var startBtn = document.getElementById('start-btn');
var nextBtn = document.getElementById('next-btn');
var restartBtn = document.getElementById('restart-btn');
var questionText = document.getElementById('question-text');
var optionsContainer = document.getElementById('options-container');
var progressText = document.getElementById('progress');
var progressBar = document.getElementById('progress-bar');
var finalScoreText = document.getElementById('final-score');
var percentageText = document.getElementById('percentage');
var feedbackMsg = document.getElementById('feedback-msg');

if (startBtn) startBtn.addEventListener('click', startQuiz);
if (nextBtn) nextBtn.addEventListener('click', loadNextQuestion);
if (restartBtn) restartBtn.addEventListener('click', resetQuiz);

function startQuiz() {
    // Grab the name from the input box we created
    var nameInput = document.getElementById('student-name');
    studentName = nameInput ? nameInput.value.trim() : "";

    // Stop them if they left the name blank
    if (studentName === "") {
        alert("Please enter your name before starting the quiz!");
        return;
    }

    startScreen.classList.add('hide');
    quizScreen.classList.remove('hide');
    showQuestion();
}

function showQuestion() {
    nextBtn.classList.add('hide');
    selectedAnswerIndex = null;
    
    var currentQuestion = questions[currentQuestionIndex];
    questionText.innerText = currentQuestion.q;
    
    progressText.innerText = "Question " + (currentQuestionIndex + 1) + " of " + questions.length;
    progressBar.style.width = ((currentQuestionIndex + 1) / questions.length * 100) + "%";
    
    optionsContainer.innerHTML = '';
    currentQuestion.options.forEach(function(option, index) {
        var button = document.createElement('button');
        button.innerText = option;
        button.classList.add('option-btn');
        button.addEventListener('click', function() { selectOption(index, button); });
        optionsContainer.appendChild(button);
    });
}

function selectOption(index, buttonElement) {
    var buttons = optionsContainer.querySelectorAll('.option-btn');
    buttons.forEach(function(btn) { btn.classList.remove('selected'); });
    
    buttonElement.classList.add('selected');
    selectedAnswerIndex = index;
    nextBtn.classList.remove('hide');
}

function loadNextQuestion() {
    var correctAnswerIndex = questions[currentQuestionIndex].answer;
    
    if (selectedAnswerIndex !== null && selectedAnswerIndex === correctAnswerIndex) {
        score = score + 1;
    }
    
    currentQuestionIndex++;
    
    if (currentQuestionIndex < questions.length) {
        showQuestion();
    } else {
        showResults();
    }
}

function showResults() {
    quizScreen.classList.add('hide');
    resultScreen.classList.remove('hide');
    
    var totalQuestions = questions.length;
    var percentage = (score / totalQuestions) * 100;
    
    finalScoreText.innerText = score + " / " + totalQuestions;
    percentageText.innerText = percentage + "%";
    
    if (score >= 8) {
        feedbackMsg.innerText = "Excellent! Outstanding performance!";
    } else if (score >= 5) {
        feedbackMsg.innerText = "Good job! You know your stuff.";
    } else {
        feedbackMsg.innerText = "Keep practicing! Try again to improve your score.";
    }

    // Sends BOTH the actual typed name and score string directly to Python!
    sendDataToPython(studentName, score + " / " + totalQuestions);
}

function resetQuiz() {
    currentQuestionIndex = 0;
    score = 0;
    selectedAnswerIndex = null;
    resultScreen.classList.add('hide');
    startScreen.classList.remove('hide');
    
    // Clear the name box for the next test
    var nameInput = document.getElementById('student-name');
    if (nameInput) nameInput.value = "";
}

function sendDataToPython(name, finalScoreString) {
    fetch("http://localhost:8000", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
            "studentName": name,
            "score": finalScoreString
        }).toString()
    })
    .then(function() { console.log("Data sent to local server successfully!"); })
    .catch(function(err) { console.error("Error sending data:", err); });
}