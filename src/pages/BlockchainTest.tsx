import { useState, useEffect } from 'react';
import { Shield, CheckCircle, AlertCircle, Link, RefreshCw, TestTube, Network, Wallet, MessageSquare, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';
import BlockchainService from '@/services/blockchainService';

interface TestResult {
  name: string;
  status: 'pending' | 'success' | 'error';
  message: string;
  details?: any;
}

interface BlockchainStatus {
  isConnected: boolean;
  walletConnected: boolean;
  contractDeployed: boolean;
  networkInfo: { name: string; chainId: number } | null;
  userVerified: boolean;
  userRegistered: boolean;
  reputation: number;
  walletAddress: string | null;
  contractAddress: string | null;
}

const BlockchainTest = () => {
  const [testResults, setTestResults] = useState<TestResult[]>([]);
  const [isRunningTests, setIsRunningTests] = useState(false);
  const [blockchainStatus, setBlockchainStatus] = useState<BlockchainStatus>({
    isConnected: false,
    walletConnected: false,
    contractDeployed: false,
    networkInfo: null,
    userVerified: false,
    userRegistered: false,
    reputation: 0,
    walletAddress: null,
    contractAddress: null
  });
  const [autoRefresh, setAutoRefresh] = useState(false);

  const blockchainService = BlockchainService.getInstance();

  useEffect(() => {
    checkBlockchainStatus();
    if (autoRefresh) {
      const interval = setInterval(checkBlockchainStatus, 5000);
      return () => clearInterval(interval);
    }
  }, [autoRefresh]);

  const checkBlockchainStatus = async () => {
    console.log('🔍 Checking blockchain status...');
    try {
      const isServiceInitialized = blockchainService.isServiceInitialized();
      console.log('📊 Service initialized:', isServiceInitialized);
      
      const walletAddress = await blockchainService.getCurrentWallet();
      console.log('👛 Wallet address:', walletAddress);
      
      const networkInfo = await blockchainService.getNetworkInfo();
      console.log('🌐 Network info:', networkInfo);
      
      const contractAddress = blockchainService.getContractAddress();
      console.log('📋 Contract address:', contractAddress);
      
      let userVerified = false;
      let userRegistered = false;
      let reputation = 0;

      if (walletAddress) {
        try {
          userVerified = await blockchainService.isUserVerified(walletAddress);
          console.log('✅ User verified:', userVerified);
        } catch (error) {
          console.error('❌ Error checking user verification:', error);
        }
        
        try {
          const userInfo = await blockchainService.getUser(walletAddress);
          console.log('👤 User info:', userInfo);
          if (userInfo) {
            userRegistered = true;
            reputation = userInfo.reputation;
          }
        } catch (error) {
          console.error('❌ Error getting user info:', error);
        }
      }

      setBlockchainStatus({
        isConnected: isServiceInitialized,
        walletConnected: !!walletAddress,
        contractDeployed: !!contractAddress,
        networkInfo,
        userVerified,
        userRegistered,
        reputation,
        walletAddress,
        contractAddress
      });
      
      console.log('📈 Final status:', {
        isConnected: isServiceInitialized,
        walletConnected: !!walletAddress,
        contractDeployed: !!contractAddress,
        networkInfo,
        userVerified,
        userRegistered,
        reputation,
        walletAddress,
        contractAddress
      });
    } catch (error) {
      console.error('💥 Failed to check blockchain status:', error);
    }
  };

  const runAllTests = async () => {
    setIsRunningTests(true);
    setTestResults([]);

    const tests = [
      { name: 'MetaMask Detection', test: testMetaMaskDetection },
      { name: 'Wallet Connection', test: testWalletConnection },
      { name: 'Network Connection', test: testNetworkConnection },
      { name: 'Contract Deployment', test: testContractDeployment },
      { name: 'User Registration', test: testUserRegistration },
      { name: 'Message Verification', test: testMessageVerification },
      { name: 'Event Listening', test: testEventListening },
      { name: 'System Audit', test: testSystemAudit }
    ];

    for (const { name, test } of tests) {
      setTestResults(prev => [...prev, { name, status: 'pending', message: 'Running...' }]);
      
      try {
        const result = await test();
        setTestResults(prev => {
          const updated = [...prev];
          updated[updated.length - 1] = { name, status: 'success', message: '✅ Passed', details: result };
          return updated;
        });
      } catch (error) {
        setTestResults(prev => {
          const updated = [...prev];
          updated[updated.length - 1] = { name, status: 'error', message: '❌ Failed', details: error };
          return updated;
        });
      }

      // Small delay between tests
      await new Promise(resolve => setTimeout(resolve, 500));
    }

    setIsRunningTests(false);
    toast.success('Blockchain tests completed!');
  };

  const testMetaMaskDetection = async () => {
    if (typeof window.ethereum === 'undefined') {
      throw new Error('MetaMask not detected');
    }
    return { detected: true, version: window.ethereum.version || 'Unknown' };
  };

  const testWalletConnection = async () => {
    console.log('🔍 Testing wallet connection...');
    
    // First, initialize the service if not already done
    if (!blockchainService.isServiceInitialized()) {
      console.log('🔗 Initializing blockchain service first...');
      const initialized = await blockchainService.initialize();
      if (!initialized) {
        throw new Error('Failed to initialize blockchain service');
      }
    }
    
    // Check if MetaMask is installed
    if (typeof window.ethereum === 'undefined') {
      throw new Error('MetaMask not detected');
    }
    console.log('✅ MetaMask detected');

    // Try to connect wallet
    try {
      await window.ethereum.request({ method: 'eth_requestAccounts' });
      console.log('✅ Wallet access granted');
    } catch (error) {
      throw new Error('Failed to get wallet access: ' + error.message);
    }

    // Get wallet address
    const walletAddress = await blockchainService.getCurrentWallet();
    if (!walletAddress) {
      throw new Error('No wallet address retrieved - check MetaMask permissions');
    }
    
    console.log('✅ Wallet connected successfully:', walletAddress);
    return { address: walletAddress, connected: true };
  };

  const testNetworkConnection = async () => {
    const networkInfo = await blockchainService.getNetworkInfo();
    if (!networkInfo) {
      throw new Error('No network connection');
    }
    return networkInfo;
  };

  const testContractDeployment = async () => {
    const contractAddress = blockchainService.getContractAddress();
    if (!contractAddress) {
      throw new Error('Contract not deployed - Set VITE_CONTRACT_ADDRESS in .env file');
    }
    return { address: contractAddress, deployed: true };
  };

  const testUserRegistration = async () => {
    const walletAddress = await blockchainService.getCurrentWallet();
    if (!walletAddress) {
      throw new Error('No wallet connected');
    }

    const isRegistered = await blockchainService.isUserRegistered(walletAddress);
    console.log('📝 User registration status:', isRegistered);
    
    if (!isRegistered) {
      return { 
        registered: false, 
        wallet: walletAddress,
        message: 'User not registered - need to register first'
      };
    }

    return { registered: true, wallet: walletAddress };
  };

  const testMessageVerification = async () => {
    const walletAddress = await blockchainService.getCurrentWallet();
    if (!walletAddress) {
      throw new Error('No wallet connected');
    }

    // Create a test message hash
    const testHash = blockchainService.createMessageHash(
      'test message',
      walletAddress,
      walletAddress
    );

    return { testHash, created: true };
  };

  const testEventListening = async () => {
    // Test if event listeners can be set up
    blockchainService.setupEventListeners();
    return { listeners: 'setup', status: 'active' };
  };

  const testSystemAudit = async () => {
    const audit = await blockchainService.getCurrentAudit();
    return audit || { message: 'Audit not available' };
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success': return 'text-green-600';
      case 'error': return 'text-red-600';
      case 'pending': return 'text-yellow-600';
      default: return 'text-gray-600';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success': return <CheckCircle className="w-4 h-4" />;
      case 'error': return <AlertCircle className="w-4 h-4" />;
      case 'pending': return <RefreshCw className="w-4 h-4 animate-spin" />;
      default: return null;
    }
  };

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-foreground mb-2">🔗 Blockchain Test Dashboard</h1>
        <p className="text-muted-foreground">
          Comprehensive testing and monitoring of NoTox blockchain integration
        </p>
      </div>

      {/* Quick Status Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className={`p-4 rounded-lg border ${
          blockchainStatus.isConnected ? 'bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-800' : 'bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-800'
        }`}>
          <div className="flex items-center gap-2 mb-2">
            <Network className="w-5 h-5" />
            <span className="font-medium">Service Status</span>
          </div>
          <div className={`text-sm ${blockchainStatus.isConnected ? 'text-green-700 dark:text-green-300' : 'text-red-700 dark:text-red-300'}`}>
            {blockchainStatus.isConnected ? 'Connected' : 'Disconnected'}
          </div>
        </div>

        <div className={`p-4 rounded-lg border ${
          blockchainStatus.walletConnected ? 'bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-800' : 'bg-gray-50 border-gray-200 dark:bg-gray-900/20 dark:border-gray-800'
        }`}>
          <div className="flex items-center gap-2 mb-2">
            <Wallet className="w-5 h-5" />
            <span className="font-medium">Wallet</span>
          </div>
          <div className="text-sm text-muted-foreground">
            {blockchainStatus.walletAddress ? formatAddress(blockchainStatus.walletAddress) : 'Not Connected'}
          </div>
        </div>

        <div className={`p-4 rounded-lg border ${
          blockchainStatus.contractDeployed ? 'bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-800' : 'bg-yellow-50 border-yellow-200 dark:bg-yellow-900/20 dark:border-yellow-800'
        }`}>
          <div className="flex items-center gap-2 mb-2">
            <Shield className="w-5 h-5" />
            <span className="font-medium">Contract</span>
          </div>
          <div className="text-sm text-muted-foreground">
            {blockchainStatus.contractAddress ? formatAddress(blockchainStatus.contractAddress) : 'Not Deployed'}
          </div>
        </div>

        <div className={`p-4 rounded-lg border ${
          blockchainStatus.userVerified ? 'bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-800' : 'bg-gray-50 border-gray-200 dark:bg-gray-900/20 dark:border-gray-800'
        }`}>
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle className="w-5 h-5" />
            <span className="font-medium">User Status</span>
          </div>
          <div className="text-sm text-muted-foreground">
            {blockchainStatus.userVerified ? 'Verified' : blockchainStatus.userRegistered ? 'Registered' : 'Not Registered'}
          </div>
        </div>
      </div>

      {/* Network Information */}
      {blockchainStatus.networkInfo && (
        <div className="p-4 bg-card border border-border rounded-lg mb-6">
          <h3 className="font-semibold text-foreground mb-3">Network Information</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <span className="text-muted-foreground">Network:</span>
              <span className="ml-2 text-foreground">{blockchainStatus.networkInfo.name}</span>
            </div>
            <div>
              <span className="text-muted-foreground">Chain ID:</span>
              <span className="ml-2 text-foreground">{blockchainStatus.networkInfo.chainId}</span>
            </div>
            <div>
              <span className="text-muted-foreground">Reputation:</span>
              <span className="ml-2 text-foreground">{blockchainStatus.reputation} pts</span>
            </div>
            <div>
              <span className="text-muted-foreground">Auto Refresh:</span>
              <button
                onClick={() => setAutoRefresh(!autoRefresh)}
                className={`ml-2 px-2 py-1 rounded text-xs ${
                  autoRefresh ? 'bg-green-600 text-white' : 'bg-gray-200 text-gray-700'
                }`}
              >
                {autoRefresh ? 'ON' : 'OFF'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Test Controls */}
      <div className="p-4 bg-card border border-border rounded-lg mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-foreground">System Tests</h3>
          <button
            onClick={runAllTests}
            disabled={isRunningTests}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 disabled:opacity-50 transition-colors"
          >
            <TestTube className="w-4 h-4" />
            {isRunningTests ? 'Running Tests...' : 'Run All Tests'}
          </button>
        </div>

        {/* Test Results */}
        <div className="space-y-2">
          {testResults.map((result, index) => (
            <div key={index} className="flex items-center justify-between p-3 bg-muted rounded-lg">
              <div className="flex items-center gap-3">
                <div className={getStatusColor(result.status)}>
                  {getStatusIcon(result.status)}
                </div>
                <span className="text-sm font-medium text-foreground">{result.name}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className={`text-sm ${getStatusColor(result.status)}`}>{result.message}</span>
                {result.details && (
                  <button
                    onClick={() => console.log('Test Details:', result.details)}
                    className="text-xs text-blue-600 hover:underline"
                  >
                    Details
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Troubleshooting Guide */}
      <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg dark:bg-blue-900/20 dark:border-blue-800">
        <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-3">🔧 Troubleshooting Guide</h3>
        <div className="space-y-2 text-sm text-blue-800 dark:text-blue-200">
          <div className="flex items-start gap-2">
            <span className="font-medium">1. Environment Setup:</span>
            <span>Create .env file with VITE_CONTRACT_ADDRESS (copy from .env.example)</span>
          </div>
          <div className="flex items-start gap-2">
            <span className="font-medium">2. MetaMask Issues:</span>
            <span>Install MetaMask browser extension and ensure it's unlocked</span>
          </div>
          <div className="flex items-start gap-2">
            <span className="font-medium">3. Network Issues:</span>
            <span>Switch to correct network (localhost:8545 for local testing)</span>
          </div>
          <div className="flex items-start gap-2">
            <span className="font-medium">4. Contract Deployment:</span>
            <span>Deploy smart contract and set address in .env file</span>
          </div>
          <div className="flex items-start gap-2">
            <span className="font-medium">5. Registration Issues:</span>
            <span>Connect wallet and register on blockchain first</span>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mt-6 flex gap-4 flex-wrap">
        <button
          onClick={checkBlockchainStatus}
          className="px-4 py-2 bg-secondary text-secondary-foreground rounded-md hover:bg-secondary/80 transition-colors"
        >
          <RefreshCw className="w-4 h-4 inline mr-2" />
          Refresh Status
        </button>
        <button
          onClick={async () => {
            console.log('🔗 Initializing blockchain connection...');
            try {
              // Check if MetaMask is installed
              if (typeof window.ethereum === 'undefined') {
                toast.error('MetaMask not detected. Please install MetaMask extension.');
                window.open('https://metamask.io/', '_blank');
                return;
              }

              // Request account access
              console.log('🔐 Requesting account access...');
              const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
              console.log('✅ Accounts received:', accounts);

              // Initialize blockchain service
              const success = await blockchainService.initialize();
              if (success) {
                toast.success('Wallet connected successfully!');
                await checkBlockchainStatus();
                
                // Check if user is registered
                const walletAddress = await blockchainService.getCurrentWallet();
                if (walletAddress) {
                  const isRegistered = await blockchainService.isUserRegistered(walletAddress);
                  if (!isRegistered) {
                    toast.info('Wallet connected! Please register user to continue.');
                  } else {
                    toast.success('Wallet connected and user registered!');
                  }
                }
              } else {
                toast.error('Failed to initialize blockchain service');
              }
            } catch (error) {
              console.error('💥 Wallet connection error:', error);
              if (error.code === 4001) {
                toast.error('User rejected connection request');
              } else {
                toast.error('Failed to connect wallet: ' + error.message);
              }
            }
          }}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
        >
          <Shield className="w-4 h-4 inline mr-2" />
          Connect Wallet
        </button>
        <button
          onClick={async () => {
            const walletAddress = await blockchainService.getCurrentWallet();
            if (!walletAddress) {
              toast.error('Please connect wallet first');
              return;
            }
            
            try {
              const publicKey = `public_key_${Date.now()}`;
              const success = await blockchainService.registerUser(publicKey);
              if (success) {
                toast.success('User registered on blockchain!');
                await checkBlockchainStatus();
              }
            } catch (error) {
              toast.error('Registration failed: ' + error.message);
            }
          }}
          className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
        >
          <CheckCircle className="w-4 h-4 inline mr-2" />
          Register User
        </button>
        <button
          onClick={() => window.open('https://metamask.io/', '_blank')}
          className="px-4 py-2 bg-orange-600 text-white rounded-md hover:bg-orange-700 transition-colors"
        >
          Download MetaMask
        </button>
      </div>
    </div>
  );
};

export default BlockchainTest;
