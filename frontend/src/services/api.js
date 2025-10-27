/**
 * API Service for fetching bot instance data
 */

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

/**
 * Fetch live instances from the API
 * @returns {Promise<Object>} API response with live instances array
 */
export async function fetchLiveInstances() {
  try {
    const response = await fetch(`${API_BASE_URL}/instances/live`);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return {
      success: true,
      data, // This is now an array of instances
    };
  } catch (error) {
    console.error('Error fetching live instances:', error);
    return {
      success: false,
      error: error.message,
    };
  }
}
