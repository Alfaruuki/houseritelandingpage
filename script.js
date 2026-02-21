// Mobile Menu Toggle
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');

if (hamburger) {
    hamburger.addEventListener('click', () => {
        navMenu.style.display = navMenu.style.display === 'flex' ? 'none' : 'flex';
    });
}

// Phone Carousel - Create House Image Slides
const carouselTrack = document.getElementById('carouselTrack');
const carouselDots = document.getElementById('carouselDots');

if (carouselTrack) {
    // House images array
    const houseImages = [
        'assets/house1.jpg',
        'assets/house2.jpg',
        'assets/house3.jpg',
        'assets/house4.jpg',
        'assets/house5.jpg',
        'assets/house6.jpg'
    ];
    
    // Create 6 house image slides
    houseImages.forEach((imagePath, index) => {
        const slide = document.createElement('div');
        slide.className = 'carousel-slide';
        slide.style.backgroundImage = `url('${imagePath}')`;
        slide.style.backgroundSize = 'cover';
        slide.style.backgroundPosition = 'center';
        carouselTrack.appendChild(slide);
    });
    
    // Create navigation dots
    for (let i = 0; i < 7; i++) {
        const dot = document.createElement('span');
        dot.className = `dot ${i === 0 ? 'active' : ''}`;
        dot.dataset.index = i;
        carouselDots.appendChild(dot);
    }
    
    // Update dots every 6 seconds (42s / 7 slides = 6s per slide)
    let currentDot = 0;
    setInterval(() => {
        const dots = document.querySelectorAll('.dot');
        dots[currentDot].classList.remove('active');
        currentDot = (currentDot + 1) % 7;
        dots[currentDot].classList.add('active');
    }, 6000);
    
    // Manual dot clicking
    document.querySelectorAll('.dot').forEach((dot, index) => {
        dot.addEventListener('click', () => {
            const track = document.getElementById('carouselTrack');
            track.style.animation = 'none';
            track.style.transform = `translateX(-${index * 100}%)`;
            
            document.querySelectorAll('.dot').forEach(d => d.classList.remove('active'));
            dot.classList.add('active');
            currentDot = index;
            
            // Resume animation after delay
            setTimeout(() => {
                track.style.animation = 'carouselSwipe 42s infinite ease-in-out';
            }, 100);
        });
    });
}

// Smooth Scrolling
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth' });
        }
    });
});

// Scroll Reveal Animation
const revealElements = document.querySelectorAll('.feature-card, .step-card, .testimonial-card, .blog-card');

const revealOnScroll = () => {
    revealElements.forEach(element => {
        const windowHeight = window.innerHeight;
        const elementTop = element.getBoundingClientRect().top;
        const elementVisible = 150;

        if (elementTop < windowHeight - elementVisible) {
            element.style.opacity = '1';
            element.style.transform = 'translateY(0)';
        }
    });
};

// Initialize elements
revealElements.forEach(element => {
    element.style.opacity = '0';
    element.style.transform = 'translateY(20px)';
    element.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
});

window.addEventListener('scroll', revealOnScroll);

// Counter Animation
const animateCounter = (element, target, duration = 2000) => {
    let start = 0;
    const increment = target / (duration / 16);
    const timer = setInterval(() => {
        start += increment;
        if (start >= target) {
            element.textContent = target.toLocaleString();
            clearInterval(timer);
        } else {
            element.textContent = Math.floor(start).toLocaleString();
        }
    }, 16);
};

// Trigger counter on scroll
const stats = document.querySelectorAll('.stat h4');
let counted = false;

const countOnScroll = () => {
    if (!counted) {
        const statsSection = document.querySelector('.download-stats');
        if (statsSection && statsSection.getBoundingClientRect().top < window.innerHeight) {
            stats.forEach(stat => {
                const value = parseInt(stat.textContent.replace(/,/g, '').replace(/\+/g, ''));
                animateCounter(stat, value);
            });
            counted = true;
        }
    }
};

window.addEventListener('scroll', countOnScroll);
