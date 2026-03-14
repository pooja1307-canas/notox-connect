import { ethers, BrowserProvider, Contract } from 'ethers';
import { toast } from 'sonner';

// Type declaration for window.ethereum
declare global {
  interface Window {
    ethereum?: any;
  }
}

// Contract ABI (simplified version)
const NO_TOX_VERIFIER_ABI = [
  "function registerUser(string publicKey, bytes signature) external",
  "function verifyUser(address userWallet) external",
  "function verifyMessage(bytes32 messageHash, address sender, address recipient, bytes signature) external",
  "function batchVerifyMessages(bytes32[] messageHashes, address[] senders, address[] recipients, bytes[] signatures) external",
  "function performSystemAudit() external",
  "function getUser(address wallet) external view returns (tuple(address walletAddress, string publicKey, uint256 registeredAt, bool isActive, uint256 reputation, bool isVerified))",
  "function getMessageVerification(bytes32 messageHash) external view returns (tuple(bytes32 messageHash, address sender, address recipient, uint256 timestamp, bool isVerified, bytes signature))",
  "function isUserVerified(address wallet) external view returns (bool)",
  "function getCurrentAudit() external view returns (tuple(uint256 totalUsers, uint256 totalMessages, uint256 encryptedMessages, uint256 lastAuditTime, bytes32 auditHash))",
  "event UserRegistered(address indexed wallet, string publicKey, uint256 timestamp)",
  "event UserVerified(address indexed wallet, uint256 timestamp)",
  "event MessageVerified(bytes32 indexed messageHash, address indexed sender, address indexed recipient)",
  "event ReputationUpdated(address indexed wallet, uint256 newReputation)",
  "event SystemAudited(uint256 totalUsers, uint256 totalMessages, bytes32 auditHash)"
];

interface BlockchainUser {
  walletAddress: string;
  publicKey: string;
  registeredAt: number;
  isActive: boolean;
  reputation: number;
  isVerified: boolean;
}

interface MessageVerification {
  messageHash: string;
  sender: string;
  recipient: string;
  timestamp: number;
  isVerified: boolean;
  signature: string;
}

interface SystemAudit {
  totalUsers: number;
  totalMessages: number;
  encryptedMessages: number;
  lastAuditTime: number;
  auditHash: string;
}

class BlockchainService {
  private static instance: BlockchainService;
  private provider: BrowserProvider | null = null;
  private contract: Contract | null = null;
  private contractAddress: string;
  private isInitialized: boolean = false;

  static getInstance(): BlockchainService {
    if (!BlockchainService.instance) {
      BlockchainService.instance = new BlockchainService();
    }
    return BlockchainService.instance;
  }

  constructor() {
    // Contract address will be set after deployment
    this.contractAddress = import.meta.env.VITE_CONTRACT_ADDRESS || '';
    console.log('🔗 BlockchainService initialized with contract address:', this.contractAddress || 'Not set');
  }

  // Initialize blockchain connection
  async initialize(): Promise<boolean> {
    try {
      if (typeof window.ethereum !== 'undefined') {
        this.provider = new ethers.BrowserProvider(window.ethereum);
        
        // Request account access
        await window.ethereum.request({ method: 'eth_requestAccounts' });
        
        if (this.contractAddress) {
          const signer = await this.provider.getSigner();
          this.contract = new ethers.Contract(
            this.contractAddress,
            NO_TOX_VERIFIER_ABI,
            signer
          );
        }
        
        this.isInitialized = true;
        console.log('🔗 Blockchain service initialized');
        return true;
      } else {
        console.error('💥 MetaMask not detected');
        toast.error('MetaMask wallet not detected. Please install MetaMask.');
        return false;
      }
    } catch (error) {
      console.error('💥 Failed to initialize blockchain service:', error);
      toast.error('Failed to connect to blockchain');
      return false;
    }
  }

  // Get current wallet address
  async getCurrentWallet(): Promise<string | null> {
    if (!this.provider) return null;
    
    try {
      const signer = await this.provider.getSigner();
      const address = await signer.getAddress();
      return address;
    } catch (error) {
      console.error('💥 Failed to get wallet address:', error);
      return null;
    }
  }

  // Register user on blockchain
  async registerUser(publicKey: string): Promise<boolean> {
    if (!this.contract || !this.isInitialized) {
      toast.error('Blockchain service not initialized');
      return false;
    }

    try {
      const walletAddress = await this.getCurrentWallet();
      if (!walletAddress) return false;

      // Create message for signature
      const message = `Register user ${walletAddress} with public key ${publicKey} at ${Date.now()}`;
      const signature = await this.signMessage(message);

      // Call contract
      const tx = await this.contract.registerUser(publicKey, signature);
      await tx.wait();

      console.log('✅ User registered on blockchain');
      toast.success('User registered on blockchain');
      return true;
    } catch (error) {
      console.error('💥 Failed to register user:', error);
      toast.error('Failed to register user on blockchain');
      return false;
    }
  }

  // Verify user identity (admin function)
  async verifyUser(userWallet: string): Promise<boolean> {
    if (!this.contract || !this.isInitialized) {
      toast.error('Blockchain service not initialized');
      return false;
    }

    try {
      const tx = await this.contract.verifyUser(userWallet);
      await tx.wait();

      console.log('✅ User verified on blockchain');
      toast.success('User verified on blockchain');
      return true;
    } catch (error) {
      console.error('💥 Failed to verify user:', error);
      toast.error('Failed to verify user on blockchain');
      return false;
    }
  }

  // Verify message on blockchain
  async verifyMessage(
    messageHash: string,
    sender: string,
    recipient: string,
    signature: string
  ): Promise<boolean> {
    if (!this.contract || !this.isInitialized) {
      toast.error('Blockchain service not initialized');
      return false;
    }

    try {
      const tx = await this.contract.verifyMessage(
        messageHash,
        sender,
        recipient,
        signature
      );
      await tx.wait();

      console.log('✅ Message verified on blockchain');
      return true;
    } catch (error) {
      console.error('💥 Failed to verify message:', error);
      toast.error('Failed to verify message on blockchain');
      return false;
    }
  }

  // Batch verify messages (gas efficient)
  async batchVerifyMessages(
    messages: Array<{
      hash: string;
      sender: string;
      recipient: string;
      signature: string;
    }>
  ): Promise<boolean> {
    if (!this.contract || !this.isInitialized) {
      toast.error('Blockchain service not initialized');
      return false;
    }

    try {
      const messageHashes = messages.map(m => m.hash);
      const senders = messages.map(m => m.sender);
      const recipients = messages.map(m => m.recipient);
      const signatures = messages.map(m => m.signature);

      const tx = await this.contract.batchVerifyMessages(
        messageHashes,
        senders,
        recipients,
        signatures
      );
      await tx.wait();

      console.log(`✅ ${messages.length} messages verified on blockchain`);
      toast.success(`${messages.length} messages verified on blockchain`);
      return true;
    } catch (error) {
      console.error('💥 Failed to batch verify messages:', error);
      toast.error('Failed to verify messages on blockchain');
      return false;
    }
  }

  // Get user information from blockchain
  async getUser(walletAddress: string): Promise<BlockchainUser | null> {
    if (!this.contract || !this.isInitialized) {
      return null;
    }

    try {
      const user = await this.contract.getUser(walletAddress);
      return {
        walletAddress: user.walletAddress,
        publicKey: user.publicKey,
        registeredAt: user.registeredAt.toNumber(),
        isActive: user.isActive,
        reputation: user.reputation.toNumber(),
        isVerified: user.isVerified
      };
    } catch (error) {
      console.error('💥 Failed to get user:', error);
      return null;
    }
  }

  // Check if user is verified
  async isUserVerified(walletAddress: string): Promise<boolean> {
    if (!this.contract || !this.isInitialized) {
      return false;
    }

    try {
      return await this.contract.isUserVerified(walletAddress);
    } catch (error) {
      console.error('💥 Failed to check user verification:', error);
      return false;
    }
  }

  // Check if user is registered
  async isUserRegistered(walletAddress: string): Promise<boolean> {
    if (!this.contract || !this.isInitialized) {
      return false;
    }

    try {
      const user = await this.contract.getUser(walletAddress);
      return user.walletAddress !== ethers.ZeroAddress; // Check if user exists (not zero address)
    } catch (error) {
      console.error('💥 Failed to check user registration:', error);
      return false;
    }
  }

  // Get message verification
  async getMessageVerification(messageHash: string): Promise<MessageVerification | null> {
    if (!this.contract || !this.isInitialized) {
      return null;
    }

    try {
      const verification = await this.contract.getMessageVerification(messageHash);
      return {
        messageHash: verification.messageHash,
        sender: verification.sender,
        recipient: verification.recipient,
        timestamp: verification.timestamp.toNumber(),
        isVerified: verification.isVerified,
        signature: verification.signature
      };
    } catch (error) {
      console.error('💥 Failed to get message verification:', error);
      return null;
    }
  }

  // Get current system audit
  async getCurrentAudit(): Promise<SystemAudit | null> {
    if (!this.contract || !this.isInitialized) {
      return null;
    }

    try {
      const audit = await this.contract.getCurrentAudit();
      return {
        totalUsers: audit.totalUsers.toNumber(),
        totalMessages: audit.totalMessages.toNumber(),
        encryptedMessages: audit.encryptedMessages.toNumber(),
        lastAuditTime: audit.lastAuditTime.toNumber(),
        auditHash: audit.auditHash
      };
    } catch (error) {
      console.error('💥 Failed to get system audit:', error);
      return null;
    }
  }

  // Perform system audit (admin function)
  async performSystemAudit(): Promise<boolean> {
    if (!this.contract || !this.isInitialized) {
      toast.error('Blockchain service not initialized');
      return false;
    }

    try {
      const tx = await this.contract.performSystemAudit();
      await tx.wait();

      console.log('✅ System audit performed on blockchain');
      toast.success('System audit completed');
      return true;
    } catch (error) {
      console.error('💥 Failed to perform system audit:', error);
      toast.error('Failed to perform system audit');
      return false;
    }
  }

  // Sign message with private key
  async signMessage(message: string): Promise<string> {
    if (!this.provider) {
      throw new Error('Provider not initialized');
    }

    try {
      const signer = await this.provider.getSigner();
      return await signer.signMessage(message);
    } catch (error) {
      console.error('💥 Failed to sign message:', error);
      throw error;
    }
  }

  // Create message hash for verification
  createMessageHash(content: string, sender: string, recipient: string): string {
    return ethers.keccak256(
      ethers.AbiCoder.defaultAbiCoder().encode(
        ['string', 'address', 'address', 'uint256'],
        [content, sender, recipient, Date.now()]
      )
    );
  }

  // Get contract address
  getContractAddress(): string {
    return this.contractAddress;
  }

  // Set contract address (for testing)
  setContractAddress(address: string): void {
    this.contractAddress = address;
    if (this.provider && address) {
      this.provider.getSigner().then(signer => {
        this.contract = new ethers.Contract(
          address,
          NO_TOX_VERIFIER_ABI,
          signer
        );
      });
    }
  }

  // Check if service is initialized
  isServiceInitialized(): boolean {
    return this.isInitialized;
  }

  // Get network information
  async getNetworkInfo(): Promise<{ name: string; chainId: number } | null> {
    if (!this.provider) return null;

    try {
      const network = await this.provider.getNetwork();
      return {
        name: network.name || 'Unknown',
        chainId: Number(network.chainId)
      };
    } catch (error) {
      console.error('💥 Failed to get network info:', error);
      return null;
    }
  }

  // Listen to contract events
  setupEventListeners(): void {
    if (!this.contract) return;

    // User registration event
    this.contract.on('UserRegistered', (wallet, publicKey, timestamp) => {
      console.log('👤 User registered on blockchain:', wallet);
      toast.success(`New user registered: ${wallet.slice(0, 6)}...${wallet.slice(-4)}`);
    });

    // User verification event
    this.contract.on('UserVerified', (wallet, timestamp) => {
      console.log('✅ User verified on blockchain:', wallet);
      toast.success(`User verified: ${wallet.slice(0, 6)}...${wallet.slice(-4)}`);
    });

    // Message verification event
    this.contract.on('MessageVerified', (messageHash, sender, recipient) => {
      console.log('🔐 Message verified on blockchain:', messageHash);
    });

    // Reputation update event
    this.contract.on('ReputationUpdated', (wallet, newReputation) => {
      console.log('⭐ Reputation updated:', wallet, newReputation);
    });

    // System audit event
    this.contract.on('SystemAudited', (totalUsers, totalMessages, auditHash) => {
      console.log('📊 System audit completed:', { totalUsers, totalMessages, auditHash });
    });
  }
}

export default BlockchainService;
