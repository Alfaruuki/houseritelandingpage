// Newsletter subscription script
const NEWSLETTER_API = 'https://houseriteapp-main-backend-production.up.railway.app/api/v1/newsletter';

// Subscribe to newsletter
async function subscribeNewsletter(event) {
    event.preventDefault();
    
    const form = event.target;
    const emailInput = form.querySelector('input[type="email"]');
    const nameInput = form.querySelector('input[type="text"]');
    const submitBtn = form.querySelector('button[type="submit"]');
    const messageDiv = form.querySelector('.newsletter-message') || createMessageDiv(form);
    
    if (!emailInput.value.trim()) {
        showMessage(messageDiv, 'Please enter your email', 'error');
        return;
    }
    
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner"></i> Subscribing...';
    
    try {
        const response = await fetch(`${NEWSLETTER_API}/subscribe`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                email: emailInput.value.trim(),
                name: nameInput?.value?.trim() || null
            })
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.detail || 'Failed to subscribe');
        }
        
        const data = await response.json();
        showMessage(messageDiv, '✅ Successfully subscribed! Check your email.', 'success');
        form.reset();
        
        // Clear message after 3 seconds
        setTimeout(() => {
            messageDiv.innerHTML = '';
        }, 3000);
        
        console.log('✅ Newsletter subscription successful:', data);
        
    } catch (error) {
        console.error('❌ Newsletter subscription error:', error);
        showMessage(messageDiv, error.message || 'Failed to subscribe. Please try again.', 'error');
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = 'Subscribe Now';
    }
}

// Create message div if it doesn't exist
function createMessageDiv(form) {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'newsletter-message';
    form.insertBefore(messageDiv, form.firstChild);
    return messageDiv;
}

// Show success or error message
function showMessage(container, message, type) {
    const className = type === 'error' ? 'error-message' : 'success-message';
    const icon = type === 'error' ? 'exclamation-circle' : 'check-circle';
    
    container.innerHTML = `
        <div class="${className}">
            <i class="fas fa-${icon}"></i>
            <span>${message}</span>
        </div>
    `;
    container.style.display = 'block';
}

// Add event listeners when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    // Find all newsletter forms
    const newsletterForms = document.querySelectorAll('[data-newsletter-form="true"]');
    
    newsletterForms.forEach(form => {
        form.addEventListener('submit', subscribeNewsletter);
    });
    
    console.log(`✅ Newsletter forms initialized: ${newsletterForms.length} form(s) found`);
});
