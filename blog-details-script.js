// Blog Details Script
const API_BASE = 'https://houseriteapp-main-backend-production.up.railway.app/api/v1';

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

// Get relative time (e.g., "2 hours ago")
function getRelativeTime(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now - date) / 1000);
    
    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + ' years ago';
    
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + ' months ago';
    
    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + ' days ago';
    
    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + ' hours ago';
    
    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + ' minutes ago';
    
    return 'just now';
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
        
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000);
        
        const response = await fetch(`${API_BASE}/blogs/${blogId}`, {
            signal: controller.signal
        });
        
        clearTimeout(timeoutId);
        
        if (!response.ok) {
            console.warn(`⚠️ Failed to load blog: ${response.status}`);
            showError('Blog not found or could not be loaded.');
            return;
        }
        
        const blog = await response.json();
        console.log('✅ Blog loaded:', blog);
        
        renderBlogDetail(blog, blogId);
        loadRelatedBlogs(blog.category);
        
        // Update page title
        document.title = `${blog.title} | Houserite Blog`;
        
    } catch (error) {
        console.error('❌ Error loading blog:', error);
        showError('Failed to load the blog post. Please try again later.');
    }
}

// Format blog content by converting newlines to proper paragraphs
function formatBlogContent(content) {
    if (!content) return '';
    
    // If content is already HTML with tags, return as-is
    if (content.includes('<p') || content.includes('<br') || content.includes('<h')) {
        return content;
    }
    
    // Split by double newlines (paragraphs) and single newlines (line breaks)
    const paragraphs = content.split(/\n\n+/).filter(p => p.trim());
    
    return paragraphs.map(para => {
        // Split paragraph by single newlines and wrap in <p> with <br>
        const lines = para.split('\n').map(line => line.trim()).filter(line => line);
        return `<p>${lines.join('<br>')}</p>`;
    }).join('');
}

// Render blog details
function renderBlogDetail(blog, blogId) {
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
    
    // Format the blog content properly
    const formattedContent = formatBlogContent(blog.content);
    
    // Update content with featured image and body
    const contentHTML = `
        <a href="blog.html" class="back-button"><i class="fas fa-arrow-left"></i> Back to Blog</a>
        
        ${blog.featured_image ? `<img src="${blog.featured_image}" alt="${blog.title}" class="blog-detail-image" onerror="this.style.display='none'">` : ''}
        
        <div class="blog-detail-body">
            ${formattedContent}
        </div>
        
        <hr style="margin: 40px 0; border: none; border-top: 1px solid #ddd;">
        
        <div class="blog-detail-footer">
            <div class="blog-detail-author">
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
    
    // Move comments section after footer (author info and share buttons)
    setTimeout(() => {
        const commentsSection = document.getElementById('commentsSection');
        const footer = detailContent.querySelector('.blog-detail-footer');
        if (footer && commentsSection) {
            footer.parentNode.insertBefore(commentsSection, footer.nextSibling);
        }
        
        // Attach form event listener for moved comments section
        const commentForm = document.querySelector('#commentsSection form');
        if (commentForm) {
            commentForm.removeEventListener('submit', submitComment);
            commentForm.addEventListener('submit', submitComment);
        }
        
        // Load comments after repositioning
        loadComments(blogId);
    }, 0);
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

// Get unique user identifier
function getUserIdentifier() {
    let identifier = localStorage.getItem('user_identifier');
    if (!identifier) {
        identifier = btoa(
            navigator.userAgent + 
            navigator.language + 
            new Date().getTime()
        ).substring(0, 32);
        localStorage.setItem('user_identifier', identifier);
    }
    return identifier;
}

// Load comments from database
async function loadComments(blogId) {
    try {
        console.log('📥 Loading comments for blog:', blogId);
        
        const response = await fetch(`${API_BASE}/blogs/${blogId}/comments`);
        if (!response.ok) {
            throw new Error(`Failed to load comments: ${response.status}`);
        }
        
        const comments = await response.json();
        console.log(`✅ Loaded ${comments.length} comments`);
        
        renderComments(comments, blogId);
        
    } catch (error) {
        console.error('❌ Error loading comments:', error);
        showCommentError('Failed to load comments. Please refresh the page.');
    }
}

// Render comments
function renderComments(comments, blogId) {
    const commentsContent = document.getElementById('commentsContent');
    const userIdentifier = getUserIdentifier();
    
    if (!commentsContent) return;
    
    if (comments.length === 0) {
        commentsContent.innerHTML = `
            <div class="comments-count"><strong>0</strong> comments</div>
            <div class="no-comments">
                <i class="fas fa-comments"></i>
                <p>No comments yet. Be the first to comment!</p>
            </div>
        `;
        return;
    }
    
    commentsContent.innerHTML = `
        <div class="comments-count">
            <strong>${comments.length}</strong> ${comments.length === 1 ? 'comment' : 'comments'}
        </div>
        <div class="comment-list">
            ${comments.map(comment => renderCommentItem(comment, userIdentifier)).join('')}
        </div>
    `;
}

// Render individual comment
function renderCommentItem(comment, userIdentifier) {
    const date = new Date(comment.created_at);
    const relativeTime = getRelativeTime(comment.created_at);
    
    // Check if current user liked this comment
    const isLiked = localStorage.getItem(`liked_${comment.id}`) === 'true';
    
    return `
        <div class="comment-item" data-comment-id="${comment.id}">
            <div class="comment-header">
                <strong class="comment-author ${!comment.author_email ? 'anonymous' : ''}">
                    ${comment.author_name || 'Anonymous'}
                </strong>
                <span class="comment-date" title="${date.toLocaleString()}">
                    ${relativeTime}
                </span>
            </div>
            <p class="comment-text">${escapeHtml(comment.comment_text)}</p>
            <div class="comment-actions">
                <button class="like-btn ${isLiked ? 'liked' : ''}" 
                        onclick="toggleCommentLike('${comment.id}', this)">
                    <i class="fas fa-heart"></i>
                    <span class="likes-count">${comment.likes_count}</span>
                </button>
            </div>
        </div>
    `;
}

// Toggle comment like
async function toggleCommentLike(commentId, button) {
    const userIdentifier = getUserIdentifier();
    const isLiked = localStorage.getItem(`liked_${commentId}`) === 'true';
    
    try {
        if (isLiked) {
            // Unlike
            const response = await fetch(`${API_BASE}/comments/${commentId}/unlike`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ user_identifier: userIdentifier })
            });
            
            if (response.ok) {
                const result = await response.json();
                localStorage.removeItem(`liked_${commentId}`);
                updateLikesDisplay(button, result.likes_count, false);
                console.log('❤️ Comment unliked');
            } else {
                const error = await response.json();
                showCommentError(error.detail || 'Failed to unlike comment');
            }
        } else {
            // Like
            const response = await fetch(`${API_BASE}/comments/${commentId}/like`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ user_identifier: userIdentifier })
            });
            
            if (response.ok) {
                const result = await response.json();
                localStorage.setItem(`liked_${commentId}`, 'true');
                updateLikesDisplay(button, result.likes_count, true);
                console.log('💕 Comment liked');
            } else {
                const error = await response.json();
                showCommentError(error.detail || 'Failed to like comment');
            }
        }
    } catch (error) {
        console.error('Error toggling like:', error);
        showCommentError('Failed to process your like. Please try again.');
    }
}

// Update likes display
function updateLikesDisplay(button, likesCount, isLiked) {
    button.classList.toggle('liked', isLiked);
    button.querySelector('.likes-count').textContent = likesCount;
}

// Submit comment form
async function submitComment(event) {
    event.preventDefault();
    
    const blogId = getBlogIdFromURL();
    if (!blogId) return;
    
    const textInput = document.getElementById('commenterText');
    const text = textInput?.value?.trim();
    
    if (!text || text.length < 3) {
        showCommentSuccess('Please enter a comment (at least 3 characters)');
        return;
    }
    
    const submitBtn = event.target.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner"></i> Posting...';
    
    try {
        const response = await fetch(`${API_BASE}/blogs/${blogId}/comments`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                blog_id: blogId,
                author_name: 'Anonymous',
                author_email: null,
                comment_text: text
            })
        });
        
        if (response.ok) {
            const newComment = await response.json();
            console.log('✅ Comment posted successfully');
            
            // Clear form
            if (textInput) textInput.value = '';
            
            // Reload comments
            loadComments(blogId);
            
            showCommentSuccess('✅ Your comment has been posted!');
        } else {
            const error = await response.json();
            showCommentError(error.detail || 'Failed to post comment');
        }
    } catch (error) {
        console.error('Error posting comment:', error);
        showCommentError('Failed to post comment. Please try again.');
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Post Comment';
    }
}

// Show success message
function showCommentSuccess(message) {
    const commentsSection = document.getElementById('commentsSection');
    if (!commentsSection) return;
    
    const messageDiv = document.createElement('div');
    messageDiv.className = 'success-message';
    messageDiv.innerHTML = `<i class="fas fa-check-circle"></i> ${message}`;
    
    const commentForm = commentsSection.querySelector('.comment-form');
    if (commentForm) {
        commentForm.parentElement.insertBefore(messageDiv, commentForm);
    }
    
    setTimeout(() => messageDiv.remove(), 3000);
}

// Show error message
function showCommentError(message) {
    const commentsSection = document.getElementById('commentsSection');
    if (!commentsSection) return;
    
    const messageDiv = document.createElement('div');
    messageDiv.className = 'error-message-form';
    messageDiv.innerHTML = `<i class="fas fa-exclamation-circle"></i> ${message}`;
    
    const commentForm = commentsSection.querySelector('.comment-form');
    if (commentForm) {
        commentForm.parentElement.insertBefore(messageDiv, commentForm);
    }
    
    setTimeout(() => messageDiv.remove(), 4000);
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Load blog details when page loads
document.addEventListener('DOMContentLoaded', () => {
    loadBlogDetails();
});
