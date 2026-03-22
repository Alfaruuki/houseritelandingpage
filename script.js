// Cookie Consent Management
const cookieConsent = document.getElementById('cookieConsent');
const acceptCookiesBtn = document.getElementById('acceptCookies');
const rejectCookiesBtn = document.getElementById('rejectCookies');

// Check if user has already made a choice
function initCookieConsent() {
    const cookieChoice = localStorage.getItem('cookieConsent');
    
    if (!cookieChoice) {
        // Show banner if no choice has been made
        cookieConsent.classList.remove('hidden');
    } else {
        // Hide banner if choice was already made
        cookieConsent.classList.add('hidden');
    }
}

// Handle accept cookies
if (acceptCookiesBtn) {
    acceptCookiesBtn.addEventListener('click', () => {
        localStorage.setItem('cookieConsent', 'accepted');
        cookieConsent.classList.add('hidden');
        // Initialize analytics or other tracking scripts here
        initializeTracking();
    });
}

// Handle reject cookies
if (rejectCookiesBtn) {
    rejectCookiesBtn.addEventListener('click', () => {
        localStorage.setItem('cookieConsent', 'rejected');
        cookieConsent.classList.add('hidden');
    });
}

// Initialize tracking function (add your analytics code here)
function initializeTracking() {
    // Add Google Analytics or other tracking code here
    // This will only run if user accepts cookies
    console.log('Tracking initialized');
}

// Initialize cookie consent on page load
document.addEventListener('DOMContentLoaded', initCookieConsent);

// Mobile Menu Toggle
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');

if (hamburger) {
    hamburger.addEventListener('click', () => {
        navMenu.classList.toggle('active');
    });
}

// Close menu when a link is clicked
if (navMenu) {
    const navLinks = navMenu.querySelectorAll('a');
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('active');
        });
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

/* Fetch Real-Time Stats from Railway API */
const CLOUD_RUN_API_URL = 'https://houseriteapp-main-backend-production.up.railway.app';

const fetchAndDisplayStats = async () => {
    try {
        // Fetch user count
        const usersResponse = await fetch(`${CLOUD_RUN_API_URL}/api/v1/users/count`);
        const usersData = await usersResponse.json();
        
        // Fetch properties count
        const propertiesResponse = await fetch(`${CLOUD_RUN_API_URL}/api/v1/properties/count`);
        const propertiesData = await propertiesResponse.json();
        
        // Update stats in download section
        const downloadStats = document.querySelectorAll('.download-stats .stat h4');
        
        if (downloadStats.length >= 2) {
            // Update active users
            if (usersData.count) {
                const userCount = Math.ceil(usersData.count / 1000) * 1000;
                downloadStats[0].textContent = `${(userCount / 1000).toFixed(0)}k+`;
            }
            
            // Update properties
            if (propertiesData.count) {
                downloadStats[1].textContent = `${propertiesData.count}+`;
            }
        }
        
        // Update hero section users count
        const usersCount = document.querySelector('.users-count');
        if (usersCount && usersData.count) {
            const displayCount = Math.ceil(usersData.count / 1000) * 1000;
            usersCount.textContent = `${(displayCount / 1000).toFixed(0)}k+`;
        }
        
        console.log('✅ Stats loaded:', { users: usersData.count, properties: propertiesData.count });
    } catch (error) {
        console.log('⚠️ Using default stats:', error.message);
    }
};

// Load stats on page ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', fetchAndDisplayStats);
} else {
    fetchAndDisplayStats();
}

// Refresh stats every 5 minutes
setInterval(fetchAndDisplayStats, 5 * 60 * 1000);

/* Mobile Detection and Optimization */
const isMobile = () => {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
};

const isTablet = () => {
    return /iPad|Android(?!.*Mobile)/i.test(navigator.userAgent);
};

const getDeviceType = () => {
    if (isMobile() && !isTablet()) return 'mobile';
    if (isTablet()) return 'tablet';
    return 'desktop';
};

// Store device type in session storage for tracking
if (!sessionStorage.getItem('deviceType')) {
    sessionStorage.setItem('deviceType', getDeviceType());
}

// Optimize UI for mobile devices
const optimizeForMobile = () => {
    if (!isMobile()) return;
    
    // Enhance touch targets
    document.documentElement.style.fontSize = '16px'; // Prevent iOS zoom on input focus
    
    // Add touch-friendly class to body
    document.body.classList.add('is-mobile');
    
    // Optimize download buttons for mobile
    const downloadBtns = document.querySelectorAll('.platform-btn, .download-btn');
    downloadBtns.forEach(btn => {
        btn.style.padding = '0.9rem 1.8rem';
        btn.style.fontSize = '1rem';
    });
};

// Track download clicks
const trackDownload = (platform) => {
    const deviceType = sessionStorage.getItem('deviceType') || 'unknown';
    console.log(`Download tracked: ${platform} on ${deviceType}`);
    
    // Send analytics event (if using Google Analytics, Mixpanel, etc.)
    if (window.gtag) {
        gtag('event', 'download_click', {
            'platform': platform,
            'device_type': deviceType,
            'timestamp': new Date().toISOString()
        });
    }
};

// Initialize mobile optimizations on load
document.addEventListener('DOMContentLoaded', optimizeForMobile);

// Detect orientation changes on mobile
if (window.matchMedia('(max-width: 768px)').matches) {
    window.addEventListener('orientationchange', () => {
        setTimeout(() => {
            // Adjust layout on orientation change
            document.body.classList.toggle('portrait', window.orientation === 0 || window.orientation === 180);
            document.body.classList.toggle('landscape', window.orientation === 90 || window.orientation === -90);
        }, 100);
    });
}

// Add touch event support for carousel
if (isMobile()) {
    const carouselTrack = document.getElementById('carouselTrack');
    if (carouselTrack) {
        let touchStartX = 0;
        let touchEndX = 0;
        
        carouselTrack.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
        }, false);
        
        carouselTrack.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            handleSwipe();
        }, false);
        
        const handleSwipe = () => {
            if (touchEndX < touchStartX - 50) {
                // Swiped left - next slide (handled by CSS animation)
                console.log('Swiped left');
            }
            if (touchEndX > touchStartX + 50) {
                // Swiped right - previous slide (handled by CSS animation)
                console.log('Swiped right');
            }
        };
    }
}

/* Newsletter Form Handler */
const newsletterForm = document.getElementById('newsletterForm');
if (newsletterForm) {
    newsletterForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const email = newsletterForm.querySelector('input[type="email"]').value;
        const button = newsletterForm.querySelector('button');
        const originalText = button.innerHTML;
        
        try {
            // Show loading state
            button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Subscribing...';
            button.disabled = true;
            
            // Store email locally or send to backend
            console.log('✅ Newsletter signup:', email);
            
            // Show success message
            button.innerHTML = '✓ Subscribed!';
            button.style.background = '#4caf50';
            newsletterForm.querySelector('input').value = '';
            
            // Reset after 3 seconds
            setTimeout(() => {
                button.innerHTML = originalText;
                button.style.background = '';
                button.disabled = false;
            }, 3000);
            
        } catch (error) {
            console.log('Newsletter signup error:', error.message);
        }
    });
}

// Testimonials Carousel with Dot Indicators
const createTestimonialsCarousel = () => {
    const testimonialsCarousel = document.getElementById('testimonialsCarousel');
    const testimonialsDots = document.getElementById('testimonialsDots');

    if (testimonialsCarousel && testimonialsDots) {
        let currentIndex = 0;
        const cards = testimonialsCarousel.querySelectorAll('.testimonial-card');
        const totalCards = cards.length;
        
        // Only initialize if there are testimonials
        if (totalCards > 0) {
            // Clear existing dots
            testimonialsDots.innerHTML = '';
            
            // Create dots for each testimonial
            for (let i = 0; i < totalCards; i++) {
                const dot = document.createElement('button');
                dot.classList.add('dot');
                if (i === 0) dot.classList.add('active');
                dot.addEventListener('click', () => goToSlide(i));
                testimonialsDots.appendChild(dot);
            }
            
            const dots = testimonialsDots.querySelectorAll('.dot');
            let autoRotateInterval;
            
            function updateCarousel() {
                const offset = -currentIndex * 100;
                testimonialsCarousel.style.transform = `translateX(${offset}%)`;
                
                // Update dots to show which testimonial is active
                dots.forEach((dot, index) => {
                    dot.classList.toggle('active', index === currentIndex);
                });
            }
            
            function goToSlide(index) {
                currentIndex = index % totalCards;
                updateCarousel();
            }
            
            function nextSlide() {
                currentIndex = (currentIndex + 1) % totalCards;
                updateCarousel();
            }
            
            function prevSlide() {
                currentIndex = (currentIndex - 1 + totalCards) % totalCards;
                updateCarousel();
            }
            
            // Touch/Swipe support
            let touchStartX = 0;
            let touchEndX = 0;
            let isSwiping = false;
            
            testimonialsCarousel.parentElement.addEventListener('touchstart', (e) => {
                touchStartX = e.changedTouches[0].screenX;
                isSwiping = true;
            }, false);
            
            testimonialsCarousel.parentElement.addEventListener('touchend', (e) => {
                touchEndX = e.changedTouches[0].screenX;
                if (isSwiping) {
                    handleSwipe();
                    isSwiping = false;
                }
            }, false);
            
            function handleSwipe() {
                const swipeThreshold = 50;
                if (touchStartX - touchEndX > swipeThreshold) {
                    // Swiped left - go to next testimonial
                    nextSlide();
                } else if (touchEndX - touchStartX > swipeThreshold) {
                    // Swiped right - go to previous testimonial
                    prevSlide();
                }
            }
            
            // Auto-rotate testimonials every 10 seconds (infinite loop through available testimonials)
            autoRotateInterval = setInterval(nextSlide, 10000);
            
            // Pause auto-rotate when user interacts, resume after inactivity
            [testimonialsCarousel.parentElement, testimonialsDots].forEach(element => {
                element.addEventListener('click', () => {
                    clearInterval(autoRotateInterval);
                    autoRotateInterval = setInterval(nextSlide, 10000);
                });
                element.addEventListener('touchstart', () => {
                    clearInterval(autoRotateInterval);
                });
                element.addEventListener('touchend', () => {
                    setTimeout(() => {
                        autoRotateInterval = setInterval(nextSlide, 10000);
                    }, 3000);
                });
            });
            
            // Initialize
            updateCarousel();
            
            // Return cleanup function
            return () => clearInterval(autoRotateInterval);
        }
    }
};

// Function to reinitialize carousel (called when testimonials are updated)
function reinitializeTestimonialsCarousel() {
    createTestimonialsCarousel();
}

// Initialize carousel on page load
document.addEventListener('DOMContentLoaded', createTestimonialsCarousel);
