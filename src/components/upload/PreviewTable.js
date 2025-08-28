import React, { useMemo } from 'react';
import { FixedSizeList as List } from 'react-window';
import { CheckCircle, FileSpreadsheet, Download } from 'lucide-react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import { truncateText } from '../../utils/helpers';

const PreviewTable = ({ data = [], onProceed, onCancel }) => {
  const stats = useMemo(() => ({
    totalRows: data.length,
    validRows: data.length,
    columns: 2
  }), [data]);

  const Row = ({ index, style }) => {
    const item = data[index];
    const isEven = index % 2 === 0;

    return (
      <div
        style={style}
        className={`flex items-center px-4 py-3 border-b border-gray-100 ${
          isEven ? 'bg-white' : 'bg-gray-50'
        }`}
      >
        <div className="w-16 text-sm font-medium text-gray-500 flex-shrink-0">
          {index + 1}
        </div>
        <div className="flex-1 grid grid-cols-2 gap-4 min-w-0">
          <div className="min-w-0">
            <div className="text-sm font-medium text-gray-900 truncate">
              {truncateText(item.testCase, 60)}
            </div>
          </div>
          <div className="min-w-0">
            <div className="text-sm text-gray-600 truncate">
              {truncateText(item.expectedResult, 60)}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <Modal
      isOpen={true}
      onClose={onCancel}
      title="Preview Test Cases"
      size="xl"
      closeOnOverlay={false}
    >
      <div className="space-y-6">
        {/* Stats */}
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <CheckCircle className="w-5 h-5 text-green-500" />
            <h4 className="font-medium text-green-800">Validation Passed</h4>
          </div>
          <div className="mt-2 grid grid-cols-3 gap-4 text-sm">
            <div>
              <span className="text-green-600">Total Rows:</span>
              <span className="ml-2 font-medium text-green-800">{stats.totalRows}</span>
            </div>
            <div>
              <span className="text-green-600">Valid Rows:</span>
              <span className="ml-2 font-medium text-green-800">{stats.validRows}</span>
            </div>
            <div>
              <span className="text-green-600">Columns:</span>
              <span className="ml-2 font-medium text-green-800">{stats.columns}</span>
            </div>
          </div>
        </div>

        {/* Table Header */}
        <div className="border border-gray-200 rounded-lg overflow-hidden">
          <div className="bg-gray-50 border-b border-gray-200 px-4 py-3">
            <div className="flex items-center">
              <div className="w-16 text-sm font-medium text-gray-700 flex-shrink-0">
                #
              </div>
              <div className="flex-1 grid grid-cols-2 gap-4">
                <div className="text-sm font-medium text-gray-700">
                  Test Case
                </div>
                <div className="text-sm font-medium text-gray-700">
                  Expected Result
                </div>
              </div>
            </div>
          </div>

          {/* Table Body - Virtualized */}
          <div className="h-96">
            {data.length > 0 ? (
              <List
                height={384}
                itemCount={data.length}
                itemSize={64}
                itemData={data}
              >
                {Row}
              </List>
            ) : (
              <div className="flex items-center justify-center h-full text-gray-500">
                <FileSpreadsheet className="w-12 h-12 mb-4" />
                <p>No test cases found</p>
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-between items-center pt-4 border-t border-gray-200">
          <div className="text-sm text-gray-500">
            Ready to import {stats.validRows} test case{stats.validRows !== 1 ? 's' : ''}
          </div>
          
          <div className="flex space-x-3">
            <Button
              onClick={onCancel}
              variant="secondary"
            >
              Cancel
            </Button>
            <Button
              onClick={onProceed}
              variant="primary"
              icon={Download}
            >
              Proceed with Import
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default PreviewTable;
