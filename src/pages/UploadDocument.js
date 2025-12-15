import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { WalletContext } from '../contexts/WalletContext';
import {
  Box,
  TextField,
  Button,
  Typography,
  CircularProgress,
  Card,
  LinearProgress,
  Fade,
  Snackbar,
  Alert,
  Collapse,
  IconButton
} from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import CloseIcon from '@mui/icons-material/Close';
import { uploadToIPFS } from '../utils/ipfs';
import { ethers } from 'ethers';
import CretoABI from '../contracts/Creto.json';

const UploadDocument = () => {
  const { signer, chainId, account, provider, connectWallet } = useContext(WalletContext);
  const [file, setFile] = useState(null);
  const [name, setName] = useState('');
  const [royalty, setRoyalty] = useState(10);
  const [price, setPrice] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isWalletConnecting, setIsWalletConnecting] = useState(false);
  const navigate = useNavigate();
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });

  const verifyFile = (file) => {
    if (!file) throw new Error('No file selected');
    return `VERIFIED:${file.name}`;
  };

  const convertINRtoMATIC = (inr) => {
    const rate = 1 / 100; // 1 MATIC = ₹100
    return inr * rate;
  };

  const handleFileSelect = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile && (selectedFile.type === 'image/vnd.adobe.photoshop' || selectedFile.name.endsWith('.psd'))) {
      setFile(selectedFile);
      setError(null);
    } else {
      setFile(null);
      setSnackbar({ 
        open: true, 
        message: 'Please select a valid PSD file.', 
        severity: 'error' 
      });
    }
  };

  const handleConnectWallet = async () => {
    setIsWalletConnecting(true);
    setError(null);
    try {
      const connected = await connectWallet();
      if (!connected) {
        setError('Failed to connect wallet. Please try again.');
      }
    } catch (err) {
      setError('Wallet connection failed. Please ensure MetaMask is installed and unlocked.');
      console.error('Wallet connection failed:', err);
    } finally {
      setIsWalletConnecting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setUploadProgress(0);

    // Validate inputs
    if (!file || !name.trim() || parseFloat(price) <= 0 || parseInt(royalty) < 0 || parseInt(royalty) > 100) {
      setError('Please fill all fields correctly and ensure royalty is between 0 and 100');
      return;
    }

    if (!signer || !account) {
      setError('Wallet not connected. Please connect your wallet (e.g., MetaMask).');
      return;
    }

    setIsLoading(true);

    try {
      // Check network
      if (chainId !== 80002) {
        throw new Error('Please connect to Polygon Amoy (ChainID: 80002)');
      }

      // Upload to IPFS first
      const verificationProof = verifyFile(file);
      const ipfsHash = await uploadToIPFS(file, (percent) => {
        setUploadProgress(percent);
      });
      console.log('IPFS Hash:', ipfsHash);

      // Initialize contract
      const contract = new ethers.Contract(
        process.env.REACT_APP_CONTRACT_ADDRESS,
        CretoABI.abi,
        signer
      );

      // Check if certificate exists
      const existingCert = await contract.getCertificate(ipfsHash);
      if (existingCert && existingCert.hash !== "") {
        setSnackbar({
          open: true,
          message: 'This document already exists in the system.',
          severity: 'warning'
        });
        return; // Don't navigate, just show warning
      }

      // Check balance
      const balance = await provider.getBalance(account);
      const balanceInMatic = ethers.formatEther(balance);
      if (parseFloat(balanceInMatic) < 0.1) {
        throw new Error('Insufficient MATIC for gas fees. Please add funds to your wallet.');
      }

      // Prepare transaction
      const priceInMatic = convertINRtoMATIC(parseFloat(price));
      const priceInWei = ethers.parseEther(priceInMatic.toString());
      const royaltyPercent = parseInt(royalty);

      // Send transaction
      const tx = await contract.issueCertificate(
        ipfsHash,
        name,
        royaltyPercent,
        verificationProof,
        priceInWei,
        { gasLimit: 5000000 } // Increased gas limit
      );

      // Wait for confirmation
      const receipt = await tx.wait();
      if (receipt.status !== 1) {
        throw new Error('Transaction failed on-chain');
      }

      // Success
      setSnackbar({ 
        open: true, 
        message: 'Document uploaded successfully!', 
        severity: 'success' 
      });
      
      // Navigate to certificate page
      navigate(`/certificate/${ipfsHash}`, {
        state: {
          certificateData: {
            ipfsHash,
            name,
            txHash: tx.hash,
            timestamp: Date.now(),
            creatorAddress: account,
            ownerAddress: account,
            royalty: royaltyPercent,
            priceINR: price,
            priceWei: priceInWei.toString(),
          },
        },
      });

    } catch (err) {
      console.error('Upload failed:', err);
      
      let errorMessage = 'Transaction failed. See console for details.';
      if (err.reason) {
        errorMessage = err.reason.replace('execution reverted: ', '');
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
      setSnackbar({
        open: true,
        message: errorMessage,
        severity: 'error'
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card
      sx={{
        maxWidth: 600,
        mx: 'auto',
        my: 6,
        p: 4,
        borderRadius: '20px',
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.15)',
        background: 'linear-gradient(145deg, #ffffff, #f0f4f8)',
      }}
    >
      <Typography
        variant="h4"
        sx={{
          fontWeight: 700,
          textAlign: 'center',
          mb: 4,
          background: 'linear-gradient(90deg, #FF4081, #00BCD4)',
          WebkitBackgroundClip: 'text',
          color: 'transparent',
        }}
      >
        Upload Your Document
      </Typography>

      {/* Error display */}
      <Collapse in={!!error}>
        <Alert 
          severity="error"
          action={
            <IconButton
              aria-label="close"
              color="inherit"
              size="small"
              onClick={() => setError(null)}
            >
              <CloseIcon fontSize="inherit" />
            </IconButton>
          }
          sx={{ mb: 2 }}
        >
          {error}
        </Alert>
      </Collapse>

      <Box component="form" onSubmit={handleSubmit}>
        {/* File upload section */}
        <Box
          sx={{
            textAlign: 'center',
            mb: 3,
            p: 3,
            background: 'rgba(255, 255, 255, 0.9)',
            borderRadius: '12px',
            border: '2px dashed #00BCD4',
            transition: 'all 0.3s ease',
            '&:hover': {
              borderColor: '#FF4081',
            },
          }}
        >
          <CloudUploadIcon sx={{ fontSize: 40, color: '#00BCD4', mb: 1 }} />
          <Typography variant="body1" color="textSecondary" sx={{ mb: 2 }}>
            Drag and drop or click the button to select a PSD file
          </Typography>
          <Button
            variant="outlined"
            component="label"
            sx={{
              textTransform: 'none',
              borderColor: '#00BCD4',
              color: '#00BCD4',
              '&:hover': { borderColor: '#FF4081', color: '#FF4081' },
            }}
          >
            Select File
            <input
              type="file"
              accept=".psd,image/vnd.adobe.photoshop"
              onChange={handleFileSelect}
              hidden
            />
          </Button>
          {file && (
            <Typography variant="body2" sx={{ mt: 2, color: '#424242' }}>
              Selected file: {file.name}
            </Typography>
          )}
        </Box>

        {/* Upload progress */}
        <Fade in={uploadProgress > 0}>
          <Box sx={{ mb: 3, px: 2 }}>
            <Typography
              variant="body2"
              sx={{
                fontWeight: 500,
                color: '#424242',
                mb: 1,
                display: 'flex',
                justifyContent: 'space-between',
              }}
            >
              <span>Uploading to IPFS</span>
              <span>{uploadProgress}%</span>
            </Typography>
            <LinearProgress
              variant="determinate"
              value={uploadProgress}
              sx={{
                height: 8,
                borderRadius: 4,
                backgroundColor: '#e0e0e0',
                '& .MuiLinearProgress-bar': {
                  background: 'linear-gradient(90deg, #FF4081, #00BCD4)',
                },
              }}
            />
          </Box>
        </Fade>

        {/* Form fields */}
        <TextField
          label="Document Name"
          fullWidth
          margin="normal"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          variant="outlined"
          sx={{
            '& .MuiOutlinedInput-root': {
              borderRadius: '12px',
              '&:hover fieldset': { borderColor: '#00BCD4' },
              '&.Mui-focused fieldset': { borderColor: '#FF4081' },
            },
          }}
        />

        <TextField
          label="Price (in ₹ INR)"
          type="number"
          fullWidth
          margin="normal"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          inputProps={{ step: '1', min: '0' }}
          required
          variant="outlined"
          sx={{
            '& .MuiOutlinedInput-root': {
              borderRadius: '12px',
              '&:hover fieldset': { borderColor: '#00BCD4' },
              '&.Mui-focused fieldset': { borderColor: '#FF4081' },
            },
          }}
        />

        <TextField
          label="Royalty Percentage"
          type="number"
          fullWidth
          margin="normal"
          value={royalty}
          onChange={(e) => {
            const value = parseInt(e.target.value);
            if (value >= 0 && value <= 100) {
              setRoyalty(value);
            }
          }}
          inputProps={{ min: 0, max: 100 }}
          required
          variant="outlined"
          sx={{
            '& .MuiOutlinedInput-root': {
              borderRadius: '12px',
              '&:hover fieldset': { borderColor: '#00BCD4' },
              '&.Mui-focused fieldset': { borderColor: '#FF4081' },
            },
          }}
        />

        {!account && (
          <Button
            variant="contained"
            fullWidth
            sx={{
              mt: 2,
              py: 1.5,
              borderRadius: '12px',
              background: 'linear-gradient(90deg, #FF4081, #00BCD4)',
              textTransform: 'none',
              fontWeight: 600,
              '&:hover': {
                background: 'linear-gradient(90deg, #e03571, #00a5b9)',
              },
            }}
            onClick={handleConnectWallet}
            disabled={isWalletConnecting}
          >
            {isWalletConnecting ? <CircularProgress size={24} color="inherit" /> : 'Connect Wallet'}
          </Button>
        )}

        <Button
          type="submit"
          variant="contained"
          fullWidth
          sx={{
            mt: 2,
            py: 1.5,
            borderRadius: '12px',
            background: 'linear-gradient(90deg, #FF4081, #00BCD4)',
            textTransform: 'none',
            fontWeight: 600,
            '&:hover': {
              background: 'linear-gradient(90deg, #e03571, #00a5b9)',
            },
          }}
          disabled={isLoading || !account}
        >
          {isLoading ? <CircularProgress size={24} color="inherit" /> : 'Upload Document'}
        </Button>
      </Box>

      {/* Snackbar for notifications */}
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
    </Card>
  );
};

export default UploadDocument;