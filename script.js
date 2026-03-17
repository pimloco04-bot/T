document.addEventListener('DOMContentLoaded', () => {
    const buttonsContainer = document.getElementById('number-buttons');
    const tableContainer = document.getElementById('table-container');
    const tableGrid = document.getElementById('table-grid');
    const currentTableTitle = document.getElementById('current-table-title');
    
    // Quiz mode elements
    const quizToggle = document.getElementById('quiz-mode-toggle');
    const labelLearn = document.getElementById('label-learn');
    const labelQuiz = document.getElementById('label-quiz');
    const soundCorrect = document.getElementById('sound-correct');
    const soundWrong = document.getElementById('sound-wrong');

    let isQuizMode = false;
    let currentNumber = null;
    let currentBtn = null;

    // Toggle logic
    quizToggle.addEventListener('change', (e) => {
        isQuizMode = e.target.checked;
        if (isQuizMode) {
            labelQuiz.classList.add('active');
            labelLearn.classList.remove('active');
        } else {
            labelLearn.classList.add('active');
            labelQuiz.classList.remove('active');
        }
        
        // Refresh table if a number is already selected
        if (currentNumber && currentBtn) {
            showTable(currentNumber, currentBtn);
        }
    });

    // Generate buttons 2 to 9
    for (let i = 2; i <= 9; i++) {
        const btn = document.createElement('button');
        btn.className = `num-btn btn-${i}`;
        btn.textContent = `${i}단`;
        btn.onclick = (e) => {
            currentNumber = i;
            currentBtn = btn;
            showTable(i, btn);
        };
        buttonsContainer.appendChild(btn);
    }

    // Play sound helper
    function playSound(audioElement) {
        audioElement.currentTime = 0; // reset to start
        audioElement.play().catch(e => console.log("Audio play failed:", e));
    }

    function showTable(number, clickedBtn) {
        tableContainer.style.display = 'block';
        
        if (isQuizMode) {
            currentTableTitle.textContent = `${number}단 퀴즈 풀기! ✏️`;
        } else {
            currentTableTitle.textContent = `${number}단 알아보기 🌟`;
        }
        
        const bgColorMatch = window.getComputedStyle(clickedBtn).backgroundColor;
        currentTableTitle.style.color = bgColorMatch;
        tableGrid.innerHTML = '';

        for (let i = 1; i <= 9; i++) {
            const correctAnswer = number * i;
            const card = document.createElement('div');
            card.className = 'step-card';
            
            card.addEventListener('mouseenter', () => {
                if (!card.classList.contains('correct') && !card.classList.contains('wrong')) {
                    card.style.borderColor = bgColorMatch;
                }
            });
            card.addEventListener('mouseleave', () => {
                if (!card.classList.contains('correct') && !card.classList.contains('wrong')) {
                    card.style.borderColor = 'transparent';
                }
            });

            card.style.animationDelay = `${(i - 1) * 0.06}s`;
            
            let resultHTML = '';
            if (isQuizMode) {
                resultHTML = `<input type="number" class="quiz-input" data-answer="${correctAnswer}" aria-label="${number} 곱하기 ${i} 정답">`;
            } else {
                resultHTML = `<span class="result">${correctAnswer}</span>`;
            }

            card.innerHTML = `
                <span class="number" style="color: ${bgColorMatch}">${number}</span>
                <span class="operator">×</span>
                <span class="number">${i}</span>
                <span class="operator">=</span>
                ${resultHTML}
            `;
            
            tableGrid.appendChild(card);

            // Add event listeners for quiz input
            if (isQuizMode) {
                const inputField = card.querySelector('.quiz-input');
                
                const checkAnswer = () => {
                    const val = inputField.value.trim();
                    if (val === '') return; // do nothing if empty
                    
                    if (parseInt(val, 10) === correctAnswer) {
                        // Correct!
                        inputField.disabled = true;
                        card.classList.remove('wrong');
                        card.classList.add('correct');
                        card.style.borderColor = ''; // Let CSS take over
                        playSound(soundCorrect);
                    } else {
                        // Wrong!
                        card.classList.remove('correct');
                        card.classList.remove('wrong'); // Reset animation
                        void card.offsetWidth; // trigger reflow to restart animation
                        card.classList.add('wrong');
                        playSound(soundWrong);
                        inputField.value = ''; // clear for retry
                        inputField.focus();
                    }
                };

                // Check answer on Enter key
                inputField.addEventListener('keypress', (e) => {
                    if (e.key === 'Enter') {
                        checkAnswer();
                    }
                });
                
                // Check answer when losing focus
                inputField.addEventListener('blur', () => {
                     // Check only if they typed something
                     if(inputField.value.trim() !== '') {
                         checkAnswer();
                     }
                });
            }
        }
        
        if (window.innerWidth <= 600) {
            tableContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }
});
