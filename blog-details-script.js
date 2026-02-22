// Blog Details Script
const API_BASE = 'https://houseapp-871194659701.europe-west1.run.app/api/v1';

// Get blog ID from URL
function getBlogIdFromURL() {
    const params = new URLSearchParams(window.location.search);
    return params.get('id');
}

// Format date
function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

// Load blog details
async function loadBlogDetails() {
    const blogId = getBlogIdFromURL();
    
    if (!blogId) {
        showError('Blog not found. Please return to the blog list.');
        return;
    }

    try {
        console.log('📥 Loading blog details for ID:', blogId);
        
        const response = await fetch(`${API_BASE}/blogs/${blogId}`);
        
        if (!response.ok) {
            throw new Error(`Failed to load blog: ${response.status}`);
        }
        
        const blog = await response.json();
        console.log('✅ Blog loaded:', blog);
        
        renderBlogDetail(blog);
        loadRelatedBlogs(blog.category);
        
        // Update page title
        document.title = `${blog.title} | Houserite Blog`;
        
    } catch (error) {
        console.error('❌ Error loading blog:', error);
        showError('Failed to load the blog post. Please try again later.');
    }
}

// Render blog details
function renderBlogDetail(blog) {
    const headerContent = document.getElementById('headerContent');
    const detailContent = document.getElementById('blogDetailContent');
    
    const date = formatDate(blog.created_at);
    const categoryName = {
        'buying': 'Buying Guide',
        'investing': 'Investment Tips',
        'neighborhoods': 'Neighborhoods'
    }[blog.category] || blog.category;
    
    // Update header
    headerContent.innerHTML = `
        <div class="blog-detail-category">${categoryName}</div>
        <h1 class="blog-detail-title">${blog.title}</h1>
        <div class="blog-detail-meta">
            <span><i class="fas fa-calendar"></i> ${date}</span>
            <span><i class="fas fa-clock"></i> ${blog.read_time || 5} min read</span>
            <span><i class="fas fa-eye"></i> ${blog.views_count || 0} views</span>
        </div>
    `;
    
    // Update content with featured image and body
    const contentHTML = `
        <a href="blog.html" class="back-button"><i class="fas fa-arrow-left"></i> Back to Blog</a>
        
        ${blog.featured_image ? `<img src="${blog.featured_image}" alt="${blog.title}" class="blog-detail-image" onerror="this.style.display='none'">` : ''}
        
        <div class="blog-detail-body">
            ${blog.content}
        </div>
        
        <div class="blog-detail-footer">
            <div class="blog-detail-author">
                <div class="blog-detail-author-avatar">
                    ${blog.author ? blog.author.charAt(0).toUpperCase() : 'A'}
                </div>
                <div class="blog-detail-author-info">
                    <h4>${blog.author || 'Houserite Team'}</h4>
                    <p>Published on ${date}</p>
                </div>
            </div>
            
            <div class="share-buttons">
                <a href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}" 
                   target="_blank" rel="noopener noreferrer" title="Share on Facebook">
                    <i class="fab fa-facebook-f"></i>
                </a>
                <a href="https://twitter.com/intent/tweet?url=${encodeURIComponent(window.location.href)}&text=${encodeURIComponent(blog.title)}" 
                   target="_blank" rel="noopener noreferrer" title="Share on Twitter">
                    <i class="fab fa-twitter"></i>
                </a>
                <a href="https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.href)}" 
                   target="_blank" rel="noopener noreferrer" title="Share on LinkedIn">
                    <i class="fab fa-linkedin-in"></i>
                </a>
                <a href="mailto:?subject=${encodeURIComponent(blog.title)}&body=${encodeURIComponent(window.location.href)}" 
                   title="Share via Email">
                    <i class="fas fa-envelope"></i>
                </a>
            </div>
        </div>
    `;
    
    detailContent.innerHTML = contentHTML;
}

// Load related blogs
async function loadRelatedBlogs(category) {
    try {
        const response = await fetch(`${API_BASE}/blogs/category/${category}?limit=3`);
        
        if (!response.ok) {
            return;
        }
        
        const blogs = await response.json();
        
        if (blogs.length > 1) {
            const detailContent = document.getElementById('blogDetailContent');
            
            const relatedHTML = `
                <div class="blog-related">
                    <h2>Related Articles</h2>
                    <div class="blog-related-grid">
                        ${blogs.slice(0, 3).map(blog => `
                            <div class="blog-related-card">
                                <img src="${blog.featured_image || 'assets/placeholder.jpg'}" 
                                     alt="${blog.title}" onerror="this.src='assets/placeholder.jpg'">
                                <div class="blog-related-card-content">
                                    <h4>${blog.title}</h4>
                                    <p>${blog.description}</p>
                                    <a href="blog-details.html?id=${blog.id}">Read More <i class="fas fa-arrow-right"></i></a>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
            
            detailContent.innerHTML += relatedHTML;
        }
        
    } catch (error) {
        console.error('❌ Error loading related blogs:', error);
    }
}

// Show error message
function showError(message) {
    const detailContent = document.getElementById('blogDetailContent');
    detailContent.innerHTML = `
        <a href="blog.html" class="back-button"><i class="fas fa-arrow-left"></i> Back to Blog</a>
        <div class="error-message">
            <i class="fas fa-exclamation-triangle"></i> ${message}
        </div>
    `;
    
    const headerContent = document.getElementById('headerContent');
    headerContent.innerHTML = `<h1 class="blog-detail-title">Blog Not Found</h1>`;
}

// Load blog details when page loads
document.addEventListener('DOMContentLoaded', () => {
    loadBlogDetails();
});
