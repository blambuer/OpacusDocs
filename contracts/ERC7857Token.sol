// SPDX-License-Identifier: MIT
pragma solidity ^0.8.21;

/**
 * ERC-7857 standalone implementation (no ERC721 inheritance)
 *
 * - Implements token ownership, approvals, operator approvals without inheriting ERC721.
 * - Adds ERC-7857 features: secure transfer (oracle-verified re-encryption), clone, usage authorization.
 * - Uses OpenZeppelin's ERC2981 for royalties and ERC165 support.
 *
 * Notes:
 * - Oracle must implement IOracle.verifyProof(bytes) => bool and should bind proof to (tokenId, from, to, newHash, newURI, expiry).
 * - sealedKey bytes are kept off-chain; contract only stores hashes/URIs and verifies proofs.
 */

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/security/Pausable.sol";
import "@openzeppelin/contracts/token/common/ERC2981.sol";
import "@openzeppelin/contracts/utils/Strings.sol";

interface IOracle {
    function verifyProof(bytes calldata proof) external view returns (bool);
}

interface IERC7857 {
    function transfer(
        address from,
        address to,
        uint256 tokenId,
        bytes calldata sealedKey,
        bytes calldata proof
    ) external;

    function clone(
        address to,
        uint256 tokenId,
        bytes calldata sealedKey,
        bytes calldata proof
    ) external returns (uint256 newTokenId);

    function authorizeUsage(
        uint256 tokenId,
        address executor,
        bytes calldata permissions
    ) external;
}

contract ERC7857Token is Ownable, ReentrancyGuard, Pausable, ERC2981, IERC7857 {
    using Strings for uint256;

    // --- Token storage (minimal ERC721-like) ---
    string public name;
    string public symbol;

    uint256 private _nextTokenId = 1;

    mapping(uint256 => address) private _owners;              // tokenId => owner
    mapping(address => uint256) private _balances;           // owner => balance
    mapping(uint256 => address) private _tokenApprovals;     // tokenId => approved address
    mapping(address => mapping(address => bool)) private _operatorApprovals; // owner => operator => approved

    // --- ERC-7857 specific storage ---
    mapping(uint256 => bytes32) private _metadataHashes;     // tokenId => metadataHash (hash of encrypted metadata)
    mapping(uint256 => string) private _encryptedURIs;       // tokenId => encrypted URI (0G Storage URI)
    mapping(uint256 => mapping(address => bytes)) private _authorizations; // legacy: raw permissions bytes (if needed)

    // usage grants with time windows
    struct UsageGrant { bytes32 permissionsHash; uint64 start; uint64 end; }
    mapping(uint256 => mapping(address => UsageGrant)) public usageAuth; // tokenId => executor => grant

    // oracle
    address public oracle;
    uint256 public constant PROOF_VALIDITY_PERIOD = 1 hours;

    // events (ERC721-compatible subset + INFT-specific)
    event Transfer(address indexed from, address indexed to, uint256 indexed tokenId);
    event Approval(address indexed owner, address indexed approved, uint256 indexed tokenId);
    event ApprovalForAll(address indexed owner, address indexed operator, bool approved);

    event MetadataUpdated(uint256 indexed tokenId, bytes32 newHash, string newURI);
    event UsageAuthorized(uint256 indexed tokenId, address indexed executor, bytes32 permissionsHash, uint64 start, uint64 end);
    event UsageRevoked(uint256 indexed tokenId, address indexed executor);
    event OracleUpdated(address oldOracle, address newOracle);
    event MintFailed(address indexed to, string reason); // Hata ayıklama için ek event

    // --- Constructor ---
    constructor(string memory _name, string memory _symbol, address _oracle, address defaultRoyaltyReceiver, uint96 defaultRoyaltyBps) 
        Ownable(msg.sender)
        ERC2981()
    {
        name = _name;
        symbol = _symbol;
        oracle = _oracle;
        if (defaultRoyaltyReceiver == address(0)) {
            _setDefaultRoyalty(msg.sender, defaultRoyaltyBps);
        } else {
            _setDefaultRoyalty(defaultRoyaltyReceiver, defaultRoyaltyBps);
        }
    }

    // --- Modifiers ---
    modifier exists(uint256 tokenId) {
        require(_owners[tokenId] != address(0), "Nonexistent token");
        _;
    }

    modifier onlyApprovedOrOwner(uint256 tokenId) {
        address owner = ownerOf(tokenId);
        require(owner != address(0), "Nonexistent");
        require(
            msg.sender == owner || getApproved(tokenId) == msg.sender || isApprovedForAll(owner, msg.sender),
            "Not owner/approved"
        );
        _;
    }

    modifier validProof(bytes calldata proof) {
        require(oracle != address(0), "Oracle not set");
        require(IOracle(oracle).verifyProof(proof), "Invalid proof");
        _;
    }

    // --- ERC721-like views ---
    function ownerOf(uint256 tokenId) public view returns (address) {
        return _owners[tokenId];
    }

    function balanceOf(address owner) public view returns (uint256) {
        require(owner != address(0), "zero address");
        return _balances[owner];
    }

    function getApproved(uint256 tokenId) public view exists(tokenId) returns (address) {
        return _tokenApprovals[tokenId];
    }

    function isApprovedForAll(address owner, address operator) public view returns (bool) {
        return _operatorApprovals[owner][operator];
    }

    // --- ERC721-like approvals ---
    function approve(address to, uint256 tokenId) external exists(tokenId) {
        address owner = ownerOf(tokenId);
        require(msg.sender == owner || isApprovedForAll(owner, msg.sender), "Not owner nor operator");
        _tokenApprovals[tokenId] = to;
        emit Approval(owner, to, tokenId);
    }

    function setApprovalForAll(address operator, bool approved) external {
        _operatorApprovals[msg.sender][operator] = approved;
        emit ApprovalForAll(msg.sender, operator, approved);
    }

    // --- Internal mint / burn / transfer (no ERC721 inheritance) ---
    function _mint(address to, uint256 tokenId) internal {
        require(to != address(0), "mint to 0");
        require(_owners[tokenId] == address(0), "already minted");

        _owners[tokenId] = to;
        _balances[to] += 1;

        emit Transfer(address(0), to, tokenId);
    }

    function _burn(uint256 tokenId) internal exists(tokenId) {
        address owner = ownerOf(tokenId);

        // Clear approvals
        delete _tokenApprovals[tokenId];

        _balances[owner] -= 1;
        delete _owners[tokenId];
        delete _metadataHashes[tokenId];
        delete _encryptedURIs[tokenId];

        emit Transfer(owner, address(0), tokenId);
    }

    function _transferInternal(address from, address to, uint256 tokenId) internal exists(tokenId) {
        require(ownerOf(tokenId) == from, "from not owner");
        require(to != address(0), "to 0");

        // Clear approvals
        delete _tokenApprovals[tokenId];

        // Update balances and ownership
        _balances[from] -= 1;
        _balances[to] += 1;
        _owners[tokenId] = to;

        emit Transfer(from, to, tokenId);
    }

    // --- Public mint (owner only) ---
    function mint(address to, string calldata encryptedURI, bytes32 metadataHash, address royaltyReceiver, uint96 royaltyBps) external whenNotPaused returns (uint256) {
        require(bytes(encryptedURI).length != 0, "empty URI");
        require(userUdids[msg.sender] != 0x0, "UDID required");
        uint256 tokenId = _nextTokenId++;
        if (to == address(0)) {
            emit MintFailed(to, "Invalid recipient address");
            revert("Invalid recipient address");
        }
        _mint(to, tokenId);
        _metadataHashes[tokenId] = metadataHash;
        _encryptedURIs[tokenId] = encryptedURI;

        if (royaltyReceiver != address(0)) {
            _setTokenRoyalty(tokenId, royaltyReceiver, royaltyBps);
        } else {
            // if not provided, token uses default royalty from ERC2981
        }

        return tokenId;
    }

    // --- IERC7857.transfer implementation (secure transfer) ---
    /**
     * proof must be abi.encode(
     *   bytes32 newHash,
     *   string newURI,
     *   uint256 pTokenId,
     *   address pFrom,
     *   address pTo,
     *   uint64 expiry
     * )
     *
     * oracle.verifyProof(proof) must return true and proof contents must match params.
     */
    function transfer(
        address from,
        address to,
        uint256 tokenId,
        bytes calldata /* sealedKey */,
        bytes calldata proof
    ) external override nonReentrant whenNotPaused validProof(proof) {
        // require caller is owner/approved
        require(
            msg.sender == ownerOf(tokenId) || getApproved(tokenId) == msg.sender || isApprovedForAll(ownerOf(tokenId), msg.sender),
            "Not owner/approved"
        );

        // decode proof and bind context
        (bytes32 newHash, string memory newURI, uint256 pTokenId, address pFrom, address pTo, uint64 expiry) =
            abi.decode(proof, (bytes32, string, uint256, address, address, uint64));

        require(pTokenId == tokenId, "tokenId mismatch");
        require(pFrom == from, "from mismatch");
        require(pTo == to, "to mismatch");
        require(expiry == 0 || block.timestamp <= expiry, "proof expired");

        // Update metadata on-chain (hash & optional URI)
        _metadataHashes[tokenId] = newHash;
        if (bytes(newURI).length != 0) {
            _encryptedURIs[tokenId] = newURI;
        }

        // Transfer ownership
        _transferInternal(from, to, tokenId);

        emit MetadataUpdated(tokenId, newHash, newURI);
    }

    // --- Clone: mint a fresh token that references same metadata (or optionally updated) ---
    function clone(
        address to,
        uint256 tokenId,
        bytes calldata /* sealedKey */,
        bytes calldata proof
    ) external override nonReentrant whenNotPaused validProof(proof) returns (uint256 newTokenId) {
        // require caller is owner/approved of original token
        require(
            msg.sender == ownerOf(tokenId) || getApproved(tokenId) == msg.sender || isApprovedForAll(ownerOf(tokenId), msg.sender),
            "Not owner/approved"
        );

        // Decode proof directly and minimize stack usage
        (bytes32 newHash, string memory newURI, uint256 pTokenId, , , uint64 expiry) = abi.decode(proof, (bytes32, string, uint256, address, address, uint64));
        require(pTokenId == tokenId, "tokenId mismatch");
        require(expiry == 0 || block.timestamp <= expiry, "proof expired");

        // Mint new token with updated or original metadata
        newTokenId = _nextTokenId++;
        if (to == address(0)) {
            emit MintFailed(to, "Invalid recipient address");
            revert("Invalid recipient address");
        }
        _mint(to, newTokenId);
        _metadataHashes[newTokenId] = newHash;

        // Use memory copy for ternary to avoid stack overflow
        string memory currentURI = _encryptedURIs[tokenId];
        string memory finalURI = bytes(newURI).length != 0 ? newURI : currentURI;
        _encryptedURIs[newTokenId] = finalURI;

        emit MetadataUpdated(newTokenId, newHash, finalURI);
        return newTokenId;
    }

    // --- Usage authorization (simple grants with time windows) ---
    function authorizeUsage(uint256 tokenId, address executor, bytes calldata permissions) external override whenNotPaused {
        require(ownerOf(tokenId) == msg.sender || isApprovedForAll(ownerOf(tokenId), msg.sender) || getApproved(tokenId) == msg.sender, "Not owner/approved");
        require(executor != address(0), "executor 0");
        bytes32 ph = keccak256(permissions);
        usageAuth[tokenId][executor] = UsageGrant({ permissionsHash: ph, start: uint64(block.timestamp), end: 0 });
        emit UsageAuthorized(tokenId, executor, ph, uint64(block.timestamp), 0);
    }

    function authorizeUsageTimed(uint256 tokenId, address executor, bytes calldata permissions, uint64 startTime, uint64 endTime) external whenNotPaused {
        require(ownerOf(tokenId) == msg.sender || isApprovedForAll(ownerOf(tokenId), msg.sender) || getApproved(tokenId) == msg.sender, "Not owner/approved");
        require(executor != address(0), "executor 0");
        require(endTime == 0 || endTime > startTime, "bad window");
        bytes32 ph = keccak256(permissions);
        usageAuth[tokenId][executor] = UsageGrant({ permissionsHash: ph, start: startTime, end: endTime });
        emit UsageAuthorized(tokenId, executor, ph, startTime, endTime);
    }

    function revokeUsage(uint256 tokenId, address executor) external whenNotPaused {
        require(ownerOf(tokenId) == msg.sender || isApprovedForAll(ownerOf(tokenId), msg.sender) || getApproved(tokenId) == msg.sender, "Not owner/approved");
        delete usageAuth[tokenId][executor];
        emit UsageRevoked(tokenId, executor);
    }

    function isUsageAuthorized(uint256 tokenId, address executor, bytes calldata permissions) external view returns (bool) {
        UsageGrant memory g = usageAuth[tokenId][executor];
        if (g.permissionsHash == bytes32(0)) return false;
        if (g.permissionsHash != keccak256(permissions)) return false;
        if (g.start != 0 && block.timestamp < g.start) return false;
        if (g.end != 0 && block.timestamp > g.end) return false;
        return true;
    }

    // --- Reads for metadata ---
    function getMetadataHash(uint256 tokenId) external view exists(tokenId) returns (bytes32) {
        return _metadataHashes[tokenId];
    }

    function getEncryptedURI(uint256 tokenId) external view exists(tokenId) returns (string memory) {
        return _encryptedURIs[tokenId];
    }

    // --- Approve/transferFrom compatibility (optional helper) ---
    function transferFrom(address from, address to, uint256 tokenId) external whenNotPaused nonReentrant {
        // standard ERC721 transferFrom without re-encryption — allowed only if caller is owner/approved
        require(_owners[tokenId] == from, "from mismatch");
        require(msg.sender == from || getApproved(tokenId) == msg.sender || isApprovedForAll(from, msg.sender), "Not owner/approved");
        _transferInternal(from, to, tokenId);
    }

    // --- Admin setters ---
    function setOracle(address _oracle) external onlyOwner {
        emit OracleUpdated(oracle, _oracle);
        oracle = _oracle;
    }

    function pause() external onlyOwner { _pause(); }
    function unpause() external onlyOwner { _unpause(); }

    // allow owner to set per-token royalty (uses ERC2981)
    function setTokenRoyalty(uint256 tokenId, address receiver, uint96 bps) external onlyOwner {
        require(_owners[tokenId] != address(0), "no token");
        _setTokenRoyalty(tokenId, receiver, bps);
    }

    function setDefaultRoyalty(address receiver, uint96 bps) external onlyOwner {
        _setDefaultRoyalty(receiver, bps);
    }

    function deleteDefaultRoyalty() external onlyOwner {
        _deleteDefaultRoyalty();
    }

    function deleteTokenRoyalty(uint256 tokenId) external onlyOwner {
        _resetTokenRoyalty(tokenId);
    }

    // --- ERC165 / ERC2981 support ---
    function supportsInterface(bytes4 interfaceId) public view virtual override(ERC2981) returns (bool) {
        return interfaceId == type(IERC7857).interfaceId || super.supportsInterface(interfaceId);
    }

    // --- Metadata admin update (owner or approved) ---
    function updateMetadata(uint256 tokenId, bytes32 newHash, string calldata newURI) external whenNotPaused {
        require(msg.sender == ownerOf(tokenId) || getApproved(tokenId) == msg.sender || isApprovedForAll(ownerOf(tokenId), msg.sender), "Not owner/approved");
        _metadataHashes[tokenId] = newHash;
        if (bytes(newURI).length != 0) {
            _encryptedURIs[tokenId] = newURI;
        }
        string memory currentURI = _encryptedURIs[tokenId]; // Copy storage to memory
        string memory finalURI = bytes(newURI).length != 0 ? newURI : currentURI; // Type-safe assignment
        emit MetadataUpdated(tokenId, newHash, finalURI);
    }

    // --- Emergency burn for owner (optional admin) ---
    function adminBurn(uint256 tokenId) external onlyOwner {
        _burn(tokenId);
    }
}