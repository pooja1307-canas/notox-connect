import { ethers } from 'ethers';

export default async function(hre) {
  console.log('🚀 Starting NoToxVerifier contract deployment...');

  // Get the deployer account
  const [deployer] = await hre.ethers.getSigners();
  console.log('👤 Deploying contracts with account:', deployer.address);

  // Check account balance
  const balance = await deployer.getBalance();
  console.log('💰 Account balance:', ethers.formatEther(balance), 'ETH');

  // Deploy the contract
  console.log('📋 Deploying NoToxVerifier contract...');
  const NoToxVerifier = await hre.ethers.getContractFactory('NoToxVerifier');
  const noToxVerifier = await NoToxVerifier.deploy(deployer.address); // Set deployer as admin

  await noToxVerifier.waitForDeployment();
  const contractAddress = await noToxVerifier.getAddress();
  console.log('✅ NoToxVerifier deployed to:', contractAddress);

  // Verify deployment
  const adminWallet = await noToxVerifier.adminWallet();
  console.log('🔐 Admin wallet set to:', adminWallet);

  // Get initial system audit
  const audit = await noToxVerifier.getCurrentAudit();
  console.log('📊 Initial audit:', {
    totalUsers: audit.totalUsers.toString(),
    totalMessages: audit.totalMessages.toString(),
    encryptedMessages: audit.encryptedMessages.toString(),
    lastAuditTime: new Date(Number(audit.lastAuditTime) * 1000).toLocaleString()
  });

  // Save contract address to .env file
  const fs = await import('fs/promises');
  const envContent = `# Blockchain Configuration
VITE_CONTRACT_ADDRESS=${contractAddress}

# Backend Configuration  
VITE_API_URL=http://localhost:5000

# Relay Server Configuration
VITE_RELAY_URL=ws://localhost:8082
`;

  await fs.writeFile('.env', envContent);
  console.log('💾 Contract address saved to .env file');

  console.log('🎉 Deployment completed successfully!');
  console.log('📝 Contract address:', contractAddress);
  console.log('🌐 Network:', await noToxVerifier.runner.provider.getNetwork());
  console.log('🔐 Admin wallet:', deployer.address);
}
