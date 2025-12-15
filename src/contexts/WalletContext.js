import { createContext, useState, useEffect, useCallback } from 'react';
import { ethers } from 'ethers';

export const WalletContext = createContext();

export const WalletProvider = ({ children }) => {
  const [account, setAccount] = useState(null);
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [chainId, setChainId] = useState(null);

  const connectWallet = useCallback(async () => {
    if (!window.ethereum) {
      alert('Please install MetaMask!');
      return false;
    }

    try {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      const newProvider = new ethers.BrowserProvider(window.ethereum);
      const newSigner = await newProvider.getSigner();
      const network = await newProvider.getNetwork();

      setAccount(accounts[0]);
      setProvider(newProvider);
      setSigner(newSigner);
      setChainId(Number(network.chainId));

      // Event listeners
      window.ethereum.on('accountsChanged', (newAccounts) => {
        setAccount(newAccounts[0] || null);
      });

      window.ethereum.on('chainChanged', () => {
        window.location.reload();
      });

      return true;
    } catch (error) {
      console.error("Connection failed:", error);
      return false;
    }
  }, []);

  useEffect(() => {
    if (window.ethereum?.selectedAddress) {
      connectWallet();
    }
  }, [connectWallet]);

  return (
    <WalletContext.Provider value={{ account, provider, signer, chainId, connectWallet }}>
      {children}
    </WalletContext.Provider>
  );
};