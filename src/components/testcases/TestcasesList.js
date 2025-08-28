import React from 'react';
import { FixedSizeList as List } from 'react-window';
import TestcaseRow from './TestcaseRow';
import TestcaseFilters from './TestcaseFilters';
import Button from '../common/Button';
import { Play, Search } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';

const TestcasesList = ({
  tests,
  onExecuteTest,
  onViewTest,
  onRunSelected,
  canRunSelected
}) => {
  const {
    selectedTests,
    setSelectedTests,
    runningTests,
    queuedTests
  } = useAppContext();

  const handleSelectAll = () => {
    if (selectedTests.size === tests.length) {
      setSelectedTests(new Set());
    } else {
      setSelectedTests(new Set(tests.map(test => test.id)));
    }
  };

  const handleSelectTest = (testId) => {
    const newSelected = new Set(selectedTests);
    if (newSelected.has(testId)) {
      newSelected.delete(testId);
    } else {
      newSelected.add(testId);
    }
    setSelectedTests(newSelected);
  };

  const Row = ({ index, style }) => {
    const test = tests[index];
    const isSelected = selectedTests.has(test.id);
    const isRunning = runningTests.has(test.id);
    const isQueued = queuedTests.has(test.id);

    return (
      <div style={style}>
        <TestcaseRow
          test={test}
          index={index + 1}
          isSelected={isSelected}
          isRunning={isRunning}
          isQueued={isQueued}
          onSelect={() => handleSelectTest(test.id)}
          onExecute={() => onExecuteTest(test.id)}
          onView={() => onViewTest(test.id)}
        />
      </div>
    );
  };

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">
            Test Cases ({tests.length})
          </h2>
          
          {selectedTests.size > 0 && (
            <Button
              onClick={onRunSelected}
              disabled={!canRunSelected}
              variant="primary"
              size="sm"
              icon={Play}
            >
              Run Selected ({selectedTests.size})
            </Button>
          )}
        </div>

        <TestcaseFilters />
      </div>

      {/* Test List */}
      <div className="flex-1 overflow-hidden">
        {tests.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-500 p-8">
            <Search className="w-16 h-16 mb-4 text-gray-300" />
            <p className="text-lg font-medium mb-2">No test cases found</p>
            <p className="text-center text-gray-400">
              Upload an Excel file with test cases to get started
            </p>
          </div>
        ) : (
          <>
            {/* Select All Header */}
            <div className="px-4 py-2 bg-gray-50 border-b border-gray-200">
              <label className="flex items-center space-x-2 text-sm">
                <input
                  type="checkbox"
                  checked={selectedTests.size === tests.length && tests.length > 0}
                  onChange={handleSelectAll}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="font-medium text-gray-700">
                  Select All ({selectedTests.size}/{tests.length})
                </span>
              </label>
            </div>

            {/* Virtualized List */}
            <List
              height={window.innerHeight - 280} // Adjust based on header height
              itemCount={tests.length}
              itemSize={120}
              itemData={tests}
            >
              {Row}
            </List>
          </>
        )}
      </div>
    </div>
  );
};

export default TestcasesList;
