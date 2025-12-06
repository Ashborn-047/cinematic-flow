// --- Configuration ---
const config = {
    width: 1920,
    height: 1080,
    particleCount: 4500,
    bgFade: 'rgba(5, 5, 8, 0.08)',
    baseSpeed: 1.2,
    noiseScale: 0.0008,
    colorSpeed: 0.05
};

const canvas = document.getElementById('artCanvas');
const ctx = canvas.getContext('2d');
const container = document.getElementById('gallery-container');

// Set initial resolution
canvas.width = config.width;
canvas.height = config.height;

let particles = [];
let isRunning = true;
let time = 0;
let mouseX = 0.5, mouseY = 0.5;
let targetMouseX = 0.5, targetMouseY = 0.5;

// --- Format Switching Logic ---
function setFormat(mode) {
    const btnVert = document.getElementById('fmt-vertical');
    const btnCine = document.getElementById('fmt-cinematic');

    // Trigger transition before switching format
    triggerTransition(() => {
        if (mode === 'vertical') {
            container.classList.add('vertical-mode');
            config.width = 1080;
            config.height = 1920;
            config.noiseScale = 0.001;
            btnVert.classList.add('active');
            btnCine.classList.remove('active');
        } else {
            container.classList.remove('vertical-mode');
            config.width = 1920;
            config.height = 1080;
            config.noiseScale = 0.0008;
            btnVert.classList.remove('active');
            btnCine.classList.add('active');
        }
        canvas.width = config.width;
        canvas.height = config.height;
        initParticles(); // Re-init without fade since we handled it
    });
}

// --- Interaction ---
canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    targetMouseX = (e.clientX - rect.left) / rect.width;
    targetMouseY = (e.clientY - rect.top) / rect.height;
});

// --- Core Logic ---
function getFlowAngle(x, y, z) {
    const angle1 = (Math.sin(x) + Math.cos(y) + z) * Math.PI;
    const angle2 = (Math.cos(x * 0.5) + Math.sin(y * 0.5)) * Math.PI;
    const angle3 = (Math.sin(x * 0.2 + z) + Math.cos(y * 0.2)) * Math.PI;
    return (angle1 + angle2 + angle3) * 0.33;
}

class Particle {
    constructor() { this.reset(true); }

    reset(randomizeValues = false) {
        this.x = Math.random() * config.width;
        this.y = Math.random() * config.height;
        this.prevX = this.x;
        this.prevY = this.y;
        this.speedVar = 0.8 + Math.random() * 0.4;
        if (randomizeValues) this.hueOffset = Math.random() * 60;
    }

    update(flowZ, parallaxX, parallaxY) {
        this.prevX = this.x;
        this.prevY = this.y;

        const angle = getFlowAngle(
            (this.x * config.noiseScale) + parallaxX,
            (this.y * config.noiseScale) + parallaxY,
            flowZ
        );

        const vx = Math.cos(angle) * config.baseSpeed * this.speedVar;
        const vy = Math.sin(angle) * config.baseSpeed * this.speedVar;

        this.x += vx;
        this.y += vy;

        if (this.x < 0 || this.x > config.width || this.y < 0 || this.y > config.height) {
            this.reset();
            this.prevX = this.x;
            this.prevY = this.y;
        }
    }

    draw() {
        const dx = this.x - this.prevX;
        const dy = this.y - this.prevY;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist > 50 || dist < 0.1) return;

        ctx.beginPath();
        ctx.moveTo(this.prevX, this.prevY);
        ctx.lineTo(this.x, this.y);

        const baseHue = 180 + Math.sin(time * 0.3) * 60;
        const lightness = 40 + (dist * 10);

        ctx.strokeStyle = `hsla(${baseHue + this.hueOffset}, 75%, ${lightness}%, 0.6)`;
        ctx.lineWidth = 1.5;
        ctx.lineCap = 'round';
        ctx.stroke();
    }
}

function initParticles() {
    particles = [];
    ctx.fillStyle = '#050505';
    ctx.fillRect(0, 0, config.width, config.height);
    for (let i = 0; i < config.particleCount; i++) particles.push(new Particle());
}

function animate() {
    if (isRunning) {
        ctx.fillStyle = config.bgFade;
        ctx.fillRect(0, 0, config.width, config.height);

        const lerpFactor = 0.05;
        mouseX += (targetMouseX - mouseX) * lerpFactor;
        mouseY += (targetMouseY - mouseY) * lerpFactor;

        const pX = (mouseX - 0.5) * 1.5;
        const pY = (mouseY - 0.5) * 1.5;

        time += config.colorSpeed * 0.1;
        const flowZ = time * 0.15;

        particles.forEach(p => {
            p.update(flowZ, pX * 0.5, pY * 0.5);
            p.draw();
        });
    }
    requestAnimationFrame(animate);
}

// --- Transition Helper ---
function triggerTransition(callback) {
    const overlay = document.getElementById('transition-overlay');

    // 1. Instant fade to black
    overlay.classList.add('active');

    // 2. Perform the reset action after curtain is down (300ms)
    setTimeout(() => {
        if (callback) callback();

        // 3. Fade out slowly to reveal (after delay)
        setTimeout(() => {
            overlay.classList.remove('active');
        }, 200);
    }, 300);
}

// --- Controls ---
function togglePause() { isRunning = !isRunning; }

function resetArt() {
    triggerTransition(() => {
        ctx.fillStyle = '#050505';
        ctx.fillRect(0, 0, config.width, config.height);
        initParticles();
    });
}

// --- Recorder ---
let mediaRecorder;
let recordedChunks = [];

function startRecording(seconds) {
    const stream = canvas.captureStream(60);
    const mimeType = MediaRecorder.isTypeSupported("video/webm; codecs=vp9")
        ? "video/webm; codecs=vp9" : "video/webm";

    mediaRecorder = new MediaRecorder(stream, {
        mimeType: mimeType,
        videoBitsPerSecond: 8000000
    });

    const btn5 = document.getElementById('recordBtn');
    const btn10 = document.getElementById('recordBtnLong');
    const activeBtn = seconds === 5 ? btn5 : btn10;
    const originalText = activeBtn.innerText;

    activeBtn.innerText = "RECORDING...";
    activeBtn.classList.add('recording');
    recordedChunks = [];

    mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) recordedChunks.push(e.data);
    };

    mediaRecorder.onstop = () => {
        const blob = new Blob(recordedChunks, { type: mimeType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.style.display = "none";
        a.href = url;
        a.download = `flow_${config.width > config.height ? 'cinematic' : 'vertical'}_${Date.now()}.webm`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        activeBtn.innerText = originalText;
        activeBtn.classList.remove('recording');
    };

    mediaRecorder.start();
    setTimeout(() => mediaRecorder.stop(), seconds * 1000);
}

// Initialize
initParticles();
animate();
