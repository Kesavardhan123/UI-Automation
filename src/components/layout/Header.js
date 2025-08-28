import React, { useState } from 'react';
import { Upload, Play, Globe } from 'lucide-react';
import Button from '../common/Button';
import FileUpload from '../upload/FileUpload';
import { validateURL, normalizeURL } from '../../services/urlValidator';

const Header = ({
  appUrl,
  onAppUrlChange,
  onFileSelect,
  onImport,
  onRunAll,
  canImport,
  canRunAll,
  testsCount
}) => {
  const [urlInput, setUrlInput] = useState(appUrl);
  const [urlError, setUrlError] = useState('');

  const handleUrlChange = (e) => {
    const value = e.target.value;
    setUrlInput(value);
    
    if (value.trim() === '') {
      setUrlError('Application URL is required');
      onAppUrlChange('');
    } else {
      const normalizedUrl = normalizeURL(value);
      if (validateURL(normalizedUrl)) {
        setUrlError('');
        onAppUrlChange(normalizedUrl);
      } else {
        setUrlError('Please enter a valid HTTP or HTTPS URL');
        onAppUrlChange('');
      }
    }
  };

  const handleUrlBlur = () => {
    if (urlInput && !urlInput.startsWith('http')) {
      const normalized = normalizeURL(urlInput);
      setUrlInput(normalized);
      if (validateURL(normalized)) {
        onAppUrlChange(normalized);
      }
    }
  };

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4 sticky top-0 z-50">
      <div className="flex items-center justify-between gap-4">
        {/* Title */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <Play className="w-4 h-4 text-white" />
          </div>
          <h1 className="text-xl font-semibold text-gray-900">
            UI Testing Automation
          </h1>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-4 flex-1 max-w-3xl">
          {/* Application URL */}
          <div className="flex-1 min-w-0">
            <div className="relative">
              <Globe className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="url"
                value={urlInput}
                onChange={handleUrlChange}
                onBlur={handleUrlBlur}
                placeholder="Enter application base URL (e.g., https://example.com)"
                className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:outline-none focus:ring-2 transition-colors ${
                  urlError 
                    ? 'border-red-300 focus:ring-red-500 focus:border-red-500' 
                    : 'border-gray-300 focus:ring-blue-500 focus:border-blue-500'
                }`}
              />
            </div>
            {urlError && (
              <p className="mt-1 text-sm text-red-600">{urlError}</p>
            )}
          </div>

          {/* File Upload */}
          <FileUpload onFileSelect={onFileSelect} />

          {/* Import Button */}
          {/* <Button
            onClick={onImport}
            disabled={!canImport}
            variant="primary"
            className="whitespace-nowrap"
          >
            Import
          </Button> */}

          {/* Run All Button */}
          {/* <Button
            onClick={onRunAll}
            disabled={!canRunAll}
            variant="primary"
            className="whitespace-nowrap flex items-center gap-2"
          >
            <Play className="w-4 h-4" />
            Run All {testsCount > 0 && `(${testsCount})`}
          </Button> */}
        </div>
      </div>
    </header>
  );
};

export default Header;
