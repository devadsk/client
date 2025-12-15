import { useState, useEffect, useContext } from 'react';
import { WalletContext } from '../contexts/WalletContext';
import {
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Container,
  CircularProgress
} from '@mui/material';
import { ethers } from 'ethers';
import CretoABI from '../contracts/Creto.json';

const RoyaltyDashboard = () => {
  const { account, provider } = useContext(WalletContext);
  const [royalties, setRoyalties] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [totalRoyalties, setTotalRoyalties] = useState(0);

  const CONTRACT_ADDRESS = process.env.REACT_APP_CONTRACT_ADDRESS;

  useEffect(() => {
    const fetchRoyalties = async () => {
      if (!provider || !account) return;

      try {
        const contract = new ethers.Contract(CONTRACT_ADDRESS, CretoABI.abi, provider);

        // Filter for RoyaltyPaid events where this account is the creator
        const filter = contract.filters.RoyaltyPaid(null, account);
        const events = await contract.queryFilter(filter);

        const royaltyData = events.map(event => ({
          documentHash: event.args.documentHash,
          amount: ethers.formatEther(event.args.amount),
          timestamp: new Date(event.args.timestamp * 1000).toLocaleString()
        }));

        setRoyalties(royaltyData);

        // Calculate total royalties
        const total = royaltyData.reduce((sum, royalty) =>
          sum + parseFloat(royalty.amount), 0);
        setTotalRoyalties(total);
      } catch (error) {
        console.error('Error fetching royalties:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchRoyalties();
  }, [provider, account, CONTRACT_ADDRESS]);

  if (isLoading) {
    return (
      <Container maxWidth="md" sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <CircularProgress />
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ mt: 4 }}>
      <Typography variant="h4" gutterBottom>Royalty Dashboard</Typography>
      <Typography variant="h6" sx={{ mb: 3 }}>
        Total Royalties Earned: {totalRoyalties.toFixed(4)} MATIC
      </Typography>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Document Hash</TableCell>
              <TableCell align="right">Amount (MATIC)</TableCell>
              <TableCell>Date</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {royalties.map((royalty, index) => (
              <TableRow key={index}>
                <TableCell>{royalty.documentHash.slice(0, 10)}...{royalty.documentHash.slice(-10)}</TableCell>
                <TableCell align="right">{royalty.amount}</TableCell>
                <TableCell>{royalty.timestamp}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Container>
  );
};

export default RoyaltyDashboard;