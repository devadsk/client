import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { WalletContext } from '../contexts/WalletContext';
import {
  Container, Card, CardContent, Typography,
  Button, Grid, Box, Chip, TextField,
  LinearProgress, Snackbar, Alert, Divider
} from '@mui/material';
import { ethers } from 'ethers';
import CretoABI from '../contracts/Creto.json';
import QRCode from 'react-qr-code';

const Portfolio = () => {
  const { provider, account, signer } = useContext(WalletContext);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingPrices, setUpdatingPrices] = useState({});
  const [newPrices, setNewPrices] = useState({});
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });

  useEffect(() => {
    const fetchOwnedDocuments = async () => {
      try {
        const contract = new ethers.Contract(
          process.env.REACT_APP_CONTRACT_ADDRESS,
          CretoABI.abi,
          provider
        );

        const totalCerts = await contract.totalCertificates();
        console.log('Total Certificates in Portfolio:', totalCerts.toString());
        const allDocs = [];

        for (let i = 0; i < totalCerts; i++) {
          const hash = await contract.allCertificateHashes(i);
          const doc = await contract.getCertificate(hash);
          console.log(`Certificate ${i} - Hash: ${hash}, Owner: ${doc.owner}`);

          if (doc.owner.toLowerCase() === account.toLowerCase()) {
            console.log('Found owned certificate:', doc);
            allDocs.push({
              hash: doc.hash,
              name: doc.name,
              price: ethers.formatEther(doc.price), // Fixed: ethers.formatEther
              royalty: doc.royalty,
              creator: doc.creator,
              timestamp: doc.timestamp ? new Date(doc.timestamp * 1000).toLocaleString() : "Unknown Date",
              verificationProof: doc.verificationProof
            });
          }
        }

        setDocuments(allDocs);
      } catch (error) {
        console.error("Error fetching documents:", error);
        setSnackbar({ open: true, message: 'Failed to load portfolio', severity: 'error' });
      } finally {
        setLoading(false);
      }
    };

    if (account) {
      console.log('Account in Portfolio:', account);
      fetchOwnedDocuments();
    }
  }, [provider, account]);

  const handlePriceUpdate = async (hash) => {
    if (!newPrices[hash] || isNaN(newPrices[hash])) return;
    
    setUpdatingPrices(prev => ({ ...prev, [hash]: true }));
    
    try {
      const contract = new ethers.Contract(
        process.env.REACT_APP_CONTRACT_ADDRESS,
        CretoABI.abi,
        signer
      );
      
      const tx = await contract.updatePrice(
        hash,
        ethers.parseEther(newPrices[hash].toString()) // Fixed: ethers.parseEther
      );
      await tx.wait();
      
      setDocuments(docs => docs.map(doc => 
        doc.hash === hash ? { ...doc, price: newPrices[hash] } : doc
      ));
      
      setSnackbar({ open: true, message: 'Price updated successfully!', severity: 'success' });
    } catch (error) {
      console.error("Error updating price:", error);
      setSnackbar({ open: true, message: 'Failed to update price', severity: 'error' });
    } finally {
      setUpdatingPrices(prev => ({ ...prev, [hash]: false }));
    }
  };

  const handlePriceChange = (hash, value) => {
    setNewPrices(prev => ({ ...prev, [hash]: value }));
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <LinearProgress />
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" gutterBottom>My Portfolio</Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        View and manage all documents you currently own
      </Typography>

      {documents.length === 0 ? (
        <Card sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="body1">
            You don't own any documents yet. Upload your first document to get started!
          </Typography>
        </Card>
      ) : (
        <Grid container spacing={3}>
          {documents.map((doc) => (
            <Grid item xs={12} key={doc.hash}>
              <Card>
                <CardContent>
                  <Grid container spacing={3}>
                    <Grid item xs={12} md={3}>
                      <Box sx={{ 
                        p: 2, 
                        border: '1px solid #eee', 
                        borderRadius: 1, 
                        textAlign: 'center',
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center'
                      }}>
                        <QRCode 
                          value={`${window.location.origin}/document/${doc.hash}`}
                          size={128}
                          style={{ width: '100%', height: 'auto' }}
                        />
                        <Typography variant="caption" display="block" sx={{ mt: 2 }}>
                          Document ID: {doc.hash.substring(0, 8)}...
                        </Typography>
                      </Box>
                    </Grid>
                    
                    <Grid item xs={12} md={6}>
                      <Typography variant="h6" gutterBottom>
                        {doc.name}
                      </Typography>
                      
                      <Chip 
                        label={doc.verificationProof} 
                        color="success" 
                        variant="outlined"
                        size="small"
                        sx={{ mb: 2 }}
                      />
                      
                      <Box sx={{ mb: 2 }}>
                        <Typography variant="body2" color="text.secondary">
                          Created: {doc.timestamp}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Original Creator: {doc.creator.substring(0, 6)}...{doc.creator.substring(38)}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Royalty: {doc.royalty}% on each sale
                        </Typography>
                      </Box>
                      
                      <Button 
                        variant="outlined" 
                        href={`https://ipfs.io/ipfs/${doc.hash}`}
                        target="_blank"
                        sx={{ mr: 2 }}
                      >
                        Download
                      </Button>
                      <Button 
                        variant="outlined"
                        href={`${window.location.origin}/document/${doc.hash}`}
                        target="_blank"
                      >
                        View Public Page
                      </Button>
                    </Grid>
                    
                    <Grid item xs={12} md={3}>
                      <Box sx={{ 
                        p: 2, 
                        bgcolor: '#f5f5f5', 
                        borderRadius: 1,
                        height: '100%'
                      }}>
                        <Typography variant="subtitle2" gutterBottom>
                          Current Price
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                          <TextField
                            size="small"
                            type="number"
                            value={newPrices[doc.hash] || doc.price}
                            onChange={(e) => handlePriceChange(doc.hash, e.target.value)}
                            disabled={updatingPrices[doc.hash]}
                            sx={{ flexGrow: 1 }}
                          />
                          <Typography variant="body2" sx={{ ml: 1 }}>
                            ETH
                          </Typography>
                        </Box>
                        <Button
                          variant="contained"
                          fullWidth
                          onClick={() => handlePriceUpdate(doc.hash)}
                          disabled={updatingPrices[doc.hash]}
                        >
                          {updatingPrices[doc.hash] ? 'Updating...' : 'Update Price'}
                        </Button>
                        
                        <Divider sx={{ my: 2 }} />
                        
                        <Typography variant="body2" sx={{ mb: 1 }}>
                          <strong>Earnings Potential:</strong>
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          If sold at current price:
                        </Typography>
                        <Typography variant="body2">
                          You earn: {(parseFloat(newPrices[doc.hash] || doc.price) * 0.95).toFixed(6)} ETH
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Creator earns: {(parseFloat(newPrices[doc.hash] || doc.price) * (doc.royalty/100)).toFixed(6)} ETH
                        </Typography>
                      </Box>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert severity={snackbar.severity}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default Portfolio;