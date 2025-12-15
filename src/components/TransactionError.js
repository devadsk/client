import { Alert, Collapse, Typography, IconButton } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { useState } from 'react';

const TransactionError = ({ error, onClose }) => {
  const [expanded, setExpanded] = useState(false);

  if (!error) return null;

  // Safely extract error message and details
  const errorMessage = error.message || 'An unknown error occurred';
  const errorDetails = typeof error === 'object' 
    ? JSON.stringify(error, Object.getOwnPropertyNames(error), 2)
    : String(error);

  return (
    <Collapse in={!!error}>
      <Alert
        severity="error"
        action={
          <>
            <IconButton
              size="small"
              onClick={() => setExpanded(!expanded)}
              sx={{ mr: 1 }}
            >
              <Typography variant="caption">
                {expanded ? 'Less' : 'Details'}
              </Typography>
            </IconButton>
            <IconButton
              size="small"
              onClick={onClose}
            >
              <CloseIcon fontSize="inherit" />
            </IconButton>
          </>
        }
        sx={{ mb: 2 }}
      >
        {errorMessage}
        <Collapse in={expanded}>
          <Typography variant="caption" component="pre" sx={{ 
            mt: 1,
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word',
            fontSize: '0.7rem'
          }}>
            {errorDetails}
          </Typography>
        </Collapse>
      </Alert>
    </Collapse>
  );
};

export default TransactionError;