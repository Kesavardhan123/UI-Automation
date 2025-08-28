// src/components/layout/Layout.js
import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';

const Layout = ({ children, isMobile }) => {
  const [activeTab, setActiveTab] = useState('list');

  if (isMobile) {
    return (
      <div className="flex flex-col h-full">
        {/* Mobile Tab Navigation */}
        <div className="flex bg-white border-b border-gray-200">
          <button
            onClick={() => setActiveTab('list')}
            className={`flex-1 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'list'
                ? 'border-blue-500 text-blue-600 bg-blue-50'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            Test Cases
          </button>
          <button
            onClick={() => setActiveTab('viewer')}
            className={`flex-1 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'viewer'
                ? 'border-blue-500 text-blue-600 bg-blue-50'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            Viewer
          </button>
        </div>

        {/* Mobile Tab Content */}
        <div className="flex-1 overflow-hidden">
          {activeTab === 'list' && (
            <div className="h-full overflow-auto">
              {children[0]}
            </div>
          )}
          {activeTab === 'viewer' && (
            <div className="h-full overflow-auto">
              {children[1]}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full">
      <div className="w-2/5 border-r border-gray-200 overflow-hidden">
        {children[0]}
      </div>
      <div className="w-3/5 overflow-hidden">
        {children[1]}
      </div>
    </div>
  );
};

Layout.Left = ({ children }) => children;
Layout.Right = ({ children }) => children;

export default Layout;
