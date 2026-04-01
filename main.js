// Navigation Logic
const pages = document.querySelectorAll('.page');
const navButtons = document.querySelectorAll('[data-goto]');
const musicToggle = document.getElementById('music-toggle');
const bgMusic = document.getElementById('bg-music');

let isMusicPlaying = false;
let surpriseCooldown = false;
let hasInteracted = { red: false, green: false, white: false };

// Simple Page Routing
function goToPage(pageId) {
    const targetPage = document.getElementById(pageId);
    if (!targetPage) return;

    // Fade out current page animation
    const currentPage = document.querySelector('.page.active');
    if (currentPage) {
        currentPage.classList.add('fade-out');
        setTimeout(() => {
            currentPage.classList.remove('active', 'fade-out');
            targetPage.classList.add('active', 'fade-in');
            setTimeout(() => {
                targetPage.classList.remove('fade-in');
            }, 800);
            
            // Start particles if it's a theme page
            if (pageId !== 'home') {
                initParticles(pageId);
            }
        }, 800);
    } else {
        targetPage.classList.add('active');
    }
}

// Event Listeners for Nav
navButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const target = btn.getAttribute('data-goto');
        goToPage(target);
    });
});

// Surprise Click Listeners
pages.forEach(page => {
    if (page.id === 'home') return;
    
    page.addEventListener('click', (e) => {
        if (surpriseCooldown) return;
        
        const theme = page.id;
        handleSurprise(e, theme);
        
        // Hide hint
        if (!hasInteracted[theme]) {
            const hint = page.querySelector('.surprise-hint');
            if (hint) hint.classList.add('hidden');
            hasInteracted[theme] = true;
        }

        surpriseCooldown = true;
        setTimeout(() => surpriseCooldown = false, 500);
    });
});

function handleSurprise(e, theme) {
    const x = e.clientX;
    const y = e.clientY;

    if (theme === 'red') triggerRedSurprise(x, y);
    if (theme === 'green') triggerGreenSurprise(x, y);
    if (theme === 'white') triggerWhiteSurprise(x, y);
}

// --- Surprise Effects ---

function triggerRedSurprise(x, y) {
    const container = document.getElementById('red');
    container.classList.add('pulse-red');
    setTimeout(() => container.classList.remove('pulse-red'), 1500);

    const card = container.querySelector('.glass-card');
    card.classList.add('vibrate');
    setTimeout(() => card.classList.remove('vibrate'), 500);

    spawnSurpriseParticles(x, y, 'sprouted-heart', 12);
}

function triggerGreenSurprise(x, y) {
    const container = document.getElementById('green');
    
    // Ripple Effect
    let rippleContainer = container.querySelector('.ripple-container');
    if (!rippleContainer) {
        rippleContainer = document.createElement('div');
        rippleContainer.className = 'ripple-container';
        container.appendChild(rippleContainer);
    }

    const ripple = document.createElement('div');
    ripple.className = 'ripple';
    ripple.style.left = `${x}px`;
    ripple.style.top = `${y}px`;
    rippleContainer.appendChild(ripple);
    setTimeout(() => ripple.remove(), 2000);

    spawnSurpriseParticles(x, y, 'sprouted-leaf', 10);
}

function triggerWhiteSurprise(x, y) {
    const container = document.getElementById('white');

    // Shimmer
    let shimmer = container.querySelector('.shimmer-overlay');
    if (!shimmer) {
        shimmer = document.createElement('div');
        shimmer.className = 'shimmer-overlay';
        container.appendChild(shimmer);
    }
    shimmer.classList.add('shimmer-active');
    setTimeout(() => shimmer.classList.remove('shimmer-active'), 1500);

    // Blur
    let blur = container.querySelector('.blur-overlay');
    if (!blur) {
        blur = document.createElement('div');
        blur.className = 'blur-overlay';
        container.appendChild(blur);
    }
    blur.classList.add('blur-active');
    setTimeout(() => blur.classList.remove('blur-active'), 2000);

    spawnSurpriseParticles(x, y, 'sprouted-star', 15);
}

function spawnSurpriseParticles(x, y, className, count) {
    const container = document.body;
    for (let i = 0; i < count; i++) {
        const p = document.createElement('div');
        p.className = `surprise-particle ${className}`;
        
        const angle = Math.random() * Math.PI * 2;
        const velocity = Math.random() * 200 + 50;
        const dx = Math.cos(angle) * velocity;
        const dy = Math.sin(angle) * velocity - 100; // Float up
        const dr = Math.random() * 360;

        p.style.left = `${x}px`;
        p.style.top = `${y}px`;
        p.style.setProperty('--dx', `${dx}px`);
        p.style.setProperty('--dy', `${dy}px`);
        p.style.setProperty('--dr', `${dr}deg`);

        container.appendChild(p);
        setTimeout(() => p.remove(), 1500);
    }
}

// Music Toggle Logic
musicToggle.addEventListener('click', () => {
    if (isMusicPlaying) {
        bgMusic.pause();
        musicToggle.innerHTML = '<span class="icon">🔇</span>';
    } else {
        bgMusic.play().catch(e => console.log("Music play blocked by browser. User interaction required."));
        musicToggle.innerHTML = '<span class="icon">🎵</span>';
    }
    isMusicPlaying = !isMusicPlaying;
});

// --- Particle Background Engine ---
const particleStats = {
    red: { count: 30, color: 'rgba(255, 75, 43, 0.4)', speed: 0.5, size: 20 },
    green: { count: 30, color: 'rgba(56, 239, 125, 0.4)', speed: 0.5, size: 20 },
    white: { count: 30, color: 'rgba(255, 255, 255, 0.5)', speed: 0.3, size: 15 }
};

let activeParticles = [];
let animFrameId = null;

function initParticles(theme) {
    const containerId = `${theme}-particles`;
    const container = document.getElementById(containerId);
    if (!container) return;

    // Clear previous
    container.innerHTML = '';
    activeParticles = [];
    if (animFrameId) cancelAnimationFrame(animFrameId);

    const config = particleStats[theme] || particleStats.red;

    for (let i = 0; i < config.count; i++) {
        const p = document.createElement('div');
        p.className = 'particle';
        
        const size = Math.random() * config.size + 5;
        const x = Math.random() * 100;
        const y = Math.random() * 100;
        const opacity = Math.random() * 0.5 + 0.1;

        Object.assign(p.style, {
            position: 'absolute',
            left: `${x}%`,
            top: `${y}%`,
            width: `${size}px`,
            height: `${size}px`,
            backgroundColor: config.color,
            borderRadius: '50%',
            filter: 'blur(10px)',
            opacity: opacity,
            pointerEvents: 'none'
        });

        container.appendChild(p);
        
        activeParticles.push({
            el: p,
            x: x,
            y: y,
            vx: (Math.random() - 0.5) * config.speed,
            vy: (Math.random() - 0.5) * config.speed,
            size: size
        });
    }

    animateParticles();
}

function animateParticles() {
    activeParticles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;

        // Wrap around
        if (p.x < -10) p.x = 110;
        if (p.x > 110) p.x = -10;
        if (p.y < -10) p.y = 110;
        if (p.y > 110) p.y = -10;

        p.el.style.left = `${p.x}%`;
        p.el.style.top = `${p.y}%`;
    });

    animFrameId = requestAnimationFrame(animateParticles);
}

// Initial Call
document.addEventListener('DOMContentLoaded', () => {
    // Reveal app with a slight delay
    document.getElementById('app').style.opacity = '1';
});
