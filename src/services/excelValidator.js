import * as XLSX from 'xlsx';

const MAX_FILE_SIZE_MB = parseInt(process.env.REACT_APP_MAX_FILE_SIZE_MB) || 5;
const MAX_ROWS = parseInt(process.env.REACT_APP_MAX_ROWS) || 10000;

export const validateExcelFile = async (file) => {
  const errors = [];
  
  try {
    // Check file size
    const fileSizeMB = file.size / (1024 * 1024);
    if (fileSizeMB > MAX_FILE_SIZE_MB) {
      errors.push({
        row: 'File',
        column: 'Size',
        issue: `File size (${fileSizeMB.toFixed(2)}MB) exceeds limit of ${MAX_FILE_SIZE_MB}MB`
      });
    }

    // Check file type
    const validExtensions = ['.xlsx', '.xls'];
    const fileExtension = file.name.toLowerCase().slice(file.name.lastIndexOf('.'));
    if (!validExtensions.includes(fileExtension)) {
      errors.push({
        row: 'File',
        column: 'Type',
        issue: 'File must be an Excel file (.xlsx or .xls)'
      });
    }

    if (errors.length > 0) {
      return { isValid: false, errors };
    }

    // Read and parse the file
    const arrayBuffer = await file.arrayBuffer();
    const workbook = XLSX.read(arrayBuffer, { type: 'array' });
    
    if (!workbook.SheetNames.length) {
      errors.push({
        row: 'File',
        column: 'Content',
        issue: 'Excel file contains no worksheets'
      });
      return { isValid: false, errors };
    }

    const worksheet = workbook.Sheets[workbook.SheetNames[0]];
    const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
    
    if (jsonData.length === 0) {
      errors.push({
        row: 'File',
        column: 'Content',
        issue: 'Excel file is empty'
      });
      return { isValid: false, errors };
    }

    // Check row count
    if (jsonData.length > MAX_ROWS) {
      errors.push({
        row: 'File',
        column: 'Rows',
        issue: `File has ${jsonData.length} rows, exceeds limit of ${MAX_ROWS}`
      });
      return { isValid: false, errors };
    }

    // Validate headers
    const headers = jsonData[0];
    if (!headers || headers.length === 0) {
      errors.push({
        row: 1,
        column: 'Headers',
        issue: 'First row must contain headers'
      });
      return { isValid: false, errors };
    }

    // Check for exactly 2 columns
    if (headers.length !== 2) {
      errors.push({
        row: 1,
        column: 'Headers',
        issue: `Expected exactly 2 columns, found ${headers.length}`
      });
      return { isValid: false, errors };
    }

    // Normalize headers (trim and lowercase for comparison)
    const normalizeHeader = (header) => 
      (header || '').toString().trim().toLowerCase();

    const normalizedHeaders = headers.map(normalizeHeader);
    const requiredHeaders = ['test case', 'expected result'];
    
    if (!requiredHeaders.every(required => 
      normalizedHeaders.includes(required)
    )) {
      errors.push({
        row: 1,
        column: 'Headers',
        issue: `Headers must be "Test case" and "Expected Result" (case-insensitive). Found: ${headers.join(', ')}`
      });
      return { isValid: false, errors };
    }

    // Process data rows
    const processedData = [];
    const dataRows = jsonData.slice(1);

    for (let i = 0; i < dataRows.length; i++) {
      const rowIndex = i + 2; // +2 because we skipped header and array is 0-indexed
      const row = dataRows[i];
      
      // Ensure row has exactly 2 columns
      if (!row || row.length < 2) {
        errors.push({
          row: rowIndex,
          column: 'Data',
          issue: 'Row must have exactly 2 columns'
        });
        continue;
      }

      // Trim and validate cell values
      const testCase = (row[0] || '').toString().trim();
      const expectedResult = (row[1] || '').toString().trim();

      if (!testCase) {
        errors.push({
          row: rowIndex,
          column: 'Test case',
          issue: 'Test case cannot be empty'
        });
      }

      if (!expectedResult) {
        errors.push({
          row: rowIndex,
          column: 'Expected Result',
          issue: 'Expected Result cannot be empty'
        });
      }

      // Only add valid rows
      if (testCase && expectedResult) {
        processedData.push({
          id: `test_${i + 1}`,
          testCase: testCase.replace(/\s+/g, ' '), // Collapse whitespace
          expectedResult: expectedResult.replace(/\s+/g, ' '),
          status: 'idle'
        });
      }
    }

    // Check if we have any valid data
    if (processedData.length === 0 && errors.length === 0) {
      errors.push({
        row: 'Data',
        column: 'Content',
        issue: 'No valid test cases found in file'
      });
    }

    return {
      isValid: errors.length === 0,
      errors,
      data: processedData,
      stats: {
        totalRows: dataRows.length,
        validRows: processedData.length,
        errorRows: errors.filter(e => e.row !== 'File').length
      }
    };

  } catch (error) {
    console.error('Excel validation error:', error);
    return {
      isValid: false,
      errors: [{
        row: 'File',
        column: 'Processing',
        issue: 'Failed to read Excel file. Please ensure it is not corrupted.'
      }]
    };
  }
};