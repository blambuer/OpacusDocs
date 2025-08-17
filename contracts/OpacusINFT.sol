// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721Royalty.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

interface IOracle {
    function verifyProof(bytes calldata proof) external view returns (bool);
}

contract OpacusINFT is ERC721Royalty, Ownable, ReentrancyGuard {
    // State variables for INFT metadata and security
    mapping(uint256 => bytes32) private _metadataHashes; // Hash of encrypted metadata for verification
    mapping(uint256 => string) private _encryptedURIs; // 0G Storage URI for encrypted digital twin data
    mapping(uint256 => mapping(address => bytes)) private _authorizations; // Authorized usage permissions

    address public oracle; // Oracle address for proof verification (TEE/ZKP)
    uint256 private _nextTokenId = 1; // Token ID counter

    // Events
    event MetadataUpdated(uint256 indexed tokenId, bytes32 newHash);
    event UsageAuthorized(uint256 indexed tokenId, address indexed executor);
    event OracleUpdated(address oldOracle, address newOracle);

    // Constructor
    constructor(
        string memory name,
        string memory symbol,
        address _oracle,
        address defaultRoyaltyReceiver,
        uint96 defaultRoyaltyBps
    ) ERC721(name, symbol) Ownable(msg.sender) {
        oracle = _oracle;
        _setDefaultRoyalty(defaultRoyaltyReceiver, defaultRoyaltyBps);
    }

    // Modifier for valid proof verification
    modifier validProof(bytes calldata proof) {
        require(oracle != address(0), "Oracle not set");
        require(IOracle(oracle).verifyProof(proof), "Invalid proof");
        _;
    }

    // Mint a new INFT for a digital twin - removed onlyOwner modifier
    function mint(
        address to,
        string calldata encryptedURI, // 0G Storage URI for encrypted metadata
        bytes32 metadataHash, // Hash of metadata for verification
        address royaltyReceiver,
        uint96 royaltyBps
    function mint(address to, string calldata encryptedURI, bytes32 metadataHash, address royaltyReceiver, uint96 royaltyBps) external onlyOwner whenNotPaused returns (uint256) {
        require(to != address(0), "Invalid recipient");
        uint256 tokenId = _nextTokenId++;
        _safeMint(to, tokenId);

        _encryptedURIs[tokenId] = encryptedURI;
        _metadataHashes[tokenId] = metadataHash;
        
        // Set token-specific royalty
        _setTokenRoyalty(tokenId, royaltyReceiver, royaltyBps);

        return tokenId;
    }

    // Secure transfer with metadata re-encryption
    function transfer(
        address from,
        address to,
        uint256 tokenId,
        bytes calldata sealedKey,
        bytes calldata proof
    ) external nonReentrant validProof(proof) {
        require(ownerOf(tokenId) == from, "Not owner");
        require(to != address(0), "Invalid recipient");

        // Update metadata access for new owner
        _updateMetadataAccess(tokenId, to, sealedKey, proof);

        // Transfer NFT ownership
        _transfer(from, to, tokenId);

        emit MetadataUpdated(tokenId, keccak256(sealedKey));
    }

    // Clone function to create a new INFT with same metadata
    function clone(
        address to,
        uint256 tokenId,
        bytes calldata sealedKey,
        bytes calldata proof
    ) external validProof(proof) returns (uint256) {
        require(ownerOf(tokenId) == msg.sender, "Not owner");
        require(to != address(0), "Invalid recipient");

        uint256 newTokenId = _nextTokenId++;
        _safeMint(to, newTokenId);

        // Copy metadata and update access
        _metadataHashes[newTokenId] = _metadataHashes[tokenId];
        _encryptedURIs[newTokenId] = _encryptedURIs[tokenId];
        _updateMetadataAccess(newTokenId, to, sealedKey, proof);

        emit MetadataUpdated(newTokenId, keccak256(sealedKey));
        return newTokenId;
    }

    // Authorize usage without ownership transfer
    function authorizeUsage(
        uint256 tokenId,
        address executor,
        bytes calldata permissions
    ) external {
        require(ownerOf(tokenId) == msg.sender, "Not owner");
        require(executor != address(0), "Invalid executor");

        _authorizations[tokenId][executor] = permissions;
        emit UsageAuthorized(tokenId, executor);
    }

    // Internal function to update metadata access during transfer/clone
    function _updateMetadataAccess(
        uint256 tokenId,
        address newOwner,
        bytes calldata sealedKey,
        bytes calldata proof
    ) internal {
        // Extract new hash from proof (assuming first 32 bytes of proof is hash)
        bytes32 newHash = bytes32(proof[0:32]);
        _metadataHashes[tokenId] = newHash;

        // Update encrypted URI if provided in proof (assuming URI starts after 32 bytes)
        if (proof.length > 32) {
            string memory newURI = string(proof[32:]);
            _encryptedURIs[tokenId] = newURI;
        }
    }

    // Getters for metadata and authorizations
    function getMetadataHash(uint256 tokenId) external view returns (bytes32) {
        return _metadataHashes[tokenId];
    }

    function getEncryptedURI(uint256 tokenId) external view returns (string memory) {
        return _encryptedURIs[tokenId];
    }

    function getAuthorization(uint256 tokenId, address executor) external view returns (bytes memory) {
        return _authorizations[tokenId][executor];
    }

    // Update oracle address (only owner)
    function updateOracle(address newOracle) external onlyOwner {
        require(newOracle != address(0), "Invalid oracle");
        address oldOracle = oracle;
        oracle = newOracle;
        emit OracleUpdated(oldOracle, newOracle);
    }

    // Override supportsInterface to include ERC721Royalty
    function supportsInterface(bytes4 interfaceId) public view virtual override(ERC721Royalty) returns (bool) {
        return super.supportsInterface(interfaceId);
    }
}