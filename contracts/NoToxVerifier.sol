// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "@openzeppelin/contracts/utils/cryptography/ECDSA.sol";

/**
 * @title NoToxVerifier
 * @dev Smart contract for verifying encrypted messaging operations on NoTox platform
 * @notice Provides decentralized verification of user identities, message integrity, and system operations
 */
contract NoToxVerifier is Ownable, ReentrancyGuard, Pausable {
    using ECDSA for bytes32;

    // Constants
    uint256 public constant MIN_REPUTATION = 100;
    uint256 public constant VERIFICATION_THRESHOLD = 500;
    uint256 public constant MAX_REPUTATION = 1000;

    // Constructor
    constructor(address _initialOwner) Ownable(_initialOwner) {
        require(_initialOwner != address(0), "NoTox: Invalid admin wallet");
        adminWallet = _initialOwner;
        currentAudit = SystemAudit({
            totalUsers: 0,
            totalMessages: 0,
            encryptedMessages: 0,
            lastAuditTime: block.timestamp,
            auditHash: bytes32(0)
        });
    }

    // Structs
    struct User {
        address walletAddress;
        string publicKey;
        uint256 registeredAt;
        bool isActive;
        uint256 reputation;
        bool isVerified;
    }

    struct MessageVerification {
        bytes32 messageHash;
        address sender;
        address recipient;
        uint256 timestamp;
        bool isVerified;
        bytes signature;
    }

    struct SystemAudit {
        uint256 totalUsers;
        uint256 totalMessages;
        uint256 encryptedMessages;
        uint256 lastAuditTime;
        bytes32 auditHash;
    }

    // State variables
    mapping(address => User) public users;
    mapping(bytes32 => MessageVerification) public messageVerifications;
    mapping(address => uint256) public nonces;
    
    address public adminWallet;
    SystemAudit public currentAudit;
    
    uint256 public constant MAX_MESSAGES_PER_USER = 1000;
    
    // Events
    event UserRegistered(address indexed wallet, string publicKey, uint256 timestamp);
    event UserVerified(address indexed wallet, uint256 timestamp);
    event MessageVerified(bytes32 indexed messageHash, address indexed sender, address indexed recipient);
    event ReputationUpdated(address indexed wallet, uint256 newReputation);
    event SystemAudited(uint256 totalUsers, uint256 totalMessages, bytes32 auditHash);
    event ContractPaused(address indexed by);
    event ContractUnpaused(address indexed by);
    event AdminWalletChanged(address indexed oldWallet, address indexed newWallet);

    // Modifiers
    modifier onlyAdmin() {
        require(msg.sender == adminWallet || msg.sender == owner(), "NoTox: Admin access required");
        _;
    }

    modifier onlyVerifiedUser() {
        require(users[msg.sender].isVerified, "NoTox: User not verified");
        _;
    }

    modifier hasReputation(uint256 _minReputation) {
        require(users[msg.sender].reputation >= _minReputation, "NoTox: Insufficient reputation");
        _;
    }

    // Functions

    /**
     * @dev Register a new user with their public key
     * @param _publicKey The user's encryption public key
     * @param _signature Signature proving ownership of the public key
     */
    function registerUser(
        string memory _publicKey,
        bytes memory _signature
    ) external whenNotPaused nonReentrant {
        require(users[msg.sender].walletAddress == address(0), "NoTox: User already registered");
        require(bytes(_publicKey).length > 0, "NoTox: Invalid public key");

        // Verify signature
        bytes32 messageHash = keccak256(abi.encodePacked(msg.sender, _publicKey, block.timestamp));
        require(_verifyMessageSignature(messageHash, _signature, msg.sender), "NoTox: Invalid signature");

        // Create user
        users[msg.sender] = User({
            walletAddress: msg.sender,
            publicKey: _publicKey,
            registeredAt: block.timestamp,
            isActive: true,
            reputation: MIN_REPUTATION,
            isVerified: false
        });

        currentAudit.totalUsers++;
        
        emit UserRegistered(msg.sender, _publicKey, block.timestamp);
    }

    /**
     * @dev Verify a user's identity (admin function)
     * @param _userWallet The wallet address to verify
     */
    function verifyUser(address _userWallet) external onlyAdmin {
        require(users[_userWallet].walletAddress != address(0), "NoTox: User not registered");
        require(!users[_userWallet].isVerified, "NoTox: User already verified");

        users[_userWallet].isVerified = true;
        users[_userWallet].reputation += 500; // Bonus reputation for verification

        emit UserVerified(_userWallet, block.timestamp);
        emit ReputationUpdated(_userWallet, users[_userWallet].reputation);
    }

    /**
     * @dev Verify message integrity and authenticity
     * @param _messageHash Hash of the encrypted message
     * @param _sender Sender's wallet address
     * @param _recipient Recipient's wallet address
     * @param _signature Digital signature of the message
     */
    function verifyMessage(
        bytes32 _messageHash,
        address _sender,
        address _recipient,
        bytes memory _signature
    ) external whenNotPaused onlyVerifiedUser nonReentrant {
        require(users[_sender].isVerified, "NoTox: Sender not verified");
        require(users[_recipient].isVerified, "NoTox: Recipient not verified");
        require(messageVerifications[_messageHash].timestamp == 0, "NoTox: Message already verified");

        // Verify message signature
        bytes32 signedHash = keccak256(abi.encodePacked(_messageHash, _sender, _recipient, block.timestamp));
        require(_verifyMessageSignature(signedHash, _signature, _sender), "NoTox: Invalid message signature");

        // Record verification
        messageVerifications[_messageHash] = MessageVerification({
            messageHash: _messageHash,
            sender: _sender,
            recipient: _recipient,
            timestamp: block.timestamp,
            isVerified: true,
            signature: _signature
        });

        // Update audit
        currentAudit.totalMessages++;
        currentAudit.encryptedMessages++;

        // Update reputation
        _updateReputation(_sender, 10);
        _updateReputation(_recipient, 5);

        emit MessageVerified(_messageHash, _sender, _recipient);
    }

    /**
     * @dev Batch verify multiple messages (gas efficient)
     * @param _messageHashes Array of message hashes
     * @param _senders Array of sender addresses
     * @param _recipients Array of recipient addresses
     * @param _signatures Array of signatures
     */
    function batchVerifyMessages(
        bytes32[] memory _messageHashes,
        address[] memory _senders,
        address[] memory _recipients,
        bytes[] memory _signatures
    ) external whenNotPaused onlyVerifiedUser nonReentrant {
        require(_messageHashes.length == _senders.length, "NoTox: Array length mismatch");
        require(_messageHashes.length == _recipients.length, "NoTox: Array length mismatch");
        require(_messageHashes.length == _signatures.length, "NoTox: Array length mismatch");
        require(_messageHashes.length <= 50, "NoTox: Batch size too large");

        for (uint256 i = 0; i < _messageHashes.length; i++) {
            _verifySingleMessage(
                _messageHashes[i],
                _senders[i],
                _recipients[i],
                _signatures[i]
            );
        }
    }

    /**
     * @dev Perform system audit
     */
    function performSystemAudit() external onlyAdmin {
        bytes32 auditHash = keccak256(abi.encodePacked(
            currentAudit.totalUsers,
            currentAudit.totalMessages,
            currentAudit.encryptedMessages,
            block.timestamp
        ));

        currentAudit.lastAuditTime = block.timestamp;
        currentAudit.auditHash = auditHash;

        emit SystemAudited(currentAudit.totalUsers, currentAudit.totalMessages, auditHash);
    }

    /**
     * @dev Update user reputation
     * @param _user User wallet address
     * @param _newReputation New reputation score
     */
    function updateReputation(address _user, uint256 _newReputation) external onlyAdmin {
        require(users[_user].walletAddress != address(0), "NoTox: User not registered");
        users[_user].reputation = _newReputation;
        emit ReputationUpdated(_user, _newReputation);
    }

    /**
     * @dev Deactivate a user (admin function)
     * @param _userWallet User wallet to deactivate
     */
    function deactivateUser(address _userWallet) external onlyAdmin {
        require(users[_userWallet].walletAddress != address(0), "NoTox: User not registered");
        users[_userWallet].isActive = false;
    }

    /**
     * @dev Change admin wallet
     * @param _newAdminWallet New admin wallet address
     */
    function changeAdminWallet(address _newAdminWallet) external onlyOwner {
        require(_newAdminWallet != address(0), "NoTox: Invalid admin wallet");
        address oldWallet = adminWallet;
        adminWallet = _newAdminWallet;
        emit AdminWalletChanged(oldWallet, _newAdminWallet);
    }

    /**
     * @dev Pause contract (emergency function)
     */
    function pause() external onlyAdmin {
        _pause();
        emit ContractPaused(msg.sender);
    }

    /**
     * @dev Unpause contract
     */
    function unpause() external onlyAdmin {
        _unpause();
        emit ContractUnpaused(msg.sender);
    }

    /**
     * @dev Get user information
     * @param _wallet User wallet address
     */
    function getUser(address _wallet) external view returns (User memory) {
        return users[_wallet];
    }

    /**
     * @dev Get message verification
     * @param _messageHash Message hash
     */
    function getMessageVerification(bytes32 _messageHash) external view returns (MessageVerification memory) {
        return messageVerifications[_messageHash];
    }

    /**
     * @dev Check if user is verified
     * @param _wallet User wallet address
     */
    function isUserVerified(address _wallet) external view returns (bool) {
        return users[_wallet].isVerified;
    }

    /**
     * @dev Get current system audit
     */
    function getCurrentAudit() external view returns (SystemAudit memory) {
        return currentAudit;
    }

    // Internal functions

    function _verifyMessageSignature(
        bytes32 _messageHash,
        bytes memory _signature,
        address _signer
    ) internal pure returns (bool) {
        bytes32 ethSignedMessageHash = keccak256(
            abi.encodePacked("\x19Ethereum Signed Message:\n32", _messageHash)
        );
        return ethSignedMessageHash.recover(_signature) == _signer;
    }

    function _verifySingleMessage(
        bytes32 _messageHash,
        address _sender,
        address _recipient,
        bytes memory _signature
    ) internal {
        require(users[_sender].isVerified, "NoTox: Sender not verified");
        require(users[_recipient].isVerified, "NoTox: Recipient not verified");
        require(messageVerifications[_messageHash].timestamp == 0, "NoTox: Message already verified");

        bytes32 signedHash = keccak256(abi.encodePacked(_messageHash, _sender, _recipient, block.timestamp));
        require(_verifyMessageSignature(signedHash, _signature, _sender), "NoTox: Invalid message signature");

        messageVerifications[_messageHash] = MessageVerification({
            messageHash: _messageHash,
            sender: _sender,
            recipient: _recipient,
            timestamp: block.timestamp,
            isVerified: true,
            signature: _signature
        });

        currentAudit.totalMessages++;
        currentAudit.encryptedMessages++;

        _updateReputation(_sender, 10);
        _updateReputation(_recipient, 5);

        emit MessageVerified(_messageHash, _sender, _recipient);
    }

    function _updateReputation(address _user, uint256 _amount) internal {
        users[_user].reputation += _amount;
        emit ReputationUpdated(_user, users[_user].reputation);
    }
}
