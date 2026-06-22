// --- Global States ---
let audioCtx = null;
let musicPlaying = false;
let currentSlide = 1;
const totalSlides = 3; // Excluding envelope and success slides

// Parse query parameters for dynamic customization
const urlParams = new URLSearchParams(window.location.search);
const toName = urlParams.get('to') || 'Sayangku';
const fromName = urlParams.get('from') || '';
const customMsg = urlParams.get('msg') || '';
const customImg = urlParams.get('img') || '';

let apologyLetterText = "";
if (customMsg) {
    apologyLetterText = `${toName}... ❤️\n\n${customMsg}`;
    if (fromName) {
        apologyLetterText += `\n\nDari: ${fromName} ❤️`;
    }
} else {
    apologyLetterText = `${toName}... ❤️\n\nAku menulis ini dari lubuk hatiku yang paling dalam untuk memohon maaf atas kesalahanku kemarin. Aku sangat menyesali sikap dan perkataanku yang tidak sengaja melukai perasaanmu.\n\nMelihatmu sedih karena tindakanku adalah hal terberat bagiku. Kamu adalah hal terindah dalam hidupku, dan menjaga senyummu adalah prioritas utamanya.\n\nAku berjanji akan belajar lebih sabar, lebih mendengarkanmu, dan berusaha menjaga hatimu dengan lebih baik lagi setelah ini. Terima kasih sudah selalu menjadi orang yang berhati mulia untukku.`;
    if (fromName) {
        apologyLetterText += `\n\nI love you so much... 💕\n- ${fromName}`;
    } else {
        apologyLetterText += `\n\nI love you so much... 💕`;
    }
}

// Update photo if provided in query parameters
if (customImg) {
    // We execute this immediately, but to make sure DOM is loaded we will also check it.
    window.addEventListener('DOMContentLoaded', () => {
        const polaroidImg = document.getElementById("polaroid-image");
        if (polaroidImg) {
            polaroidImg.src = customImg;
        }
    });
}


// DOM Elements
const envelope = document.querySelector(".envelope");
const seal = document.getElementById("seal");
const envelopeStage = document.getElementById("envelope-stage");
const cardStage = document.getElementById("card-stage");
const apologyLetter = document.getElementById("apology-letter");
const nextBtn = document.getElementById("next-btn");
const prevBtn = document.getElementById("prev-btn");
const slides = document.querySelectorAll(".card-slide");
const navControls = document.getElementById("nav-controls");
const btnYes = document.getElementById("btn-yes");
const btnNo = document.getElementById("btn-no");

// --- Canvas Heart Particle System ---
const canvas = document.getElementById("heart-canvas");
const ctx = canvas.getContext("2d");

let particles = [];

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

class HeartParticle {
    constructor(isExplosion = false, x, y) {
        this.isExplosion = isExplosion;
        this.x = x !== undefined ? x : Math.random() * canvas.width;
        this.y = y !== undefined ? y : (isExplosion ? y : canvas.height + 20);
        this.size = Math.random() * 8 + 4;
        
        if (isExplosion) {
            // Explosion particles shoot outwards
            const angle = Math.random() * Math.PI * 2;
            const velocity = Math.random() * 5 + 2;
            this.speedX = Math.cos(angle) * velocity;
            this.speedY = Math.sin(angle) * velocity;
            this.gravity = 0.1;
            this.opacity = 1;
        } else {
            // Background particles float upwards slowly
            this.speedX = (Math.random() - 0.5) * 0.4;
            this.speedY = -(Math.random() * 1.2 + 0.3);
            this.opacity = Math.random() * 0.4 + 0.2;
        }
        
        const colors = ["#ff4d80", "#ff1a53", "#ff79a1", "#e6003c", "#ff9ebb"];
        this.color = colors[Math.floor(Math.random() * colors.length)];
    }

    update() {
        if (this.isExplosion) {
            this.speedY += this.gravity;
            this.x += this.speedX;
            this.y += this.speedY;
            this.opacity -= 0.012;
        } else {
            this.x += this.speedX;
            this.y += this.speedY;
            
            // Loop background particles
            if (this.y < -20) {
                this.y = canvas.height + 20;
                this.x = Math.random() * canvas.width;
            }
        }
    }

    draw() {
        ctx.save();
        ctx.globalAlpha = Math.max(0, this.opacity);
        ctx.fillStyle = this.color;
        
        // Draw Heart Shape using bezier curves
        ctx.beginPath();
        const topY = this.y - this.size;
        ctx.moveTo(this.x, this.y);
        ctx.bezierCurveTo(this.x - this.size, topY, this.x - this.size * 2, this.y - this.size / 2, this.x - this.size * 2, this.y + this.size / 3);
        ctx.bezierCurveTo(this.x - this.size * 2, this.y + this.size * 1.3, this.x - this.size / 2, this.y + this.size * 2, this.x, this.y + this.size * 2.5);
        ctx.bezierCurveTo(this.x + this.size / 2, this.y + this.size * 2, this.x + this.size * 2, this.y + this.size * 1.3, this.x + this.size * 2, this.y + this.size / 3);
        ctx.bezierCurveTo(this.x + this.size * 2, this.y - this.size / 2, this.x + this.size, topY, this.x, this.y);
        ctx.fill();
        ctx.restore();
    }
}

// Generate base background floating hearts
for (let i = 0; i < 40; i++) {
    particles.push(new HeartParticle(false));
}

function spawnExplosion(x, y) {
    for (let i = 0; i < 100; i++) {
        particles.push(new HeartParticle(true, x, y));
    }
}

function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    particles = particles.filter(p => {
        p.update();
        p.draw();
        
        // Filter out faded explosion particles
        if (p.isExplosion && p.opacity <= 0) {
            return false;
        }
        return true;
    });
    
    requestAnimationFrame(animate);
}
animate();

// --- Web Audio API Romantic Ambient Chords ---
const melodyNotes = [
    261.63, 329.63, 392.00, 493.88, // Cmaj7 (C4, E4, G4, B4)
    220.00, 261.63, 329.63, 392.00, // Am7   (A3, C4, E4, G4)
    174.61, 220.00, 261.63, 349.23, // Fmaj7 (F3, A3, C4, F4)
    196.00, 246.94, 293.66, 392.00  // G7    (G3, B3, D4, G4)
];

let nextNoteTime = 0.0;
let currentNoteIndex = 0;
let schedulerTimer = null;
const tempo = 80; // Beats per minute (very slow, cozy)
const scheduleAheadTime = 0.15;
const lookahead = 25.0;

function initAudio() {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
}

function playSoftRomanticNote(freq, startTime, duration) {
    if (!audioCtx) return;
    
    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    const filter = audioCtx.createBiquadFilter();
    
    // Sine wave for ultra-soft, bell-like cozy atmosphere
    osc.type = "sine";
    osc.frequency.value = freq;
    
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(freq * 2.5, startTime);
    filter.Q.value = 1;
    
    // Dreamy slow attack and very long release
    gainNode.gain.setValueAtTime(0, startTime);
    gainNode.gain.linearRampToValueAtTime(0.25, startTime + 0.1);
    gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + duration - 0.05);
    
    osc.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    
    osc.start(startTime);
    osc.stop(startTime + duration);
}

function scheduler() {
    while (nextNoteTime < audioCtx.currentTime + scheduleAheadTime) {
        scheduleNextNote();
        advanceNote();
    }
    schedulerTimer = setTimeout(scheduler, lookahead);
}

function scheduleNextNote() {
    const freq = melodyNotes[currentNoteIndex];
    const beatDuration = 60.0 / tempo;
    // Notes are held long to blend together into a chord carpet
    const duration = beatDuration * 3.5; 
    playSoftRomanticNote(freq, nextNoteTime, duration);
}

function advanceNote() {
    const beatDuration = 60.0 / tempo;
    nextNoteTime += beatDuration * 0.75; // arpeggiated speed
    currentNoteIndex = (currentNoteIndex + 1) % melodyNotes.length;
}

function startMusic() {
    initAudio();
    if (!musicPlaying) {
        musicPlaying = true;
        nextNoteTime = audioCtx.currentTime + 0.05;
        scheduler();
        document.querySelector(".disc-icon").classList.add("playing");
        document.querySelector("#music-toggle span").textContent = "Matikan Lagu";
    }
}

function stopMusic() {
    if (musicPlaying) {
        musicPlaying = false;
        clearTimeout(schedulerTimer);
        document.querySelector(".disc-icon").classList.remove("playing");
        document.querySelector("#music-toggle span").textContent = "Putar Lagu";
    }
}

// Success Sparkle Chime Sound
function playSparkleChime() {
    if (!audioCtx) return;
    initAudio();
    const now = audioCtx.currentTime;
    
    const arpeggio = [523.25, 659.25, 783.99, 1046.50, 1318.51, 1567.98, 2093.00];
    arpeggio.forEach((freq, idx) => {
        const time = now + idx * 0.06;
        
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        
        gainNode.gain.setValueAtTime(0, time);
        gainNode.gain.linearRampToValueAtTime(0.2, time + 0.01);
        gainNode.gain.exponentialRampToValueAtTime(0.001, time + 0.4);
        
        osc.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        osc.start(time);
        osc.stop(time + 0.42);
    });
}

// --- Typewriter Effect ---
let typingTimer = null;
function typeWriter(element, text, index = 0) {
    if (index === 0) {
        element.innerHTML = "";
    }
    
    if (index < text.length) {
        const char = text.charAt(index);
        element.innerHTML += char === "\n" ? "<br>" : char;
        typingTimer = setTimeout(() => typeWriter(element, text, index + 1), 35);
    }
}

// --- Seal Click Event (Buka Amplop) ---
seal.addEventListener("click", (e) => {
    e.stopPropagation();
    initAudio();
    
    envelope.classList.add("open");
    
    setTimeout(() => {
        playSparkleChime();
    }, 450);

    setTimeout(() => {
        startMusic();
    }, 1200);

    setTimeout(() => {
        envelopeStage.classList.add("hidden");
        envelopeStage.classList.remove("active");
        
        cardStage.classList.remove("hidden");
        cardStage.classList.add("active");
        
        // Trigger typewriter for the letter on slide 1
        typeWriter(apologyLetter, apologyLetterText);
    }, 1800);
});

// --- Slide Navigation ---
function updateNavigation() {
    slides.forEach(slide => {
        slide.classList.remove("active");
        if (parseInt(slide.dataset.slide) === currentSlide) {
            slide.classList.add("active");
        }
    });

    prevBtn.disabled = currentSlide === 1;
    
    // Hide controls if we reach slide 4 (not in normal navigation)
    if (currentSlide > totalSlides) {
        navControls.classList.add("hidden");
    } else {
        navControls.classList.remove("hidden");
    }

    if (currentSlide === 1) {
        clearTimeout(typingTimer);
        typeWriter(apologyLetter, apologyLetterText);
    }
}

nextBtn.addEventListener("click", () => {
    if (currentSlide < totalSlides) {
        currentSlide++;
        updateNavigation();
        initAudio();
    }
});

prevBtn.addEventListener("click", () => {
    if (currentSlide > 1) {
        currentSlide--;
        updateNavigation();
        initAudio();
    }
});

// --- Runaway "Tidak" Button Logic ---
function moveButtonRandomly() {
    const card = document.querySelector(".card-container");
    const cardRect = card.getBoundingClientRect();
    
    // Stay inside card bounds but with safe margins
    const margin = 10;
    const maxX = cardRect.width - btnNo.offsetWidth - margin * 2;
    const maxY = cardRect.height - btnNo.offsetHeight - margin * 4 - 80; // keep away from nav
    
    const randomX = Math.max(margin, Math.random() * maxX);
    const randomY = Math.max(margin, Math.random() * maxY);
    
    btnNo.style.position = "absolute";
    btnNo.style.left = `${randomX}px`;
    btnNo.style.top = `${randomY}px`;
}

// Trigger escape when hovering or touching/clicking
btnNo.addEventListener("mouseover", moveButtonRandomly);
btnNo.addEventListener("touchstart", (e) => {
    e.preventDefault();
    moveButtonRandomly();
});
btnNo.addEventListener("click", (e) => {
    e.stopPropagation();
    moveButtonRandomly();
});

// --- "Ya" Button Accept Event ---
btnYes.addEventListener("click", () => {
    initAudio();
    playSparkleChime();
    
    // Spawn heart explosion from the card center
    const cardRect = document.querySelector(".card-container").getBoundingClientRect();
    const explosionX = cardRect.left + cardRect.width / 2;
    const explosionY = cardRect.top + cardRect.height / 3;
    
    spawnExplosion(explosionX, explosionY);
    
    // Slide to slide 4 (Success stage)
    currentSlide = 4;
    updateNavigation();
    
    // Trigger secondary confetti explosions
    setTimeout(() => {
        spawnExplosion(explosionX - 100, explosionY);
        spawnExplosion(explosionX + 100, explosionY);
    }, 400);
});

// --- Music Button Toggle ---
const musicToggle = document.getElementById("music-toggle");
musicToggle.addEventListener("click", () => {
    initAudio();
    if (musicPlaying) {
        stopMusic();
    } else {
        startMusic();
    }
});
