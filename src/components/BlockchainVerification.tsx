import { useState, useEffect } from 'react';
import { Shield, CheckCircle, AlertCircle, Link, Clock, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';
import BlockchainService from '@/services/blockchainService';

interface VerificationStatus {
  isVerified: boolean;
  isRegistered: boolean;
  reputation: number;
  walletAddress: string | null;
  contractAddress: string | null;
  networkInfo: { name: string; chainId: number } | null;
}

const BlockchainVerification = () => {
  const [verificationStatus, setVerificationStatus] = useState<VerificationStatus>({
    isVerified: false,
    isRegistered: false,
    reputation: 0,
    walletAddress: null,
    contractAddress: null,
    networkInfo: null
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isConnected, setIsConnected] = useState(false);

  const blockchainService = BlockchainService.getInstance();

  useEffect(() => {
    initializeBlockchain();
  }, []);

  const initializeBlockchain = async () => {
    setIsLoading(true);
    try {
      const initialized = await blockchainService.initialize();
      if (initialized) {
        await checkVerificationStatus();
        setIsConnected(true);
      }
    } catch (error) {
      console.error('Failed to initialize blockchain:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const checkVerificationStatus = async () => {
    try {
      const walletAddress = await blockchainService.getCurrentWallet();
      const networkInfo = await blockchainService.getNetworkInfo();
      const contractAddress = blockchainService.getContractAddress();

      if (walletAddress) {
        const isVerified = await blockchainService.isUserVerified(walletAddress);
        const userInfo = await blockchainService.getUser(walletAddress);

        setVerificationStatus({
          isVerified,
          isRegistered: !!userInfo,
          reputation: userInfo?.reputation || 0,
          walletAddress,
          contractAddress,
          networkInfo
        });
      } else {
        setVerificationStatus(prev => ({
          ...prev,
          networkInfo,
          contractAddress
        }));
      }
    } catch (error) {
      console.error('Failed to check verification status:', error);
    }
  };

  const handleRegister = async () => {
    if (!verificationStatus.walletAddress) {
      toast.error('Please connect your wallet first');
      return;
    }

    setIsLoading(true);
    try {
      // Generate a sample public key (in real app, this would come from encryption service)
      const publicKey = `public_key_${Date.now()}`;
      
      const success = await blockchainService.registerUser(publicKey);
      if (success) {
        await checkVerificationStatus();
        toast.success('Successfully registered on blockchain!');
      }
    } catch (error) {
      console.error('Registration failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyMessage = async (messageHash: string) => {
    if (!verificationStatus.isVerified) {
      toast.error('You must be verified to perform this action');
      return;
    }

    setIsLoading(true);
    try {
      // Sample verification (in real app, this would use actual message data)
      const success = await blockchainService.verifyMessage(
        messageHash,
        verificationStatus.walletAddress!,
        verificationStatus.walletAddress!, // Self-message for demo
        '0x1234567890abcdef' // Sample signature
      );
      
      if (success) {
        toast.success('Message verified on blockchain!');
      }
    } catch (error) {
      console.error('Message verification failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const getReputationColor = (reputation: number) => {
    if (reputation >= 1000) return 'text-purple-600';
    if (reputation >= 500) return 'text-blue-600';
    if (reputation >= 200) return 'text-green-600';
    return 'text-gray-600';
  };

  const getReputationLabel = (reputation: number) => {
    if (reputation >= 1000) return 'Elite';
    if (reputation >= 500) return 'Trusted';
    if (reputation >= 200) return 'Verified';
    return 'New';
  };

  if (isLoading) {
    return (
      <div className="p-4 border border-border rounded-lg bg-card">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
          <span className="text-sm text-muted-foreground">Connecting to blockchain...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Connection Status */}
      <div className="p-4 border border-border rounded-lg bg-card">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-foreground flex items-center gap-2">
            <Shield className="w-5 h-5" />
            Blockchain Verification
          </h3>
          <div className={`flex items-center gap-2 text-sm ${
            isConnected ? 'text-green-600' : 'text-red-600'
          }`}>
            <div className={`w-2 h-2 rounded-full ${
              isConnected ? 'bg-green-500' : 'bg-red-500'
            }`} />
            {isConnected ? 'Connected' : 'Disconnected'}
          </div>
        </div>

        {/* Network Info */}
        {verificationStatus.networkInfo && (
          <div className="text-xs text-muted-foreground mb-3">
            Network: {verificationStatus.networkInfo.name} (Chain ID: {verificationStatus.networkInfo.chainId})
          </div>
        )}

        {/* Wallet Status */}
        {verificationStatus.walletAddress ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Wallet:</span>
              <span className="text-sm font-mono text-foreground">
                {formatAddress(verificationStatus.walletAddress)}
              </span>
            </div>

            {/* Verification Status */}
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Status:</span>
              <div className="flex items-center gap-2">
                {verificationStatus.isVerified ? (
                  <>
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span className="text-sm text-green-600">Verified</span>
                  </>
                ) : verificationStatus.isRegistered ? (
                  <>
                    <AlertCircle className="w-4 h-4 text-yellow-600" />
                    <span className="text-sm text-yellow-600">Pending Verification</span>
                  </>
                ) : (
                  <>
                    <AlertCircle className="w-4 h-4 text-gray-600" />
                    <span className="text-sm text-gray-600">Not Registered</span>
                  </>
                )}
              </div>
            </div>

            {/* Reputation */}
            {verificationStatus.isRegistered && (
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Reputation:</span>
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4" />
                  <span className={`text-sm font-medium ${getReputationColor(verificationStatus.reputation)}`}>
                    {verificationStatus.reputation} pts ({getReputationLabel(verificationStatus.reputation)})
                  </span>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="pt-2 space-y-2">
              {!verificationStatus.isRegistered && (
                <button
                  onClick={handleRegister}
                  disabled={isLoading}
                  className="w-full px-3 py-2 bg-primary text-primary-foreground rounded-md text-sm hover:bg-primary/90 disabled:opacity-50 transition-colors"
                >
                  Register on Blockchain
                </button>
              )}

              {verificationStatus.isRegistered && !verificationStatus.isVerified && (
                <div className="p-2 bg-yellow-50 border border-yellow-200 rounded-md dark:bg-yellow-900/20 dark:border-yellow-800">
                  <p className="text-xs text-yellow-800 dark:text-yellow-200">
                    Your account is registered. Contact an admin to get verified.
                  </p>
                </div>
              )}

              {verificationStatus.isVerified && (
                <button
                  onClick={() => handleVerifyMessage(`msg_${Date.now()}`)}
                  disabled={isLoading}
                  className="w-full px-3 py-2 bg-green-600 text-white rounded-md text-sm hover:bg-green-700 disabled:opacity-50 transition-colors"
                >
                  Verify Sample Message
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="text-center py-4">
            <p className="text-sm text-muted-foreground mb-3">
              Connect your wallet to enable blockchain verification
            </p>
            <button
              onClick={initializeBlockchain}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm hover:bg-primary/90 transition-colors"
            >
              Connect Wallet
            </button>
          </div>
        )}
      </div>

      {/* Contract Info */}
      {verificationStatus.contractAddress && (
        <div className="p-3 bg-muted rounded-lg">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Link className="w-3 h-3" />
            <span>Contract: {formatAddress(verificationStatus.contractAddress)}</span>
          </div>
        </div>
      )}

      {/* Benefits */}
      <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg dark:bg-blue-900/20 dark:border-blue-800">
        <h4 className="text-sm font-medium text-blue-900 dark:text-blue-100 mb-2">
          🔐 Blockchain Benefits
        </h4>
        <ul className="text-xs text-blue-800 dark:text-blue-200 space-y-1">
          <li className="flex items-center gap-2">
            <CheckCircle className="w-3 h-3" />
            Decentralized identity verification
          </li>
          <li className="flex items-center gap-2">
            <CheckCircle className="w-3 h-3" />
            Immutable message verification
          </li>
          <li className="flex items-center gap-2">
            <CheckCircle className="w-3 h-3" />
            Reputation-based trust system
          </li>
          <li className="flex items-center gap-2">
            <CheckCircle className="w-3 h-3" />
            Transparent audit trail
          </li>
        </ul>
      </div>
    </div>
  );
};

export default BlockchainVerification;
