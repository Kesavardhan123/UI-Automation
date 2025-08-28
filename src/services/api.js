const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:3001';
const USE_MOCK = process.env.REACT_APP_USE_MOCK_SERVER === 'true';

class APIError extends Error {
  constructor(message, status, data) {
    super(message);
    this.name = 'APIError';
    this.status = status;
    this.data = data;
  }
}

const apiRequest = async (endpoint, options = {}) => {
  const url = `${API_BASE_URL}/api${endpoint}`;
  
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    },
    ...options
  };

  try {
    const response = await fetch(url, config);
    
    if (!response.ok) {
      let errorData;
      try {
        errorData = await response.json();
      } catch {
        errorData = { message: response.statusText };
      }
      
      throw new APIError(
        errorData.message || `HTTP ${response.status}`,
        response.status,
        errorData
      );
    }

    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      return await response.json();
    }
    
    return response;
  } catch (error) {
    if (error instanceof APIError) {
      throw error;
    }
    
    throw new APIError(
      error.message || 'Network error',
      0,
      { originalError: error }
    );
  }
};

export const importTests = async (testData, appUrl) => {
  return await apiRequest('/tests/import', {
    method: 'POST',
    body: JSON.stringify({
      tests: testData,
      applicationUrl: appUrl
    })
  });
};

export const runTest = async (testId) => {
  return await apiRequest(`/tests/${testId}/run`, {
    method: 'POST'
  });
};

export const getRunResult = async (testId) => {
  return await apiRequest(`/tests/${testId}/result`);
};

export const cancelTest = async (testId) => {
  return await apiRequest(`/tests/${testId}/cancel`, {
    method: 'POST'
  });
};

export const exportResults = async (tests) => {
  // Create Excel with results
  const XLSX = await import('xlsx');
  
  const exportData = tests.map((test, index) => ({
    'Test Case': test.testCase,
    'Expected Result': test.expectedResult,
    'Actual Result': test.actualResult || '',
    'Status': test.status === 'pass' ? 'PASS' : test.status === 'fail' ? 'FAIL' : 'NOT RUN',
    'Execution Time': test.executionTime || '',
    'Error Message': test.errorMessage || ''
  }));

  const worksheet = XLSX.utils.json_to_sheet(exportData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Test Results');

  // Download the file
  XLSX.writeFile(workbook, `test-results-${new Date().toISOString().split('T')[0]}.xlsx`);
};

// src/utils/constants.js
export const TEST_STATUSES = {
  IDLE: 'idle',
  RUNNING: 'running',
  QUEUED: 'queued',
  PASS: 'pass',
  FAIL: 'fail'
};

export const LOG_LEVELS = {
  INFO: 'info',
  WARNING: 'warning',
  ERROR: 'error',
  DEBUG: 'debug'
};

export const VIEWER_MODES = {
  EMPTY: 'empty',
  LIVE: 'live',
  DETAILS: 'details'
};