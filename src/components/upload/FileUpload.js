import React, { useRef } from 'react';
import { Upload, FileSpreadsheet } from 'lucide-react';
import Button from '../common/Button';

const FileUpload = ({ onFileSelect, disabled = false }) => {
  const fileInputRef = useRef(null);

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    console.log("jknrkjgrnk",file);
    if (file) {
      onFileSelect(file);
    }
      event.target.value = null;
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <>
      <input
        id="file-upload"
        ref={fileInputRef}
        type="file"
        accept=".xlsx,.xls"
        onChange={handleFileChange}
        className="hidden"
      />
      <Button
        onClick={handleClick}
        disabled={disabled}
        variant="secondary"
        icon={Upload}
        className="whitespace-nowrap"
      >
        Upload Excel
      </Button>
    </>
  );
};

export default FileUpload;
