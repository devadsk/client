import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { WalletContext } from '../contexts/WalletContext';
import {
  Grid, Card, CardContent, Typography,
  Button, Container, TextField, Box, Chip,
  Skeleton
} from '@mui/material';
import { ethers } from 'ethers';
import CretoABI from '../contracts/Creto.json';

const Marketplace = () => {
  const { provider, account } = useContext(WalletContext);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchDocuments = async () => {
      try {
        if (!provider) return;

        const contract = new ethers.Contract(
          process.env.REACT_APP_CONTRACT_ADDRESS,
          CretoABI.abi,
          provider
        );

        const total = await contract.totalCertificates();
        console.log('Total Certificates:', total.toString());

        const docs = [];
        for (let i = 0; i < total; i++) {
          try {
            const doc = await contract.getCertificateByIndex(i);
            console.log(`Certificate ${i}:`, doc);

            if (doc.hash) {
              const fullCert = await contract.getCertificate(doc.hash);
              console.log('Full certificate data:', fullCert);

              docs.push({
                hash: doc.hash,
                name: doc.name || "Unnamed Document",
                royalty: doc.royalty,
                owner: doc.owner,
                creator: doc.creator,
                price: fullCert.price ? ethers.formatEther(fullCert.price) : "0",
                timestamp: doc.timestamp ? new Date(Number(doc.timestamp) * 1000) : null,
                isVerified: fullCert.isVerified
              });
            }
          } catch (err) {
            console.error(`Error fetching certificate ${i}:`, err);
          }
        }

        setDocuments(docs);
      } catch (error) {
        console.error("Error fetching documents:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDocuments();
  }, [provider, account]);

  const filteredDocs = documents.filter(doc =>
    doc.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const shortenAddress = (address) => {
    if (!address) return "No Owner";
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return "Unknown Date";
    return new Date(timestamp).toLocaleDateString();
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Grid container spacing={3}>
          {[1, 2, 3].map((item) => (
            <Grid item xs={12} sm={6} md={4} key={item}>
              <Card sx={{ height: '100%' }}>
                <Skeleton variant="rectangular" height={200} />
                <CardContent>
                  <Skeleton variant="text" />
                  <Skeleton variant="text" width="60%" />
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 4 }}>
        <Typography variant="h4">Design Marketplace</Typography>
        <TextField
          label="Search designs..."
          variant="outlined"
          size="small"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </Box>

      {filteredDocs.length === 0 ? (
        <Typography variant="h6" align="center" sx={{ mt: 4 }}>
          {documents.length === 0 ? "No documents found" : "No matching documents"}
        </Typography>
      ) : (
        <Grid container spacing={3}>
          {filteredDocs.map((doc, index) => (
            <Grid item xs={12} sm={6} md={4} key={index}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                {/* PSD Preview - Using a generic icon since we can't preview PSD directly */}
                <Box sx={{
                  height: 200,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  bgcolor: '#f5f5f5'
                }}>
                  <img
                    src="/psd-icon.png"
                    alt="PSD File"
                    style={{ maxWidth: '100%', maxHeight: '100%' }}
                  />
                </Box>

                <CardContent sx={{ flexGrow: 1 }}>
                  <Typography gutterBottom variant="h6">
                    {doc.name}
                  </Typography>
                  <Box sx={{ mb: 1 }}>
                    <Typography variant="body2">
                      <strong>Owner:</strong> {shortenAddress(doc.owner)}
                    </Typography>
                    <Typography variant="body2">
                      <strong>Creator:</strong> {shortenAddress(doc.creator)}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2">
                      <strong>Price:</strong> {doc.price} MATIC
                    </Typography>
                    <Chip
                      label={`${doc.royalty}% royalty`}
                      size="small"
                      color={doc.isVerified ? "success" : "default"}
                    />
                  </Box>
                  <Typography variant="caption" color="text.secondary">
                    Uploaded: {formatDate(doc.timestamp)}
                  </Typography>
                </CardContent>
                <Button
                  component={Link}
                  to={`/document/${doc.hash}`}
                  state={{ documentData: doc }}
                  variant="contained"
                  sx={{ m: 2 }}
                >
                  View Details
                </Button>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Container>
  );
};

export default Marketplace;