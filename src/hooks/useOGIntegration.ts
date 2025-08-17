import { useState, useEffect, useCallback } from 'react';
import { OpacusOGIntegration } from '../services/0g-integration';
import { useWallet } from './useWallet';
import { useNotifications } from './useNotifications';
import { 
  udidService, 
  integrationService, 
  platformConnectionService,
  dataSyncService,
  marketplaceService,
  userPreferencesService,
  tokenService, 
  activityService, 
  statsService,
  OGStorageService,
  ZKProofService
} from '../lib/supabase';

interface OGIntegrationState {
  isConnected: boolean;
  isLoading: boolean;
  error: string | null;
  balance: string;
  userStats: {
    contributions: number;
    earnings: number;
    dataAssets: number;
    udidExists: boolean;
    udid: string;
    nftCount: number;
  } | null;
}

// Local storage keys
const STORAGE_KEYS = {
  USER_STATS: 'opacus_user_stats',
  USER_TOKENS: 'opacus_user_tokens',
  MARKETPLACE_LISTINGS: 'opacus_marketplace_listings',
  DIGITAL_TWIN_DATA: 'opacus_digital_twin_data'
};

// Helper functions for local storage
const saveToStorage = (key: string, data: any) => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.warn('Failed to save to localStorage:', error);
  }
};

const loadFromStorage = (key: string) => {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.warn('Failed to load from localStorage:', error);
    return null;
  }
};

// Database sync functions
const syncTokensToDatabase = async (walletAddress: string, tokens: any[]) => {
  try {
    // 0G Storage'a da yükle
    const ogStorage = OGStorageService.getInstance();
    
    for (const token of tokens) {
      // Ensure token has valid token_id before saving
      if (!token.tokenId || token.tokenId <= 0) {
        console.warn('Skipping token with invalid tokenId:', token);
        continue;
      }
      
      // Token verisini 0G Storage'a yükle
      const storageResult = await ogStorage.uploadToOGStorage(
        token, 
        walletAddress, 
        `token_${token.tokenId}_metadata.json`
      );
      
      // Supabase'e kaydet
      await tokenService.saveToken({
        wallet_address: walletAddress,
        token_id: token.tokenId,
        name: token.name || `Token #${token.tokenId}`,
        description: token.description || '',
        type: token.type || 'NFT',
        category: token.category || 'general',
        capabilities: token.capabilities || [],
        metadata_hash: token.metadataHash || storageResult.fileHash,
        encrypted_uri: token.encryptedURI || storageResult.ogStorageUri,
        is_listed: token.isListed || false,
        price: token.price,
        verified: token.verified || false,
        royalty_rate: token.royaltyRate || 5
      });
      
      // ZK-SNARK proof kaydet
      try {
        await ZKProofService.saveProof(
          walletAddress,
          'token_creation',
          {
            tokenId: token.tokenId,
            metadataHash: token.metadataHash,
            storageHash: storageResult.fileHash,
            timestamp: new Date().toISOString()
          },
          token.tokenId
        );
      } catch (proofError) {
        console.warn('Failed to save ZK proof, continuing without it:', proofError);
      }
    }
    console.log(`Synced ${tokens.length} tokens to database`);
  } catch (error) {
    console.warn('Failed to sync tokens to database and 0G Storage:', error);
    // Don't throw error, just log it to prevent blocking the main flow
  }
};

const loadTokensFromDatabase = async (walletAddress: string) => {
  try {
    const dbTokens = await tokenService.getUserTokens(walletAddress);
    return dbTokens.map(token => ({
      tokenId: token.token_id,
      name: token.name,
      description: token.description,
      type: token.type,
      category: token.category,
      capabilities: token.capabilities,
      metadataHash: token.metadata_hash,
      encryptedURI: token.encrypted_uri,
      isListed: token.is_listed,
      price: token.price,
      verified: token.verified,
      royaltyRate: token.royalty_rate,
      createdAt: new Date(token.created_at),
      updatedAt: new Date(token.updated_at),
      owner: walletAddress
    }));
  } catch (error) {
    console.warn('Failed to load tokens from database and 0G Storage:', error);
    return [];
  }
};

const logActivityToDatabase = async (walletAddress: string, activity: {
  type: string;
  description: string;
  amount?: string;
  txHash?: string;
  status?: string;
  metadata?: any;
}) => {
  try {
    // Aktiviteyi hem Supabase hem de 0G Storage'a kaydet
    await activityService.logActivity({
      wallet_address: walletAddress,
      activity_type: activity.type,
      description: activity.description,
      amount: activity.amount,
      tx_hash: activity.txHash,
      status: activity.status || 'completed',
      metadata: activity.metadata || {}
    });
    
    // 0G Storage'a da kaydet
    const ogStorage = OGStorageService.getInstance();
    await ogStorage.uploadToOGStorage(
      activity,
      walletAddress,
      `activity_${Date.now()}.json`
    );
    
  } catch (error) {
    console.warn('Failed to log activity to database and 0G Storage:', error);
  }
};

const syncStatsToDatabase = async (walletAddress: string, stats: any) => {
  try {
    await statsService.updateUserStats({
      wallet_address: walletAddress,
      balance: stats.balance || '0',
      total_earnings: stats.earnings || 0,
      nft_count: stats.nftCount || 0,
      data_assets: stats.dataAssets || 0,
      contributions: stats.contributions || 0,
      udid_exists: stats.udidExists || false,
      udid: stats.udid || ''
    });
    
    // 0G Storage'a da kaydet
    const ogStorage = OGStorageService.getInstance();
    await ogStorage.uploadToOGStorage(
      stats,
      walletAddress,
      `user_stats_${Date.now()}.json`
    );
    
  } catch (error) {
    console.warn('Failed to sync stats to database and 0G Storage:', error);
  }
};

// Platform bağlantılarını kalıcı olarak kaydetme
const savePlatformConnection = async (walletAddress: string, platform: string, connectionData: any) => {
  try {
    // Supabase'e kaydet
    await platformConnectionService.createConnection({
      wallet_address: walletAddress,
      platform: platform,
      platform_user_id: connectionData.platformUserId,
      display_name: connectionData.displayName,
      access_token: connectionData.accessToken, // Şifrelenmiş olarak saklanacak
      refresh_token: connectionData.refreshToken,
      permissions: connectionData.permissions || [],
      data_categories: connectionData.dataCategories || [],
      metadata: {
        connectedAt: new Date().toISOString(),
        dataPoints: connectionData.dataPoints || 0,
        earnings: connectionData.earnings || 0,
        ...connectionData.metadata
      }
    });
    
    // 0G Storage'a da kaydet
    const ogStorage = OGStorageService.getInstance();
    await ogStorage.uploadToOGStorage(
      connectionData,
      walletAddress,
      `platform_${platform}_connection.json`
    );
    
    console.log(`Platform connection ${platform} saved to database and 0G Storage`);
  } catch (error) {
    console.warn(`Failed to save platform connection ${platform}:`, error);
  }
};

// Veri senkronizasyonu kaydetme
const logDataSync = async (walletAddress: string, platform: string, syncResult: any) => {
  try {
    // Senkronizasyon geçmişini kaydet
    await dataSyncService.logSyncOperation({
      walletAddress,
      platform,
      syncType: 'manual',
      dataType: 'user_data',
      recordsSynced: syncResult.recordCount || 0,
      dataSize: syncResult.dataSize || 0,
      ogStorageHash: syncResult.storageHash,
      qualityScore: syncResult.qualityScore,
      processingTime: syncResult.processingTime,
      metadata: syncResult.metadata || {}
    });
    
    // Platform bağlantısını güncelle
    await platformConnectionService.updateLastSync(walletAddress, platform, {
      recordsSynced: syncResult.recordCount,
      dataSize: syncResult.dataSize,
      qualityScore: syncResult.qualityScore
    });
    
  } catch (error) {
    console.warn('Failed to log data sync:', error);
  }
};

export function useOGIntegration() {
  const { signer, address, isConnected } = useWallet();
  const { showSuccess, showError, showInfo } = useNotifications();
  const [state, setState] = useState<OGIntegrationState>({
    isConnected: false,
    isLoading: false,
    error: null,
    balance: '0',
    userStats: null
  });

  const [ogClient, setOGClient] = useState<OpacusOGIntegration | null>(null);
  const [userTokens, setUserTokens] = useState<any[]>([]);
  const [marketplaceListings, setMarketplaceListings] = useState<any[]>([]);

  // Centralized function to update user tokens across all components
  const updateUserTokens = useCallback((newTokens: any[]) => {
    setUserTokens(newTokens);
    if (address) {
      saveToStorage(`${STORAGE_KEYS.USER_TOKENS}_${address}`, newTokens);
      // Sync to database
      syncTokensToDatabase(address, newTokens);
    }
  }, [address]);

  // Centralized function to add new token
  const addUserToken = useCallback((newToken: any) => {
    // Ensure token has valid token_id
    if (!newToken.tokenId || newToken.tokenId <= 0) {
      console.error('Cannot add token without valid tokenId:', newToken);
      return userTokens;
    }

    const updatedTokens = [...userTokens, newToken];
    updateUserTokens(updatedTokens);
    
    // Log activity to database
    if (address) {
      logActivityToDatabase(address, {
        type: 'token_created',
        description: `Created ${newToken.type} token: ${newToken.name}`,
        metadata: { tokenId: newToken.tokenId, type: newToken.type }
      }).catch(error => {
        console.warn('Failed to log activity:', error);
      });
    }
    
    return updatedTokens;
  }, [userTokens, updateUserTokens]);

  // Load persisted data on mount
  useEffect(() => {
    if (address) {
      // Load from database first, then fallback to localStorage
      const loadUserData = async () => {
        try {
          // Load tokens from database
          const dbTokens = await loadTokensFromDatabase(address);
          if (dbTokens.length > 0) {
            setUserTokens(dbTokens);
          } else {
            // Fallback to localStorage
            const savedTokens = loadFromStorage(`${STORAGE_KEYS.USER_TOKENS}_${address}`);
            if (savedTokens) {
              const tokensWithDates = savedTokens.map(token => ({
                ...token,
                createdAt: new Date(token.createdAt)
              }));
              setUserTokens(tokensWithDates);
              // Sync to database
              syncTokensToDatabase(address, tokensWithDates);
            }
          }
          
          // Load stats from database
          const dbStats = await statsService.getUserStats(address);
          if (dbStats) {
            setState(prev => ({ 
              ...prev, 
              userStats: {
                contributions: dbStats.contributions,
                earnings: dbStats.total_earnings,
                dataAssets: dbStats.data_assets,
                udidExists: dbStats.udid_exists,
                udid: dbStats.udid,
                nftCount: dbStats.nft_count
              }
            }));
          } else {
            // Fallback to localStorage
            const savedStats = loadFromStorage(`${STORAGE_KEYS.USER_STATS}_${address}`);
            if (savedStats) {
              setState(prev => ({ ...prev, userStats: savedStats }));
            }
          }
          
          // Load marketplace listings
          const savedListings = loadFromStorage(STORAGE_KEYS.MARKETPLACE_LISTINGS);
          if (savedListings) {
            const listingsWithDates = savedListings.map(listing => ({
              ...listing,
              createdAt: new Date(listing.createdAt)
            }));
            setMarketplaceListings(listingsWithDates);
          }
        } catch (error) {
          console.warn('Failed to load user data from database:', error);
          // Fallback to localStorage
          const savedStats = loadFromStorage(`${STORAGE_KEYS.USER_STATS}_${address}`);
          const savedTokens = loadFromStorage(`${STORAGE_KEYS.USER_TOKENS}_${address}`);
          const savedListings = loadFromStorage(STORAGE_KEYS.MARKETPLACE_LISTINGS);
          
          if (savedStats) {
            setState(prev => ({ ...prev, userStats: savedStats }));
          }
          if (savedTokens) {
            const tokensWithDates = savedTokens.map(token => ({
              ...token,
              createdAt: new Date(token.createdAt)
            }));
            setUserTokens(tokensWithDates);
          }
          if (savedListings) {
            const listingsWithDates = savedListings.map(listing => ({
              ...listing,
              createdAt: new Date(listing.createdAt)
            }));
            setMarketplaceListings(listingsWithDates);
          }
        }
      };
      
      loadUserData();
    }
  }, [address]);

  // Initialize 0G integration
  const initialize = useCallback(async () => {
    if (!signer || !isConnected) {
      setState(prev => ({ 
        ...prev, 
        isConnected: false, 
        error: 'Wallet not connected' 
      }));
      return;
    }

    setState(prev => ({ ...prev, isLoading: true, error: null }));
    
    try {
      const client = new OpacusOGIntegration(signer);
      setOGClient(client);
      
      // Load persisted data first
      const savedStats = loadFromStorage(`${STORAGE_KEYS.USER_STATS}_${address}`);
      if (savedStats) {
        setState(prev => ({ ...prev, userStats: savedStats }));
      }
      
      // Check for existing UDID in database
      const existingUDID = await udidService.getUDID(address);
      
      // Platform bağlantılarını yükle
      const platformConnections = await platformConnectionService.getConnections(address);
      console.log(`Loaded ${platformConnections.length} platform connections from database`);
      
      // Kullanıcı tercihlerini yükle
      const userPrefs = await userPreferencesService.getPreferences(address);
      if (!userPrefs) {
        // İlk kez gelen kullanıcı için varsayılan tercihler oluştur
        await userPreferencesService.updatePreferences(address, {
          privacy_settings: {
            data_sharing: true,
            analytics: true,
            marketing: false,
            public_profile: false
          },
          monetization_settings: {
            auto_list: false,
            min_price: 10,
            royalty_rate: 5,
            preferred_categories: []
          }
        });
      }
      
      // Get user stats from 0G Chain
      const chainStats = await client.getUserStats(address);
      
      // Get user's tokens and marketplace listings
      const tokens = await client.getUserTokens(address);
      const listings = await client.getMarketplaceListings();
      
      setUserTokens(tokens);
      setMarketplaceListings(listings);
      
      // Save tokens and listings to localStorage
      saveToStorage(`${STORAGE_KEYS.USER_TOKENS}_${address}`, tokens);
      saveToStorage(STORAGE_KEYS.MARKETPLACE_LISTINGS, listings);
      
      // Check UDID from contract directly
      let udid = '';
      let udidExists = false;
      
      try {
        const contractUdid = await client.chainClient.contract?.userUdids(address);
        if (contractUdid && contractUdid !== '0x0000000000000000000000000000000000000000000000000000000000000000') {
          udid = contractUdid.toString();
          udidExists = true;
        } else {
          udid = existingUDID?.udid || chainStats.udid;
          udidExists = existingUDID ? true : chainStats.udidExists;
        }
      } catch (error) {
        console.warn('Failed to check UDID from contract, using fallback:', error);
        udid = existingUDID?.udid || chainStats.udid;
        udidExists = existingUDID ? true : chainStats.udidExists;
      }
      
      // Use saved data if available and more recent
      if (savedStats && savedStats.udid && !udidExists) {
        udid = savedStats.udid;
        udidExists = savedStats.udidExists;
      }
      
      const newUserStats = {
        contributions: chainStats.contributions,
        earnings: chainStats.earnings,
        dataAssets: chainStats.dataAssets,
        nftCount: chainStats.nftCount,
        udidExists,
        udid
      };
      
      setState(prev => ({
        ...prev,
        isConnected: true,
        isLoading: false,
        balance: chainStats.balance,
        userStats: newUserStats
      }));
      
      // Save user stats to localStorage
      saveToStorage(`${STORAGE_KEYS.USER_STATS}_${address}`, newUserStats);
      
      // Sync to database and 0G Storage
      await syncStatsToDatabase(address, newUserStats);
      
    } catch (error) {
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to initialize 0G integration'
      }));
    }
  }, [signer, address, isConnected]);

  // UDID prerequisite check
  const checkUDIDPrerequisite = useCallback((actionName: string): boolean => {
    if (!state.userStats?.udidExists || !state.userStats?.udid || state.userStats.udid === 'Not created') {
      showError(
        'UDID Required',
        `You must create your UDID first before ${actionName}. Please go to UDID page and create your Universal Decentralized Identity.`
      );
      return false;
    }
    return true;
  }, [state.userStats, showError]);

  // Create UDID with proper validation
  const createUDID = useCallback(async () => {
    if (!ogClient) throw new Error('0G client not initialized');
    
    // Check if UDID already exists
    if (state.userStats?.udidExists && state.userStats.udid && state.userStats.udid !== 'Not created') {
      showInfo('UDID Already Exists', `You already have a UDID: ${state.userStats.udid.slice(0, 10)}...`);
      return { udid: state.userStats.udid, udidTx: 'existing' };
    }
    
    setState(prev => ({ ...prev, isLoading: true, error: null }));
    showInfo('Creating UDID', 'Please confirm the transaction in MetaMask...');
    
    try {
      const result = await ogClient.createUDIDForUser();
      
      showInfo('Transaction Pending', 'UDID creation transaction submitted to 0G Chain...');
      
      // Save UDID to database
      try {
        await udidService.createUDID(address, result.udid);
        console.log('UDID saved to database successfully');
        
        // Log activity
        await logActivityToDatabase(address, {
          type: 'udid_created',
          description: 'UDID created on 0G Chain',
          txHash: result.udidTx,
          metadata: { udid: result.udid }
        });
        
        // ZK-SNARK proof kaydet
        await ZKProofService.saveProof(
          address,
          'udid_creation',
          {
            udid: result.udid,
            txHash: result.udidTx,
            timestamp: new Date().toISOString()
          }
        );
        
      } catch (dbError) {
        console.warn('Failed to save UDID to database:', dbError);
      }
      
      // Update user stats
      const updatedStats = {
        ...state.userStats!,
        udidExists: true,
        udid: result.udid
      };
      
      setState(prev => ({
        ...prev,
        isLoading: false,
        userStats: updatedStats
      }));
      
      // Save to localStorage
      saveToStorage(`${STORAGE_KEYS.USER_STATS}_${address}`, updatedStats);
      
      // Sync stats to database
      await syncStatsToDatabase(address, updatedStats);
      
      showSuccess(
        'UDID Created Successfully!',
        `UDID created on 0G-Galileo-Testnet! You can now mint INFTs and use all platform features. UDID: ${result.udid.slice(0, 20)}... | TX: ${result.udidTx.slice(0, 10)}...`
      );
      
      return result;
    } catch (error) {
      if (error.code === 4001) {
        showError('Transaction Rejected', 'You rejected the transaction in MetaMask.');
      } else if (error.code === -32603) {
        showError('Transaction Failed', 'Transaction failed on 0G Chain. Please try again.');
      } else {
        showError('UDID Creation Failed', error instanceof Error ? error.message : 'Failed to create UDID');
      }
      
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to create UDID'
      }));
      throw error;
    }
  }, [ogClient, address, state.userStats, showInfo, showSuccess, showError]);

  // Create Data NFT with UDID check
  const createDataNFT = useCallback(async (userData: any) => {
    if (!ogClient) throw new Error('0G client not initialized');
    
    // Check UDID prerequisite
    if (!checkUDIDPrerequisite('creating Data NFTs')) {
      return;
    }
    
    setState(prev => ({ ...prev, isLoading: true, error: null }));
    showInfo('Creating Data NFT', 'Preparing data for encryption and storage...');
    
    try {
      // Step 1: Backend API - Create agent job
      showInfo('Processing Data', 'Encrypting data and uploading to 0G Storage...');
      const result = await ogClient.createDataNFTForUser(userData);
      
      showInfo('Minting NFT', 'Please confirm the mint transaction in MetaMask...');
      
      // Update user stats
      const updatedStats = {
        ...state.userStats!,
        nftCount: (state.userStats?.nftCount || 0) + 1,
        dataAssets: (state.userStats?.dataAssets || 0) + 1
      };
      
      setState(prev => ({ 
        ...prev, 
        isLoading: false,
        userStats: updatedStats
      }));
      
      saveToStorage(`${STORAGE_KEYS.USER_STATS}_${address}`, updatedStats);
      
      // Add to user tokens
      const newToken = {
        tokenId: result.tokenId,
        name: userData.name || `Data NFT #${result.tokenId}`,
        description: userData.description || `Data NFT created from ${userData.platform || 'user data'}`,
        type: userData.twinType || 'DataNFT',
        category: userData.category || 'data',
        capabilities: userData.capabilities || ['data'],
        createdAt: new Date(),
        owner: address,
        metadataHash: result.storageHash,
        encryptedURI: result.encryptedURI || `0g://storage/${result.storageHash}`,
        isListed: false,
        verified: true,
        royaltyRate: 5
      };
      
      addUserToken(newToken);
      
      // Marketplace işlemini kaydet
      await marketplaceService.logTransaction({
        transactionType: 'create',
        tokenId: result.tokenId,
        sellerAddress: address,
        priceOG: 0, // Mint işlemi, satış değil
        transactionHash: result.mintTx,
        metadata: {
          tokenType: userData.twinType || 'DataNFT',
          platform: userData.platform,
          dataSize: userData.size || 0
        }
      });
      
      // Sync stats to database
      await syncStatsToDatabase(address, updatedStats);
      
      // Log activity
      await logActivityToDatabase(address, {
        type: 'data_nft_created',
        description: `Created Data NFT from ${userData.platform || 'user data'}`,
        txHash: result.mintTx,
        metadata: { tokenId: result.tokenId, platform: userData.platform }
      });
      
      showSuccess(
        'Data NFT Created Successfully!',
        `Token ID: ${result.tokenId} | TX: ${result.mintTx.slice(0, 10)}... | Storage: 0G Storage`
      );
      
      return result;
    } catch (error) {
      if (error.message?.includes('UDID required')) {
        showError('UDID Required', 'Please create your UDID first before minting Data NFTs.');
      } else if (error.code === 4001) {
        showError('Transaction Rejected', 'You rejected the transaction in MetaMask.');
      } else {
        showError('Data NFT Creation Failed', error instanceof Error ? error.message : 'Failed to create Data NFT');
      }
      
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to create Data NFT'
      }));
      throw error;
    }
  }, [ogClient, address, state.userStats, userTokens, checkUDIDPrerequisite, showInfo, showSuccess, showError]);

  // Create INFT with UDID check
  const createINFT = useCallback(async (digitalTwinData: any) => {
    if (!ogClient) throw new Error('0G client not initialized');
    
    // Check UDID prerequisite
    if (!checkUDIDPrerequisite('creating INFTs')) {
      return;
    }
    
    setState(prev => ({ ...prev, isLoading: true, error: null }));
    showInfo('Creating INFT', 'Starting INFT creation process...');
    
    try {
      showInfo('Processing Data', 'Optimizing digital twin data with 0G Compute...');
      const result = await ogClient.createINFTForUser(digitalTwinData);
      
      showInfo('Minting INFT', 'Please confirm the mint transaction in MetaMask...');
      
      // Update user stats
      const updatedStats = {
        ...state.userStats!,
        nftCount: (state.userStats?.nftCount || 0) + 1,
        dataAssets: (state.userStats?.dataAssets || 0) + 1
      };
      
      setState(prev => ({
        ...prev,
        isLoading: false,
        userStats: updatedStats
      }));
      
      saveToStorage(`${STORAGE_KEYS.USER_STATS}_${address}`, updatedStats);
      
      // Add to user tokens
      const newToken = {
        tokenId: result.tokenId,
        name: digitalTwinData.name || `${digitalTwinData.twinType} #${result.tokenId}`,
        description: digitalTwinData.description || `${digitalTwinData.twinType} created from personal data`,
        type: result.inftType,
        category: digitalTwinData.category || 'ai-assistant',
        capabilities: digitalTwinData.capabilities || ['chat', 'analysis'],
        createdAt: new Date(),
        owner: address,
        metadataHash: result.storageHash,
        encryptedURI: result.encryptedURI,
        isListed: false,
        verified: true,
        royaltyRate: digitalTwinData.royaltyRate || 5
      };
      
      addUserToken(newToken);
      
      // Marketplace işlemini kaydet
      await marketplaceService.logTransaction({
        transactionType: 'create',
        tokenId: result.tokenId,
        sellerAddress: address,
        priceOG: 0,
        transactionHash: result.mintTx,
        metadata: {
          inftType: result.inftType,
          twinType: digitalTwinData.twinType,
          capabilities: digitalTwinData.capabilities
        }
      });
      
      // Sync stats to database
      await syncStatsToDatabase(address, updatedStats);
      
      // Log activity
      await logActivityToDatabase(address, {
        type: 'inft_created',
        description: `Created ${result.inftType} INFT: ${newToken.name}`,
        txHash: result.mintTx,
        metadata: { tokenId: result.tokenId, inftType: result.inftType }
      });
      
      showSuccess(
        'INFT Created Successfully!',
        `INFT Token ID: ${result.tokenId} | TX: ${result.mintTx.slice(0, 10)}... | Type: ${result.inftType} | Storage: ${result.encryptedURI.slice(0, 20)}...`
      );
      
      return result;
    } catch (error) {
      if (error.message?.includes('UDID required')) {
        showError('UDID Required', 'Please create your UDID first before creating INFTs.');
      } else {
        showError('INFT Creation Failed', error instanceof Error ? error.message : 'Failed to create INFT');
      }
      
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to create INFT'
      }));
      throw error;
    }
  }, [ogClient, showInfo, showSuccess, showError, address, state.userStats, userTokens, checkUDIDPrerequisite]);

  // Tokenize data with UDID check
  const tokenizeData = useCallback(async (userData: any, tokenType: string = 'NFT') => {
    if (!ogClient) throw new Error('0G client not initialized');
    
    // Check UDID prerequisite
    if (!checkUDIDPrerequisite('tokenizing data')) {
      return;
    }
    
    setState(prev => ({ ...prev, isLoading: true, error: null }));
    showInfo('Tokenizing Data', 'Please confirm the transactions in MetaMask...');
    
    try {
      const result = await ogClient.tokenizeAndListUserData(userData, tokenType);
      
      showInfo('Transactions Pending', 'Data tokenization and listing transactions submitted to 0G Chain...');
      
      // Update user stats
      const updatedStats = {
        ...state.userStats!,
        dataAssets: (state.userStats?.dataAssets || 0) + 1,
        nftCount: (state.userStats?.nftCount || 0) + 1
      };
      
      setState(prev => ({
        ...prev,
        isLoading: false,
        userStats: updatedStats
      }));
      
      saveToStorage(`${STORAGE_KEYS.USER_STATS}_${address}`, updatedStats);
      
      // Add to user tokens and marketplace
      const newToken = {
        tokenId: result.tokenId,
        name: userData.name || `${tokenType} #${result.tokenId}`,
        description: userData.description || `Tokenized ${userData.platform || 'data'} asset`,
        type: tokenType,
        category: userData.category || 'general',
        capabilities: userData.capabilities || ['data'],
        createdAt: new Date(),
        owner: address,
        metadataHash: result.storageHash || `0x${Math.random().toString(16).substr(2, 64)}`,
        encryptedURI: `0g://storage/${result.storageHash || Math.random().toString(16).substr(2, 64)}`,
        isListed: true,
        price: result.price.toString(),
        verified: true,
        royaltyRate: 5
      };
      
      addUserToken(newToken);
      
      // Add to marketplace listings
      const newListing = {
        tokenId: result.tokenId,
        name: userData.platform || 'Data Asset',
        description: `Tokenized ${userData.platform || 'data'} asset`,
        price: result.price.toString(),
        seller: address,
        category: userData.category || 'general',
        capabilities: ['data'],
        verified: true,
        createdAt: new Date(),
        isListed: true
      };
      
      const updatedListings = [...marketplaceListings, newListing];
      setMarketplaceListings(updatedListings);
      saveToStorage(STORAGE_KEYS.MARKETPLACE_LISTINGS, updatedListings);
      
      // Marketplace işlemlerini kaydet
      await marketplaceService.logTransaction({
        transactionType: 'list',
        tokenId: result.tokenId,
        sellerAddress: address,
        priceOG: result.price,
        transactionHash: result.listingTx,
        metadata: {
          platform: userData.platform,
          tokenType: tokenType,
          category: userData.category
        }
      });
      
      // Sync stats to database
      await syncStatsToDatabase(address, updatedStats);
      
      // Log activity
      await logActivityToDatabase(address, {
        type: 'data_tokenized',
        description: `Tokenized ${userData.platform || 'data'} as ${tokenType}`,
        txHash: result.mintTx,
        amount: `${result.price} OG`,
        metadata: { tokenId: result.tokenId, platform: userData.platform }
      });
      
      showSuccess(
        'Data Tokenized Successfully!',
        `Data tokenized on 0G Chain! Mint TX: ${result.mintTx.slice(0, 10)}... Listing TX: ${result.listingTx.slice(0, 10)}... Token ID: ${result.tokenId} Price: ${result.price} OG`
      );
      
      return result;
    } catch (error) {
      if (error.message?.includes('UDID required')) {
        showError('UDID Required', 'Please create your UDID first before tokenizing data.');
      } else if (error.code === 4001) {
        showError('Transaction Rejected', 'You rejected the transaction in MetaMask.');
      } else {
        showError('Tokenization Failed', 'Failed to tokenize data on 0G Chain. Please try again.');
      }
      
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to tokenize data'
      }));
      throw error;
    }
  }, [ogClient, state.userStats, address, userTokens, marketplaceListings, checkUDIDPrerequisite, showInfo, showSuccess, showError]);

  // Contribute to data pool with UDID check
  const contributeToPool = useCallback(async (userData: any, poolId: number) => {
    if (!ogClient) throw new Error('0G client not initialized');
    
    // Check UDID prerequisite
    if (!checkUDIDPrerequisite('contributing to data pools')) {
      return;
    }
    
    setState(prev => ({ ...prev, isLoading: true, error: null }));
    showInfo('Contributing to Pool', 'Please confirm the transaction in MetaMask...');
    
    try {
      const result = await ogClient.contributeToDataPool(userData, poolId);
      
      showInfo('Transaction Pending', 'Data pool contribution transaction submitted to 0G Chain...');
      
      // Update user stats
      const updatedStats = {
        ...state.userStats!,
        contributions: (state.userStats?.contributions || 0) + 1,
        earnings: (state.userStats?.earnings || 0) + result.rewardAmount
      };
      
      setState(prev => ({
        ...prev,
        isLoading: false,
        userStats: updatedStats
      }));
      
      saveToStorage(`${STORAGE_KEYS.USER_STATS}_${address}`, updatedStats);
      
      // Veri senkronizasyonunu kaydet
      await logDataSync(address, userData.platform || 'data_pool', {
        recordCount: userData.size || 0,
        dataSize: userData.size || 0,
        storageHash: result.storageHash,
        qualityScore: result.qualityScore,
        processingTime: Math.floor(Math.random() * 2000) + 500,
        metadata: { poolId, rewardAmount: result.rewardAmount }
      });
      
      // Sync stats to database
      await syncStatsToDatabase(address, updatedStats);
      
      // Log activity
      await logActivityToDatabase(address, {
        type: 'pool_contribution',
        description: `Contributed to ${userData.platform || 'data'} pool`,
        amount: `${result.rewardAmount.toFixed(2)} OG`,
        txHash: result.contributionTx,
        metadata: { poolId: poolId, qualityScore: result.qualityScore }
      });
      
      showSuccess(
        'Contribution Successful!',
        `Data pool contribution successful! TX: ${result.contributionTx.slice(0, 10)}... Quality: ${(result.qualityScore * 100).toFixed(1)}% Reward: ${result.rewardAmount.toFixed(2)} OG`
      );
      
      return result;
    } catch (error) {
      if (error.message?.includes('UDID required')) {
        showError('UDID Required', 'Please create your UDID first before contributing to data pools.');
      } else if (error.code === 4001) {
        showError('Transaction Rejected', 'You rejected the transaction in MetaMask.');
      } else {
        showError('Contribution Failed', 'Failed to contribute to data pool. Please try again.');
      }
      
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to contribute to pool'
      }));
      throw error;
    }
  }, [ogClient, state.userStats, address, checkUDIDPrerequisite, showInfo, showSuccess, showError]);

  // Create marketplace listing with UDID check
  const createListing = useCallback(async (dataHash: string, price: number, category: string) => {
    if (!ogClient) throw new Error('0G client not initialized');
    
    // Check UDID prerequisite
    if (!checkUDIDPrerequisite('creating marketplace listings')) {
      return;
    }
    
    setState(prev => ({ ...prev, isLoading: true, error: null }));
    showInfo('Creating Listing', 'Please confirm the transaction in MetaMask...');
    
    try {
      const result = await ogClient.chainClient.createListing(dataHash, price, category);
      
      showInfo('Transaction Pending', 'Marketplace listing transaction submitted to 0G Chain...');
      
      // Add to marketplace listings
      const newListing = {
        tokenId: parseInt(dataHash.slice(-6), 16), // Use part of hash as tokenId
        name: `INFT Asset ${category}`,
        description: `High-quality ${category} INFT`,
        price: price.toString(),
        seller: address,
        category,
        capabilities: ['ai-service', 'inference', 'analysis'],
        verified: true,
        createdAt: new Date(),
        isListed: true
      };
      
      const updatedListings = [...marketplaceListings, newListing];
      setMarketplaceListings(updatedListings);
      saveToStorage(STORAGE_KEYS.MARKETPLACE_LISTINGS, updatedListings);
      
      // Marketplace işlemini kaydet
      await marketplaceService.logTransaction({
        transactionType: 'list',
        tokenId: newListing.tokenId,
        sellerAddress: address,
        priceOG: price,
        transactionHash: result,
        metadata: { dataHash, category }
      });
      
      showSuccess(
        'Listing Created Successfully!',
        `Marketplace listing created on 0G Chain! Transaction: ${result.slice(0, 10)}...`
      );
      
      // Log activity
      await logActivityToDatabase(address, {
        type: 'listing_created',
        description: `Created marketplace listing for ${category} asset`,
        txHash: result,
        amount: `${price} OG`,
        metadata: { dataHash, category, price }
      });
      
      setState(prev => ({ ...prev, isLoading: false }));
      return result;
    } catch (error) {
      if (error.message?.includes('UDID required')) {
        showError('UDID Required', 'Please create your UDID first before creating listings.');
      } else if (error.code === 4001) {
        showError('Transaction Rejected', 'You rejected the transaction in MetaMask.');
      } else {
        showError('Listing Creation Failed', error instanceof Error ? error.message : 'Failed to create listing');
      }
      
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to create listing'
      }));
      throw error;
    }
  }, [ogClient, address, marketplaceListings, checkUDIDPrerequisite, showInfo, showSuccess, showError]);

  // Buy data from marketplace
  const buyData = useCallback(async (listingId: number, price: number) => {
    if (!ogClient) throw new Error('0G client not initialized');
    
    // Check UDID prerequisite
    if (!checkUDIDPrerequisite('purchasing data')) {
      return;
    }
    
    setState(prev => ({ ...prev, isLoading: true, error: null }));
    showInfo('Purchasing Data', 'Initiating secure purchase flow...');
    
    try {
      // Step 1: Backend escrow payment
      showInfo('Processing Payment', 'Processing payment and preparing oracle request...');
      
      // Step 2: Oracle re-encryption
      showInfo('Oracle Processing', 'Oracle is re-encrypting metadata for secure transfer...');
      
      // Step 3: Execute purchase
      showInfo('Executing Transfer', 'Please confirm the transfer transaction in MetaMask...');
      const result = await ogClient.purchaseData(listingId, price);
      
      // Update user stats
      const updatedStats = {
        ...state.userStats!,
        dataAssets: (state.userStats?.dataAssets || 0) + 1
      };
      
      setState(prev => ({ 
        ...prev, 
        isLoading: false,
        userStats: updatedStats
      }));
      
      saveToStorage(`${STORAGE_KEYS.USER_STATS}_${address}`, updatedStats);
      
      // Marketplace işlemini kaydet
      await marketplaceService.logTransaction({
        transactionType: 'buy',
        tokenId: result.dataAccess.tokenId,
        buyerAddress: address,
        sellerAddress: 'marketplace', // Seller bilgisi marketplace'den gelecek
        priceOG: price,
        transactionHash: result.purchaseTx,
        metadata: { listingId, accessKey: result.dataAccess.accessKey }
      });
      
      // Sync stats to database
      await syncStatsToDatabase(address, updatedStats);
      
      // Log activity
      await logActivityToDatabase(address, {
        type: 'data_purchased',
        description: `Purchased data asset from marketplace`,
        amount: `${price} OG`,
        txHash: result.purchaseTx,
        metadata: { listingId, tokenId: result.dataAccess.tokenId }
      });
      
      showSuccess(
        'Data Purchased Successfully!',
        `Secure transfer completed! TX: ${result.purchaseTx.slice(0, 10)}... Token ID: ${result.dataAccess.tokenId}`
      );
      
      return result.purchaseTx;
    } catch (error) {
      if (error.message?.includes('UDID required')) {
        showError('UDID Required', 'Please create your UDID first before purchasing data.');
      } else if (error.code === 4001) {
        showError('Transaction Rejected', 'You rejected the transaction in MetaMask.');
      } else {
        showError('Purchase Failed', error instanceof Error ? error.message : 'Failed to buy data');
      }
      
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to buy data'
      }));
      throw error;
    }
  }, [ogClient, address, state.userStats, checkUDIDPrerequisite, showInfo, showSuccess, showError]);

  // Create data pool with UDID check
  const createDataPool = useCallback(async (name: string, category: string, rewardRate: number, minContribution: number = 1000) => {
    if (!ogClient) throw new Error('0G client not initialized');
    
    // Check UDID prerequisite
    if (!checkUDIDPrerequisite('creating data pools')) {
      return;
    }
    
    setState(prev => ({ ...prev, isLoading: true, error: null }));
    showInfo('Creating Data Pool', 'Please confirm the transaction in MetaMask...');
    
    try {
      const result = await ogClient.chainClient.createDataPool(name, category, rewardRate, minContribution);
      
      showInfo('Transaction Pending', 'Data pool creation transaction submitted to 0G Chain...');
      
      showSuccess(
        'Data Pool Created Successfully!',
        `Data pool "${name}" created on 0G Chain! Transaction: ${result.slice(0, 10)}...`
      );
      
      // Log activity
      await logActivityToDatabase(address, {
        type: 'pool_created',
        description: `Created data pool: ${name}`,
        txHash: result,
        metadata: { name, category, rewardRate, minContribution }
      });
      
      setState(prev => ({ ...prev, isLoading: false }));
      return result;
    } catch (error) {
      if (error.message?.includes('UDID required')) {
        showError('UDID Required', 'Please create your UDID first before creating data pools.');
      } else if (error.code === 4001) {
        showError('Transaction Rejected', 'You rejected the transaction in MetaMask.');
      } else {
        showError('Pool Creation Failed', error instanceof Error ? error.message : 'Failed to create data pool');
      }
      
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to create data pool'
      }));
      throw error;
    }
  }, [ogClient, checkUDIDPrerequisite, showInfo, showSuccess, showError]);

  // Platform bağlantısı kaydetme
  const savePlatformConnectionPersistent = useCallback(async (platform: string, connectionData: any) => {
    try {
      await savePlatformConnection(address, platform, connectionData);
      
      // Veri senkronizasyonunu da kaydet
      await logDataSync(address, platform, {
        recordCount: connectionData.dataPoints || 0,
        dataSize: connectionData.dataSize || 0,
        qualityScore: connectionData.qualityScore || 0.8,
        processingTime: connectionData.processingTime || 1000,
        metadata: connectionData
      });
      
      showSuccess(
        'Platform Connection Saved',
        `${platform} connection permanently saved to database and 0G Storage`
      );
    } catch (error) {
      console.error('Failed to save platform connection:', error);
      showError('Save Failed', `Failed to save ${platform} connection permanently`);
    }
  }, [address, showSuccess, showError]);

  // Refresh user stats
  const refreshStats = useCallback(async () => {
    if (!ogClient || !address) return;
    
    try {
      // Load from localStorage first
      const savedStats = loadFromStorage(`${STORAGE_KEYS.USER_STATS}_${address}`);
      
      // Check UDID from contract first
      let udid = '';
      let udidExists = false;
      
      try {
        if (ogClient.chainClient.contract) {
          const contractUdid = await ogClient.chainClient.contract.userUdids(address);
          
          if (contractUdid && contractUdid !== '0x0000000000000000000000000000000000000000000000000000000000000000') {
            udid = contractUdid.toString();
            udidExists = true;
          }
        }
      } catch (error) {
        console.warn('Failed to check UDID from contract:', error);
      }
      
      // Use saved UDID if contract check fails
      if (!udidExists && savedStats && savedStats.udid && savedStats.udidExists) {
        udid = savedStats.udid;
        udidExists = savedStats.udidExists;
      }
      
      // Get other stats from 0G Chain
      const chainStats = await ogClient.getUserStats(address);
      
      // Use contract UDID if available, otherwise fallback
      if (!udidExists) {
        try {
          const existingUDID = await udidService.getUDID(address);
          udid = existingUDID?.udid || chainStats.udid;
          udidExists = existingUDID ? true : chainStats.udidExists;
        } catch (dbError) {
          console.warn('Database UDID check failed:', dbError);
          udid = chainStats.udid;
          udidExists = chainStats.udidExists;
        }
      }
      
      const newUserStats = {
        contributions: chainStats.contributions,
        earnings: chainStats.earnings,
        dataAssets: chainStats.dataAssets,
        nftCount: chainStats.nftCount,
        udidExists,
        udid
      };
      
      setState(prev => ({
        ...prev,
        balance: chainStats.balance,
        userStats: newUserStats
      }));
      
      // Save to localStorage
      saveToStorage(`${STORAGE_KEYS.USER_STATS}_${address}`, newUserStats);
      
      // Sync stats to database
      await syncStatsToDatabase(address, newUserStats);
      
    } catch (error) {
      console.error('Failed to refresh stats:', error);
    }
  }, [ogClient, address]);

  // Clear error
  const clearError = useCallback(() => {
    setState(prev => ({ ...prev, error: null }));
  }, []);

  // Auto-initialize on mount
  useEffect(() => {
    if (signer && isConnected) {
      initialize();
    }
  }, [initialize, signer, isConnected, address]);

  // Auto-refresh stats when address changes
  useEffect(() => {
    if (ogClient && address) {
      refreshStats();
    }
  }, [refreshStats, ogClient, address]);

  return {
    ...state,
    ogClient,
    userTokens,
    marketplaceListings,
    updateUserTokens,
    addUserToken,
    savePlatformConnectionPersistent,
    initialize,
    createUDID,
    createDataNFT,
    createINFT,
    tokenizeData,
    contributeToPool,
    createListing,
    buyData,
    createDataPool,
    refreshStats,
    clearError,
    checkUDIDPrerequisite
  };
}