/**
 * Load published testimonials from API and display on landing page
 */

const API_URL = 'https://houseapp-871194659701.europe-west1.run.app/api/v1';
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
        console.warn('Testimonials container not found');
        return;
    }
    
    try {
        // Show loading state
        container.innerHTML = '<div style="text-align: center; padding: 40px; color: #999;"><i class="fas fa-spinner fa-spin"></i> Loading testimonials...</div>';
        
        const response = await fetch(`${API_URL}/testimonials?limit=${TESTIMONIALS_LIMIT}`);
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }
        
        const testimonials = await response.json();
        
        if (!Array.isArray(testimonials) || testimonials.length === 0) {
            console.log('No testimonials available yet');
            // Keep the default testimonials
            return;
        }
        
        // Clear container and load testimonials
        container.innerHTML = testimonials
            .map(testimonial => createTestimonialCard(testimonial))
            .join('');
        
        console.log(`✅ Loaded ${testimonials.length} testimonials`);
        
    } catch (error) {
        console.error('Error loading testimonials:', error);
        // Don't break the page - keep default testimonials visible
        // In production, you might want to show a subtle error message
    }
}

// Load testimonials when page is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadTestimonials);
} else {
    loadTestimonials();
}

// Optional: Auto-refresh testimonials every 5 minutes
setInterval(loadTestimonials, 5 * 60 * 1000);
