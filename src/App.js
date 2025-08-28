// src/App.js
import React, { useState, useEffect, useCallback } from 'react';
import { AppProvider } from './context/AppContext';
import Layout from './components/layout/Layout';
import Header from './components/layout/Header';
import TestcasesList from './components/testcases/TestcasesList';
import EmptyState from './components/viewer/EmptyState';
import LiveRunView from './components/viewer/LiveRunView';
import DetailsView from './components/viewer/DetailsView';
import ValidationModal from './components/upload/ValidationModal';
import PreviewTable from './components/upload/PreviewTable';
import { useLocalStorage } from './hooks/useLocalStorage';
import { useTestExecution } from './hooks/useTestExecution';
import { validateExcelFile } from './services/excelValidator';
import { validateURL } from './services/urlValidator';
import { importTests, exportResults } from './services/api';
import './App.css';

function App() {
  const [appUrl, setAppUrl] = useLocalStorage('app-url', '');
  const [selectedFile, setSelectedFile] = useState(null);
  const [validationError, setValidationError] = useState(null);
  const [showPreview, setShowPreview] = useState(false);
  const [previewData, setPreviewData] = useState(null);
  const [tests, setTests] = useState([]);
  const [selectedTests, setSelectedTests] = useState(new Set());
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [viewerMode, setViewerMode] = useState('empty'); // empty, live, details
  const [selectedTestId, setSelectedTestId] = useState(null);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  const {
    runningTests,
    queuedTests,
    testResults,
    executeTest,
    runMultipleTests,
    cancelExecution,
    isAnyTestRunning
  } = useTestExecution(tests, setTests);

  // Handle mobile responsiveness
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Validate URL
  const isUrlValid = validateURL(appUrl);

  // Validate file
  const handleFileSelect = useCallback(async (file) => {
    setSelectedFile(file);
    setValidationError(null);
    setShowPreview(false);
    
    try {
      const validationResult = await validateExcelFile(file);
      
      if (!validationResult.isValid) {
        setValidationError(validationResult.errors);
        return;
      }
      
      setPreviewData(validationResult.data);
      setShowPreview(true);
    } catch (error) {
      setValidationError([{
        row: 'File',
        column: 'General',
        issue: 'Failed to process file. Please ensure it is a valid Excel file.'
      }]);
    }
  }, []);

  // Import tests
  const handleImport = useCallback(async () => {
    console.log("ghjkl;")
    console.log(previewData , isUrlValid);
    if (!previewData || !isUrlValid) return;
    
    try {
      //const response = await importTests(previewData, appUrl);
      setTests(previewData);
      setShowPreview(false);
      setSelectedFile(null);
      setPreviewData(null);
    } catch (error) {
      console.error('Import failed:', error);
      // Handle import error
    }
  }, [previewData, appUrl, isUrlValid]);

  // Execute single test
  const handleExecuteTest = useCallback(async (testId) => {
    setViewerMode('live');
    setSelectedTestId(testId);
    await executeTest(testId);
  }, [executeTest]);

  // Run selected tests
  const handleRunSelected = useCallback(async () => {
    if (selectedTests.size === 0) return;
    
    const testIds = Array.from(selectedTests);
    setViewerMode('live');
    setSelectedTestId(testIds[0]);
    await runMultipleTests(testIds);
  }, [selectedTests, runMultipleTests]);

  // Run all tests
  const handleRunAll = useCallback(async () => {
    const testIds = tests.map(test => test.id);
    setViewerMode('live');
    setSelectedTestId(testIds[0]);
    await runMultipleTests(testIds);
  }, [tests, runMultipleTests]);

  // View test details
  const handleViewTest = useCallback((testId) => {
    setViewerMode('details');
    setSelectedTestId(testId);
  }, []);

  // Export results
  const handleExport = useCallback(async () => {
    try {
      await exportResults(tests);
    } catch (error) {
      console.error('Export failed:', error);
    }
  }, [tests]);

  // Clear validation error
  const handleClearValidationError = () => {
    setValidationError(null);
    setSelectedFile(null);
  };

  // Filter tests
  const filteredTests = tests.filter(test => {
    const matchesSearch = test.testCase.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         test.expectedResult.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || 
                         (statusFilter === 'idle' && test.status === 'idle') ||
                         (statusFilter === 'running' && runningTests.has(test.id)) ||
                         (statusFilter === 'queued' && queuedTests.has(test.id)) ||
                         (statusFilter === 'pass' && test.status === 'pass') ||
                         (statusFilter === 'fail' && test.status === 'fail');
    
    return matchesSearch && matchesStatus;
  });

  // Get current running test for live view
  const currentRunningTest = runningTests.size > 0 ? 
    Array.from(runningTests)[0] : null;

  return (
    <AppProvider value={{
      appUrl,
      setAppUrl,
      tests,
      selectedTests,
      setSelectedTests,
      searchTerm,
      setSearchTerm,
      statusFilter,
      setStatusFilter,
      filteredTests,
      runningTests,
      queuedTests,
      testResults,
      isAnyTestRunning
    }}>
      <div className="min-h-screen bg-gray-50">
        <Header
          appUrl={appUrl}
          onAppUrlChange={setAppUrl}
          onFileSelect={handleFileSelect}
          onImport={handleImport}
          onRunAll={handleRunAll}
          canImport={showPreview && isUrlValid}
          canRunAll={tests.length > 0 && !isAnyTestRunning}
          testsCount={tests.length}
        />

        <Layout isMobile={isMobile}>
          <Layout.Left>
            <TestcasesList
              tests={filteredTests}
              onExecuteTest={handleExecuteTest}
              onViewTest={handleViewTest}
              onRunSelected={handleRunSelected}
              canRunSelected={selectedTests.size > 0 && !isAnyTestRunning}
            />
          </Layout.Left>

          <Layout.Right>
            {viewerMode === 'empty' && (
              <EmptyState 
                hasTests={tests.length > 0}
                isRunning={isAnyTestRunning}
              />
            )}

            {viewerMode === 'live' && currentRunningTest && (
              <LiveRunView
                testId={currentRunningTest}
                onCancel={() => cancelExecution(currentRunningTest)}
              />
            )}

            {viewerMode === 'details' && selectedTestId && (
              <DetailsView
                testId={selectedTestId}
                testData={tests.find(t => t.id === selectedTestId)}
                result={testResults[selectedTestId]}
              />
            )}
          </Layout.Right>
        </Layout>

        {/* Validation Modal */}
        {validationError && (
          <ValidationModal
            errors={validationError}
            onReUpload={() => document.getElementById('file-upload').click()}
            onCancel={handleClearValidationError}
          />
        )}

        {/* Preview Modal */}
        {showPreview && (
          <PreviewTable
            data={previewData}
            onProceed={handleImport}
            onCancel={() => {
              setShowPreview(false);
              setSelectedFile(null);
              setPreviewData(null);
            }}
          />
        )}

        {/* Export Button */}
        {/* {tests.length > 0 && tests.some(t => t.status !== 'idle') && (
          <div className="fixed bottom-6 right-6">
            <button
              onClick={handleExport}
              className="btn-primary shadow-lg"
              disabled={isAnyTestRunning}
            >
              Export Results
            </button>
          </div>
        )} */}
      </div>
    </AppProvider>
  );
}

export default App;