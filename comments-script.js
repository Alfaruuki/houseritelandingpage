// Comments System with Database Integration
const API_BASE = 'https://houseriteapp-main-backend-production.up.railway.app/api/v1';

// Get unique user identifier (using fingerprint approach)
function getUserIdentifier() {
    let identifier = localStorage.getItem('user_identifier');
    if (!identifier) {
        // Generate a unique identifier based on browser fingerprint + timestamp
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
    
    const nameInput = document.getElementById('commenterName');
    const emailInput = document.getElementById('commenterEmail');
    const textInput = document.getElementById('commenterText');
    
    const name = nameInput?.value?.trim() || 'Anonymous';
    const email = emailInput?.value?.trim() || null;
    const text = textInput?.value?.trim();
    
    if (!text || text.length < 3) {
        showCommentSuccess('Please enter a comment (at least 3 characters)');
        return;
    }
    
    const submitBtn = event.target.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Posting...';
    
    try {
        const response = await fetch(`${API_BASE}/blogs/${blogId}/comments`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                blog_id: blogId,
                author_name: name,
                author_email: email,
                comment_text: text
            })
        });
        
        if (response.ok) {
            const newComment = await response.json();
            console.log('✅ Comment posted successfully');
            
            // Clear form
            if (nameInput) nameInput.value = '';
            if (emailInput) emailInput.value = '';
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
        submitBtn.textContent = 'Post Comment';
    }
}

// Show success message
function showCommentSuccess(message) {
    const commentsSection = document.getElementById('commentsSection');
    if (!commentsSection) return;
    
    const messageDiv = document.createElement('div');
    messageDiv.className = 'success-message';
    messageDiv.innerHTML = `<i class="fas fa-check-circle"></i> ${message}`;
    
    const commentsContent = document.getElementById('commentsContent');
    if (commentsContent) {
        commentsContent.parentElement.insertBefore(messageDiv, commentsContent);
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
    
    const commentsContent = document.getElementById('commentsContent');
    if (commentsContent) {
        commentsContent.parentElement.insertBefore(messageDiv, commentsContent);
    }
    
    setTimeout(() => messageDiv.remove(), 4000);
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Get relative time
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

// Initialize comments when page loads
document.addEventListener('DOMContentLoaded', () => {
    const blogId = getBlogIdFromURL();
    if (blogId) {
        loadComments(blogId);
    }
});
