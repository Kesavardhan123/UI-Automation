import React from 'react';
import { Play, Eye, RotateCcw } from 'lucide-react';
import Button from '../common/Button';
import Badge from '../common/Badge';
import { truncateText } from '../../utils/helpers';

const TestcaseRow = ({
  test,
  index,
  isSelected,
  isRunning,
  isQueued,
  onSelect,
  onExecute,
  onView
}) => {
  const canExecute = !isRunning && !isQueued;
  const canView = test.status === 'pass' || test.status === 'fail';
  const showReExecute = test.status === 'pass' || test.status === 'fail';

  const getDisplayStatus = () => {
    if (isRunning) return 'running';
    if (isQueued) return 'queued';
    return test.status;
  };

  return (
    <div className={`p-4 border-b border-gray-100 hover:bg-gray-50 transition-colors ${
      isSelected ? 'bg-blue-50 border-blue-200' : ''
    }`}>
      <div className="flex items-start space-x-3">
        {/* Checkbox */}
        <div className="flex-shrink-0 pt-1">
          <input
            type="checkbox"
            checked={isSelected}
            onChange={onSelect}
            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
          />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between">
            <div className="flex-1 min-w-0">
              {/* Test Index and Title */}
              <div className="flex items-center space-x-2 mb-2">
                <span className="text-sm font-medium text-gray-500">
                  #{index}
                </span>
                <Badge status={getDisplayStatus()} size="sm" />
              </div>

              {/* Test Case */}
              <h4 className="text-sm font-medium text-gray-900 mb-1 line-clamp-2">
                {truncateText(test.testCase, 100)}
              </h4>

              {/* Expected Result */}
              <p className="text-sm text-gray-600 line-clamp-2">
                <span className="font-medium">Expected:</span> {truncateText(test.expectedResult, 80)}
              </p>

              {/* Execution Info */}
              {(test.executionTime || test.errorMessage) && (
                <div className="mt-2 text-xs text-gray-500">
                  {test.executionTime && (
                    <span>Duration: {test.executionTime}</span>
                  )}
                  {test.errorMessage && (
                    <div className="text-red-600 mt-1">
                      Error: {truncateText(test.errorMessage, 60)}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex items-center space-x-2 ml-4">
              {/* Execute/Re-execute */}
              <Button
                onClick={onExecute}
                disabled={!canExecute}
                variant={showReExecute ? "secondary" : "primary"}
                size="sm"
                loading={isRunning}
                icon={showReExecute ? RotateCcw : Play}
              >
                {isRunning ? 'Running...' : 
                 showReExecute ? 'Re-run' : 'Execute'}
              </Button>

              {/* View Results */}
              {canView && (
                <Button
                  onClick={onView}
                  variant="ghost"
                  size="sm"
                  icon={Eye}
                >
                  View
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TestcaseRow;
