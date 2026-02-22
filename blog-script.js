// Blog Filtering
const filterButtons = document.querySelectorAll('.filter-btn');
const blogCards = document.querySelectorAll('.blog-card');
const blogGrid = document.getElementById('blogGrid');
const loadMoreBtn = document.getElementById('loadMoreBtn');
let visibleCards = 6;

// Filter functionality
filterButtons.forEach(button => {
    button.addEventListener('click', () => {
        const filter = button.getAttribute('data-filter');
        
        // Update active button
        filterButtons.forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');
        
        // Filter cards with animation
        blogCards.forEach(card => {
            card.style.animation = 'fadeOut 0.3s ease-out';
            
            setTimeout(() => {
                if (filter === 'all' || card.getAttribute('data-category') === filter) {
                    card.style.display = 'block';
                    card.style.animation = 'fadeIn 0.3s ease-in';
                } else {
                    card.style.display = 'none';
                }
            }, 150);
        });
        
        // Reset load more button
        visibleCards = 6;
        updateLoadMoreButton();
    });
});

// Load More functionality
loadMoreBtn?.addEventListener('click', () => {
    visibleCards += 3;
    updateLoadMoreButton();
});

function updateLoadMoreButton() {
    const visibleCount = Array.from(blogCards).filter(card => card.style.display !== 'none').length;
    loadMoreBtn.style.display = visibleCount <= visibleCards ? 'none' : 'block';
}

// Blog Search
const blogSearchForm = document.getElementById('blogSearchForm');
const blogSearch = document.getElementById('blogSearch');

blogSearchForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const searchTerm = blogSearch.value.toLowerCase();
    
    blogCards.forEach(card => {
        const title = card.querySelector('h3').textContent.toLowerCase();
        const description = card.querySelector('p').textContent.toLowerCase();
        
        if (title.includes(searchTerm) || description.includes(searchTerm) || searchTerm === '') {
            card.style.display = 'block';
            card.style.animation = 'fadeIn 0.3s ease-in';
        } else {
            card.style.display = 'none';
        }
    });
});

// Mobile menu toggle (from main script)
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');

hamburger?.addEventListener('click', () => {
    navLinks.classList.toggle('active');
    hamburger.classList.toggle('active');
});

// Close menu when clicking outside
document.addEventListener('click', (e) => {
    if (!e.target.closest('.navbar')) {
        navLinks?.classList.remove('active');
        hamburger?.classList.remove('active');
    }
});

// Newsletter form handler (reuse from main script)
const newsletterForm = document.getElementById('newsletterForm');
if (newsletterForm) {
    newsletterForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const email = newsletterForm.querySelector('input[type="email"]').value;
        const button = newsletterForm.querySelector('button');
        const originalText = button.innerHTML;
        
        try {
            button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Subscribing...';
            button.disabled = true;
            
            console.log('✅ Blog newsletter signup:', email);
            
            button.innerHTML = '✓ Subscribed!';
            button.style.background = '#4caf50';
            newsletterForm.querySelector('input').value = '';
            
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

// Add animation keyframes
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeOut {
        from { opacity: 1; }
        to { opacity: 0; }
    }
    @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
    }
`;
document.head.appendChild(style);
