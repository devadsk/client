import { useContext, useEffect } from 'react';
import { WalletContext } from '../contexts/WalletContext';
import { Button, Container, Typography, Box, Stack, Grid, Paper } from '@mui/material';
import { Link } from 'react-router-dom';
import { useTheme } from '@mui/material/styles';
import Particles from 'react-tsparticles';
import AOS from 'aos';
import 'aos/dist/aos.css';

const Home = () => {
  const { account } = useContext(WalletContext);
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  useEffect(() => {
    AOS.init({ duration: 1200 });
  }, []);

  return (
    <Box sx={{ position: 'relative', overflow: 'hidden', minHeight: '100vh', pb: 10 }}>
      {/* Background Particles */}
      <Particles
        id="tsparticles"
        options={{
          fullScreen: { enable: false },
          background: { color: { value: isDark ? '#0F2027' : '#F0F0F0' } },
          particles: {
            number: { value: 100 },
            size: { value: 2 },
            move: { speed: 0.5 },
            opacity: { value: 0.7 },
            links: { enable: true, color: '#00BFFF', distance: 150 },
          },
        }}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          zIndex: 0,
          width: '100%',
          height: '100%',
        }}
      />

      <Box sx={{ position: 'relative', zIndex: 1 }}>
        <Container maxWidth="md" sx={{ pt: 10, textAlign: 'center', color: theme.palette.text.primary }}>
          <Typography variant="h2" fontWeight={700} data-aos="fade-down">
            Welcome to <span style={{ color: '#00BFFF' }}>Creto Marketplace</span>
          </Typography>
          <Typography variant="h5" sx={{ mt: 2, color: theme.palette.text.secondary }} data-aos="fade-up">
            Blockchain-powered document ownership & royalty management
          </Typography>

          {account ? (
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="center" sx={{ mt: 6 }}>
              <Button
                variant="contained"
                component={Link}
                to="/marketplace"
                size="large"
                sx={{ px: 4, py: 1.5, fontSize: '1.1rem' }}
                data-aos="fade-right"
                
              >
                Browse Marketplace
              </Button>
              <Button
                variant="outlined"
                component={Link}
                to="/upload"
                size="large"
                sx={{ px: 4, py: 1.5, fontSize: '1.1rem' }}
                data-aos="fade-left"
              >
                Upload Document
              </Button>
            </Stack>
          ) : (
            <Typography variant="body1" sx={{ mt: 6, color: theme.palette.text.secondary }} data-aos="fade-up">
              Please connect your wallet to get started
            </Typography>
          )}
        </Container>

        <Container maxWidth="lg" sx={{ mt: 12 }}>
          <Typography variant="h4" fontWeight={600} color={theme.palette.text.primary} textAlign="center" gutterBottom data-aos="fade-up">
            Why Choose <span style={{ color: '#00BFFF' }}>Creto?</span>
          </Typography>
          <Grid container spacing={4} sx={{ mt: 4 }} justifyContent="center">
            {["Decentralized Storage", "Immutable Ownership", "Royalty Management"].map((title, idx) => (
              <Grid item xs={12} sm={4} key={idx} data-aos={['fade-right', 'fade-up', 'fade-left'][idx]}>
                <Paper sx={{
                  p: 4,
                  backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)',
                  backdropFilter: 'blur(10px)',
                  boxShadow: 3,
                }}>
                  <Box textAlign="center" sx={{ color: theme.palette.text.primary }}>
                    <Typography variant="h5" sx={{ mt: 3, fontWeight: 600 }}>{title}</Typography>
                    <Typography variant="body1" sx={{ mt: 2, color: theme.palette.text.secondary }}>
                      {[
                        'Your files are stored securely across IPFS nodes, not a single server.',
                        'Blockchain ensures your ownership proof can never be altered or deleted.',
                        'Earn royalties when your documents are licensed or resold.'
                      ][idx]}
                    </Typography>
                  </Box>
                </Paper>
              </Grid>
            ))}
          </Grid>
        </Container>

        <Container maxWidth="lg" sx={{ mt: 12 }}>
          <Typography variant="h4" fontWeight={600} color={theme.palette.text.primary} textAlign="center" gutterBottom data-aos="fade-up">
            How It Works
          </Typography>
          <Grid container spacing={6} sx={{ mt: 4 }}>
            {["Upload", "Hash & Store", "Prove Ownership"].map((title, idx) => (
              <Grid item xs={12} md={4} key={idx} data-aos="fade-up">
                <Box textAlign="center" sx={{ color: theme.palette.text.primary }}>
                  <Typography variant="h3" color="primary.main" fontWeight={700}>{idx + 1}</Typography>
                  <Typography variant="h6" sx={{ mt: 2 }}>{title}</Typography>
                  <Typography variant="body2" color={theme.palette.text.secondary} sx={{ mt: 1 }}>
                    {[
                      'Submit your PSD document to the platform.',
                      'A unique hash is created and stored on IPFS and Blockchain.',
                      'Your file is now verified and ownership is immutable.'
                    ][idx]}
                  </Typography>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Container>

        <Container maxWidth="sm" sx={{ mt: 16, textAlign: 'center' }}>
          <Typography variant="h4" fontWeight={600} color={theme.palette.text.primary} gutterBottom data-aos="fade-up">
            Ready to secure your creations?
          </Typography>
          <Button
            variant="contained"
            component={Link}
            to={account ? '/upload' : '/'}
            size="large"
            sx={{ mt: 4, px: 6, py: 2, fontSize: '1.2rem' }}
            data-aos="zoom-in"
          >
            {account ? 'Upload Now' : 'Connect Wallet'}
          </Button>
        </Container>
      </Box>
    </Box>
  );
};

export default Home;