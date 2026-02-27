const axios = require('axios');
const logger = require('../utils/logger');

const YOUTUBE_API_KEY = process.env.YOUTUBE_APIKEY;
const YOUTUBE_API_BASE = 'https://www.googleapis.com/youtube/v3';

/**
 * Search YouTube videos by query
 * @param {string} query - Search query
 * @param {number} maxResults - Maximum number of results (default: 3)
 * @returns {Promise<Array>} Array of video objects
 */
const searchVideos = async (query, maxResults = 3) => {
    try {
        if (!YOUTUBE_API_KEY) {
            throw new Error('YouTube API key not configured');
        }

        const response = await axios.get(`${YOUTUBE_API_BASE}/search`, {
            params: {
                part: 'snippet',
                q: query,
                type: 'video',
                maxResults,
                key: YOUTUBE_API_KEY,
                videoEmbeddable: 'true',
                videoSyndicated: 'true',
                relevanceLanguage: 'en',
                safeSearch: 'strict'
            }
        });

        if (!response.data || !response.data.items) {
            return [];
        }

        // Get video details including duration
        const videoIds = response.data.items.map(item => item.id.videoId).join(',');
        const detailsResponse = await axios.get(`${YOUTUBE_API_BASE}/videos`, {
            params: {
                part: 'contentDetails,statistics',
                id: videoIds,
                key: YOUTUBE_API_KEY
            }
        });

        const videoDetails = detailsResponse.data.items || [];

        // Combine search results with details
        const videos = response.data.items.map((item, index) => {
            const details = videoDetails[index] || {};

            return {
                videoId: item.id.videoId,
                title: item.snippet.title,
                description: item.snippet.description,
                thumbnail: item.snippet.thumbnails.high?.url || item.snippet.thumbnails.default?.url,
                channelTitle: item.snippet.channelTitle,
                publishedAt: item.snippet.publishedAt,
                duration: details.contentDetails?.duration || 'PT0S',
                viewCount: details.statistics?.viewCount || '0',
                likeCount: details.statistics?.likeCount || '0'
            };
        });

        return videos;
    } catch (error) {
        logger.error('YouTube API Error:', error.response?.data || error.message);
        throw new Error('Failed to fetch YouTube videos');
    }
};

/**
 * Convert ISO 8601 duration to readable format
 * @param {string} duration - ISO 8601 duration (e.g., PT1H30M45S)
 * @returns {string} Readable duration (e.g., "1h 30m")
 */
const formatDuration = (duration) => {
    const match = duration.match(/PT(\d+H)?(\d+M)?(\d+S)?/);

    if (!match) return '0m';

    const hours = (match[1] || '').replace('H', '');
    const minutes = (match[2] || '').replace('M', '');
    const seconds = (match[3] || '').replace('S', '');

    let result = '';
    if (hours) result += `${hours}h `;
    if (minutes) result += `${minutes}m`;
    if (!hours && !minutes && seconds) result += `${seconds}s`;

    return result.trim() || '0m';
};

/**
 * Get video embed URL
 * @param {string} videoId - YouTube video ID
 * @returns {string} Embed URL
 */
const getEmbedUrl = (videoId) => {
    return `https://www.youtube.com/embed/${videoId}`;
};

/**
 * Get video watch URL
 * @param {string} videoId - YouTube video ID
 * @returns {string} Watch URL
 */
const getWatchUrl = (videoId) => {
    return `https://www.youtube.com/watch?v=${videoId}`;
};

module.exports = {
    searchVideos,
    formatDuration,
    getEmbedUrl,
    getWatchUrl
};
