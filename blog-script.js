// Blog management variables - MOVED INTO FUNCTION TO LOAD AFTER DOM
let allBlogs = [];
let filteredBlogs = [];
let filterButtons;
let blogGrid;
let loadMoreBtn;
let visibleCards = 6;
let currentCategory = 'all';

// Load blogs from database on page load
async function loadBlogs() {
    // Initialize DOM elements NOW that page has loaded
    filterButtons = document.querySelectorAll('.filter-btn');
    blogGrid = document.getElementById('blogGrid');
    loadMoreBtn = document.getElementById('loadMoreBtn');
    
    try {
        console.log('📥 Loading blogs from database...');
        const response = await fetch('https://houseapp-871194659701.europe-west1.run.app/api/v1/blogs?limit=100');
        
        if (!response.ok) {
            throw new Error(`Failed to fetch blogs: ${response.status}`);
        }
        
        allBlogs = await response.json();
        console.log(`✅ Loaded ${allBlogs.length} blogs from database`);
        
        // Render initial blogs
        filterBlogs('all');
        
        // SETUP EVENT LISTENERS - MUST BE AFTER DOM ELEMENTS LOADED
        setupEventListeners();
    } catch (error) {
        console.error('❌ Error loading blogs:', error);
        blogGrid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: #999;">Failed to load blog posts. Please try again later.</p>';
    }
}

// Setup all event listeners AFTER DOM is ready
function setupEventListeners() {
    // Filter button event listeners
    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            const filter = button.getAttribute('data-filter');
            
            // Update active button
            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            
            // Filter with animation
            filterBlogs(filter);
        });
    });

    // Load More functionality
    if (loadMoreBtn) {
        loadMoreBtn.addEventListener('click', () => {
            visibleCards += 3;
            const cards = blogGrid.querySelectorAll('.blog-card');
            
            cards.forEach((card, index) => {
                if (index < visibleCards) {
                    card.style.display = 'block';
                    card.style.animation = 'fadeIn 0.3s ease-in';
                }
            });
            
            updateLoadMoreButton(filteredBlogs);
        });
    }

    // Blog Search
    const blogSearchForm = document.getElementById('blogSearchForm');
    const blogSearch = document.getElementById('blogSearch');

    if (blogSearchForm) {
        blogSearchForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const searchTerm = blogSearch.value.toLowerCase();
            
            if (searchTerm === '') {
                filterBlogs(currentCategory);
                return;
            }
            
            const searchResults = allBlogs.filter(blog => 
                blog.title.toLowerCase().includes(searchTerm) ||
                blog.description.toLowerCase().includes(searchTerm) ||
                blog.content.toLowerCase().includes(searchTerm)
            );
            
            visibleCards = 6;
            renderBlogCards(searchResults);
        });
    }
}

// Render blog cards dynamically
function renderBlogCards(blogs) {
    blogGrid.innerHTML = '';
    
    blogs.forEach((blog, index) => {
        const card = document.createElement('article');
        card.className = 'blog-card';
        card.setAttribute('data-category', blog.category || 'general');
        card.style.display = index < visibleCards ? 'block' : 'none';
        
        const date = new Date(blog.created_at).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
        
        card.innerHTML = `
            <div class="blog-image">
                <img src="${blog.featured_image || 'assets/placeholder.jpg'}" alt="${blog.title}" onerror="this.src='assets/placeholder.jpg'">
                <span class="blog-category">${formatCategory(blog.category)}</span>
            </div>
            <div class="blog-content">
                <h3>${blog.title}</h3>
                <p>${blog.description}</p>
                <div class="blog-meta">
                    <span class="blog-date"><i class="fas fa-calendar"></i> ${date}</span>
                    <span class="blog-read-time"><i class="fas fa-clock"></i> ${blog.read_time || 5} min read</span>
                </div>
                <a href="#" class="read-more" onclick="viewBlog('${blog.id}'); return false;">Read Article <i class="fas fa-arrow-right"></i></a>
            </div>
        `;
        
        blogGrid.appendChild(card);
    });
    
    updateLoadMoreButton(blogs);
}

// Format category for display
function formatCategory(category) {
    const categoryMap = {
        'buying': 'Buying Guide',
        'investing': 'Investment Tips',
        'neighborhoods': 'Neighborhoods'
    };
    return categoryMap[category] || category;
}

// Filter blogs by category
function filterBlogs(category) {
    currentCategory = category;
    
    if (category === 'all') {
        filteredBlogs = [...allBlogs];
    } else {
        filteredBlogs = allBlogs.filter(blog => blog.category === category);
    }
    
    visibleCards = 6;
    renderBlogCards(filteredBlogs);
}

// Filter button event listeners - MOVED INSIDE loadBlogs() / setupEventListeners()

// Load More functionality - MOVED INSIDE loadBlogs() / setupEventListeners()

function updateLoadMoreButton(blogs) {
    if (loadMoreBtn) {
        loadMoreBtn.style.display = visibleCards >= blogs.length ? 'none' : 'block';
    }
}

// Blog Search - MOVED INSIDE loadBlogs() / setupEventListeners()

// View individual blog
function viewBlog(blogId) {
    console.log('Viewing blog:', blogId);
    // TODO: Implement blog detail page or modal
    alert('Blog detail page coming soon!');
}

// Mobile menu toggle
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');

if (hamburger) {
    hamburger.addEventListener('click', () => {
        navLinks.classList.toggle('active');
        hamburger.classList.toggle('active');
    });
}

// Close menu when clicking outside
document.addEventListener('click', (e) => {
    if (!e.target.closest('.navbar')) {
        navLinks?.classList.remove('active');
        hamburger?.classList.remove('active');
    }
});

// Newsletter form handler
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
            
            console.log('✅ Newsletter signup:', email);
            
            button.innerHTML = '✓ Subscribed!';
            button.style.background = '#4caf50';
            newsletterForm.querySelector('input').value = '';
            
            setTimeout(() => {
                button.innerHTML = originalText;
                button.style.background = '';
                button.disabled = false;
            }, 3000);
            
        } catch (error) {
            console.error('Newsletter signup error:', error.message);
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

// Initialize blogs on page load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadBlogs);
} else {
    // DOM is already loaded, call immediately
    loadBlogs();
}

// Also call it right now in case DOM is ready
loadBlogs();
