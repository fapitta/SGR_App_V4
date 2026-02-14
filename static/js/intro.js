const speechScript = `
Welcome to the SGR Intelligent System. This platform integrates a vast range of key indicators, including actual medical expenses, cost structures, and price levels of production factors. It also monitors macro data such as GDP per capita, NHIS benefit rates, and cumulative financial balances to provide real-time, active intelligent analysis.

Our Detailed Output Analysis module provides a deep dive into the following metrics:

First, it runs a Multi-Scenario MEI Analysis to see how 16 different economic conditions could impact medical inflation, while tracking Annual SGR Components to understand the long-term structural shifts.

It also carefully monitors Target Medical Expenses versus UAF and PAF trends, ensuring that we optimize conversion factor adjustment rates through both our current and improved analytical models.

Finally, it synthesizes these complex variables using 30 distinct types of Autoregressive models, allowing us to assess the specific financial impact on various healthcare providers, including dental and oriental medicine clinics.

Furthermore, the Advanced Predictive Modeling section delivers strategic foresight for decision-makers:

We provide High-level Strategic Reporting that translates historical patterns into future expenditure trends, giving you a clear view of where the market is headed.

The system also calculates the most stable adjustment rates under Specific Financial Constraints, ensuring fiscal sustainability within defined budget boundaries.

Most importantly, our AI-Powered Predictive Engine harnesses the power of machine learning to simulate and forecast medical cost dynamics and policy outcomes for the year 2026.

We now invite you to experience the future of precision medical finance analytics.
`;

let isMuted = false;
let speechUtterance = null;

// Initialize Speech
function initSpeech() {
    if ('speechSynthesis' in window) {
        speechUtterance = new SpeechSynthesisUtterance(speechScript);
        speechUtterance.rate = 1.0;
        speechUtterance.pitch = 1.0;
        
        // Find a professional English voice if available
        const voices = window.speechSynthesis.getVoices();
        const preferredVoice = voices.find(v => v.name.includes("Google US English") || v.name.includes("Natural"));
        if (preferredVoice) speechUtterance.voice = preferredVoice;

        // Auto-start is often blocked, so we start on first user interaction if needed
        window.speechSynthesis.speak(speechUtterance);
    }
}

// Handle Mute Toggle
document.getElementById('muteBtn').addEventListener('click', function() {
    isMuted = !isMuted;
    const btn = this;
    const icon = btn.querySelector('.icon');
    const text = btn.querySelector('.btn-text');

    if (isMuted) {
        window.speechSynthesis.cancel();
        icon.textContent = '🔇';
        text.textContent = 'Unmute Audio';
        btn.classList.add('muted');
    } else {
        icon.textContent = '🔊';
        text.textContent = 'Mute Audio';
        btn.classList.remove('muted');
        window.speechSynthesis.speak(speechUtterance);
    }
});

// Transition Logic
function startTransition() {
    const overlay = document.getElementById('countdownOverlay');
    const numberDisplay = document.getElementById('countdownNumber');
    overlay.classList.add('active');
    
    // Stop speech when exiting
    window.speechSynthesis.cancel();

    let count = 10;
    const interval = setInterval(() => {
        count--;
        if (count >= 0) {
            numberDisplay.textContent = count;
            // Add a little flicker/glitch effect to the number
            numberDisplay.style.opacity = 0.5;
            setTimeout(() => numberDisplay.style.opacity = 1, 50);
        }

        if (count === 0) {
            clearInterval(interval);
            // Seamless redirect to the main app
            window.location.href = '/app';
        }
    }, 1000);

    // Dynamic status messages during countdown
    const statusMessages = [
        "Synthesizing multi-variate datasets...",
        "Calibrating SGR components...",
        "Optimizing neural network weights...",
        "Executing AR(p) simulations...",
        "Finalizing policy constraint matrices...",
        "Preparing intelligent visualization..."
    ];
    
    const statusEl = document.querySelector('.status-msg');
    let msgIdx = 0;
    const msgInterval = setInterval(() => {
        if (count <= 0) {
            clearInterval(msgInterval);
            return;
        }
        statusEl.textContent = statusMessages[msgIdx % statusMessages.length];
        msgIdx++;
    }, 1500);
}

// Start on Load
window.onload = () => {
    // Some browsers require interaction, so we also trigger on first click if needed
    setTimeout(initSpeech, 1000);
};

// Handle voice loading browser quirk
window.speechSynthesis.onvoiceschanged = () => {
    // Re-assign voice if it matches after loading
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice = voices.find(v => v.name.includes("Google US English") || v.name.includes("Natural"));
    if (preferredVoice && speechUtterance) speechUtterance.voice = preferredVoice;
};
