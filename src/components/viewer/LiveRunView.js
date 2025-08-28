import React, { useEffect, useRef, useState } from 'react';
import { FixedSizeList as List } from 'react-window';
import { 
  X, 
  Download, 
  Camera, 
  AlertTriangle, 
  Info, 
  AlertCircle,
  ChevronUp,
  ChevronDown,
  Maximize2
} from 'lucide-react';
import Button from '../common/Button';
import Badge from '../common/Badge';
import Spinner from '../common/Spinner';
import Modal from '../common/Modal';
import { useStreaming } from '../../hooks/useStreaming';
import { formatTimestamp } from '../../utils/helpers';

const LiveRunView = ({ testId, onCancel }) => {
  const [autoScroll, setAutoScroll] = useState(true);
  const [selectedScreenshot, setSelectedScreenshot] = useState(null);
  const logsListRef = useRef(null);

  const {
    logs,
    steps,
    screenshots,
    status,
    error,
    startStreaming,
    stopStreaming
  } = useStreaming(testId, (result) => {
    // Handle completion
    console.log('Test completed:', result);
  });

  useEffect(() => {
    startStreaming();
    return () => stopStreaming();
  }, [testId, startStreaming, stopStreaming]);

  // Auto-scroll to bottom when new logs arrive
  useEffect(() => {
    if (autoScroll && logsListRef.current && logs.length > 0) {
      logsListRef.current.scrollToItem(logs.length - 1, 'end');
    }
  }, [logs, autoScroll]);

  const handleScroll = ({ scrollOffset, scrollUpdateWasRequested }) => {
    if (!scrollUpdateWasRequested) {
      // User scrolled manually, disable auto-scroll
      setAutoScroll(false);
    }
  };

  const scrollToBottom = () => {
    setAutoScroll(true);
    if (logsListRef.current) {
      logsListRef.current.scrollToItem(logs.length - 1, 'end');
    }
  };

  const LogRow = ({ index, style }) => {
    const log = logs[index];
    
    const getLevelIcon = (level) => {
      switch (level) {
        case 'error': return <AlertCircle className="w-4 h-4 text-red-500" />;
        case 'warning': return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
        case 'debug': return <Info className="w-4 h-4 text-gray-400" />;
        default: return <Info className="w-4 h-4 text-blue-500" />;
      }
    };

    const getLevelStyles = (level) => {
      switch (level) {
        case 'error': return 'bg-red-50 border-l-red-500 text-red-800';
        case 'warning': return 'bg-yellow-50 border-l-yellow-500 text-yellow-800';
        case 'debug': return 'bg-gray-50 border-l-gray-400 text-gray-600';
        default: return 'bg-blue-50 border-l-blue-500 text-blue-800';
      }
    };

    return (
      <div style={style} className="px-4">
        <div className={`p-3 border-l-4 rounded-r-lg ${getLevelStyles(log.level)}`}>
          <div className="flex items-start space-x-2">
            {getLevelIcon(log.level)}
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-mono text-gray-500">
                  {formatTimestamp(log.timestamp)}
                </span>
                <span className="text-xs uppercase font-medium">
                  {log.level}
                </span>
              </div>
              <div className="text-sm font-mono break-words">
                {log.message}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 bg-gray-50">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center space-x-3">
            <Badge status="running" size="lg">
              <Spinner size="sm" className="mr-2" color="blue" />
              EXECUTING
            </Badge>
            <h2 className="text-lg font-semibold text-gray-900">
              Test #{testId}
            </h2>
          </div>
          
          <Button
            onClick={() => onCancel(testId)}
            variant="danger"
            size="sm"
            icon={X}
          >
            Cancel
          </Button>
        </div>

        {/* Progress Steps */}
        {steps.length > 0 && (
          <div className="flex items-center space-x-4 text-sm">
            <span className="text-gray-600">Progress:</span>
            <div className="flex items-center space-x-2">
              {steps.map((step, index) => (
                <div key={index} className="flex items-center space-x-1">
                  {step.status === 'completed' && (
                    <div className="w-2 h-2 bg-green-500 rounded-full" />
                  )}
                  {step.status === 'running' && (
                    <Spinner size="sm" />
                  )}
                  {step.status === 'failed' && (
                    <div className="w-2 h-2 bg-red-500 rounded-full" />
                  )}
                  {!step.status && (
                    <div className="w-2 h-2 bg-gray-300 rounded-full" />
                  )}
                  <span className="text-xs text-gray-600">
                    {step.name || `Step ${index + 1}`}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Connection Error */}
        {error && (
          <div className="mt-2 p-2 bg-yellow-50 border border-yellow-200 rounded-lg">
            <div className="flex items-center space-x-2 text-sm text-yellow-800">
              <AlertTriangle className="w-4 h-4" />
              <span>{error}</span>
            </div>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Logs Section */}
        <div className="flex-1 flex flex-col">
          <div className="p-3 bg-gray-50 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="font-medium text-gray-900">Live Logs</h3>
              <div className="flex items-center space-x-2">
                {!autoScroll && (
                  <Button
                    onClick={scrollToBottom}
                    variant="ghost"
                    size="sm"
                    icon={ChevronDown}
                  >
                    Scroll to Bottom
                  </Button>
                )}
                <span className="text-sm text-gray-500">
                  {logs.length} entries
                </span>
              </div>
            </div>
          </div>

          <div 
            className="flex-1 overflow-hidden"
            role="log" 
            aria-live="polite" 
            aria-label="Test execution logs"
          >
            {logs.length > 0 ? (
              <List
                ref={logsListRef}
                height={400}
                itemCount={logs.length}
                itemSize={80}
                onScroll={handleScroll}
              >
                {LogRow}
              </List>
            ) : (
              <div className="flex items-center justify-center h-full text-gray-500">
                <div className="text-center">
                  <Spinner size="lg" className="mb-4" />
                  <p>Waiting for execution logs...</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Screenshots Sidebar */}
        {screenshots.length > 0 && (
          <div className="w-80 border-l border-gray-200 bg-gray-50">
            <div className="p-3 border-b border-gray-200">
              <h3 className="font-medium text-gray-900 flex items-center space-x-2">
                <Camera className="w-4 h-4" />
                <span>Screenshots ({screenshots.length})</span>
              </h3>
            </div>
            
            <div className="p-3 space-y-3 overflow-y-auto max-h-96">
              {screenshots.map((screenshot) => (
                <div
                  key={screenshot.id}
                  className="bg-white rounded-lg border border-gray-200 overflow-hidden cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => setSelectedScreenshot(screenshot)}
                >
                  <img
                    src={screenshot.url || screenshot.base64}
                    alt={`Screenshot at ${formatTimestamp(screenshot.timestamp)}`}
                    className="w-full h-32 object-cover"
                  />
                  <div className="p-2">
                    <div className="text-xs text-gray-600">
                      {formatTimestamp(screenshot.timestamp)}
                    </div>
                    {screenshot.description && (
                      <div className="text-xs text-gray-500 mt-1 truncate">
                        {screenshot.description}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Screenshot Modal */}
      {selectedScreenshot && (
        <Modal
          isOpen={true}
          onClose={() => setSelectedScreenshot(null)}
          title="Screenshot"
          size="xl"
        >
          <div className="space-y-4">
            <img
              src={selectedScreenshot.url || selectedScreenshot.base64}
              alt={`Screenshot at ${formatTimestamp(selectedScreenshot.timestamp)}`}
              className="w-full max-h-96 object-contain border border-gray-200 rounded-lg"
            />
            
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium text-gray-900">
                  Captured: {formatTimestamp(selectedScreenshot.timestamp)}
                </div>
                {selectedScreenshot.description && (
                  <div className="text-sm text-gray-600 mt-1">
                    {selectedScreenshot.description}
                  </div>
                )}
              </div>
              
              <Button
                onClick={() => {
                  const link = document.createElement('a');
                  link.href = selectedScreenshot.url || selectedScreenshot.base64;
                  link.download = `screenshot-${selectedScreenshot.timestamp}.png`;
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

export default LiveRunView;
