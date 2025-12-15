import { useContext } from 'react';
import { WalletContext } from '../contexts/WalletContext';
import { ThemeContext } from '../contexts/Themecontext'; // Import ThemeContext
import { Link } from 'react-router-dom';
import Logo from '../images/Logo.png'; // adjust path as needed

import {
  AppBar,
  Toolbar,
  Button,
  Box,
  Tooltip,
  IconButton,
} from '@mui/material';
import Brightness4Icon from '@mui/icons-material/Brightness4';
import Brightness7Icon from '@mui/icons-material/Brightness7';

const Navbar = () => {
  const { account, connectWallet, disconnectWallet, balance } = useContext(WalletContext);
  const { mode, toggleTheme } = useContext(ThemeContext); // Use theme context

  return (
    <AppBar position="static" color="default" sx={{ mb: 2 }}>
      <Toolbar sx={{ justifyContent: 'space-between' }}>
        <Box sx={{ flexGrow: 1 }}>
          <Link to="/" style={{ display: 'inline-block' }}>
            <img src={Logo} alt="Creto Logo" style={{ height: 40 }} />
          </Link>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          {account ? (
            <>
              <Button color="inherit" component={Link} to="/marketplace">
                Marketplace
              </Button>
              <Button color="inherit" component={Link} to="/upload">
                Upload
              </Button>
              <Button color="inherit" component={Link} to="/royalties">
                Royalties
              </Button>
              <Button color="inherit" onClick={disconnectWallet}>
                {account.slice(0, 6)}...{account.slice(-4)} | {parseFloat(balance).toFixed(4)} MATIC
              </Button>
            </>
          ) : (
            <Button color="inherit" onClick={connectWallet}>
              Connect Wallet
            </Button>
          )}

          {/* Theme toggle */}
          <Tooltip title={`Switch to ${mode === 'dark' ? 'Light' : 'Dark'} Mode`}>
            <IconButton onClick={toggleTheme} color="inherit">
              {mode === 'dark' ? <Brightness7Icon /> : <Brightness4Icon />}
            </IconButton>
          </Tooltip>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
