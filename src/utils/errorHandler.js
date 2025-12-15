export const normalizeError = (error) => {
  if (!error) return null;
  
  // Handle Ethers.js errors
  if (error.error && typeof error.error === 'object') {
    return {
      message: error.error.message || 'Blockchain error',
      details: {
        code: error.error.code,
        data: error.error.data,
        stack: error.stack
      }
    };
  }
  
  // Handle regular errors
  if (error instanceof Error) {
    return {
      message: error.message,
      details: {
        name: error.name,
        stack: error.stack
      }
    };
  }
  
  // Handle string errors
  if (typeof error === 'string') {
    return {
      message: error,
      details: null
    };
  }
  
  // Fallback for unknown error types
  return {
    message: 'An unknown error occurred',
    details: error
  };
};

export const handleContractError = (error) => {
  const normalized = normalizeError(error);
  
  if (error.code === 'ACTION_REJECTED') {
    normalized.message = 'Transaction rejected by user';
  } else if (error.code === 'INSUFFICIENT_FUNDS') {
    normalized.message = 'Insufficient MATIC for gas fees';
  } else if (error.code === -32603) {
    normalized.message = 'Network error - Please try again';
  }
  
  return normalized;
};