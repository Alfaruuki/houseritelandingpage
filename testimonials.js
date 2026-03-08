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
        console.warn('Testimonials container not found');
        return;
    }
    
    try {
        console.log('📥 Fetching testimonials from:', `${API_URL}/testimonials?limit=${TESTIMONIALS_LIMIT}`);
        
        const response = await fetch(`${API_URL}/testimonials?limit=${TESTIMONIALS_LIMIT}`, {
            method: 'GET',
            headers: {
                'Accept': 'application/json',
            }
        });
        
        console.log('📡 Response status:', response.status, response.statusText);
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const testimonials = await response.json();
        console.log('📦 Received testimonials:', testimonials);
        
        if (!Array.isArray(testimonials)) {
            console.warn('⚠️ Response is not an array:', typeof testimonials);
            return;
        }
        
        if (testimonials.length === 0) {
            console.log('⚠️ No testimonials available yet');
            // Keep the default testimonials
            return;
        }
        
        // Build HTML for all testimonials
        const html = testimonials
            .map(testimonial => {
                try {
                    return createTestimonialCard(testimonial);
                } catch (err) {
                    console.error('Error creating card for testimonial:', testimonial, err);
                    return '';
                }
            })
            .filter(html => html !== '') // Remove failed cards
            .join('');
        
        if (html) {
            container.innerHTML = html;
            console.log(`✅ Successfully loaded and displayed ${testimonials.length} testimonials`);
        } else {
            console.warn('⚠️ No testimonial cards could be created');
        }
        
    } catch (error) {
        console.error('❌ Error loading testimonials:', error);
        // Show error message but keep page functional
        container.innerHTML = `<div style="text-align: center; padding: 40px; color: #999;">Unable to load testimonials - using default content</div>`;
    }
}

// Load testimonials when page is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        setTimeout(loadTestimonials, 100); // Small delay to ensure DOM is ready
    });
} else {
    setTimeout(loadTestimonials, 100); // Small delay to ensure DOM is ready
}

// Optional: Auto-refresh testimonials every 5 minutes
setInterval(loadTestimonials, 5 * 60 * 1000);
