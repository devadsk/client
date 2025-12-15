import React from 'react';
import { useLocation } from 'react-router-dom';
import { Box, Typography, Button, Card } from '@mui/material';
import { QRCodeSVG } from 'qrcode.react';
import { ethers } from 'ethers';

const CertificateGenerator = () => {
  const location = useLocation();
  const { certificateData } = location.state || {};
  
  if (!certificateData) {
    return <Typography>No certificate data found</Typography>;
  }

  const downloadCertificate = () => {
    // Implement PDF generation and download
    console.log("Generating PDF certificate...");
  };

  return (
    <Card sx={{ maxWidth: 800, mx: 'auto', my: 4, p: 4 }}>
      <Typography variant="h4" gutterBottom align="center">
        Document Certification
      </Typography>
      
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 4 }}>
        <Box>
          <Typography><strong>Document Name:</strong> {certificateData.name}</Typography>
          <Typography><strong>IPFS Hash:</strong> {certificateData.ipfsHash}</Typography>
          <Typography><strong>Transaction Hash:</strong> {certificateData.txHash}</Typography>
          <Typography><strong>Timestamp:</strong> {new Date(certificateData.timestamp).toLocaleString()}</Typography>
        </Box>
        
        <QRCodeSVG 
          value={`https://ipfs.io/ipfs/${certificateData.ipfsHash}`}
          size={128}
        />
      </Box>
      
      <Box sx={{ borderTop: '1px solid #eee', pt: 2 }}>
        <Typography variant="body2" color="text.secondary">
          This document has been certified on the blockchain. The IPFS hash above serves as
          cryptographic proof of the document's authenticity and timestamp.
        </Typography>
      </Box>
      
      <Button 
        variant="contained" 
        fullWidth 
        sx={{ mt: 3 }}
        onClick={downloadCertificate}
      >
        Download Certificate
      </Button>
    </Card>
  );
};

export default CertificateGenerator;