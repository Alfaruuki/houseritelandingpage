/**
 * Load published testimonials from API and display on landing page
 */

const API_URL = 'https://houseriteapp-main-backend-production.up.railway.app/api/v1';
const TESTIMONIALS_CONTAINER = '.testimonials-grid';
const TESTIMONIALS_LIMIT = 10;

// Star rating HTML generator
function generateStarRating(rating) {
    return `
        <div class="stars">
            ${Array(5).fill(0).map((_, i) => `
                <i class="fas fa-star${i < rating ? '' : '-outline'}"></i>
            `).join('')}
        </div>
    `;
}

// Format location
function formatLocation(state, country) {
    return `${state}${state && country ? ', ' : ''}${country}`;
}

// Create testimonial card HTML
function createTestimonialCard(testimonial) {
    const { rating, feedback_text, name, state, country, created_at } = testimonial;
    const location = formatLocation(state, country);
    const date = new Date(created_at).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
    
    return `
        <div class="testimonial-card">
            ${generateStarRating(rating)}
            <p>"${feedback_text}"</p>
            <div class="testimonial-author">
                <div class="author-avatar" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);"></div>
                <div>
                    <h4>${name}</h4>
                    <p>${location}</p>
                    <small style="color: #999; font-size: 0.8em;">${date}</small>
                </div>
            </div>
        </div>
    `;
}

// Fetch and load testimonials
async function loadTestimonials() {
    const container = document.querySelector(TESTIMONIALS_CONTAINER);
    
    if (!container) {
        console.warn('⚠️ Testimonials container not found');
        return;
    }
    
    try {
        const url = `${API_URL}/testimonials?limit=${TESTIMONIALS_LIMIT}`;
        console.log('📥 Fetching testimonials from Railway...');
        
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout
        
        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'Accept': 'application/json',
            },
            signal: controller.signal
        });
        
        clearTimeout(timeoutId);
        console.log('📡 Response status:', response.status);
        
        if (!response.ok) {
            console.warn(`⚠️ API returned status ${response.status}, keeping default testimonials`);
            return;
        }
        
        const testimonials = await response.json();
        console.log(`📦 Received ${testimonials.length} testimonials`);
        
        if (!Array.isArray(testimonials) || testimonials.length === 0) {
            console.log('ℹ️ No published testimonials from API, keeping defaults');
            return;
        }
        
        // Build HTML for all testimonials - only include those with valid data
        const validTestimonials = testimonials.filter(t => t.feedback_text && t.name);
        const html = validTestimonials
            .map(testimonial => {
                try {
                    return createTestimonialCard(testimonial);
                } catch (err) {
                    console.error('Error creating card:', err);
                    return '';
                }
            })
            .filter(html => html.trim() !== '')
            .join('');
        
        if (html.trim() && validTestimonials.length > 0) {
            container.innerHTML = html;
            console.log(`✅ Loaded ${validTestimonials.length} real testimonials from API`);
            
            // Reinitialize carousel after loading new testimonials
            reinitializeTestimonialsCarousel();
        } else {
            console.log('ℹ️ No valid testimonials found, keeping defaults');
        }
        
    } catch (error) {
        if (error.name === 'AbortError') {
            console.warn('⚠️ Testimonials request timed out, keeping default testimonials');
        } else {
            console.warn('⚠️ Error loading testimonials:', error.message);
        }
        // Don't show error - just keep the default testimonials
    }
}

// Load testimonials when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadTestimonials);
} else {
    loadTestimonials();
}

// Auto-refresh testimonials every 30 seconds to detect new ones
setInterval(loadTestimonials, 30 * 1000);
