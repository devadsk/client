import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Box, Typography, Button, Card, CircularProgress } from '@mui/material';
import { QRCodeSVG } from 'qrcode.react';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { ethers } from 'ethers';
import CretoABI from '../contracts/Creto.json';

const Certificate = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [certificateData, setCertificateData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCertificateData = async () => {
      try {
        // Check for immediate certificate data (optimistic UI)
        if (location.state?.certificateData) {
          setCertificateData(location.state.certificateData);
          setLoading(false);
          return;
        }

        // If no location state, check URL params
        const ipfsHash = location.pathname.split('/').pop();
        if (!ipfsHash) {
          throw new Error("No certificate ID provided");
        }

        // Connect to contract
        if (!window.ethereum) {
          throw new Error("Ethereum provider not found");
        }

        const provider = new ethers.BrowserProvider(window.ethereum);
        const contract = new ethers.Contract(
          process.env.REACT_APP_CONTRACT_ADDRESS,
          CretoABI.abi,
          await provider.getSigner()
        );

        // Fetch from blockchain
        const cert = await contract.getCertificate(ipfsHash);
        const price = await contract.getPrice(ipfsHash);

        if (!cert || cert.hash === "") {
          throw new Error("Certificate not found on blockchain");
        }

        // Format data
        setCertificateData({
          ipfsHash: cert.hash || "",
          name: cert.name || "Unnamed Document",
          txHash: cert.transactionHash || "",
          timestamp: Number(cert.timestamp || 0) * 1000,
          creatorAddress: cert.creator || "",
          ownerAddress: cert.owner || "",
          royalty: Number(cert.royalty || 0),
          priceINR: location.state?.certificateData?.priceINR || "N/A",
          priceWei: ethers.formatUnits(price || 0, 0)
        });
      } catch (err) {
        console.error("Failed to fetch certificate:", err);
        setError(err.message || "Failed to load certificate data");
      } finally {
        setLoading(false);
      }
    };

    fetchCertificateData();
  }, [location, navigate]);

  const downloadPDF = () => {
    if (!certificateData) return;
    
    const input = document.getElementById('certificate-container');
    if (!input) return;

    html2canvas(input, { 
      scale: 2,
      logging: false,
      useCORS: true
    }).then(canvas => {
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('landscape', 'mm', 'a4');
      const imgWidth = 280;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      pdf.addImage(imgData, 'PNG', 10, 10, imgWidth, imgHeight);
      pdf.save(`CRETO_Certificate_${certificateData.ipfsHash.substring(0, 8)}.pdf`);
    });
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ p: 4, textAlign: 'center' }}>
        <Typography color="error">Error: {error}</Typography>
        <Button onClick={() => navigate('/')} sx={{ mt: 2 }}>
          Go Back
        </Button>
      </Box>
    );
  }

  if (!certificateData) {
    return (
      <Box sx={{ p: 4, textAlign: 'center' }}>
        <Typography>No certificate data available</Typography>
        <Button onClick={() => navigate('/')} sx={{ mt: 2 }}>
          Go Back
        </Button>
      </Box>
    );
  }

  const shortenString = (str = "", start = 6, end = 4) => {
    if (!str || str.length <= start + end) return str;
    return `${str.substring(0, start)}...${str.substring(str.length - end)}`;
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', p: 4 }}>
      <Card 
        id="certificate-container"
        sx={{ 
          width: '800px', 
          p: 4,
          background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
          border: '2px solid #3f51b5',
          boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
        }}
      >
        {/* Header */}
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#3f51b5' }}>
            CRETO MARKETPLACE
          </Typography>
          <Typography variant="h5" sx={{ mt: 1, textDecoration: 'underline' }}>
            CERTIFICATE OF OWNERSHIP
          </Typography>
        </Box>

        {/* Awarded To */}
        <Box sx={{ textAlign: 'center', mb: 6 }}>
          <Typography variant="body1" sx={{ fontSize: '1.2rem' }}>
            Awarded to
          </Typography>
          <Typography variant="h6" sx={{ fontWeight: 'bold', mt: 1 }}>
            {shortenString(certificateData.ownerAddress)}
          </Typography>
        </Box>

        {/* Created By */}
        <Box sx={{ textAlign: 'center', mb: 6 }}>
          <Typography variant="body1" sx={{ fontSize: '1.2rem' }}>
            For the purchase of a digital asset created by
          </Typography>
          <Typography variant="h6" sx={{ fontWeight: 'bold', mt: 1 }}>
            {shortenString(certificateData.creatorAddress)}
          </Typography>
        </Box>

        {/* Certificate Details */}
        <Box sx={{ 
          background: 'rgba(255,255,255,0.8)', 
          p: 3, 
          borderRadius: '8px',
          mb: 4
        }}>
          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
            <Typography><strong>Certificate ID:</strong> {certificateData.ipfsHash.substring(0, 16)}</Typography>
            <Typography><strong>Asset Name:</strong> {certificateData.name}</Typography>
            <Typography><strong>Asset Hash:</strong> {certificateData.ipfsHash}</Typography>
            <Typography><strong>Royalty:</strong> {certificateData.royalty}%</Typography>
            <Typography><strong>Price:</strong> ₹{certificateData.priceINR || "N/A"}</Typography>
            <Typography><strong>Timestamp:</strong> {new Date(certificateData.timestamp).toLocaleString()}</Typography>
          </Box>
          {certificateData.txHash && (
            <Typography sx={{ mt: 2, wordBreak: 'break-all' }}>
              <strong>Transaction Hash:</strong> {certificateData.txHash}
            </Typography>
          )}
        </Box>

        {/* Footer */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 6 }}>
          <Box>
            <Typography variant="body2">Issued by: CRETO Marketplace</Typography>
            <Box sx={{ mt: 3, borderTop: '1px solid #000', width: '200px', pt: 1 }}>
              <Typography variant="body2">Authorized Signatory, CRETO</Typography>
            </Box>
          </Box>
          {certificateData.txHash && (
            <QRCodeSVG 
              value={`https://amoy.polygonscan.com/tx/${certificateData.txHash}`}
              size={100}
              level="H"
            />
          )}
        </Box>
      </Card>

      <Button 
        variant="contained" 
        sx={{ mt: 4, px: 4, py: 2 }}
        onClick={downloadPDF}
        disabled={!certificateData}
      >
        Download Certificate (PDF)
      </Button>
    </Box>
  );
};

export default Certificate;