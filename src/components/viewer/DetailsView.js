import React, { useState } from 'react';
import { 
  CheckCircle, 
  XCircle, 
  Clock, 
  Download, 
  Copy,
  ChevronDown,
  ChevronUp,
  Camera,
  List,
  FileText
} from 'lucide-react';
import Button from '../common/Button';
import Badge from '../common/Badge';
import Modal from '../common/Modal';
import { formatDuration, formatTimestamp, truncateText } from '../../utils/helpers';

const DetailsView = ({ testId, testData, result }) => {
  const [selectedScreenshot, setSelectedScreenshot] = useState(null);
  const [showRawPayload, setShowRawPayload] = useState(false);
  const [copiedPayload, setCopiedPayload] = useState(false);

  if (!testData || !result) {
    return (
      <div className="flex items-center justify-center h-full text-gray-500">
        <div className="text-center">
          <FileText className="w-16 h-16 mb-4 text-gray-300" />
          <p>No test details available</p>
        </div>
      </div>
    );
  }

  const isPassed = testData.status === 'pass';
  const startTime = result.startTime ? new Date(result.startTime) : null;
  const endTime = result.endTime ? new Date(result.endTime) : null;
  const duration = result.duration || (startTime && endTime ? endTime - startTime : null);

  const copyPayload = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(result, null, 2));
      setCopiedPayload(true);
      setTimeout(() => setCopiedPayload(false), 2000);
    } catch (error) {
      console.error('Failed to copy payload:', error);
    }
  };

  return (
    <div className="h-full flex flex-col bg-white overflow-y-auto">
      {/* Header */}
      <div className="p-6 border-b border-gray-200 bg-gray-50">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <Badge 
              status={testData.status} 
              size="lg"
              showIcon={true}
            />
            <h2 className="text-xl font-semibold text-gray-900">
              Test #{testId} Results
            </h2>
          </div>
          
          <Button
            onClick={() => {
              // Export this specific test result
              const exportData = {
                testCase: testData.testCase,
                expectedResult: testData.expectedResult,
                actualResult: result.actualResult,
                status: testData.status,
                duration: formatDuration(duration),
                timestamp: formatTimestamp(endTime || new Date())
              };
              
              const blob = new Blob([JSON.stringify(exportData, null, 2)], { 
                type: 'application/json' 
              });
              const url = URL.createObjectURL(blob);
              const link = document.createElement('a');
              link.href = url;
              link.download = `test-${testId}-results.json`;
              link.click();
              URL.revokeObjectURL(url);
            }}
            variant="secondary"
            icon={Download}
          >
            Export
          </Button>
        </div>

        {/* Execution Info */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          {startTime && (
            <div>
              <span className="text-gray-600">Started:</span>
              <div className="font-medium text-gray-900">
                {formatTimestamp(startTime)}
              </div>
            </div>
          )}
          
          {endTime && (
            <div>
              <span className="text-gray-600">Completed:</span>
              <div className="font-medium text-gray-900">
                {formatTimestamp(endTime)}
              </div>
            </div>
          )}
          
          {duration && (
            <div>
              <span className="text-gray-600">Duration:</span>
              <div className="font-medium text-gray-900">
                {formatDuration(duration)}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 p-6 space-y-6">
        {/* Test Case Details */}
        <div className="bg-gray-50 rounded-xl p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Test Case</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Test Description
              </label>
              <div className="p-3 bg-white rounded-lg border border-gray-200 text-sm text-gray-900">
                {testData.testCase}
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Expected Result
              </label>
              <div className="p-3 bg-white rounded-lg border border-gray-200 text-sm text-gray-900">
                {testData.expectedResult}
              </div>
            </div>
          </div>
        </div>

        {/* Results */}
        <div className="bg-gray-50 rounded-xl p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Results</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Actual Result
              </label>
              <div className="p-3 bg-white rounded-lg border border-gray-200 text-sm text-gray-900">
                {result.actualResult || 'No actual result recorded'}
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Assertion
              </label>
              <div className={`p-3 rounded-lg border text-sm font-medium flex items-center space-x-2 ${
                isPassed 
                  ? 'bg-green-50 border-green-200 text-green-800' 
                  : 'bg-red-50 border-red-200 text-red-800'
              }`}>
                {isPassed ? (
                  <CheckCircle className="w-5 h-5 text-green-500" />
                ) : (
                  <XCircle className="w-5 h-5 text-red-500" />
                )}
                <span>
                  {isPassed ? 'ASSERTION PASSED' : 'ASSERTION FAILED'}
                </span>
              </div>
            </div>

            {/* Error Message */}
            {result.errorMessage && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Error Details
                </label>
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-800">
                  {result.errorMessage}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Steps */}
        {result.steps && result.steps.length > 0 && (
          <div className="bg-gray-50 rounded-xl p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center space-x-2">
              <List className="w-5 h-5" />
              <span>Execution Steps</span>
            </h3>
            
            <div className="space-y-3">
              {result.steps.map((step, index) => (
                <div key={index} className="bg-white rounded-lg border border-gray-200 p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-900">
                      Step {index + 1}: {step.name || step.action}
                    </span>
                    <Badge 
                      status={step.status === 'completed' ? 'pass' : 
                             step.status === 'failed' ? 'fail' : 'idle'} 
                      size="sm" 
                    />
                  </div>
                  
                  {step.description && (
                    <div className="text-sm text-gray-600 mb-2">
                      {step.description}
                    </div>
                  )}
                  
                  {step.duration && (
                    <div className="text-xs text-gray-500">
                      Duration: {formatDuration(step.duration)}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Screenshots Gallery */}
        {result.screenshots && result.screenshots.length > 0 && (
          <div className="bg-gray-50 rounded-xl p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center space-x-2">
              <Camera className="w-5 h-5" />
              <span>Screenshots ({result.screenshots.length})</span>
            </h3>
            
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {result.screenshots.map((screenshot, index) => (
                <div
                  key={index}
                  className="bg-white rounded-lg border border-gray-200 overflow-hidden cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => setSelectedScreenshot(screenshot)}
                >
                  <img
                    src={screenshot.url || screenshot.base64}
                    alt={`Screenshot ${index + 1}`}
                    className="w-full h-32 object-cover"
                  />
                  <div className="p-2">
                    <div className="text-xs text-gray-600">
                      Screenshot {index + 1}
                    </div>
                    {screenshot.timestamp && (
                      <div className="text-xs text-gray-500">
                        {formatTimestamp(screenshot.timestamp)}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Raw Payload */}
        <div className="bg-gray-50 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900">Raw Payload</h3>
            <div className="flex items-center space-x-2">
              <Button
                onClick={copyPayload}
                variant="ghost"
                size="sm"
                icon={Copy}
              >
                {copiedPayload ? 'Copied!' : 'Copy'}
              </Button>
              <Button
                onClick={() => setShowRawPayload(!showRawPayload)}
                variant="ghost"
                size="sm"
                icon={showRawPayload ? ChevronUp : ChevronDown}
              >
                {showRawPayload ? 'Hide' : 'Show'}
              </Button>
            </div>
          </div>
          
          {showRawPayload && (
            <div className="bg-gray-900 rounded-lg p-4 overflow-x-auto">
              <pre className="text-sm text-green-400 font-mono whitespace-pre-wrap">
                {JSON.stringify(result, null, 2)}
              </pre>
            </div>
          )}
        </div>
      </div>

      {/* Screenshot Modal */}
      {selectedScreenshot && (
        <Modal
          isOpen={true}
          onClose={() => setSelectedScreenshot(null)}
          title="Screenshot Details"
          size="xl"
        >
          <div className="space-y-4">
            <img
              src={selectedScreenshot.url || selectedScreenshot.base64}
              alt="Screenshot"
              className="w-full max-h-96 object-contain border border-gray-200 rounded-lg"
            />
            
            <div className="flex items-center justify-between">
              <div>
                {selectedScreenshot.timestamp && (
                  <div className="text-sm text-gray-600">
                    Captured: {formatTimestamp(selectedScreenshot.timestamp)}
                  </div>
                )}
                {selectedScreenshot.description && (
                  <div className="text-sm text-gray-500 mt-1">
                    {selectedScreenshot.description}
                  </div>
                )}
              </div>
              
              <Button
                onClick={() => {
                  const link = document.createElement('a');
                  link.href = selectedScreenshot.url || selectedScreenshot.base64;
                  link.download = `screenshot-${Date.now()}.png`;
                  link.click();
                }}
                variant="secondary"
                icon={Download}
              >
                Download
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default DetailsView;