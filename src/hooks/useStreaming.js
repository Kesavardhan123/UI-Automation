import { useState, useEffect, useCallback, useRef } from 'react';
import { getRunResult } from '../services/api';

export const useStreaming = (testId, onComplete) => {
  const [logs, setLogs] = useState([]);
  const [steps, setSteps] = useState([]);
  const [screenshots, setScreenshots] = useState([]);
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState(null);
  
  const eventSourceRef = useRef(null);
  const pollingIntervalRef = useRef(null);
  const isConnectedRef = useRef(false);

  const addLog = useCallback((log) => {
    setLogs(prev => [...prev, {
      id: Date.now() + Math.random(),
      timestamp: new Date(),
      level: log.level || 'info',
      message: log.message || log,
      ...log
    }]);
  }, []);

  const updateStep = useCallback((stepData) => {
    setSteps(prev => {
      const newSteps = [...prev];
      const index = stepData.index || newSteps.length;
      newSteps[index] = {
        ...newSteps[index],
        ...stepData
      };
      return newSteps;
    });
  }, []);

  const addScreenshot = useCallback((screenshot) => {
    setScreenshots(prev => [{
      id: Date.now() + Math.random(),
      timestamp: new Date(),
      ...screenshot
    }, ...prev]);
  }, []);

  const startStreaming = useCallback(async () => {
    if (!testId || isConnectedRef.current) return;

    setStatus('connecting');
    setError(null);

    // Try SSE first
    try {
      const eventSource = new EventSource(
        `${process.env.REACT_APP_API_BASE_URL}/api/tests/${testId}/stream`
      );
      eventSourceRef.current = eventSource;
      isConnectedRef.current = true;

      eventSource.onopen = () => {
        setStatus('running');
        addLog({ level: 'info', message: 'Connected to test execution stream' });
      };

      eventSource.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          
          switch (data.type) {
            case 'log':
              addLog(data.payload);
              break;
            case 'step':
              updateStep(data.payload);
              break;
            case 'screenshot':
              addScreenshot(data.payload);
              break;
            case 'status':
              setStatus(data.payload.status);
              if (data.payload.status === 'completed' || data.payload.status === 'failed') {
                onComplete?.(data.payload);
              }
              break;
            default:
              console.log('Unknown message type:', data.type);
          }
        } catch (error) {
          console.error('Error parsing SSE message:', error);
          addLog({ level: 'error', message: 'Error parsing server message' });
        }
      };

      eventSource.onerror = (error) => {
        console.error('SSE Error:', error);
        setError('Connection lost, switching to polling...');
        setStatus('reconnecting');
        
        // Fallback to polling
        startPolling();
      };

    } catch (error) {
      console.error('SSE not supported, using polling:', error);
      startPolling();
    }
  }, [testId, onComplete, addLog, updateStep, addScreenshot]);

  const startPolling = useCallback(() => {
    if (pollingIntervalRef.current) return;

    addLog({ level: 'info', message: 'Using polling for updates...' });
    
    pollingIntervalRef.current = setInterval(async () => {
      try {
        const result = await getRunResult(testId);
        
        if (result.status === 'completed' || result.status === 'failed') {
          clearInterval(pollingIntervalRef.current);
          pollingIntervalRef.current = null;
          setStatus(result.status);
          onComplete?.(result);
        }
        
        // Update with latest data
        if (result.logs) setLogs(result.logs);
        if (result.steps) setSteps(result.steps);
        if (result.screenshots) setScreenshots(result.screenshots);
        
      } catch (error) {
        console.error('Polling error:', error);
        addLog({ level: 'error', message: 'Failed to get updates' });
      }
    }, 2000);
  }, [testId, onComplete, addLog]);

  const stopStreaming = useCallback(() => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }
    
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
      pollingIntervalRef.current = null;
    }
    
    isConnectedRef.current = false;
  }, []);

  const reset = useCallback(() => {
    setLogs([]);
    setSteps([]);
    setScreenshots([]);
    setStatus('idle');
    setError(null);
    stopStreaming();
  }, [stopStreaming]);

  useEffect(() => {
    return () => {
      stopStreaming();
    };
  }, [stopStreaming]);

  return {
    logs,
    steps,
    screenshots,
    status,
    error,
    startStreaming,
    stopStreaming,
    reset
  };
};