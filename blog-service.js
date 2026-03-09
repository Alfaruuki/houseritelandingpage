/**
 * Blog Service - Handles all blog-related API calls
 * Fetches blog data from the backend API
 */

const BLOG_API_BASE = 'https://houseriteapp-main-backend-production.up.railway.app/api/v1';

class BlogService {
    /**
     * Fetch all blogs with optional filtering
     */
    static async getAllBlogs(skip = 0, limit = 10, category = null) {
        try {
            let url = `${BLOG_API_BASE}/blogs?skip=${skip}&limit=${limit}`;
            if (category) {
                url += `&category=${category}`;
            }
            
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`API error: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error('Error fetching blogs:', error);
            return [];
        }
    }

    /**
     * Get a single blog post by ID
     */
    static async getBlogById(blogId) {
        try {
            const response = await fetch(`${BLOG_API_BASE}/blogs/${blogId}`);
            if (!response.ok) {
                throw new Error(`API error: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error('Error fetching blog:', error);
            return null;
        }
    }

    /**
     * Get blogs by category
     */
    static async getBlogsByCategory(category, skip = 0, limit = 10) {
        try {
            const response = await fetch(
                `${BLOG_API_BASE}/blogs/category/${category}?skip=${skip}&limit=${limit}`
            );
            if (!response.ok) {
                throw new Error(`API error: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error('Error fetching blogs by category:', error);
            return [];
        }
    }

    /**
     * Search blogs
     */
    static async searchBlogs(query, skip = 0, limit = 10) {
        try {
            const response = await fetch(
                `${BLOG_API_BASE}/blogs/search?q=${encodeURIComponent(query)}&skip=${skip}&limit=${limit}`
            );
            if (!response.ok) {
                throw new Error(`API error: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error('Error searching blogs:', error);
            return [];
        }
    }
}
