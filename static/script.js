document.addEventListener('DOMContentLoaded', function() {
    const page = document.body.className;

    if (page.includes('login-page')) {
        setupLoginPage();
    } else if (page.includes('classroom-page')) {
        setupClassroom();
    }
});

function setupLoginPage() {
    const toggleBtns = document.querySelectorAll('.toggle-btn');
    const forms = document.querySelectorAll('.auth-form');

    toggleBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const formType = this.dataset.form;

            toggleBtns.forEach(b => b.classList.remove('active'));
            forms.forEach(f => f.classList.remove('active'));

            this.classList.add('active');
            document.getElementById(formType + 'Form').classList.add('active');
        });
    });

    const loginForm = document.getElementById('loginForm');
    loginForm.addEventListener('submit', handleLogin);

    const signupForm = document.getElementById('signupForm');
    signupForm.addEventListener('submit', handleSignup);

    const demoBtns = document.querySelectorAll('.demo-btn');
    demoBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const email = this.dataset.email;
            const password = this.dataset.password;

            document.getElementById('loginEmail').value = email;
            document.getElementById('loginPassword').value = password;

            const loginBtn = document.querySelector('#loginForm button[type="submit"]');
            loginBtn.click();
        });
    });
}

async function handleLogin(e) {
    e.preventDefault();

    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;

    try {
        const response = await fetch('/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (data.success) {
            showMessage('loginMessage', 'Login successful! Redirecting...', 'success');
            setTimeout(() => {
                window.location.href = data.redirect;
            }, 1000);
        } else {
            showMessage('loginMessage', data.message || 'Login failed', 'error');
        }
    } catch (error) {
        showMessage('loginMessage', 'An error occurred', 'error');
    }
}

async function handleSignup(e) {
    e.preventDefault();

    const username = document.getElementById('signupUsername').value;
    const email = document.getElementById('signupEmail').value;
    const password = document.getElementById('signupPassword').value;
    const role = document.getElementById('signupRole').value;

    try {
        const response = await fetch('/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, email, password, role })
        });

        const data = await response.json();

        if (data.success) {
            showMessage('signupMessage', 'Account created! Redirecting...', 'success');
            setTimeout(() => {
                window.location.href = data.redirect;
            }, 1000);
        } else {
            showMessage('signupMessage', data.message || 'Signup failed', 'error');
        }
    } catch (error) {
        showMessage('signupMessage', 'An error occurred', 'error');
    }
}

function showMessage(elementId, message, type) {
    const messageEl = document.getElementById(elementId);
    messageEl.textContent = message;
    messageEl.className = `message show ${type}`;

    setTimeout(() => {
        messageEl.classList.remove('show');
    }, 5000);
}

function setupClassroom() {
    const menuBtns = document.querySelectorAll('.menu-btn');

    menuBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const section = this.dataset.section;

            menuBtns.forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.content-section').forEach(s => s.classList.remove('active'));

            this.classList.add('active');
            document.getElementById(section).classList.add('active');

            if (section === 'progress') {
                loadProgress();
            }
        });
    });

    document.getElementById('chatInput').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            sendMessage();
        }
    });

    loadActivityCount();
}

function loadActivityCount() {
    fetch('/api/activities')
        .then(res => res.json())
        .then(data => {
            if (data.success) {
                const totalActivities = data.activities.length;
                const completedActivities = data.activities.filter(a => a.completed).length;

                document.getElementById('totalActivities').textContent = totalActivities;
                document.getElementById('completedActivities').textContent = completedActivities;
            }
        });
}

function loadActivity(activityType) {
    const modal = document.getElementById('activityModal');
    const content = document.getElementById('activityContent');

    const activities = {
        colors: {
            title: '🌈 Learn Colors',
            description: 'Click on different colors to learn their names!',
            content: createColorActivity()
        },
        shapes: {
            title: '🔺 Shapes Fun',
            description: 'Click on shapes to discover them!',
            content: createShapesActivity()
        },
        numbers: {
            title: '1️⃣ Number Friends',
            description: 'Count and learn numbers!',
            content: createNumbersActivity()
        },
        alphabet: {
            title: '🔤 ABC Learning',
            description: 'Learn the alphabet with fun letters!',
            content: createAlphabetActivity()
        },
        animals: {
            title: '🐻 Animal Friends',
            description: 'Discover amazing animals!',
            content: createAnimalsActivity()
        },
        music: {
            title: '🎵 Music Time',
            description: 'Create sounds and melodies!',
            content: createMusicActivity()
        }
    };

    const activity = activities[activityType];

    if (activity) {
        content.innerHTML = `
            <h2>${activity.title}</h2>
            <p style="font-size: 1.1rem; color: #666; margin-bottom: 20px;">${activity.description}</p>
            ${activity.content}
            <button class="btn-complete" onclick="completeActivity('${activityType}')">Complete Activity ✅</button>
        `;

        modal.classList.add('show');
    }
}

function createColorActivity() {
    const colors = [
        { name: 'Red', hex: '#FF6B6B' },
        { name: 'Blue', hex: '#4ECDC4' },
        { name: 'Yellow', hex: '#FFE66D' },
        { name: 'Green', hex: '#95E1D3' },
        { name: 'Purple', hex: '#C9A0DC' },
        { name: 'Orange', hex: '#FFBB77' }
    ];

    let html = '<div class="interactive-area">';
    colors.forEach(color => {
        html += `
            <div class="color-box" style="background-color: ${color.hex};" onclick="playSound('${color.name}')">
                <span style="color: white; font-weight: bold; text-shadow: 2px 2px 4px rgba(0,0,0,0.3);">${color.name[0]}</span>
            </div>
        `;
    });
    html += '</div>';

    return html;
}

function createShapesActivity() {
    const shapes = [
        { name: 'Circle', symbol: '⭕' },
        { name: 'Square', symbol: '⬜' },
        { name: 'Triangle', symbol: '🔺' },
        { name: 'Star', symbol: '⭐' },
        { name: 'Heart', symbol: '❤️' },
        { name: 'Diamond', symbol: '💎' }
    ];

    let html = '<div class="interactive-area">';
    shapes.forEach(shape => {
        html += `
            <div class="shape-item" onclick="playSound('${shape.name}'); alert('This is a ${shape.name}!')">
                ${shape.symbol}
            </div>
        `;
    });
    html += '</div>';

    return html;
}

function createNumbersActivity() {
    let html = '<div class="interactive-area">';
    for (let i = 1; i <= 10; i++) {
        html += `
            <div class="number-item" style="background: linear-gradient(135deg, #FFE66D 0%, #DFE6E9 100%);"
                 onclick="playSound('Number ${i}'); alert('You clicked ${i}!')">
                ${i}
            </div>
        `;
    }
    html += '</div>';

    return html;
}

function createAlphabetActivity() {
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
    let html = '<div class="interactive-area">';
    alphabet.forEach(letter => {
        html += `
            <div class="letter-item" style="background: linear-gradient(135deg, #A8E6CF 0%, #FFD3B6 100%);"
                 onclick="playSound('${letter}'); alert('Letter ${letter}!')">
                ${letter}
            </div>
        `;
    });
    html += '</div>';

    return html;
}

function createAnimalsActivity() {
    const animals = [
        { emoji: '🐻', name: 'Bear' },
        { emoji: '🐱', name: 'Cat' },
        { emoji: '🐶', name: 'Dog' },
        { emoji: '🦁', name: 'Lion' },
        { emoji: '🐘', name: 'Elephant' },
        { emoji: '🦒', name: 'Giraffe' }
    ];

    let html = '<div class="interactive-area">';
    animals.forEach(animal => {
        html += `
            <div class="shape-item" style="font-size: 3rem; background: white; box-shadow: 0 4px 6px rgba(0,0,0,0.1);"
                 onclick="playSound('${animal.name}'); alert('This is a ${animal.name}!')">
                ${animal.emoji}
            </div>
        `;
    });
    html += '</div>';

    return html;
}

function createMusicActivity() {
    const notes = [
        { name: 'Do', freq: 261.63 },
        { name: 'Re', freq: 293.66 },
        { name: 'Mi', freq: 329.63 },
        { name: 'Fa', freq: 349.23 },
        { name: 'Sol', freq: 392.00 },
        { name: 'La', freq: 440.00 }
    ];

    let html = '<div class="interactive-area">';
    notes.forEach(note => {
        html += `
            <div class="color-box" style="background: linear-gradient(135deg, #FF6B6B 0%, #FF5252 100%); color: white;"
                 onclick="playNote(${note.freq}); playSound('${note.name}')">
                ${note.name}
            </div>
        `;
    });
    html += '</div>';

    return html;
}

function playSound(text) {
    if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 0.8;
        speechSynthesis.speak(utterance);
    }
}

function playNote(frequency) {
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        oscillator.frequency.value = frequency;
        oscillator.type = 'sine';

        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.5);
    } catch (e) {
        console.log('Web Audio API not supported');
    }
}

function startGame(gameType) {
    alert(`🎮 Starting ${gameType} game! This would load the game in a real application.`);
}

function closeModal() {
    const modal = document.getElementById('activityModal');
    modal.classList.remove('show');
}

function completeActivity(activityType) {
    fetch('/api/progress', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            activity_id: activityType,
            score: Math.random() * 100,
            completed: true
        })
    }).then(res => res.json())
      .then(data => {
          if (data.success) {
              alert('🎉 Great job! You completed the activity!');
              closeModal();
              loadActivityCount();
          }
      });
}

function loadProgress() {
    fetch('/api/progress')
        .then(res => res.json())
        .then(data => {
            if (data.success) {
                const progressList = document.getElementById('progressList');
                const progress = data.progress;

                if (progress.length === 0) {
                    progressList.innerHTML = '<p class="loading-text">No progress yet. Complete some activities to see your progress here!</p>';
                    return;
                }

                let totalScore = 0;
                let html = '';

                progress.forEach(item => {
                    const date = new Date(item.timestamp).toLocaleDateString();
                    const score = Math.round(item.score);
                    totalScore += score;

                    html += `
                        <div class="progress-item">
                            <div class="progress-item-info">
                                <h4>${item.activity_id}</h4>
                                <p>Completed on: ${date}</p>
                            </div>
                            <div style="display: flex; align-items: center; gap: 10px;">
                                <span style="font-size: 1.2rem; font-weight: bold; color: var(--primary-color);">${score}%</span>
                                <span style="font-size: 1.5rem;">⭐</span>
                            </div>
                        </div>
                    `;
                });

                progressList.innerHTML = html;
                document.getElementById('totalStars').textContent = Math.floor(totalScore / 10);
            }
        });
}

function sendMessage() {
    const input = document.getElementById('chatInput');
    const message = input.value.trim();

    if (message === '') return;

    const chatMessages = document.getElementById('chatMessages');

    const messageEl = document.createElement('div');
    messageEl.className = 'message user-message';
    messageEl.textContent = message;

    chatMessages.appendChild(messageEl);
    chatMessages.scrollTop = chatMessages.scrollHeight;

    input.value = '';

    setTimeout(() => {
        const replyEl = document.createElement('div');
        replyEl.className = 'message system-message';
        replyEl.textContent = '🤖 Thanks for your message! Keep learning and having fun!';

        chatMessages.appendChild(replyEl);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }, 500);
}

window.closeModal = closeModal;
window.loadActivity = loadActivity;
window.startGame = startGame;
window.completeActivity = completeActivity;
window.sendMessage = sendMessage;
window.playSound = playSound;
window.playNote = playNote;
