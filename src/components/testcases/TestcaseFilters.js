import React from 'react';
import { Search, Filter } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import { useDebounce } from '../../hooks/useDebounce';

const TestcaseFilters = () => {
  const {
    searchTerm,
    setSearchTerm,
    statusFilter,
    setStatusFilter,
    filteredTests,
    tests,
    runningTests,
    queuedTests
  } = useAppContext();

  const debouncedSearch = useDebounce(searchTerm, 300);

  const statusOptions = [
    { value: 'all', label: 'All', count: tests.length },
    { value: 'idle', label: 'Not Run', count: tests.filter(t => t.status === 'idle').length },
    { value: 'running', label: 'Running', count: runningTests.size },
    { value: 'queued', label: 'Queued', count: queuedTests.size },
    { value: 'pass', label: 'Passed', count: tests.filter(t => t.status === 'pass').length },
    { value: 'fail', label: 'Failed', count: tests.filter(t => t.status === 'fail').length }
  ];

  return (
    <div className="space-y-3">
      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search test cases..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />
      </div>

      {/* Status Filter */}
      <div className="flex items-center space-x-2">
        <Filter className="w-4 h-4 text-gray-400" />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="text-sm border border-gray-300 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          {statusOptions.map(option => (
            <option key={option.value} value={option.value}>
              {option.label} ({option.count})
            </option>
          ))}
        </select>
      </div>

      {/* Results Count */}
      {searchTerm && (
        <div className="text-sm text-gray-500">
          Showing {filteredTests.length} of {tests.length} test cases
        </div>
      )}
    </div>
  );
};

export default TestcaseFilters;