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

// --- Robust Speech Engine ---
const voicesLoaded = new Promise(resolve => {
    if ('speechSynthesis' in window) {
        if (window.speechSynthesis.getVoices().length > 0) resolve();
        else window.speechSynthesis.onvoiceschanged = () => resolve();
    }
});

function speakText(text) {
    if (!('speechSynthesis' in window)) return;

    // Cancel any previous speech
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.0;
    utterance.pitch = 1.1;

    // Choose Female English Voice (More strict filtering)
    const voices = window.speechSynthesis.getVoices();

    // 1. Try to find explicitly named English female voices
    let preferredVoice = voices.find(v =>
        v.lang.startsWith("en") &&
        (v.name.includes("Samantha") || v.name.includes("Microsoft Zira") || v.name.includes("Female") || v.name.includes("Jane") || v.name.includes("Google US English") || v.name.includes("Victoria"))
    );

    // 2. Fallback to any English voice if no specific female voice found
    if (!preferredVoice) {
        preferredVoice = voices.find(v => v.lang.startsWith("en"));
    }

    if (preferredVoice) {
        utterance.voice = preferredVoice;
        console.log("TTS Voice Selected: " + preferredVoice.name);
    }

    // CHROME BUG FIX: Prevent speech from stopping randomly
    utterance.onpause = () => window.speechSynthesis.resume();

    // Start speaking
    window.speechSynthesis.speak(utterance);
    console.log("Speech Started with voice:", preferredVoice ? preferredVoice.name : "Default");
}

// --- Event Handlers ---
let speechStarted = false;

function triggerAudio() {
    if (!speechStarted && !isMuted) {
        speechStarted = true;
        voicesLoaded.then(() => speakText(speechScript));
    }
}

// Handle Mute Toggle
document.getElementById('muteBtn').addEventListener('click', function (e) {
    e.stopPropagation();
    isMuted = !isMuted;
    const btn = this;
    const icon = btn.querySelector('.icon');
    const text = btn.querySelector('.btn-text');

    if (isMuted) {
        window.speechSynthesis.cancel();
        icon.textContent = '🔇';
        text.textContent = 'Audio Muted (Silent)';
        btn.style.borderColor = '#ff4b5c';
        btn.style.color = '#ff4b5c';
        speechStarted = false; // Allow re-trigger if unmuted
    } else {
        icon.textContent = '🎙️';
        text.textContent = 'Broadcasting (Live Voice)';
        btn.style.borderColor = 'rgba(255, 255, 255, 0.2)';
        btn.style.color = 'white';
        // Force immediate trigger
        speechStarted = true;
        voicesLoaded.then(() => speakText(speechScript));
    }
});

// Global Trigger (CRITICAL for Autoplay Policy)
document.addEventListener('mousedown', triggerAudio);
document.addEventListener('keydown', triggerAudio);

// Transition Logic
function startTransition() {
    const overlay = document.getElementById('countdownOverlay');
    const numberDisplay = document.getElementById('countdownNumber');
    overlay.classList.add('active');

    window.speechSynthesis.cancel();

    let count = 10;
    const interval = setInterval(() => {
        count--;
        if (count >= 0) {
            numberDisplay.textContent = count;
        }
        if (count === 0) {
            clearInterval(interval);
            window.location.href = '/app';
        }
    }, 1000);

    const statusEl = document.querySelector('.status-msg');
    const statusMessages = ["Synthesizing...", "Calibrating...", "Optimizing...", "Executing...", "Finalizing...", "Preparing..."];
    let msgIdx = 0;
    setInterval(() => {
        if (count > 0) statusEl.textContent = statusMessages[msgIdx++ % statusMessages.length];
    }, 1500);
}

// Pre-load voices immediately
voicesLoaded.then(() => console.log("Voices initialized and ready."));
