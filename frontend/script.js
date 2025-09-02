let currentFlashcards = [];
let savedFlashcards = [];

// ===== INITIALIZATION =====
window.onload = function() {
    loadSavedFlashcards();
    console.log('🎓 AI Study Buddy initialized!');
    // Attach event listeners after the DOM is fully loaded
    const generateBtn = document.querySelector('.generate-btn');
    if (generateBtn) generateBtn.onclick = generateFlashcards;
    const saveBtn = document.querySelector('.save-btn, .control-btn.save');
    if (saveBtn) saveBtn.onclick = saveFlashcards;
    const flipAllBtn = document.querySelector('.flip-all-btn, .control-btn:not(.save)');
    if (flipAllBtn) flipAllBtn.onclick = flipAllCards;
    const resetCardsBtn = document.querySelector('.reset-cards-btn, .control-btn:not(.save)');
    if (resetCardsBtn) resetCardsBtn.onclick = resetCards;
};

// ===== MAIN FLASHCARD GENERATION FUNCTION =====
async function generateFlashcards() {
    const notes = document.getElementById('studyNotes').value.trim();
    if (!notes) {
        alert('Please paste your study notes first!');
        return;
    }
    showLoading();
    try {
        const response = await fetch('http://127.0.0.1:5000/generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ notes })
        });

        if (!response.ok) {
            // Handle non-200 responses
            const errorData = await response.json();
            throw new Error(`HTTP error! status: ${response.status}, message: ${errorData.error || 'Unknown error'}`);
        }

        const flashcards = await response.json();

        if (flashcards.error) {
            alert('Backend error: ' + flashcards.error);
            return; // Stop execution if there's a backend error message
        }

        if (!Array.isArray(flashcards)) {
             alert('Invalid response format from backend.');
             return; // Stop execution if the response isn't an array
        }


        displayFlashcards(flashcards);

    } catch (error) {
        console.error('Error generating flashcards:', error);
        alert('Error generating flashcards. Please check the console for details. It might be a backend connection issue or an issue with the response format.');
    } finally {
         // Ensure hideLoading is called regardless of success or failure
         hideLoading();
    }
}

// ===== AI TEXT PROCESSING SIMULATION (This function seems unused based on generateFlashcards) =====
// function processNotesWithAI(notes) {
//     console.log('🤖 Processing notes with AI...');

//     // Split notes into sentences
//     const sentences = notes.split(/[.!?]+/).filter(s => s.trim().length > 20);
//     const flashcards = [];

//     // Generate different types of questions based on content
//     sentences.forEach((sentence, index) => {
//         if (sentence.trim()) {
//             const questions = generateQuestionsFromSentence(sentence.trim());
//             flashcards.push(...questions);
//         }
//     });

//     // Limit to 5 questions as mentioned in the design
//     return flashcards.slice(0, 5);
// }

// ===== QUESTION GENERATION ALGORITHMS (This function seems unused based on generateFlashcards) =====
// function generateQuestionsFromSentence(sentence) {
//     const questions = [];
//     const words = sentence.split(' ');

//     // 1. Generate fill-in-the-blank questions
//     if (words.length > 8) {
//         const importantWords = words.filter(word =>
//             word.length > 4 &&
//             !['that', 'with', 'have', 'this', 'will', 'your', 'from', 'they', 'know', 'want', 'been', 'good', 'much', 'some', 'time'].includes(word.toLowerCase())
//         );
//         if (importantWords.length > 0) {
//             const randomWord = importantWords[Math.floor(Math.random() * importantWords.length)];
//             const questionText = sentence.replace(new RegExp(randomWord, 'gi'), '_____');
//             questions.push({
//                 type: 'fill-blank',
//                 question: `Fill in the blank: ${questionText}`,
//                 answer: `The missing word is: "${randomWord}"\n\nComplete sentence: ${sentence}`
//             });
//         }
//     }

//     // 2. Generate definition questions
//     if (sentence.includes(' is ') || sentence.includes(' are ')) {
//         const parts = sentence.split(/ is | are /);
//         if (parts.length >= 2 && parts[0].trim().length > 0) {
//             questions.push({
//                 type: 'definition',
//                 question: `What is ${parts[0].trim().toLowerCase()}?`,
//                 answer: `${parts[0].trim()} is/are ${parts.slice(1).join(' is/are ').trim()}`
//             });
//         }
//     }

//     // 3. Generate true/false questions
//     questions.push({
//         type: 'true-false',
//         question: `True or False: ${sentence}`,
//         answer: `True ✓\n\nThis statement is correct according to your study material.\n\nExplanation: This information comes directly from your notes.`
//     });

//     // Return maximum 2 questions per sentence to avoid overwhelming
//     return questions.slice(0, 2);
// }

// ===== UI DISPLAY FUNCTIONS =====
function displayFlashcards(flashcards) {
    currentFlashcards = flashcards;
    const container = document.getElementById('flashcardsContainer');
    container.innerHTML = '';

    console.log(`📚 Displaying ${flashcards.length} flashcards`);

    if (flashcards.length === 0) {
        container.innerHTML = '<p>No flashcards generated. Try different notes or check the backend response.</p>';
        document.getElementById('flashcardsSection').style.display = 'block';
        document.getElementById('flashcardsSection').scrollIntoView({ behavior: 'smooth' });
        return;
    }


    flashcards.forEach((card, index) => {
        const cardElement = document.createElement('div');
        cardElement.className = 'flashcard';
        cardElement.dataset.index = index;

        cardElement.innerHTML = `
            <div class="flashcard-question">
                <strong>Question ${index + 1}:</strong> ${card.question}
                <div style="font-size: 14px; margin-top: 10px; opacity: 0.9;">
                    💡 Click to reveal answer
                </div>
            </div>
            <div class="flashcard-answer">
                <strong>Answer:</strong><br>${card.answer.replace(/\n/g, '<br>')}
            </div>
        `;

        cardElement.onclick = () => flipCard(cardElement);
        container.appendChild(cardElement);
    });

    // Show the flashcards section
    document.getElementById('flashcardsSection').style.display = 'block';

    // Scroll to flashcards section
    document.getElementById('flashcardsSection').scrollIntoView({
        behavior: 'smooth'
    });
}

// ===== CARD INTERACTION FUNCTIONS =====
function flipCard(cardElement) {
    cardElement.classList.toggle('flipped');

    // Add visual feedback
    if (cardElement.classList.contains('flipped')) {
        cardElement.style.boxShadow = '0 15px 35px rgba(79, 172, 254, 0.3)';
    } else {
        cardElement.style.boxShadow = '0 10px 30px rgba(0,0,0,0.1)';
    }
}

function flipAllCards() {
    const cards = document.querySelectorAll('.flashcard');
    cards.forEach(card => {
        card.classList.add('flipped');
        card.style.boxShadow = '0 15px 35px rgba(79, 172, 254, 0.3)';
    });

    console.log('🔄 All cards flipped');
}

function resetCards() {
    const cards = document.querySelectorAll('.flashcard');
    cards.forEach(card => {
        card.classList.remove('flipped');
        card.style.boxShadow = '0 10px 30px rgba(0,0,0,0.1)';
    });

    console.log('🔄 All cards reset');
}

// ===== LOADING ANIMATION FUNCTIONS =====
function showLoading() {
    document.getElementById('loading').style.display = 'block';
    document.getElementById('flashcardsSection').style.display = 'none';

    // Disable generate button during processing
    const btn = document.querySelector('.generate-btn');
    if(btn) { // Check if button exists
        btn.disabled = true;
        btn.textContent = '⏳ Processing...';
    }
}

function hideLoading() {
     // Re-enable generate button
    const btn = document.querySelector('.generate-btn');
    if(btn) { // Check if button exists
        btn.disabled = false;
        btn.textContent = '✨ Generate AI Flashcards';
    }
     document.getElementById('loading').style.display = 'none';
}

// ===== LOCAL STORAGE / DATABASE SIMULATION =====
function saveFlashcards() {
    if (currentFlashcards.length === 0) {
        alert('No flashcards to save! Generate some flashcards first.');
        return;
    }

    const setName = prompt('Enter a name for this flashcard set:');
    if (!setName || setName.trim() === '') {
        return;
    }

    const flashcardSet = {
        id: Date.now(),
        name: setName.trim(),
        cards: currentFlashcards,
        created: new Date().toLocaleDateString(),
        createdTime: new Date().toLocaleTimeString()
    };

    savedFlashcards.push(flashcardSet);
    localStorage.setItem('studyBuddyFlashcards', JSON.stringify(savedFlashcards));

    displaySavedFlashcards();
    alert(`Flashcards saved successfully! 🎉\n\nSet: "${setName}"\nCards: ${currentFlashcards.length}`);

    console.log('💾 Flashcard set saved:', flashcardSet);
}

function loadSavedFlashcards() {
    try {
        const saved = localStorage.getItem('studyBuddyFlashcards');
        if (saved) {
            savedFlashcards = JSON.parse(saved);
            console.log(`📖 Loaded ${savedFlashcards.length} saved flashcard sets`);
            displaySavedFlashcards();
        }
    } catch (error) {
        console.error('Error loading saved flashcards:', error);
        savedFlashcards = []; // Clear saved flashcards if there's a loading error
        localStorage.removeItem('studyBuddyFlashcards'); // Remove potentially corrupted data
    }
}

function displaySavedFlashcards() {
    const section = document.getElementById('savedSection');
    const container = document.getElementById('savedContainer');

    if (!section || !container) {
        console.error("Saved flashcards section or container not found in the DOM.");
        return;
    }

    container.innerHTML = '';

    if (savedFlashcards.length === 0) {
        section.style.display = 'none'; // Hide the section if no saved cards
        return;
    }

    savedFlashcards.forEach(set => {
        const setElement = document.createElement('div');
        setElement.className = 'saved-item';
        setElement.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: start; flex-wrap: wrap;">
                <div style="flex: 1; min-width: 200px;">
                    <strong style="color: #155724; font-size: 16px;">📚 ${set.name}</strong>
                    <div style="color: #666; font-size: 14px; margin-top: 5px;">
                        📊 ${set.cards.length} cards | 📅 ${set.created} | ⏰ ${set.createdTime || ''}
                    </div>
                </div>
                <div style="margin-top: 10px;">
                    <button class="control-btn" onclick="loadFlashcardSet(${set.id})"
                            style="background: #007bff; margin-right: 5px;">
                        📖 Load Set
                    </button>
                    <button class="control-btn" onclick="deleteFlashcardSet(${set.id})"
                            style="background: #dc3545;">
                        🗑 Delete
                    </button>
                </div>
            </div>
        `;
        container.appendChild(setElement);
    });

    section.style.display = 'block';
}

function loadFlashcardSet(setId) {
    const set = savedFlashcards.find(s => s.id === setId);
    if (set) {
        displayFlashcards(set.cards);
        document.getElementById('flashcardsSection').style.display = 'block';

        // Scroll to flashcards
        document.getElementById('flashcardsSection').scrollIntoView({
            behavior: 'smooth'
        });

        console.log(`📖 Loaded flashcard set with ID: ${setId}`);
    } else {
        console.warn(`Attempted to load non-existent flashcard set with ID: ${setId}`);
    }
}

function deleteFlashcardSet(setId) {
    if (confirm('Are you sure you want to delete this flashcard set?')) {
        savedFlashcards = savedFlashcards.filter(set => set.id !== setId);
        localStorage.setItem('studyBuddyFlashcards', JSON.stringify(savedFlashcards));
        displaySavedFlashcards();
        console.log(`🗑 Deleted flashcard set with ID: ${setId}`);
    }
}

// Add event listeners for buttons (assuming they exist in the HTML)
// These are moved to window.onload to ensure the DOM is ready
// document.querySelector('.generate-btn').onclick = generateFlashcards;
// document.querySelector('.save-btn').onclick = saveFlashcards;
// document.querySelector('.flip-all-btn').onclick = flipAllCards;
// document.querySelector('.reset-cards-btn').onclick = resetCards;
