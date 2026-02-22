// Fetch and display latest articles on homepage
const API_BASE = 'https://houseapp-871194659701.europe-west1.run.app/api/v1';

async function loadLatestArticles() {
    try {
        console.log('📥 Loading latest articles for homepage...');
        
        const response = await fetch(`${API_BASE}/blogs?limit=3`);
        
        if (!response.ok) {
            throw new Error(`Failed to fetch articles: ${response.status}`);
        }
        
        const articles = await response.json();
        console.log(`✅ Loaded ${articles.length} articles`);
        
        // Sort by date (newest first) and take top 3
        const latestArticles = articles
            .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
            .slice(0, 3);
        
        renderLatestArticles(latestArticles);
        
    } catch (error) {
        console.error('❌ Error loading articles:', error);
        // Keep the default articles if API fails
    }
}

function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

function renderLatestArticles(articles) {
    const blogGrid = document.querySelector('.blog-grid');
    
    if (!blogGrid) return;
    
    blogGrid.innerHTML = articles.map(article => `
        <div class="blog-card">
            ${article.featured_image ? `<div class="blog-image" style="background-image: url('${article.featured_image}'); background-size: cover; background-position: center;"></div>` : '<div class="blog-image"></div>'}
            <div class="blog-content">
                <span class="blog-date">${formatDate(article.created_at)}</span>
                <h3>${article.title}</h3>
                <p>${article.description}</p>
                <a href="blog-details.html?id=${article.id}" class="read-more">Read More →</a>
            </div>
        </div>
    `).join('');
}

// Load articles when page loads
document.addEventListener('DOMContentLoaded', () => {
    loadLatestArticles();
});
