// Blog management variables
let allBlogs = [];
let filteredBlogs = [];
let visibleCards = 6;
let currentCategory = 'all';

// Load blogs from database when script runs
async function loadBlogs() {
    try {
        // Get DOM elements
        const filterButtons = document.querySelectorAll('.filter-btn');
        const blogGrid = document.getElementById('blogGrid');
        const loadMoreBtn = document.getElementById('loadMoreBtn');
        
        console.log('📥 Loading blogs from database...');
        
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000);
        
        const response = await fetch('https://houseriteapp-main-backend-production.up.railway.app/api/v1/blogs?limit=100', {
            signal: controller.signal
        });
        
        clearTimeout(timeoutId);
        
        if (!response.ok) {
            console.warn(`⚠️ Failed to fetch blogs: ${response.status}, keeping defaults`);
            return;
        }
        
        allBlogs = await response.json();
        console.log(`✅ Loaded ${allBlogs.length} blogs from database`);
        
        // Render blogs
        renderBlogCards(blogGrid, allBlogs);
        
        // Setup filter buttons
        filterButtons.forEach(button => {
            button.addEventListener('click', () => {
                const filter = button.getAttribute('data-filter');
                filterButtons.forEach(btn => btn.classList.remove('active'));
                button.classList.add('active');
                
                if (filter === 'all') {
                    filteredBlogs = [...allBlogs];
                } else {
                    filteredBlogs = allBlogs.filter(blog => blog.category === filter);
                }
                
                visibleCards = 6;
                renderBlogCards(blogGrid, filteredBlogs);
                updateLoadMoreButton(blogGrid, loadMoreBtn, filteredBlogs);
            });
        });
        
        // Setup load more button
        if (loadMoreBtn) {
            loadMoreBtn.addEventListener('click', () => {
                visibleCards += 3;
                const cards = blogGrid.querySelectorAll('.blog-card');
                cards.forEach((card, index) => {
                    if (index < visibleCards) {
                        card.style.display = 'block';
                    }
                });
                updateLoadMoreButton(blogGrid, loadMoreBtn, filteredBlogs);
            });
        }
        
        // Setup search
        const blogSearchForm = document.getElementById('blogSearchForm');
        if (blogSearchForm) {
            blogSearchForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const searchInput = blogSearchForm.querySelector('input[type="text"]');
                const searchTerm = searchInput.value.toLowerCase();
                
                if (searchTerm === '') {
                    filteredBlogs = [...allBlogs];
                } else {
                    filteredBlogs = allBlogs.filter(blog => 
                        blog.title.toLowerCase().includes(searchTerm) ||
                        blog.description.toLowerCase().includes(searchTerm) ||
                        blog.content.toLowerCase().includes(searchTerm)
                    );
                }
                
                visibleCards = 6;
                renderBlogCards(blogGrid, filteredBlogs);
                updateLoadMoreButton(blogGrid, loadMoreBtn, filteredBlogs);
            });
        }
        
    } catch (error) {
        console.error('❌ Error loading blogs:', error);
        const blogGrid = document.getElementById('blogGrid');
        if (blogGrid) {
            blogGrid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: #999;">Failed to load blog posts. Please try again later.</p>';
        }
    }
}

// Render blog cards
function renderBlogCards(blogGrid, blogs) {
    if (!blogGrid) return;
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
        
        const categoryName = {
            'buying': 'Buying Guide',
            'investing': 'Investment Tips',
            'neighborhoods': 'Neighborhoods'
        }[blog.category] || blog.category;
        
        card.innerHTML = `
            <div class="blog-image">
                <img src="${blog.featured_image || 'assets/placeholder.jpg'}" alt="${blog.title}" onerror="this.src='assets/placeholder.jpg'">
                <span class="blog-category">${categoryName}</span>
            </div>
            <div class="blog-content">
                <h3>${blog.title}</h3>
                <p>${blog.description}</p>
                <div class="blog-meta">
                    <span class="blog-date"><i class="fas fa-calendar"></i> ${date}</span>
                    <span class="blog-read-time"><i class="fas fa-clock"></i> ${blog.read_time || 5} min read</span>
                    <span class="blog-comments" id="comment-count-${blog.id}"><i class="fas fa-comments"></i> <span class="comment-number">0</span> comments</span>
                </div>
                <a href="blog-details.html?id=${blog.id}" class="read-more">Read Article <i class="fas fa-arrow-right"></i></a>
            </div>
        `;
        
        // Load comment count for this blog
        loadCommentCount(blog.id);
        
        blogGrid.appendChild(card);
    });
}

// Load comment count for a blog
async function loadCommentCount(blogId) {
    try {
        const response = await fetch('https://houseriteapp-main-backend-production.up.railway.app/api/v1/blogs/' + blogId + '/comments');
        if (response.ok) {
            const comments = await response.json();
            const countElement = document.getElementById('comment-count-' + blogId);
            if (countElement) {
                const numberElement = countElement.querySelector('.comment-number');
                if (numberElement) {
                    numberElement.textContent = comments.length;
                }
            }
        }
    } catch (error) {
        console.error('Error loading comment count:', error);
    }
}

// Update load more button
function updateLoadMoreButton(blogGrid, loadMoreBtn, blogs) {
    if (!loadMoreBtn) return;
    const totalCards = blogGrid.querySelectorAll('.blog-card').length;
    loadMoreBtn.style.display = visibleCards >= totalCards ? 'none' : 'block';
}

// Load blogs immediately when script runs
loadBlogs();
