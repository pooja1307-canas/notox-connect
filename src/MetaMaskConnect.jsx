import { useState } from "react";
import { ethers } from "ethers";
import { toast } from "sonner";
import BlockchainService from "./services/blockchainService";

export default function MetaMaskConnect({ className = "" }) {
  const [account, setAccount] = useState("");
  const [isConnecting, setIsConnecting] = useState(false);

  const connectWallet = async () => {
    setIsConnecting(true);
    try {
      if (!window.ethereum) {
        toast.error("Please install MetaMask extension");
        window.open('https://metamask.io/', '_blank');
        return;
      }

      console.log('🔗 Connecting wallet...');
      
      // Request account access first
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      console.log('✅ Accounts received:', accounts);
      
      if (!accounts || accounts.length === 0) {
        throw new Error('No accounts received from MetaMask');
      }

      // Initialize blockchain service
      const blockchainService = BlockchainService.getInstance();
      console.log('🔧 Initializing blockchain service...');
      const success = await blockchainService.initialize();
      
      if (success) {
        const walletAddress = await blockchainService.getCurrentWallet();
        console.log('📍 Wallet address retrieved:', walletAddress);
        
        if (walletAddress) {
          setAccount(walletAddress);
          toast.success('Wallet connected successfully!');
          console.log('✅ Wallet connected:', walletAddress);
        } else {
          throw new Error('Failed to get wallet address after initialization');
        }
      } else {
        throw new Error('Blockchain service initialization failed');
      }

    } catch (error) {
      console.error('💥 Wallet connection error:', error);
      let errorMessage = 'Failed to connect wallet';
      
      if (error.code === 4001) {
        errorMessage = 'User rejected connection request';
      } else if (error.code === -32002) {
        errorMessage = 'MetaMask is already processing a request. Please wait.';
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      toast.error(errorMessage);
    } finally {
      setIsConnecting(false);
    }
  };

  return (
    <div>
      {!account ? (
        <button 
          className={className} 
          onClick={connectWallet}
          disabled={isConnecting}
        >
          {isConnecting ? 'Connecting...' : 'Connect MetaMask'}
        </button>
      ) : (
        <div className="text-center">
          <p className="text-xs text-muted-foreground mb-1">Wallet Connected</p>
          <p className="text-xs font-mono text-foreground truncate">
            {account.slice(0, 6)}...{account.slice(-4)}
          </p>
        </div>
      )}
    </div>
  );
}