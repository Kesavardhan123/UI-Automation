import React from 'react';
import { AlertTriangle, Upload, X } from 'lucide-react';
import Modal from '../common/Modal';
import Button from '../common/Button';

const ValidationModal = ({ errors = [], onReUpload, onCancel }) => {
  const fileErrors = errors.filter(error => 
    error.row === 'File' || error.column === 'Headers' || error.column === 'Processing'
  );
  
  const rowErrors = errors.filter(error => 
    error.row !== 'File' && error.column !== 'Headers' && error.column !== 'Processing'
  );

  return (
    <Modal
      isOpen={true}
      onClose={onCancel}
      title="Excel Validation Failed"
      size="lg"
      closeOnOverlay={false}
    >
      <div className="space-y-6">
        {/* Main Message */}
        <div className="flex items-start space-x-3">
          <div className="flex-shrink-0">
            <AlertTriangle className="w-6 h-6 text-red-500" />
          </div>
          <div className="flex-1">
            <h4 className="text-lg font-medium text-gray-900 mb-2">
              The uploaded Excel is not in the correct format.
            </h4>
            <p className="text-gray-600">
              Please re-upload a file with exactly two columns: <strong>'Test case'</strong> and <strong>'Expected Result'</strong>.
            </p>
          </div>
        </div>

        {/* File-level Errors */}
        {fileErrors.length > 0 && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <h5 className="font-medium text-red-800 mb-2">File Issues:</h5>
            <ul className="space-y-1">
              {fileErrors.map((error, index) => (
                <li key={index} className="text-sm text-red-700">
                  <strong>{error.column}:</strong> {error.issue}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Row-level Errors */}
        {rowErrors.length > 0 && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <h5 className="font-medium text-yellow-800 mb-3">
              Row-specific Issues ({rowErrors.length} found):
            </h5>
            <div className="max-h-60 overflow-y-auto">
              <div className="grid grid-cols-3 gap-3 text-xs font-medium text-yellow-800 border-b border-yellow-200 pb-2 mb-2">
                <div>Row</div>
                <div>Column</div>
                <div>Issue</div>
              </div>
              {rowErrors.map((error, index) => (
                <div key={index} className="grid grid-cols-3 gap-3 text-sm text-yellow-700 py-1 border-b border-yellow-100 last:border-b-0">
                  <div className="font-medium">{error.row}</div>
                  <div>{error.column}</div>
                  <div>{error.issue}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
          <Button
            onClick={onCancel}
            variant="secondary"
            icon={X}
          >
            Cancel
          </Button>
          <Button
            onClick={onReUpload}
            variant="primary"
            icon={Upload}
          >
            Re-upload
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default ValidationModal;
