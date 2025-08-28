import React from 'react';
import { Play, Upload, Eye } from 'lucide-react';

const EmptyState = ({ hasTests, isRunning }) => {
  if (isRunning) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-gray-500">
        <Play className="w-16 h-16 mb-4 text-blue-300 animate-pulse" />
        <h3 className="text-lg font-medium mb-2">Test Execution in Progress</h3>
        <p className="text-center text-gray-400">
          Live execution details will appear here
        </p>
      </div>
    );
  }

  if (!hasTests) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-gray-500">
        <Upload className="w-16 h-16 mb-4 text-gray-300" />
        <h3 className="text-lg font-medium mb-2">Ready to Start Testing</h3>
        <div className="text-center text-gray-400 space-y-1">
          <p>1. Upload an Excel file with your test cases</p>
          <p>2. Enter your application URL</p>
          <p>3. Import and start running tests</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center h-full p-8 text-gray-500">
      <Eye className="w-16 h-16 mb-4 text-gray-300" />
      <h3 className="text-lg font-medium mb-2">Select a Test to View</h3>
      <p className="text-center text-gray-400">
        Execute a test or view completed results to see details here
      </p>
    </div>
  );
};

export default EmptyState;
