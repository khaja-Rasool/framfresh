/**
 * animation.js
 * Handles background frame-by-frame animation on the landing page.
 */

const canvas = document.getElementById('bg-animation');
const ctx = canvas.getContext('2d');
const frameCount = 240;
const frames = [];
let imagesLoaded = 0;
let currentFrame = 0;
let animationId = null;

// Preload images
function preloadFrames() {
    for (let i = 1; i <= frameCount; i++) {
        const img = new Image();
        const frameNumber = i.toString().padStart(3, '0');
        img.onload = () => {
            imagesLoaded++;
        };
        img.src = `fruits/frames/ezgif-frame-${frameNumber}.jpg`;
        frames.push(img);
    }
}

function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

function drawFrame() {
    if (imagesLoaded < 10) { // minimum frames to start
        animationId = requestAnimationFrame(drawFrame);
        return;
    }

    const img = frames[currentFrame];
    if (img && img.complete) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const canvasRatio = canvas.width / canvas.height;
        const imgRatio = img.width / img.height;
        let drawWidth, drawHeight, drawX, drawY;

        if (canvasRatio > imgRatio) {
            drawWidth = canvas.width;
            drawHeight = canvas.width / imgRatio;
            drawX = 0;
            drawY = (canvas.height - drawHeight) / 2;
        } else {
            drawHeight = canvas.height;
            drawWidth = canvas.height * imgRatio;
            drawX = (canvas.width - drawWidth) / 2;
            drawY = 0;
        }

        ctx.drawImage(img, drawX, drawY, drawWidth, drawHeight);

        // Add a slight dark overlay to enhance text readability
        ctx.fillStyle = "rgba(0, 0, 0, 0.1)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    currentFrame = (currentFrame + 1) % frameCount;
    animationId = requestAnimationFrame(drawFrame);
}

window.startBgAnimation = () => {
    if (!animationId) {
        drawFrame();
    }
    canvas.style.opacity = '1';
};

window.stopBgAnimation = () => {
    if (animationId) {
        cancelAnimationFrame(animationId);
        animationId = null;
    }
    canvas.style.opacity = '0';
};

window.addEventListener('resize', resize);
resize();
preloadFrames();
