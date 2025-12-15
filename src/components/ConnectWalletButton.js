import { useContext } from 'react';
import { WalletContext } from '../contexts/WalletContext';
import Button from '@mui/material/Button';

const ConnectWalletButton = () => {
  const { account, connectWallet, disconnectWallet, balance } = useContext(WalletContext);

  return (
    <div>
      {account ? (
        <div>
          <span style={{ marginRight: '10px' }}>
            {account.slice(0, 6)}...{account.slice(-4)} | {balance} MATIC
          </span>
          <Button variant="contained" color="secondary" onClick={disconnectWallet}>
            Disconnect
          </Button>
        </div>
      ) : (
        <Button variant="contained" color="primary" onClick={connectWallet}>
          Connect MetaMask
        </Button>
      )}
    </div>
  );
};

export default ConnectWalletButton;