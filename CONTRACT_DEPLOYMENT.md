# 🚀 NoTox Smart Contract Deployment Guide

## 📋 Prerequisites

1. **Node.js** installed (v16+)
2. **MetaMask** browser extension
3. **Local blockchain** (Hardhat network)

## 🔧 Step 1: Start Local Blockchain

```bash
# Start Hardhat local blockchain
npm run node
```

This will start a local blockchain on `http://127.0.0.1:8545` with test accounts.

## 📱 Step 2: Configure MetaMask

1. **Open MetaMask** extension
2. **Add Network**:
   - Network Name: `Hardhat Local`
   - New RPC URL: `http://127.0.0.1:8545`
   - Chain ID: `31337`
   - Currency Symbol: `ETH`
3. **Import Account** (use one of the test accounts from terminal):
   ```
   Account #0: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266
   Private Key: 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
   ```

## 🚀 Step 3: Deploy Contract

```bash
# Deploy to local Hardhat network
npm run deploy:local
```

## 📊 Step 4: Verify Deployment

After deployment, you should see:
```
🚀 Starting NoToxVerifier contract deployment...
👤 Deploying contracts with account: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266
💰 Account balance: 10000.0 ETH
📋 Deploying NoToxVerifier contract...
✅ NoToxVerifier deployed to: 0x5FbDB2315678afecb367f032d93F642f64180aa3
🔐 Admin wallet set to: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266
📊 Initial audit: { totalUsers: '0', totalMessages: '0', encryptedMessages: '0', ... }
💾 Contract address saved to .env file
🎉 Deployment completed successfully!
```

## ✅ Step 5: Update Frontend

The deployment script automatically updates your `.env` file with:
```env
VITE_CONTRACT_ADDRESS=0x5FbDB2315678afecb367f032d93F642f64180aa3
```

## 🧪 Step 6: Test Deployment

1. **Start your frontend**: `npm run dev`
2. **Go to**: `http://localhost:8080/blockchain-test`
3. **Click "Connect Wallet"** and approve MetaMask
4. **Click "Register User"** to register on blockchain
5. **Run tests** - all should pass ✅

## 🔧 Alternative: Deploy to Hardhat Test Network

If you don't want to run a local node:

```bash
# Deploy to built-in Hardhat network
npm run deploy:hardhat
```

## 📝 Contract Features

The deployed `NoToxVerifier` contract includes:

- ✅ **User Registration** with public key verification
- ✅ **Identity Verification** system for trusted users  
- ✅ **Message Verification** with digital signatures
- ✅ **Reputation System** for user trust scoring
- ✅ **System Auditing** for transparency
- ✅ **Admin Controls** for user management
- ✅ **Security Features** (pausable, reentrancy guard)

## 🛠️ Contract ABI

The contract ABI is automatically generated in `artifacts/NoToxVerifier.json` and used by the frontend.

## 🔍 Troubleshooting

### **MetaMask Issues:**
- Make sure MetaMask is unlocked
- Check network is set to `Hardhat Local` (Chain ID: 31337)
- Import test account if needed

### **Deployment Issues:**
- Ensure local blockchain is running (`npm run node`)
- Check account has sufficient balance (should have 10000 ETH)
- Verify Hardhat is properly installed

### **Connection Issues:**
- Restart frontend after updating `.env` file
- Check contract address is correctly set
- Verify MetaMask is on correct network

## 🎯 Success Indicators

When deployment is successful:
- ✅ Contract deployed with address
- ✅ `.env` file updated with contract address
- ✅ All blockchain tests pass
- ✅ User can register and verify messages
- ✅ Admin panel shows blockchain integration

## 📚 Next Steps

After successful deployment:
1. Test user registration and verification
2. Test message verification in chat
3. Explore admin panel features
4. Test reputation system
5. Verify audit functionality

**Your NoTox platform now has a fully functional blockchain verification system!** 🎉
