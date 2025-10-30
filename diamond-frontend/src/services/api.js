// src/services/api.js
import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const getPriceEstimate = async (diamondData) => {
  try {
    const response = await api.post('/api/estimate', diamondData);
    return response.data;
  } catch (error) {
    console.error('Error getting price estimate:', error);
    throw error;
  }
};

export const getComparables = async (carat, cut, color, shape, limit = 5) => {
  try {
    const response = await api.get('/api/comparables', {
      params: { carat, cut, color, shape, limit }
    });
    return response.data;
  } catch (error) {
    console.error('Error getting comparables:', error);
    throw error;
  }
};

export const getStats = async () => {
  try {
    const response = await api.get('/api/stats');
    return response.data;
  } catch (error) {
    console.error('Error getting stats:', error);
    throw error;
  }
};

export default api;