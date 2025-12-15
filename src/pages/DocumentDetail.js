import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import {
  Box, Typography, Button, Card, CardContent, Container,
  Grid, Divider, Chip, TextField, LinearProgress,
  Alert, Snackbar
} from '@mui/material';
import { ethers } from 'ethers';
import QRCode from 'react-qr-code';
import CretoABI from '../contracts/Creto.json';
import { WalletContext } from '../contexts/WalletContext'; // or wherever the file actually is



const DocumentDetail = () => {
  const { hash } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { provider, account, signer } = useContext(WalletContext);
  const [document, setDocument] = useState(location.state?.documentData || null);
  const [price, setPrice] = useState('0');
  const [isLoading, setIsLoading] = useState(!location.state?.documentData);
  const [isOwner, setIsOwner] = useState(false);
  const [updatingPrice, setUpdatingPrice] = useState(false);
  const [error, setError] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });

  useEffect(() => {
    const fetchDocument = async () => {
      try {
        if (!provider) {
          throw new Error("Provider not available");
        }

        const contract = new ethers.Contract(
          process.env.REACT_APP_CONTRACT_ADDRESS,
          CretoABI.abi,
          provider
        );

        const [cert, currentPrice] = await Promise.all([
          contract.getCertificate(hash),
          contract.getPrice(hash)
        ]);

        if (!cert || !cert.hash) {
          throw new Error("Document not found on blockchain");
        }

        setDocument({
          hash: cert.hash,
          name: cert.name || "Unnamed Document",
          timestamp: cert.timestamp ? new Date(Number(cert.timestamp) * 1000) : null,
          owner: cert.owner || ethers.ZeroAddress,
          creator: cert.creator || ethers.ZeroAddress,
          royalty: Number(cert.royalty || 0),
          verificationProof: cert.verificationProof || "Unverified",
          isVerified: cert.isVerified || false
        });

        setPrice(currentPrice ? ethers.formatEther(currentPrice) : "0");
        setIsOwner(account && cert.owner && account.toLowerCase() === cert.owner.toLowerCase());
      } catch (error) {
        console.error("Error fetching document:", error);
        setError(error.message || "Failed to load document");
      } finally {
        setIsLoading(false);
      }
    };

    if (!document) {
      fetchDocument();
    } else {
      setIsOwner(account && document.owner && account.toLowerCase() === document.owner.toLowerCase());
      setIsLoading(false);
    }
  }, [hash, provider, account, document]);

  const handleUpdatePrice = async () => {
    if (!price || isNaN(price)) {
      setSnackbar({ open: true, message: 'Please enter a valid price', severity: 'error' });
      return;
    }

    setUpdatingPrice(true);
    try {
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
      setSnackbar({ open: true, message: 'Price updated successfully', severity: 'success' });
    } catch (error) {
      console.error("Error updating price:", error);
      setSnackbar({
        open: true,
        message: error.reason?.replace('execution reverted: ', '') || 'Failed to update price',
        severity: 'error'
      });
    } finally {
      setUpdatingPrice(false);
    }
  };

  const shortenAddress = (address) => {
    if (!address || address === ethers.ZeroAddress) return "No Owner";
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return "Unknown Date";
    return new Date(timestamp).toLocaleString();
  };

  if (isLoading) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <LinearProgress />
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="md" sx={{ py: 4, textAlign: 'center' }}>
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
        <Button variant="contained" onClick={() => navigate('/marketplace')}>
          Back to Marketplace
        </Button>
      </Container>
    );
  }

  if (!document) {
    return (
      <Container maxWidth="md" sx={{ py: 4, textAlign: 'center' }}>
        <Typography variant="h6" gutterBottom>
          Document not found
        </Typography>
        <Button variant="contained" onClick={() => navigate('/marketplace')}>
          Back to Marketplace
        </Button>
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>

      <Card>
        <CardContent>
          <Grid container spacing={4}>
            <Grid item xs={12} md={6}>
              <Box sx={{ p: 2, border: '1px solid #eee', borderRadius: 1, textAlign: 'center' }}>
                {/* PSD Preview Placeholder */}
                <Box sx={{
                  height: 200,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  bgcolor: '#f5f5f5',
                  mb: 2
                }}>
                  <img
                    src="/psd-icon.png"
                    alt="PSD File"
                    style={{ maxWidth: '100%', maxHeight: '100%' }}
                  />
                </Box>

                <QRCode
                  value={`${window.location.origin}/document/${document.hash}`}
                  size={256}
                  style={{ width: '100%', height: 'auto' }}
                />
                <Typography variant="caption" display="block" sx={{ mt: 2 }}>
                  Scan to verify authenticity
                </Typography>
              </Box>
            </Grid>

            <Grid item xs={12} md={6}>
              <Typography variant="h4" gutterBottom>
                {document.name}
              </Typography>

              <Chip
                label={document.verificationProof}
                color={document.isVerified ? "success" : "default"}
                variant="outlined"
                sx={{ mb: 3 }}
              />

              <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">
                    Owner
                  </Typography>
                  <Typography>
                    {shortenAddress(document.owner)}
                    {isOwner && <Chip label="You" size="small" sx={{ ml: 1 }} />}
                  </Typography>
                </Grid>

                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">
                    Creator
                  </Typography>
                  <Typography>
                    {shortenAddress(document.creator)}
                  </Typography>
                </Grid>

                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">
                    Uploaded
                  </Typography>
                  <Typography>
                    {formatDate(document.timestamp)}
                  </Typography>
                </Grid>

                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">
                    Royalty
                  </Typography>
                  <Typography>
                    {document.royalty}%
                  </Typography>
                </Grid>

                <Grid item xs={12}>
                  <Typography variant="body2" color="text.secondary">
                    Current Price
                  </Typography>
                  {isOwner ? (
                    <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                      <TextField
                        size="small"
                        type="number"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        disabled={updatingPrice}
                        fullWidth
                        inputProps={{ min: 0, step: 0.01 }}
                      />
                      <Button
                        variant="contained"
                        onClick={handleUpdatePrice}
                        disabled={updatingPrice}
                        sx={{ whiteSpace: 'nowrap' }}
                      >
                        {updatingPrice ? 'Updating...' : 'Update Price'}
                      </Button>
                    </Box>
                  ) : (
                    <Typography variant="h6">
                      ₹{(parseFloat(price) * 100).toFixed(2)} INR ({price} MATIC)
                    </Typography>
                  )}
                </Grid>
              </Grid>

              <Divider sx={{ my: 3 }} />

              <Box sx={{ display: 'flex', gap: 2 }}>
                <Button
                  variant="contained"
                  fullWidth
                  href={`https://ipfs.io/ipfs/${document.hash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Download PSD
                </Button>

                <Button
                  variant="outlined"
                  fullWidth
                  onClick={() => navigate('/marketplace')}
                >
                  Back to Marketplace
                </Button>
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </Container>
  );
};

export default DocumentDetail;