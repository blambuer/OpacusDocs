import { useState, useEffect } from 'react';
import { ethers, JsonRpcProvider, Wallet, BrowserProvider } from 'ethers';
import { useNotifications } from './useNotifications';

// Default private key for development/demo purposes
const DEFAULT_PRIVATE_KEY = 'ece9e8f19f1b5f541acbcc8d475661b96564d74414f6d09a3204d193d027964e';

const OG_CHAIN_CONFIG = {
  chainId: 16601,
  chainName: '0G-Galileo-Testnet',
  nativeCurrency: {
    name: '0G',
    symbol: 'OG',
    decimals: 18,
  },
  rpcUrls: ['https://evmrpc-testnet.0g.ai'],
  blockExplorerUrls: ['https://chainscan-galileo.0g.ai'],
};

export function useWallet() {
  const { showError } = useNotifications();
  const [isConnected, setIsConnected] = useState(false);
  const [address, setAddress] = useState('');
  const [signer, setSigner] = useState<ethers.Signer | null>(null);
  const [provider, setProvider] = useState<BrowserProvider | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Check if MetaMask is installed and previously connected
    if (typeof window !== 'undefined' && window.ethereum) {
      const savedAddress = localStorage.getItem('walletAddress');
      if (savedAddress) {
        // Auto-reconnect if previously connected
        connect();
      }

      // Listen for account changes
      window.ethereum.on('accountsChanged', (accounts: string[]) => {
        if (accounts.length === 0) {
          disconnect();
        } else {
          setAddress(accounts[0]);
          localStorage.setItem('walletAddress', accounts[0]);
        }
      });

      // Listen for chain changes
      window.ethereum.on('chainChanged', () => {
        window.location.reload();
      });
    }

    return () => {
      if (window.ethereum) {
        window.ethereum.removeAllListeners('accountsChanged');
        window.ethereum.removeAllListeners('chainChanged');
      }
    };
  }, []);

  const connect = async () => {
    // Check if MetaMask is available, otherwise use default private key
    if (!window.ethereum) {
      console.log('MetaMask not found, using default private key for demo...');
      
      try {
        // Create provider and signer with default private key
        const provider = new JsonRpcProvider(OG_CHAIN_CONFIG.rpcUrls[0]);
        const wallet = new Wallet(DEFAULT_PRIVATE_KEY, provider);
        
        setIsConnected(true);
        setAddress(wallet.address);
        setProvider(provider);
        setSigner(wallet);
        localStorage.setItem('walletAddress', wallet.address);
        
        console.log('Connected with default wallet:', wallet.address);
        return;
      } catch (error) {
        console.error('Failed to connect with default private key:', error);
        setError('Failed to initialize wallet connection.');
        return;
      }
    }

    setIsLoading(true);
    setError(null);

    try {
      // Request account access
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts',
      });

      if (accounts.length === 0) {
        throw new Error('No accounts found');
      }

      // Create provider and signer
      const web3Provider = new BrowserProvider(window.ethereum);
      const walletSigner = await web3Provider.getSigner();
      
      // Check if we're on the correct network
      const network = await web3Provider.getNetwork();
      if (network.chainId !== OG_CHAIN_CONFIG.chainId) {
        try {
          // Try to switch to 0G Chain
          await window.ethereum.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: `0x${OG_CHAIN_CONFIG.chainId.toString(16)}` }],
          });
        } catch (switchError: any) {
          // If the chain is not added, add it
          if (switchError.code === 4902) {
            await window.ethereum.request({
              method: 'wallet_addEthereumChain',
              params: [
                {
                  chainId: `0x${OG_CHAIN_CONFIG.chainId.toString(16)}`,
                  chainName: OG_CHAIN_CONFIG.chainName,
                  nativeCurrency: OG_CHAIN_CONFIG.nativeCurrency,
                  rpcUrls: OG_CHAIN_CONFIG.rpcUrls,
                  blockExplorerUrls: OG_CHAIN_CONFIG.blockExplorerUrls,
                },
              ],
            });
          } else {
            throw switchError;
          }
        }
      }

      const userAddress = accounts[0];
      setIsConnected(true);
      setAddress(userAddress);
      setProvider(web3Provider);
      setSigner(walletSigner);
      localStorage.setItem('walletAddress', userAddress);
    } catch (error) {
      console.error('Failed to connect wallet:', error);
      
      // Handle specific MetaMask error codes
      if (error && typeof error === 'object' && 'code' in error) {
        if (error.code === 4001) {
          // User rejected the request
          showError('You rejected the wallet connection request. Please try again and approve the connection to continue.');
          setError('Connection rejected by user');
        } else {
          // Other MetaMask errors
          showError('Failed to connect wallet. Please make sure MetaMask is installed and try again.');
          setError(error instanceof Error ? error.message : 'Failed to connect wallet');
        }
      } else {
        // Generic connection errors
        showError('Failed to connect wallet. Please make sure MetaMask is installed and try again.');
        setError(error instanceof Error ? error.message : 'Failed to connect wallet');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const disconnect = () => {
    setIsConnected(false);
    setAddress('');
    setSigner(null);
    setProvider(null);
    setError(null);
    localStorage.removeItem('walletAddress');
  };

  const getBalance = async (): Promise<string> => {
    if (!provider || !address) return '0';
    
    try {
      const balance = await provider.getBalance(address);
      return ethers.formatEther(balance);
    } catch (error) {
      console.error('Failed to get balance:', error);
      return '0';
    }
  };

  return {
    isConnected,
    address,
    signer,
    provider,
    isLoading,
    error,
    connect,
    disconnect,
    getBalance,
  };
}