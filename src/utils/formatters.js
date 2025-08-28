export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export const formatTestStatus = (status) => {
  switch (status) {
    case 'idle':
      return 'Not Run';
    case 'running':
      return 'Executing';
    case 'queued':
      return 'Queued';
    case 'pass':
      return 'Passed';
    case 'fail':
      return 'Failed';
    default:
      return 'Unknown';
  }
};

export const getStatusColor = (status) => {
  switch (status) {
    case 'idle':
      return 'gray';
    case 'running':
      return 'blue';
    case 'queued':
      return 'yellow';
    case 'pass':
      return 'green';
    case 'fail':
      return 'red';
    default:
      return 'gray';
  }
};