import { useState, useCallback, useRef } from 'react';
import { runTest, cancelTest } from '../services/api';

export const useTestExecution = (tests, setTests) => {
  const [runningTests, setRunningTests] = useState(new Set());
  const [queuedTests, setQueuedTests] = useState(new Set());
  const [testResults, setTestResults] = useState({});
  
  const executionQueueRef = useRef([]);
  const isProcessingQueueRef = useRef(false);

  const updateTestStatus = useCallback((testId, status, result = null) => {
    setTests(prev => prev.map(test => 
      test.id === testId ? { ...test, status } : test
    ));
    
    if (result) {
      setTestResults(prev => ({
        ...prev,
        [testId]: result
      }));
    }
  }, [setTests]);

  const executeTest = useCallback(async (testId) => {
    setRunningTests(prev => new Set([...prev, testId]));
    updateTestStatus(testId, 'running');

    try {
      const result = await runTest(testId);
      updateTestStatus(testId, result.status === 'success' ? 'pass' : 'fail', result);
    } catch (error) {
      console.error(`Test ${testId} failed:`, error);
      updateTestStatus(testId, 'fail', { error: error.message });
    } finally {
      setRunningTests(prev => {
        const newSet = new Set(prev);
        newSet.delete(testId);
        return newSet;
      });
    }
  }, [updateTestStatus]);

  const processQueue = useCallback(async () => {
    if (isProcessingQueueRef.current || executionQueueRef.current.length === 0) {
      return;
    }

    isProcessingQueueRef.current = true;

    while (executionQueueRef.current.length > 0) {
      const testId = executionQueueRef.current.shift();
      
      // Remove from queued and add to running
      setQueuedTests(prev => {
        const newSet = new Set(prev);
        newSet.delete(testId);
        return newSet;
      });

      await executeTest(testId);
    }

    isProcessingQueueRef.current = false;
  }, [executeTest]);

  const runMultipleTests = useCallback(async (testIds) => {
    // Add all tests to queue except the first one
    const [firstTest, ...remainingTests] = testIds;
    
    if (remainingTests.length > 0) {
      executionQueueRef.current.push(...remainingTests);
      setQueuedTests(prev => new Set([...prev, ...remainingTests]));
    }

    // Start with the first test
    await executeTest(firstTest);
    
    // Process the queue
    await processQueue();
  }, [executeTest, processQueue]);

  const cancelExecution = useCallback(async (testId) => {
    try {
      await cancelTest(testId);
      
      // Remove from running/queued
      setRunningTests(prev => {
        const newSet = new Set(prev);
        newSet.delete(testId);
        return newSet;
      });
      
      setQueuedTests(prev => {
        const newSet = new Set(prev);
        newSet.delete(testId);
        return newSet;
      });

      // Remove from queue
      executionQueueRef.current = executionQueueRef.current.filter(id => id !== testId);
      
      updateTestStatus(testId, 'idle');
    } catch (error) {
      console.error(`Failed to cancel test ${testId}:`, error);
    }
  }, [updateTestStatus]);

  const isAnyTestRunning = runningTests.size > 0 || queuedTests.size > 0;

  return {
    runningTests,
    queuedTests,
    testResults,
    executeTest,
    runMultipleTests,
    cancelExecution,
    isAnyTestRunning
  };
};