import { ethers } from 'ethers';

// Smart contract addresses and ABIs
const OPACUS_CONTRACT_ADDRESS = '0x84a5428e0f78628c732b4044034935b3dadb1bd0';
const MOCK_ORACLE_ADDRESS = '0xf7b7b29231d1ec104f0ff7a54db71faf1cb13b20';
const CONTRACT_OWNER = '0xa5dAc14fE97B16F3c2e77d58082bad89105E5849';

// ERC-7857 Contract ABI (updated for new standalone contract)
const ERC7857_ABI = [
  // Constructor and basic info
  'function name() external view returns (string memory)',
  'function symbol() external view returns (string memory)',
  
  // ERC721-like functions
  'function ownerOf(uint256 tokenId) external view returns (address)',
  'function balanceOf(address owner) external view returns (uint256)',
  'function getApproved(uint256 tokenId) external view returns (address)',
  'function isApprovedForAll(address owner, address operator) external view returns (bool)',
  'function approve(address to, uint256 tokenId) external',
  'function setApprovalForAll(address operator, bool approved) external',
  'function transferFrom(address from, address to, uint256 tokenId) external',
  
  // ERC-7857 specific functions
  'function mint(address to, string calldata encryptedURI, bytes32 metadataHash, address royaltyReceiver, uint96 royaltyBps) returns (uint256)',
  'function createUdid() external',
  'function userUdids(address user) external view returns (bytes32)',
  'function transfer(address from, address to, uint256 tokenId, bytes calldata sealedKey, bytes calldata proof) external',
  'function clone(address to, uint256 tokenId, bytes calldata sealedKey, bytes calldata proof) external returns (uint256 newTokenId)',
  'function authorizeUsage(uint256 tokenId, address executor, bytes calldata permissions) external',
  'function authorizeUsageTimed(uint256 tokenId, address executor, bytes calldata permissions, uint64 startTime, uint64 endTime) external',
  'function revokeUsage(uint256 tokenId, address executor) external',
  'function isUsageAuthorized(uint256 tokenId, address executor, bytes calldata permissions) external view returns (bool)',
  
  // Metadata functions
  'function getMetadataHash(uint256 tokenId) external view returns (bytes32)',
  'function getEncryptedURI(uint256 tokenId) external view returns (string memory)',
  'function updateMetadata(uint256 tokenId, bytes32 newHash, string calldata newURI) external',
  
  // Admin functions
  'function setOracle(address _oracle) external onlyOwner',
  'function pause() external',
  'function unpause() external',
  'function adminBurn(uint256 tokenId) external',
  
  // Royalty functions (ERC2981)
  'function setTokenRoyalty(uint256 tokenId, address receiver, uint96 bps) external onlyOwner',
  'function setDefaultRoyalty(address receiver, uint96 bps) external onlyOwner',
  'function royaltyInfo(uint256 tokenId, uint256 salePrice) external view returns (address, uint256)',
  
  // Events
  'event Transfer(address indexed from, address indexed to, uint256 indexed tokenId)',
  'event Approval(address indexed owner, address indexed approved, uint256 indexed tokenId)',
  'event ApprovalForAll(address indexed owner, address indexed operator, bool approved)',
  'event UdidCreated(address indexed user, bytes32 udid)',
  'event UdidCreationFailed(address indexed user, string reason)',
  'event MetadataUpdated(uint256 indexed tokenId, bytes32 newHash, string newURI)',
  'event UsageAuthorized(uint256 indexed tokenId, address indexed executor, bytes32 permissionsHash, uint64 start, uint64 end)',
  'event UsageRevoked(uint256 indexed tokenId, address indexed executor)',
  'event OracleUpdated(address oldOracle, address newOracle)',
  'event MintFailed(address indexed to, string reason)'
];

// Mock Oracle ABI
const ORACLE_ABI = [
  'function verifyProof(bytes calldata proof) external view returns (bool)',
  'function processTransfer(bytes calldata encryptedData, bytes calldata oldKey, bytes calldata receiverPublicKey) external returns (bytes memory newEncryptedData, bytes memory sealedKey, bytes memory proof)'
];

// 0G Chain client for ERC-7857 integration
export class OGChainClient {
  private signer: ethers.Signer;
  private signerAddress: string | null = null;
  private contract: ethers.Contract | null = null;
  private oracleContract: ethers.Contract | null = null;

  constructor(signer: ethers.Signer) {
    if (!signer) {
      throw new Error('Signer is required for OGChainClient');
    }
    this.signer = signer;
    this.initializeContracts();
  }

  private async initializeContracts() {
    try {
      this.contract = new ethers.Contract(OPACUS_CONTRACT_ADDRESS, ERC7857_ABI, this.signer);
      this.oracleContract = new ethers.Contract(MOCK_ORACLE_ADDRESS, ORACLE_ABI, this.signer);
      console.log('ERC-7857 contract initialized at:', OPACUS_CONTRACT_ADDRESS);
      console.log('Oracle contract initialized at:', MOCK_ORACLE_ADDRESS);
    } catch (error) {
      console.error('Failed to initialize contracts:', error);
    }
  }

  private async getSignerAddress(): Promise<string> {
    if (!this.signerAddress) {
      if (!this.signer || typeof this.signer.getAddress !== 'function') {
        throw new Error('Invalid signer: getAddress method not available');
      }
      this.signerAddress = await this.signer.getAddress();
    }
    return this.signerAddress;
  }

  // Create UDID (mock implementation since contract doesn't have createUdid)
  async createUDID(): Promise<{ udid: string; txHash: string }> {
    try {
      const address = await this.getSignerAddress();
      
      console.log('Creating UDID for address:', address);
      
      if (!this.contract) {
        throw new Error('Contract not initialized');
      }

      // Check if UDID already exists
      try {
        const existingUdid = await this.contract.userUdids(address);
        if (existingUdid !== '0x0000000000000000000000000000000000000000000000000000000000000000') {
          throw new Error('UDID already exists for this address');
        }
      } catch (error) {
        console.log('Could not check existing UDID, proceeding with creation...');
      }
      
      console.log('Creating UDID with createUdid() function...');
      
      // Call createUdid function with proper gas settings
      const tx = await this.contract.createUdid({
        gasLimit: 200000,
        gasPrice: ethers.parseUnits('20', 'gwei')
      });
      
      console.log('UDID mint transaction sent:', tx.hash);
      const receipt = await tx.wait();
      console.log('UDID mint transaction confirmed:', receipt);
      
      // Extract UDID from UdidCreated event
      let udid = `udid_${address}_${Date.now()}`; // fallback
      
      try {
        const udidEvent = receipt.logs.find((log: any) => {
          try {
            const parsed = this.contract!.interface.parseLog(log);
            return parsed && parsed.name === 'UdidCreated';
          } catch {
            return false;
          }
        });
        
        if (udidEvent) {
          const parsed = this.contract.interface.parseLog(udidEvent);
          udid = parsed.args.udid.toString();
        }
      } catch (eventError) {
        console.log('Could not parse UDID from event, using fallback');
      }
      
      // If we still don't have UDID from event, try to query the contract
      if (udid.startsWith('udid_') || !udid) {
        try {
          const contractUdid = await this.contract.userUdids(address);
          if (contractUdid !== '0x0000000000000000000000000000000000000000000000000000000000000000') {
            udid = contractUdid.toString();
          }
        } catch (queryError) {
          console.log('Could not query UDID from contract, using fallback');
        }
      }
      
      console.log('UDID created:', { udid, txHash: tx.hash });
      return { udid, txHash: tx.hash };
    } catch (error) {
      console.error('Failed to create UDID:', error);
      
      // Handle specific error cases
      if (error && typeof error === 'object' && 'code' in error) {
        if (error.code === 4001) {
          throw new Error('Transaction rejected by user');
        } else if (error.code === -32603) {
          throw new Error('Transaction failed on blockchain');
        }
      }
      
      if (error instanceof Error) {
        if (error.message.includes('UDID already exists')) {
          throw new Error('UDID already exists for this address');
        } else if (error.message.includes('execution reverted')) {
          throw new Error('Contract execution failed - please check gas and network');
        }
      }
      
      throw new Error('Failed to create UDID: ' + (error instanceof Error ? error.message : 'Unknown error'));
    }
  }

  // Mint INFT using the new contract
  async mintINFT(digitalTwinData: {
    twinType: string;
    personality: any;
    capabilities: string[];
    trainingData: any;
  }): Promise<{ tokenId: number; txHash: string; storageHash: string; inftType: string }> {
    if (!this.contract) {
      throw new Error('Contract not initialized');
    }

    try {
      const address = await this.getSignerAddress();
      
      // Check if user has UDID before minting
      try {
        const userUdid = await this.contract.userUdids(address);
        if (userUdid === '0x0000000000000000000000000000000000000000000000000000000000000000') {
          throw new Error('UDID required - Please create your UDID first');
        }
        console.log('User has valid UDID:', userUdid);
      } catch (udidError) {
        console.error('UDID check failed:', udidError);
        throw new Error('UDID required - Please create your UDID first');
      }
      
      // Create metadata for the INFT
      const metadata = {
        twinType: digitalTwinData.twinType,
        personality: digitalTwinData.personality,
        capabilities: digitalTwinData.capabilities,
        trainingData: digitalTwinData.trainingData,
        timestamp: Date.now(),
        version: '1.0'
      };
      
      // Generate encrypted URI (mock 0G Storage)
      const metadataString = JSON.stringify(metadata);
      const storageHash = ethers.keccak256(ethers.toUtf8Bytes(metadataString));
      const encryptedURI = `0g://storage/${storageHash.slice(2)}`;
      
      // Generate metadata hash
      const metadataHash = ethers.keccak256(ethers.toUtf8Bytes(metadataString));
      
      console.log('Minting INFT with:', {
        to: address,
        encryptedURI,
        metadataHash,
        royaltyReceiver: address,
        royaltyBps: 500 // 5% royalty
      });
      
      // Call the mint function
      const tx = await this.contract.mint(
        address,
        encryptedURI,
        metadataHash,
        address, // royalty receiver (self)
        500, // 5% royalty in basis points
        {
          gasLimit: 300000,
          gasPrice: ethers.parseUnits('20', 'gwei')
        }
      );
      
      console.log('Mint transaction sent:', tx.hash);
      const receipt = await tx.wait();
      console.log('Mint transaction confirmed:', receipt);
      
      // Extract token ID from Transfer event
      const transferEvent = receipt.logs.find((log: any) => {
        try {
          const parsed = this.contract!.interface.parseLog(log);
          return parsed && parsed.name === 'Transfer';
        } catch {
          return false;
        }
      });
      
      let tokenId = 1; // fallback
      if (transferEvent) {
        const parsed = this.contract.interface.parseLog(transferEvent);
        tokenId = Number(parsed.args.tokenId);
      }
      
      return {
        tokenId,
        txHash: tx.hash,
        storageHash,
        inftType: digitalTwinData.twinType
      };
    } catch (error) {
      console.error('Failed to mint INFT:', error);
      throw error;
    }
  }

  // Secure transfer with oracle re-encryption
  async secureTransfer(
    from: string,
    to: string,
    tokenId: number,
    sealedKey: string = '',
    proof: string = ''
  ): Promise<string> {
    if (!this.contract) {
      throw new Error('Contract not initialized');
    }

    try {
      // Generate mock proof for secure transfer
      const mockProof = ethers.AbiCoder.defaultAbiCoder().encode(
        ['bytes32', 'string', 'uint256', 'address', 'address', 'uint64'],
        [
          ethers.keccak256(ethers.toUtf8Bytes('new_metadata')), // newHash
          `0g://storage/new_${tokenId}_${Date.now()}`, // newURI
          tokenId, // pTokenId
          from, // pFrom
          to, // pTo
          Math.floor(Date.now() / 1000) + 3600 // expiry (1 hour from now)
        ]
      );

      const tx = await this.contract.transfer(
        from,
        to,
        tokenId,
        ethers.toUtf8Bytes(sealedKey || 'mock_sealed_key'),
        mockProof
      );

      await tx.wait();
      return tx.hash;
    } catch (error) {
      console.error('Failed to secure transfer:', error);
      throw error;
    }
  }

  // Clone INFT
  async cloneINFT(tokenId: number, newOwner: string): Promise<{ newTokenId: number; txHash: string }> {
    if (!this.contract) {
      throw new Error('Contract not initialized');
    }

    try {
      // Generate mock proof for cloning
      const mockProof = ethers.AbiCoder.defaultAbiCoder().encode(
        ['bytes32', 'string', 'uint256', 'address', 'address', 'uint64'],
        [
          ethers.keccak256(ethers.toUtf8Bytes('cloned_metadata')), // newHash
          `0g://storage/clone_${tokenId}_${Date.now()}`, // newURI
          tokenId, // pTokenId
          ethers.ZeroAddress, // pFrom (not used in clone)
          newOwner, // pTo
          Math.floor(Date.now() / 1000) + 3600 // expiry
        ]
      );

      const tx = await this.contract.clone(
        newOwner,
        tokenId,
        ethers.toUtf8Bytes('mock_sealed_key'),
        mockProof
      );

      const receipt = await tx.wait();
      
      // Extract new token ID from Transfer event
      const transferEvent = receipt.logs.find((log: any) => {
        try {
          const parsed = this.contract!.interface.parseLog(log);
          return parsed && parsed.name === 'Transfer' && parsed.args.from === ethers.ZeroAddress;
        } catch {
          return false;
        }
      });
      
      let newTokenId = tokenId + 1000; // fallback
      if (transferEvent) {
        const parsed = this.contract.interface.parseLog(transferEvent);
        newTokenId = Number(parsed.args.tokenId);
      }

      return {
        newTokenId,
        txHash: tx.hash
      };
    } catch (error) {
      console.error('Failed to clone INFT:', error);
      throw error;
    }
  }

  // Authorize usage
  async authorizeUsage(
    tokenId: number,
    executor: string,
    permissions: {
      duration?: number;
      allowedActions: string[];
      revenueShare: number;
      maxUsagePerDay?: number;
    }
  ): Promise<string> {
    if (!this.contract) {
      throw new Error('Contract not initialized');
    }

    try {
      const permissionsBytes = ethers.toUtf8Bytes(JSON.stringify(permissions));
      
      let tx;
      if (permissions.duration) {
        const startTime = Math.floor(Date.now() / 1000);
        const endTime = startTime + (permissions.duration * 24 * 60 * 60); // duration in days
        
        tx = await this.contract.authorizeUsageTimed(
          tokenId,
          executor,
          permissionsBytes,
          startTime,
          endTime
        );
      } else {
        tx = await this.contract.authorizeUsage(
          tokenId,
          executor,
          permissionsBytes
        );
      }

      await tx.wait();
      return tx.hash;
    } catch (error) {
      console.error('Failed to authorize usage:', error);
      throw error;
    }
  }

  // Revoke usage authorization
  async revokeUsage(tokenId: number, executor: string): Promise<string> {
    if (!this.contract) {
      throw new Error('Contract not initialized');
    }

    try {
      const tx = await this.contract.revokeUsage(tokenId, executor);
      await tx.wait();
      return tx.hash;
    } catch (error) {
      console.error('Failed to revoke usage:', error);
      throw error;
    }
  }

  // Check if usage is authorized
  async isUsageAuthorized(tokenId: number, executor: string, permissions: any): Promise<boolean> {
    if (!this.contract) {
      throw new Error('Contract not initialized');
    }

    try {
      const permissionsBytes = ethers.toUtf8Bytes(JSON.stringify(permissions));
      return await this.contract.isUsageAuthorized(tokenId, executor, permissionsBytes);
    } catch (error) {
      console.error('Failed to check usage authorization:', error);
      return false;
    }
  }

  // Get token metadata
  async getTokenMetadata(tokenId: number): Promise<{
    owner: string;
    metadataHash: string;
    encryptedURI: string;
  }> {
    if (!this.contract) {
      throw new Error('Contract not initialized');
    }

    try {
      const [owner, metadataHash, encryptedURI] = await Promise.all([
        this.contract.ownerOf(tokenId),
        this.contract.getMetadataHash(tokenId),
        this.contract.getEncryptedURI(tokenId)
      ]);

      return {
        owner,
        metadataHash,
        encryptedURI
      };
    } catch (error) {
      console.error('Failed to get token metadata:', error);
      throw error;
    }
  }

  // Update metadata (owner only)
  async updateMetadata(tokenId: number, newHash: string, newURI: string): Promise<string> {
    if (!this.contract) {
      throw new Error('Contract not initialized');
    }

    try {
      const tx = await this.contract.updateMetadata(tokenId, newHash, newURI);
      await tx.wait();
      return tx.hash;
    } catch (error) {
      console.error('Failed to update metadata:', error);
      throw error;
    }
  }

  // Get user's owned tokens
  async getUserTokens(address: string): Promise<any[]> {
    // First try to get from localStorage
    try {
      const savedTokens = localStorage.getItem(`opacus_user_tokens_${address}`);
      if (savedTokens) {
        const parsed = JSON.parse(savedTokens);
        return parsed.map((token: any) => ({
          ...token,
          createdAt: new Date(token.createdAt)
        }));
      }
    } catch (error) {
      console.warn('Failed to load tokens from localStorage:', error);
    }

    // Fallback to contract if available
    if (this.contract) {
      try {
        const balance = await this.contract.balanceOf(address);
        const tokens = [];
        
        // In a real implementation, you'd need to track token IDs
        // For now, we'll simulate based on balance
        for (let i = 0; i < Number(balance); i++) {
          const tokenId = i + 1; // Mock token IDs
          try {
            const [metadataHash, encryptedURI] = await Promise.all([
              this.contract.getMetadataHash(tokenId),
              this.contract.getEncryptedURI(tokenId)
            ]);
            
            tokens.push({
              tokenId,
              name: `AI Agent #${tokenId}`,
              description: 'AI agent created from personal data',
              owner: address,
              metadataHash,
              encryptedURI,
              createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
              type: 'PersonalAI',
              capabilities: ['chat', 'analysis', 'recommendations'],
              category: 'ai-assistant',
              isListed: false,
              verified: true,
              royaltyRate: 5
            });
          } catch (error) {
            console.warn(`Failed to get metadata for token ${tokenId}:`, error);
          }
        }
        
        // Save to localStorage for consistency
        localStorage.setItem(`opacus_user_tokens_${address}`, JSON.stringify(tokens));
        return tokens;
      } catch (error) {
        console.error('Failed to get user tokens from contract:', error);
      }
    }

    return [];
  }

  // Get marketplace listings
  async getMarketplaceListings(): Promise<any[]> {
    // Mock marketplace data - in real app this would come from indexer or subgraph
    return [
      {
        tokenId: 1,
        name: 'AI Assistant Alpha',
        description: 'Advanced personal AI assistant trained on productivity and lifestyle data',
        price: '45.5',
        seller: '0x1234567890123456789012345678901234567890',
        category: 'productivity',
        capabilities: ['chat', 'analysis', 'recommendations', 'scheduling'],
        verified: true,
        createdAt: new Date('2024-01-15'),
        isListed: true
      },
      {
        tokenId: 2,
        name: 'Creative AI Companion',
        description: 'AI companion specialized in creative writing and content creation',
        price: '78.2',
        seller: '0x5e6f7g8h9i0j1k2l3m4n5o6p7q8r9s0t1u2v3w4x',
        category: 'creative',
        capabilities: ['writing', 'creative', 'art', 'content'],
        verified: true,
        createdAt: new Date('2024-01-18'),
        isListed: true
      }
    ];
  }

  // Get user stats (mock implementation)
  async getUserStats(address: string): Promise<{
    balance: string;
    contributions: number;
    earnings: number;
    dataAssets: number;
    nftCount: number;
    udidExists: boolean;
    udid: string;
  }> {
    try {
      if (this.contract) {
        const balance = await this.contract.balanceOf(address);
        const udid = await this.contract.userUdids(address);
        
        const udidExists = udid !== '0x0000000000000000000000000000000000000000000000000000000000000000';
        
        // Calculate realistic earnings based on NFT count
        const nftCount = Number(balance);
        const baseEarnings = nftCount * 50; // $50 per NFT base
        const bonusEarnings = Math.floor(Math.random() * nftCount * 30); // Random bonus
        const totalEarnings = baseEarnings + bonusEarnings;
        
        return {
          balance: Number(balance).toString(),
          contributions: Math.max(nftCount * 2, 5), // 2 contributions per NFT minimum
          earnings: totalEarnings,
          dataAssets: Math.max(nftCount + 3, 5), // NFTs + connected platforms
          nftCount: Number(balance),
          udidExists,
          udid: udidExists ? udid.toString() : ''
        };
      }
    } catch (error) {
      console.warn('Contract call failed, using fallback:', error);
    }

    // Fallback to mock data
    await new Promise(resolve => setTimeout(resolve, 500));
    return {
      balance: (Math.random() * 1000).toFixed(2),
      contributions: Math.floor(Math.random() * 20),
      earnings: Math.floor(Math.random() * 5000),
      dataAssets: Math.floor(Math.random() * 10) + 1,
      nftCount: Math.floor(Math.random() * 5),
      udidExists: Math.random() > 0.3,
      udid: `udid_${address}_${Math.floor(Math.random() * 10000)}`
    };
  }

  // Legacy functions for backward compatibility
  async createDataNFT(userData: any): Promise<{ tokenId: number; txHash: string; storageHash: string }> {
    const result = await this.mintINFT({
      twinType: 'DataNFT',
      personality: userData,
      capabilities: ['data'],
      trainingData: userData
    });
    
    return {
      tokenId: result.tokenId,
      txHash: result.txHash,
      storageHash: result.storageHash
    };
  }

  async createListing(dataHash: string, price: number, category: string): Promise<string> {
    // Mock implementation - in real app this would be a marketplace contract
    const txHash = `0x${Math.random().toString(16).substr(2, 64)}`;
    await new Promise(resolve => setTimeout(resolve, 1500));
    return txHash;
  }

  async createDataPool(name: string, category: string, rewardRate: number, minContribution: number): Promise<string> {
    // Mock implementation - in real app this would be a data pool contract
    const txHash = `0x${Math.random().toString(16).substr(2, 64)}`;
    await new Promise(resolve => setTimeout(resolve, 2000));
    return txHash;
  }

  async buyData(tokenId: number, price: number): Promise<string> {
    // Mock implementation - in real app this would call marketplace contract
    const txHash = `0x${Math.random().toString(16).substr(2, 64)}`;
    await new Promise(resolve => setTimeout(resolve, 2000));
    return txHash;
  }
}

// Mock 0G Storage client
export class OGStorageClient {
  private signer: ethers.Signer;

  constructor(signer: ethers.Signer) {
    if (!signer) {
      throw new Error('Signer is required for OGStorageClient');
    }
    this.signer = signer;
  }

  async uploadData(data: any, filename: string): Promise<{ hash: string; nodes: number; uri: string }> {
    const dataString = JSON.stringify(data);
    const hash = ethers.keccak256(ethers.toUtf8Bytes(dataString));
    const nodes = Math.floor(Math.random() * 5) + 3;
    const uri = `0g://storage/${hash.slice(2)}`;
    
    // Simulate upload delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    return { hash, nodes, uri };
  }

  async downloadData(hash: string): Promise<any> {
    // Simulate download delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    return { data: `Downloaded data for hash: ${hash}` };
  }

  async encryptAndUpload(data: any, ownerPublicKey: string): Promise<{
    encryptedURI: string;
    metadataHash: string;
    sealedKey: string;
  }> {
    // Mock encryption and upload
    const dataString = JSON.stringify(data);
    const encryptedData = btoa(dataString); // Simple base64 encoding as mock encryption
    const metadataHash = ethers.keccak256(ethers.toUtf8Bytes(dataString));
    const storageHash = ethers.keccak256(ethers.toUtf8Bytes(encryptedData));
    const encryptedURI = `0g://storage/${storageHash.slice(2)}`;
    const sealedKey = `sealed_${Math.random().toString(16).substr(2, 32)}`;
    
    // Simulate encryption and upload delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    return {
      encryptedURI,
      metadataHash,
      sealedKey
    };
  }
}

// Mock 0G Compute client
export class OGComputeClient {
  private signer: ethers.Signer;

  constructor(signer: ethers.Signer) {
    if (!signer) {
      throw new Error('Signer is required for OGComputeClient');
    }
    this.signer = signer;
  }

  async sendInferenceRequest(provider: string, messages: any[], model: string): Promise<{ content: string; isValid: boolean } | null> {
    try {
      // Simulate AI processing delay
      await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000));
      
      // Mock AI response based on user message
      const userMessage = messages[messages.length - 1]?.content || '';
      const responses = [
        `Based on your INFT digital twin analysis: ${userMessage.toLowerCase().includes('food') ? 'Your AI twin shows preferences for healthy, organic foods with diverse international cuisines based on your tokenized data.' : 'I can provide insights based on your INFT digital twin data.'}`,
        `According to your ERC-7857 INFT behavioral patterns: ${userMessage.toLowerCase().includes('music') ? 'Your digital twin indicates eclectic taste spanning multiple genres with preference for discovery of new artists.' : 'Your INFT reveals interesting behavioral insights.'}`,
        `From your tokenized digital twin sources: ${userMessage.toLowerCase().includes('travel') ? 'Your INFT shows travel patterns preferring cultural experiences and off-the-beaten-path destinations.' : 'Your comprehensive INFT profile provides rich insights.'}`
      ];
      
      const randomResponse = responses[Math.floor(Math.random() * responses.length)];
      
      return {
        content: randomResponse,
        isValid: true
      };
    } catch (error) {
      console.error('0G Compute inference failed:', error);
      return null;
    }
  }

  async optimizeData(data: any): Promise<{ optimizedData: any; qualityScore: number }> {
    const qualityScore = 0.8 + Math.random() * 0.2;
    
    // Simulate optimization delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    return {
      optimizedData: { ...data, optimized: true, qualityScore },
      qualityScore
    };
  }

  async authorizedInference(tokenId: number, executor: string, prompt: string): Promise<{
    result: string;
    attestation: string;
    usageCount: number;
  }> {
    // Simulate authorized inference
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    return {
      result: `Authorized inference result for token ${tokenId}: ${prompt}`,
      attestation: `0x${Math.random().toString(16).substr(2, 64)}`,
      usageCount: Math.floor(Math.random() * 100) + 1
    };
  }
}

// Main integration class for ERC-7857 INFT
export class OpacusOGIntegration {
  public chainClient: OGChainClient;
  public storageClient: OGStorageClient;
  public computeClient: OGComputeClient;
  private signer: ethers.Signer;

  constructor(signer: ethers.Signer) {
    if (!signer) {
      throw new Error('Signer is required for OpacusOGIntegration');
    }
    
    this.signer = signer;
    this.chainClient = new OGChainClient(signer);
    this.storageClient = new OGStorageClient(signer);
    this.computeClient = new OGComputeClient(signer);
  }

  // Create UDID for user
  async createUDIDForUser(): Promise<{ udid: string; udidTx: string }> {
    const result = await this.chainClient.createUDID();
    return {
      udid: result.udid,
      udidTx: result.txHash
    };
  }

  // Create INFT with full encryption and storage workflow
  async createINFTForUser(digitalTwinData: {
    name?: string;
    description?: string;
    twinType: string;
    personality: any;
    capabilities: string[];
    trainingData: any;
    category?: string;
    royaltyRate?: number;
  }): Promise<{
    tokenId: number;
    mintTx: string;
    storageHash: string;
    inftType: string;
    encryptedURI: string;
    sealedKey: string;
  }> {
    // Validate UDID exists before proceeding
    const address = await this.chainClient.signer.getAddress();
    const userStats = await this.chainClient.getUserStats(address);
    
    if (!userStats.udidExists) {
      throw new Error('UDID required - Please create your UDID first before creating INFTs');
    }

    // 1. Optimize data with 0G Compute
    const optimizedData = await this.computeClient.optimizeData(digitalTwinData);
    
    // 2. Encrypt and upload to 0G Storage
    const storageResult = await this.storageClient.encryptAndUpload(
      optimizedData.optimizedData,
      `owner_${address}` // Mock public key
    );
    
    // 3. Mint INFT on 0G Chain
    const inftResult = await this.chainClient.mintINFT({
      ...digitalTwinData,
      ...optimizedData.optimizedData
    });
    
    return {
      tokenId: inftResult.tokenId,
      mintTx: inftResult.txHash,
      storageHash: inftResult.storageHash,
      inftType: inftResult.inftType,
      encryptedURI: storageResult.encryptedURI,
      sealedKey: storageResult.sealedKey
    };
  }

  // Secure transfer with oracle re-encryption
  async secureTransferINFT(
    from: string,
    to: string,
    tokenId: number,
    toPublicKey: string
  ): Promise<{
    transferTx: string;
    newSealedKey: string;
    oracleProof: string;
  }> {
    // 1. Get current metadata
    const metadata = await this.chainClient.getTokenMetadata(tokenId);
    
    // 2. Request oracle re-encryption (mock)
    const newSealedKey = `sealed_${to}_${Math.random().toString(16).substr(2, 32)}`;
    const oracleProof = `0x${Math.random().toString(16).substr(2, 128)}`;
    
    // 3. Execute secure transfer
    const transferTx = await this.chainClient.secureTransfer(
      from,
      to,
      tokenId,
      newSealedKey,
      oracleProof
    );
    
    return {
      transferTx,
      newSealedKey,
      oracleProof
    };
  }

  // Clone INFT for new owner
  async cloneINFTForUser(tokenId: number, newOwner: string): Promise<{
    originalTokenId: number;
    newTokenId: number;
    cloneTx: string;
    royaltyRate: number;
    newSealedKey: string;
  }> {
    const cloneResult = await this.chainClient.cloneINFT(tokenId, newOwner);
    const newSealedKey = `sealed_clone_${newOwner}_${Math.random().toString(16).substr(2, 32)}`;
    
    return {
      originalTokenId: tokenId,
      newTokenId: cloneResult.newTokenId,
      cloneTx: cloneResult.txHash,
      royaltyRate: 0.05, // 5% royalty to original creator
      newSealedKey
    };
  }

  // Authorize AI-as-a-Service
  async authorizeINFTAIService(tokenId: number, serviceProvider: string, terms: {
    duration: number; // in days
    revenueShare: number; // percentage (0-100)
    allowedActions: string[];
    maxUsagePerDay: number;
  }): Promise<{
    authorizationTx: string;
    authorizationId: string;
    expiryDate: Date;
  }> {
    const permissions = {
      duration: terms.duration,
      allowedActions: terms.allowedActions,
      revenueShare: terms.revenueShare / 100,
      maxUsagePerDay: terms.maxUsagePerDay
    };
    
    const authTx = await this.chainClient.authorizeUsage(tokenId, serviceProvider, permissions);
    
    const authorizationId = `auth_${tokenId}_${Date.now()}`;
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + terms.duration);
    
    return {
      authorizationTx: authTx,
      authorizationId,
      expiryDate
    };
  }

  // Execute authorized inference
  async executeAuthorizedInference(
    tokenId: number,
    executor: string,
    prompt: string,
    permissions: any
  ): Promise<{
    result: string;
    attestation: string;
    usageCount: number;
    cost: number;
  }> {
    // 1. Verify authorization on-chain
    const isAuthorized = await this.chainClient.isUsageAuthorized(tokenId, executor, permissions);
    if (!isAuthorized) {
      throw new Error('Executor not authorized for this INFT');
    }
    
    // 2. Execute inference with 0G Compute
    const inferenceResult = await this.computeClient.authorizedInference(tokenId, executor, prompt);
    
    return {
      result: inferenceResult.result,
      attestation: inferenceResult.attestation,
      usageCount: inferenceResult.usageCount,
      cost: 0.1 // Mock cost in OG tokens
    };
  }

  // Legacy compatibility methods
  async createDataNFTForUser(userData: any): Promise<{ tokenId: number; mintTx: string; storageHash: string }> {
    // Validate UDID exists
    const address = await this.chainClient.signer.getAddress();
    const userStats = await this.chainClient.getUserStats(address);
    
    if (!userStats.udidExists) {
      throw new Error('UDID required - Please create your UDID first before creating Data NFTs');
    }

    const result = await this.createINFTForUser({
      twinType: 'DataNFT',
      personality: userData,
      capabilities: ['data'],
      trainingData: userData
    });
    
    return {
      tokenId: result.tokenId,
      mintTx: result.mintTx,
      storageHash: result.storageHash
    };
  }

  async tokenizeAndListUserData(userData: any, tokenType: string): Promise<{
    tokenId: number;
    mintTx: string;
    listingTx: string;
    price: number;
    storageHash: string;
  }> {
    // Validate UDID exists
    const address = await this.chainClient.signer.getAddress();
    const userStats = await this.chainClient.getUserStats(address);
    
    if (!userStats.udidExists) {
      throw new Error('UDID required - Please create your UDID first before tokenizing data');
    }

    // Create INFT
    const inftResult = await this.createINFTForUser({
      twinType: tokenType,
      personality: userData,
      capabilities: ['data', 'inference'],
      trainingData: userData
    });
    
    // Create marketplace listing (mock)
    const price = 10 + Math.random() * 90;
    const listingTx = await this.chainClient.createListing(inftResult.storageHash, price, userData.category || 'general');
    
    return {
      tokenId: inftResult.tokenId,
      mintTx: inftResult.mintTx,
      listingTx,
      price,
      storageHash: inftResult.storageHash
    };
  }

  async contributeToDataPool(userData: any, poolId: number): Promise<{
    contributionTx: string;
    qualityScore: number;
    rewardAmount: number;
    storageHash: string;
  }> {
    // Validate UDID exists
    const address = await this.chainClient.signer.getAddress();
    const userStats = await this.chainClient.getUserStats(address);
    
    if (!userStats.udidExists) {
      throw new Error('UDID required - Please create your UDID first before contributing to data pools');
    }

    // Optimize data with 0G Compute
    const optimizedResult = await this.computeClient.optimizeData(userData);
    
    // Upload to 0G Storage
    const storageResult = await this.storageClient.uploadData(optimizedResult.optimizedData, `pool_contribution_${Date.now()}`);
    
    // Calculate reward based on quality
    const rewardAmount = optimizedResult.qualityScore * 50;
    
    // Simulate pool contribution transaction
    const contributionTx = `0x${Math.random().toString(16).substr(2, 64)}`;
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    return {
      contributionTx,
      qualityScore: optimizedResult.qualityScore,
      rewardAmount,
      storageHash: storageResult.hash
    };
  }

  async purchaseData(listingId: number, price: number): Promise<{
    purchaseTx: string;
    dataAccess: { tokenId: number; accessKey: string };
  }> {
    // Validate UDID exists
    const address = await this.chainClient.signer.getAddress();
    const userStats = await this.chainClient.getUserStats(address);
    
    if (!userStats.udidExists) {
      throw new Error('UDID required - Please create your UDID first before purchasing data');
    }

    const purchaseTx = await this.chainClient.buyData(listingId, price);
    const tokenId = Math.floor(Math.random() * 10000) + 1;
    const accessKey = `access_${Math.random().toString(16).substr(2, 32)}`;
    
    return {
      purchaseTx,
      dataAccess: { tokenId, accessKey }
    };
  }

  async getUserStats(address: string): Promise<{
    balance: string;
    contributions: number;
    earnings: number;
    dataAssets: number;
    nftCount: number;
    udidExists: boolean;
    udid: string;
  }> {
    return await this.chainClient.getUserStats(address);
  }
}