import React, { useState, useEffect, useContext } from 'react';
import { useParams } from 'react-router-dom';
import { 
  Box, 
  Typography, 
  Card, 
  CardContent, 
  Button, 
  Container,
  Grid,
  Divider,
  Chip,
  TextField
} from '@mui/material';
import { WalletContext } from '../contexts/WalletContext';
import { ethers } from 'ethers';
import QRCode from 'react-qr-code';
import CretoABI from '../contracts/Creto.json';

const CertificateView = () => {
  const { hash } = useParams();
  const { provider, account, signer } = useContext(WalletContext);
  const [certificate, setCertificate] = useState(null);
  const [price, setPrice] = useState('0');
  const [isOwner, setIsOwner] = useState(false);

  useEffect(() => {
    const fetchCertificate = async () => {
      const contract = new ethers.Contract(
        process.env.REACT_APP_CONTRACT_ADDRESS,
        CretoABI.abi,
        provider
      );
      
      const [cert, currentPrice] = await Promise.all([
        contract.getCertificate(hash),
        contract.getPrice(hash)
      ]);
      
      setCertificate({
        hash: cert.hash,
        name: cert.name,
        timestamp: new Date(cert.timestamp * 1000).toLocaleString(),
        owner: cert.owner,
        creator: cert.creator,
        royalty: cert.royalty,
        verificationProof: cert.verificationProof
      });
      
      setPrice(ethers.formatEther(currentPrice));
      setIsOwner(account.toLowerCase() === cert.owner.toLowerCase());
    };

    fetchCertificate();
  }, [hash, provider, account]);

  const handleUpdatePrice = async () => {
    const contract = new ethers.Contract(
      process.env.REACT_APP_CONTRACT_ADDRESS,
      CretoABI.abi,
      signer
    );
    
    const tx = await contract.updatePrice(
      hash,
      ethers.parseEther(price)
    );
    await tx.wait();
  };

  if (!certificate) return <div>Loading...</div>;

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Card sx={{ mb: 4 }}>
        <CardContent>
          <Grid container spacing={4}>
            <Grid item xs={12} md={6}>
              <Box sx={{ p: 2, border: '1px solid #eee', borderRadius: 1 }}>
                <QRCode 
                  value={`https://ipfs.io/ipfs/${certificate.hash}`}
                  size={256}
                  style={{ width: '100%', height: 'auto' }}
                />
              </Box>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Typography variant="h4" gutterBottom>
                {certificate.name}
              </Typography>
              
              <Box sx={{ mb: 3 }}>
                <Chip 
                  label={certificate.verificationProof} 
                  color="success" 
                  variant="outlined"
                />
              </Box>
              
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">
                    Owner
                  </Typography>
                  <Typography>
                    {certificate.owner.slice(0, 6)}...{certificate.owner.slice(-4)}
                  </Typography>
                </Grid>
                
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">
                    Created
                  </Typography>
                  <Typography>
                    {certificate.timestamp}
                  </Typography>
                </Grid>
                
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">
                    Current Price
                  </Typography>
                  {isOwner ? (
                    <TextField
                      size="small"
                      type="number"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      onBlur={handleUpdatePrice}
                    />
                  ) : (
                    <Typography>{price} MATIC</Typography>
                  )}
                </Grid>
                
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">
                    Royalty
                  </Typography>
                  <Typography>
                    {certificate.royalty}%
                  </Typography>
                </Grid>
              </Grid>
              
              <Divider sx={{ my: 3 }} />
              
              <Button 
                variant="contained" 
                fullWidth
                sx={{ mt: 2 }}
                href={`https://ipfs.io/ipfs/${certificate.hash}`}
                target="_blank"
              >
                Download PSD File
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </Container>
  );
};

export default CertificateView;