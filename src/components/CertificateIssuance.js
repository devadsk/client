import React, { useState, useContext } from 'react';
import { WalletContext } from '../contexts/WalletContext';
import { useNavigate } from 'react-router-dom';
import { 
  Box, 
  Typography, 
  Button, 
  TextField, 
  Card, 
  CardContent,
  Divider,
  CircularProgress
} from '@mui/material';
import { uploadToIPFS } from '../utils/ipfs';
import CretoABI from '../contracts/Creto.json';

const CertificateIssuance = ({ verifiedFile }) => {
  const { signer, account } = useContext(WalletContext);
  const [certificate, setCertificate] = useState({
    name: '',
    royalty: 10
  });
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const issueCertificate = async () => {
    setIsLoading(true);
    try {
      // 1. Upload to IPFS
      const ipfsHash = await uploadToIPFS(verifiedFile);
      
      // 2. Issue blockchain certificate (without price)
      const contract = new ethers.Contract(
        process.env.REACT_APP_CONTRACT_ADDRESS,
        CretoABI.abi,
        signer
      );
      
      const tx = await contract.issueCertificate(
        ipfsHash,
        certificate.name,
        certificate.royalty,
        "PSD_VERIFIED"
      );
      
      await tx.wait();
      navigate(`/certificate/${ipfsHash}`);
    } catch (error) {
      console.error('Error issuing certificate:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card sx={{ maxWidth: 600, mx: 'auto', my: 4, p: 3 }}>
      <Typography variant="h5" gutterBottom>Create Certificate</Typography>
      <Divider sx={{ my: 2 }} />
      
      <Box component="form">
        <TextField
          label="Document Name"
          fullWidth
          margin="normal"
          value={certificate.name}
          onChange={(e) => setCertificate({...certificate, name: e.target.value})}
        />
        
        <TextField
          label="Royalty Percentage"
          type="number"
          fullWidth
          margin="normal"
          value={certificate.royalty}
          onChange={(e) => setCertificate({...certificate, royalty: e.target.value})}
          inputProps={{ min: "0", max: "100" }}
        />
        
        <Button
          variant="contained"
          fullWidth
          size="large"
          sx={{ mt: 3 }}
          onClick={issueCertificate}
          disabled={isLoading}
        >
          {isLoading ? <CircularProgress size={24} /> : 'Issue Certificate'}
        </Button>
      </Box>
    </Card>
  );
};

export default CertificateIssuance;