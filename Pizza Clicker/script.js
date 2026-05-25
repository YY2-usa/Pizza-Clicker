let gameData = {
    pizzas: 0,
    pps: 0,
    chefCost: 20,
    ovenCost: 100,
    driverCost: 500,
    millionMedalUnlocked: false // Track medal status
};

// UI Elements
const pizzaCountDisplay = document.getElementById('pizza-count');
const ppsDisplay = document.getElementById('pps-count');
const pizzaBtn = document.getElementById('pizza-btn');
const buyChefBtn = document.getElementById('buy-chef');
const buyOvenBtn = document.getElementById('buy-oven');
const buyDriverBtn = document.getElementById('buy-driver');
const resetBtn = document.getElementById('reset-btn');
const achievementsPanel = document.getElementById('achievements-panel');

function createAudioContext() {
    return new (window.AudioContext || window.webkitAudioContext)();
}

// Sound FX: Pizza click
function playClickSound() {
    const ctx = createAudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.1);
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.15);
}

// Sound FX: Upgrade purchase
function playBuySound() {
    const ctx = createAudioContext();
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, index) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + (index * 0.05));
        gain.gain.setValueAtTime(0.1, ctx.currentTime + (index * 0.05));
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.25);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + (index * 0.05));
        osc.stop(ctx.currentTime + 0.3);
    });
}

// Sound FX: Big celebration chime for achieving 1 Million!
function playAchievementSound() {
    const ctx = createAudioContext();
    const melody = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, up to high C6
    melody.forEach((freq, index) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + (index * 0.1));
        gain.gain.setValueAtTime(0.2, ctx.currentTime + (index * 0.1));
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + (index * 0.1) + 0.4);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + (index * 0.1));
        osc.stop(ctx.currentTime + (index * 0.1) + 0.4);
    });
}

// Floating click texts
function spawnFloatingText(text, className, event, targetElement) {
    const element = document.createElement('div');
    element.innerText = text;
    element.className = `floating-number ${className}`;
    if (event) {
        const rect = targetElement.getBoundingClientRect();
        element.style.left = `${event.clientX - rect.left - 10}px`;
        element.style.top = `${event.clientY - rect.top - 20}px`;
        targetElement.parentElement.appendChild(element);
    } else {
        element.style.left = "50%";
        element.style.top = "40%";
        document.body.appendChild(element);
    }
    setTimeout(() => { element.remove(); }, 800);
}

// Core Achievement System Check
function checkAchievements() {
    // Look if requirements match and it hasn't unlocked yet
    if (gameData.pizzas >= 1000000 && !gameData.millionMedalUnlocked) {
        gameData.millionMedalUnlocked = true;
        playAchievementSound();
        renderMedal();
        alert("🎉 ACHIEVEMENT UNLOCKED: Pizza Overlord! You baked 1,000,000 pizzas!");
        saveGame();
    }
}

// Renders the medal element dynamically into the UI panel area
function renderMedal() {
    // Avoid double rendering if it's already on display
    if (document.getElementById('million-medal')) return;
    
    const medal = document.createElement('div');
    medal.id = 'million-medal';
    medal.className = 'medal-badge';
    medal.innerText = '🥇';
    medal.title = "Pizza Overlord: Baked 1,000,000 pizzas!";
    achievementsPanel.appendChild(medal);
}

// --- SAVING MECHANICS ---
function loadGame() {
    const savedData = localStorage.getItem('pizzaClickerSave');
    if (savedData) {
        gameData = JSON.parse(savedData);
    }
    // If the data save says true, put the medal back on the screen on boot up
    if (gameData.millionMedalUnlocked) {
        renderMedal();
    }
    updateDisplay();
}

function saveGame() {
    localStorage.setItem('pizzaClickerSave', JSON.stringify(gameData));
}
setInterval(saveGame, 5000);

function updateDisplay() {
    pizzaCountDisplay.innerText = Math.round(gameData.pizzas).toLocaleString(); // Nicely formatted commas (e.g. 1,000,000)
    ppsDisplay.innerText = gameData.pps.toLocaleString();
    buyChefBtn.innerText = `Hire Pizza Chef (Cost: ${gameData.chefCost})`;
    buyOvenBtn.innerText = `Buy Brick Oven (Cost: ${gameData.ovenCost})`;
    buyDriverBtn.innerText = `Hire Delivery Driver (Cost: ${gameData.driverCost})`;
}

// --- GAMEPLAY MECHANICS ---
pizzaBtn.addEventListener('click', (e) => {
    gameData.pizzas++;
    pizzaCountDisplay.innerText = Math.round(gameData.pizzas).toLocaleString();
    playClickSound();
    spawnFloatingText("+1", "plus-pizza", e, pizzaBtn);
    checkAchievements();
});

buyChefBtn.addEventListener('click', () => {
    if (gameData.pizzas >= gameData.chefCost) {
        spawnFloatingText(`-${gameData.chefCost}`, "minus-pizza", null, null);
        gameData.pizzas -= gameData.chefCost;
        gameData.pps += 1;
        gameData.chefCost = Math.round(gameData.chefCost * 1.15);
        playBuySound();
        updateDisplay();
    } else {
        alert("Not enough pizzas!");
    }
});

buyOvenBtn.addEventListener('click', () => {
    if (gameData.pizzas >= gameData.ovenCost) {
        spawnFloatingText(`-${gameData.ovenCost}`, "minus-pizza", null, null);
        gameData.pizzas -= gameData.ovenCost;
        gameData.pps += 5;
        gameData.ovenCost = Math.round(gameData.ovenCost * 1.15);
        playBuySound();
        updateDisplay();
    } else {
        alert("Not enough pizzas!");
    }
});

buyDriverBtn.addEventListener('click', () => {
    if (gameData.pizzas >= gameData.driverCost) {
        spawnFloatingText(`-${gameData.driverCost}`, "minus-pizza", null, null);
        gameData.pizzas -= gameData.driverCost;
        gameData.pps += 25;
        gameData.driverCost = Math.round(gameData.driverCost * 1.15);
        playBuySound();
        updateDisplay();
    } else {
        alert("Not enough pizzas!");
    }
});

// Idle game loops
setInterval(() => {
    gameData.pizzas += gameData.pps;
    pizzaCountDisplay.innerText = Math.round(gameData.pizzas).toLocaleString();
    checkAchievements(); // Check automatically during idle ticks
}, 1000);

resetBtn.addEventListener('click', () => {
    if (confirm("Are you sure you want to delete your pizzeria? This cannot be undone.")) {
        localStorage.removeItem('pizzaClickerSave');
        location.reload();
    }
});

loadGame();
