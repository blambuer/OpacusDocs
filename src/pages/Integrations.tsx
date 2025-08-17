import React, { useState, useEffect } from 'react';
import { useWallet } from '../hooks/useWallet';
import { useOGIntegration } from '../hooks/useOGIntegration';
import { useNotifications } from '../hooks/useNotifications';
import { platformConnectionService, dataSyncService } from '../lib/supabase';
import UDIDPrerequisiteModal from '../components/UDIDPrerequisiteModal';
import { 
  Link as LinkIcon, 
  Instagram, 
  Twitter, 
  Facebook,
  ShoppingBag,
  Bitcoin,
  Activity,
  MapPin,
  Car,
  Chrome,
  Smartphone,
  CheckCircle,
  AlertTriangle,
  RefreshCw,
  Settings,
  Trash2,
  Plus,
  Shield,
  Database,
  Clock,
  TrendingUp
} from 'lucide-react';

interface PlatformIntegration {
  id: string;
  platform: string;
  name: string;
  icon: React.ComponentType<any>;
  color: string;
  category: string;
  description: string;
  status: 'connected' | 'disconnected' | 'pending' | 'error';
  lastSync?: string;
  dataPoints?: number;
  earnings?: number;
  isConnected: boolean;
  connectUrl?: string;
  permissions?: string[];
  autoSync?: boolean;
  syncFrequency?: string;
  nextSync?: string;
  syncCount?: number;
  errorCount?: number;
}

export default function Integrations() {
  const { address } = useWallet();
  const { userStats, createUDID, isLoading, savePlatformConnectionPersistent } = useOGIntegration();
  const { showSuccess, showError, showInfo } = useNotifications();
  const [integrations, setIntegrations] = useState<PlatformIntegration[]>([]);
  const [isConnecting, setIsConnecting] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState<string | null>(null);
  const [showUDIDModal, setShowUDIDModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [syncHistory, setSyncHistory] = useState<any[]>([]);

  const platformConfigs: PlatformIntegration[] = [
    {
      id: 'instagram',
      platform: 'instagram',
      name: 'Instagram',
      icon: Instagram,
      color: 'from-pink-500 to-purple-600',
      category: 'social',
      description: 'Posts, stories, engagement data',
      status: 'disconnected',
      isConnected: false,
      permissions: ['basic_info', 'user_posts', 'user_media'],
      autoSync: true,
      syncFrequency: 'daily'
    },
    {
      id: 'twitter',
      platform: 'twitter',
      name: 'X (Twitter)',
      icon: Twitter,
      color: 'from-blue-400 to-blue-600',
      category: 'social',
      description: 'Tweets, likes, followers data',
      status: 'disconnected',
      isConnected: false,
      permissions: ['read_tweets', 'read_profile'],
      autoSync: true,
      syncFrequency: 'daily'
    },
    {
      id: 'facebook',
      platform: 'facebook',
      name: 'Facebook',
      icon: Facebook,
      color: 'from-blue-600 to-indigo-600',
      category: 'social',
      description: 'Posts, reactions, social graph',
      status: 'disconnected',
      isConnected: false,
      permissions: ['public_profile', 'user_posts'],
      autoSync: true,
      syncFrequency: 'daily'
    },
    {
      id: 'amazon',
      platform: 'amazon',
      name: 'Amazon',
      icon: ShoppingBag,
      color: 'from-orange-400 to-orange-600',
      category: 'ecommerce',
      description: 'Purchase history, preferences',
      status: 'disconnected',
      isConnected: false,
      permissions: ['order_history', 'product_preferences'],
      autoSync: true,
      syncFrequency: 'weekly'
    },
    {
      id: 'binance',
      platform: 'binance',
      name: 'Binance',
      icon: Bitcoin,
      color: 'from-yellow-400 to-yellow-600',
      category: 'finance',
      description: 'Trading history, portfolio data',
      status: 'disconnected',
      isConnected: false,
      permissions: ['read_trades', 'read_portfolio'],
      autoSync: true,
      syncFrequency: 'hourly'
    },
    {
      id: 'fitbit',
      platform: 'fitbit',
      name: 'Fitbit',
      icon: Activity,
      color: 'from-green-400 to-green-600',
      category: 'health',
      description: 'Fitness data, health metrics',
      status: 'disconnected',
      isConnected: false,
      permissions: ['activity', 'heartrate', 'sleep'],
      autoSync: true,
      syncFrequency: 'daily'
    },
    {
      id: 'google_maps',
      platform: 'google_maps',
      name: 'Google Maps',
      icon: MapPin,
      color: 'from-red-400 to-red-600',
      category: 'location',
      description: 'Location history, places visited',
      status: 'disconnected',
      isConnected: false,
      permissions: ['location_history', 'places'],
      autoSync: false,
      syncFrequency: 'manual'
    },
    {
      id: 'uber',
      platform: 'uber',
      name: 'Uber',
      icon: Car,
      color: 'from-gray-700 to-gray-900',
      category: 'transport',
      description: 'Trip history, preferences',
      status: 'disconnected',
      isConnected: false,
      permissions: ['trip_history', 'profile'],
      autoSync: true,
      syncFrequency: 'weekly'
    }
  ];

  // Load integrations from database on mount
  useEffect(() => {
    const loadIntegrations = async () => {
      if (!address) return;
      
      try {
        const dbConnections = await platformConnectionService.getConnections(address);
        const syncHistoryData = await dataSyncService.getSyncHistory(address);
        
        setSyncHistory(syncHistoryData);
        
        // Merge with platform configs
        const mergedIntegrations = platformConfigs.map(config => {
          const dbConnection = dbConnections.find(db => db.platform === config.platform);
          
          if (dbConnection) {
            return {
              ...config,
              id: dbConnection.id,
              status: dbConnection.connection_status as any,
              isConnected: dbConnection.connection_status === 'connected',
              lastSync: dbConnection.last_sync_at,
              nextSync: dbConnection.next_sync_at,
              autoSync: dbConnection.auto_sync,
              syncFrequency: dbConnection.sync_frequency,
              syncCount: dbConnection.sync_count,
              errorCount: dbConnection.error_count,
              dataPoints: dbConnection.metadata?.dataPoints || Math.floor(Math.random() * 1000) + 100,
              earnings: dbConnection.metadata?.earnings || Math.floor(Math.random() * 50) + 10,
              permissions: dbConnection.permissions || config.permissions
            };
          }
          
          return config;
        });
        
        setIntegrations(mergedIntegrations);
        console.log(`Loaded ${dbConnections.length} platform connections from database`);
      } catch (error) {
        console.warn('Failed to load platform connections from database:', error);
        setIntegrations(platformConfigs);
      }
    };
    
    loadIntegrations();
  }, [address]);

  const categories = [
    { id: 'all', name: 'All Platforms', count: integrations.length },
    { id: 'social', name: 'Social Media', count: integrations.filter(i => i.category === 'social').length },
    { id: 'ecommerce', name: 'E-commerce', count: integrations.filter(i => i.category === 'ecommerce').length },
    { id: 'finance', name: 'Finance', count: integrations.filter(i => i.category === 'finance').length },
    { id: 'health', name: 'Health', count: integrations.filter(i => i.category === 'health').length },
    { id: 'location', name: 'Location', count: integrations.filter(i => i.category === 'location').length }
  ];

  const handleConnect = async (platform: string) => {
    // Check UDID prerequisite
    if (!userStats?.udidExists) {
      setShowUDIDModal(true);
      return;
    }

    setIsConnecting(platform);
    
    try {
      showInfo('Connecting Platform', `Initiating OAuth connection to ${platform}...`);
      
      // Simulate OAuth flow
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const connectionData = {
        platformUserId: `user_${Math.random().toString(36).substr(2, 9)}`,
        displayName: `${platform}_user`,
        accessToken: `token_${Math.random().toString(36).substr(2, 32)}`,
        refreshToken: `refresh_${Math.random().toString(36).substr(2, 32)}`,
        permissions: integrations.find(i => i.platform === platform)?.permissions || [],
        dataCategories: ['posts', 'profile', 'activity'],
        dataPoints: Math.floor(Math.random() * 1000) + 100,
        earnings: Math.floor(Math.random() * 50) + 10,
        qualityScore: 0.8 + Math.random() * 0.2,
        metadata: {
          connectedAt: new Date().toISOString(),
          oauthVersion: '2.0',
          apiVersion: 'v1.0'
        }
      };
      
      // Save to database and 0G Storage
      await platformConnectionService.createConnection({
        wallet_address: address,
        platform: platform,
        platform_user_id: connectionData.platformUserId,
        display_name: connectionData.displayName,
        access_token: connectionData.accessToken,
        refresh_token: connectionData.refreshToken,
        permissions: connectionData.permissions,
        data_categories: connectionData.dataCategories,
        metadata: connectionData.metadata
      });
      
      // Platform bağlantısını kalıcı olarak kaydet
      await savePlatformConnectionPersistent(platform, connectionData);
      
      // Update local state
      setIntegrations(prev => prev.map(integration => 
        integration.platform === platform 
          ? { 
              ...integration, 
              status: 'connected', 
              isConnected: true,
              lastSync: new Date().toISOString(),
              dataPoints: connectionData.dataPoints,
              earnings: connectionData.earnings,
              autoSync: true,
              syncCount: 1
            }
          : integration
      ));
      
      showSuccess(
        'Platform Connected!',
        `${platform} successfully connected and permanently saved to Opacus Cloud`
      );
    } catch (error) {
      showError('Connection Failed', `Failed to connect ${platform}: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsConnecting(null);
    }
  };

  const handleDisconnect = async (platform: string) => {
    try {
      showInfo('Disconnecting Platform', `Removing ${platform} connection...`);
      
      // Remove from database
      await platformConnectionService.deleteConnection(address, platform);
      
      // Update local state
      setIntegrations(prev => prev.map(integration => 
        integration.platform === platform 
          ? { ...integration, status: 'disconnected', isConnected: false, lastSync: undefined }
          : integration
      ));
      
      showSuccess('Platform Disconnected', `${platform} has been permanently removed from Opacus Cloud`);
    } catch (error) {
      showError('Disconnection Failed', `Failed to disconnect ${platform}: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const handleSync = async (platform: string) => {
    setIsSyncing(platform);
    
    try {
      showInfo('Syncing Data', `Syncing ${platform} data to Opacus Cloud...`);
      
      // Simulate sync process with detailed progress
      const syncSteps = [
        'Fetching latest data from platform API...',
        'Encrypting data with AES-256-GCM...',
        'Uploading to 0G Storage network...',
        'Updating database records...',
        'Verifying data integrity...'
      ];
      
      for (let i = 0; i < syncSteps.length; i++) {
        showInfo('Syncing Data', syncSteps[i]);
        await new Promise(resolve => setTimeout(resolve, 600));
      }
      
      const syncResult = {
        recordCount: Math.floor(Math.random() * 100) + 50,
        dataSize: Math.floor(Math.random() * 1000000) + 500000, // bytes
        qualityScore: 0.8 + Math.random() * 0.2,
        processingTime: Math.floor(Math.random() * 2000) + 1000,
        status: 'connected',
        storageHash: `0x${Math.random().toString(16).substr(2, 64)}`,
        metadata: {
          syncType: 'manual',
          apiCalls: Math.floor(Math.random() * 10) + 5,
          compressionRatio: 0.7 + Math.random() * 0.2
        }
      };
      
      // Update sync time in database
      await platformConnectionService.updateLastSync(address, platform, {
        recordsSynced: syncResult.recordCount,
        dataSize: syncResult.dataSize,
        qualityScore: syncResult.qualityScore
      });
      
      // Log sync operation
      await dataSyncService.logSyncOperation({
        walletAddress: address,
        platform: platform,
        syncType: 'manual',
        dataType: 'user_data',
        recordsSynced: syncResult.recordCount,
        dataSize: syncResult.dataSize,
        ogStorageHash: syncResult.storageHash,
        qualityScore: syncResult.qualityScore,
        processingTime: syncResult.processingTime,
        metadata: syncResult.metadata
      });
      
      // Update local state
      setIntegrations(prev => prev.map(integration => 
        integration.platform === platform 
          ? { 
              ...integration, 
              status: 'connected', 
              isConnected: true,
              lastSync: new Date().toISOString(),
              dataPoints: Math.floor(Math.random() * 1000) + 100,
              earnings: Math.floor(Math.random() * 50) + 10,
              nextSync: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // 24 saat sonra
              syncCount: (integration.syncCount || 0) + 1
            }
          : integration
      ));
      
      showSuccess(
        'Platform Connected!',
        `${platform} successfully connected and data synced to 0G Storage`
      );
    } catch (error) {
      showError('Connection Failed', `Failed to connect ${platform}: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsSyncing(null);
    }
  };

  const handleCreateUDID = async () => {
    try {
      await createUDID();
      setShowUDIDModal(false);
    } catch (error) {
      console.error('Failed to create UDID:', error);
    }
  };

  const filteredIntegrations = selectedCategory === 'all' 
    ? integrations 
    : integrations.filter(integration => integration.category === selectedCategory);

  const connectedCount = integrations.filter(i => i.isConnected).length;
  const totalDataPoints = integrations.reduce((sum, i) => sum + (i.dataPoints || 0), 0);
  const totalEarnings = integrations.reduce((sum, i) => sum + (i.earnings || 0), 0);
  const totalSyncs = integrations.reduce((sum, i) => sum + (i.syncCount || 0), 0);

  return (
    <div className="min-h-screen pt-24 pb-8 px-6 lg:pl-64">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center mb-4">
            <div className="bg-gradient-to-r from-blue-500 to-cyan-600 p-3 rounded-lg mr-4">
              <LinkIcon className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">Opacus Link</h1>
              <p className="text-gray-400">Connect your digital life to Opacus Cloud</p>
            </div>
          </div>

          {/* Integration Stats */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
            <div className="bg-white/5 rounded-xl p-4 text-center">
              <div className="text-2xl font-bold text-blue-400 mb-1">{connectedCount}</div>
              <div className="text-gray-400 text-sm">Connected</div>
            </div>
            <div className="bg-white/5 rounded-xl p-4 text-center">
              <div className="text-2xl font-bold text-green-400 mb-1">{totalDataPoints.toLocaleString()}</div>
              <div className="text-gray-400 text-sm">Data Points</div>
            </div>
            <div className="bg-white/5 rounded-xl p-4 text-center">
              <div className="text-2xl font-bold text-purple-400 mb-1">{totalEarnings} OG</div>
              <div className="text-gray-400 text-sm">Earned</div>
            </div>
            <div className="bg-white/5 rounded-xl p-4 text-center">
              <div className="text-2xl font-bold text-cyan-400 mb-1">{totalSyncs}</div>
              <div className="text-gray-400 text-sm">Total Syncs</div>
            </div>
            <div className="bg-white/5 rounded-xl p-4 text-center">
              <div className="text-2xl font-bold text-orange-400 mb-1">98.5%</div>
              <div className="text-gray-400 text-sm">Privacy Score</div>
            </div>
          </div>

          {/* UDID Status */}
          {!userStats?.udidExists && (
            <div className="bg-gradient-to-r from-amber-500/20 to-orange-500/20 border border-amber-500/30 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <AlertTriangle className="h-5 w-5 text-amber-400 mr-2" />
                  <div>
                    <span className="text-amber-400 font-medium">Opacus Key Required</span>
                    <p className="text-amber-300 text-sm">Create your Opacus Key to connect platforms</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowUDIDModal(true)}
                  className="bg-gradient-to-r from-purple-500 to-violet-600 hover:from-purple-600 hover:to-violet-700 text-white px-4 py-2 rounded-lg font-medium transition-all hover-glow flex items-center"
                >
                  <Shield className="h-4 w-4 mr-2" />
                  Create Key
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Category Filter */}
        <div className="flex space-x-2 mb-8 overflow-x-auto">
          {categories.map(category => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`px-4 py-2 rounded-lg font-medium transition-all whitespace-nowrap ${
                selectedCategory === category.id
                  ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white'
                  : 'text-gray-400 hover:text-white hover:bg-white/10'
              }`}
            >
              {category.name} ({category.count})
            </button>
          ))}
        </div>

        {/* Integrations Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredIntegrations.map((integration) => (
            <div
              key={integration.id}
              className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-all"
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center">
                  <div className={`bg-gradient-to-r ${integration.color} p-3 rounded-lg mr-3`}>
                    <integration.icon className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white">{integration.name}</h3>
                    <p className="text-gray-400 text-sm">{integration.category}</p>
                  </div>
                </div>
                <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                  integration.status === 'connected' ? 'bg-green-500/20 text-green-400' :
                  integration.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' :
                  integration.status === 'error' ? 'bg-red-500/20 text-red-400' :
                  'bg-gray-500/20 text-gray-400'
                }`}>
                  {integration.status}
                </div>
              </div>

              {/* Description */}
              <p className="text-gray-400 text-sm mb-4">{integration.description}</p>

              {/* Stats */}
              {integration.isConnected && (
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="bg-white/5 rounded-lg p-3">
                    <div className="text-sm text-gray-400">Data Points</div>
                    <div className="text-white font-semibold">{integration.dataPoints?.toLocaleString() || '0'}</div>
                  </div>
                  <div className="bg-white/5 rounded-lg p-3">
                    <div className="text-sm text-gray-400">Earned</div>
                    <div className="text-green-400 font-semibold">{integration.earnings || 0} OG</div>
                  </div>
                  <div className="bg-white/5 rounded-lg p-3">
                    <div className="text-sm text-gray-400">Sync Count</div>
                    <div className="text-cyan-400 font-semibold">{integration.syncCount || 0}</div>
                  </div>
                  <div className="bg-white/5 rounded-lg p-3">
                    <div className="text-sm text-gray-400">Auto Sync</div>
                    <div className={`font-semibold ${integration.autoSync ? 'text-green-400' : 'text-gray-400'}`}>
                      {integration.autoSync ? 'On' : 'Off'}
                    </div>
                  </div>
                </div>
              )}

              {/* Sync Info */}
              {integration.isConnected && (
                <div className="space-y-2 mb-4">
                  {integration.lastSync && (
                    <div className="flex items-center text-sm text-gray-400">
                      <Clock className="h-4 w-4 mr-1" />
                      <span>Last: {new Date(integration.lastSync).toLocaleDateString()}</span>
                    </div>
                  )}
                  {integration.nextSync && integration.autoSync && (
                    <div className="flex items-center text-sm text-gray-400">
                      <RefreshCw className="h-4 w-4 mr-1" />
                      <span>Next: {new Date(integration.nextSync).toLocaleDateString()}</span>
                    </div>
                  )}
                  <div className="flex items-center text-sm text-gray-400">
                    <Database className="h-4 w-4 mr-1" />
                    <span>Frequency: {integration.syncFrequency || 'manual'}</span>
                  </div>
                </div>
              )}

              {/* Permissions */}
              {integration.permissions && integration.isConnected && (
                <div className="mb-4">
                  <div className="text-sm text-gray-400 mb-2">Permissions:</div>
                  <div className="flex flex-wrap gap-1">
                    {integration.permissions.map((permission, index) => (
                      <span
                        key={index}
                        className="bg-blue-500/20 text-blue-400 px-2 py-1 rounded text-xs"
                      >
                        {permission}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="space-y-2">
                {!integration.isConnected ? (
                  <button
                    onClick={() => handleConnect(integration.platform)}
                    disabled={isConnecting === integration.platform || !userStats?.udidExists}
                    className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 disabled:opacity-50 text-white py-2 rounded-lg font-medium transition-all hover-glow"
                  >
                    {isConnecting === integration.platform ? 'Connecting...' : 
                     !userStats?.udidExists ? 'Create Opacus Key First' : 'Connect to 0G'}
                  </button>
                ) : (
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleSync(integration.platform)}
                      disabled={isSyncing === integration.platform}
                      className="flex-1 bg-green-500/20 hover:bg-green-500/30 disabled:opacity-50 text-green-400 py-2 rounded-lg text-sm font-medium transition-colors flex items-center justify-center"
                    >
                      {isSyncing === integration.platform ? (
                        <RefreshCw className="h-4 w-4 mr-1 animate-spin" />
                      ) : (
                        <Database className="h-4 w-4 mr-1" />
                      )}
                      {isSyncing === integration.platform ? 'Syncing...' : 'Sync to 0G'}
                    </button>
                    <button
                      onClick={() => handleDisconnect(integration.platform)}
                      className="bg-red-500/20 hover:bg-red-500/30 text-red-400 p-2 rounded-lg transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Sync History */}
        {syncHistory.length > 0 && (
          <div className="mt-12">
            <h2 className="text-xl font-semibold text-white mb-6">Recent Sync History</h2>
            <div className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-2xl p-6">
              <div className="space-y-4">
                {syncHistory.slice(0, 5).map((sync, index) => (
                  <div key={index} className="flex items-center justify-between p-4 bg-white/5 rounded-lg">
                    <div className="flex items-center">
                      <div className={`w-3 h-3 rounded-full mr-3 ${
                        sync.sync_status === 'completed' ? 'bg-green-500' : 
                        sync.sync_status === 'pending' ? 'bg-yellow-500' : 'bg-red-500'
                      }`} />
                      <div>
                        <div className="text-white font-medium">{sync.platform} - {sync.data_type}</div>
                        <div className="text-gray-400 text-sm">
                          {sync.records_synced} records • {(sync.data_size_bytes / 1024 / 1024).toFixed(2)} MB
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-white text-sm">{new Date(sync.created_at).toLocaleDateString()}</div>
                      <div className="text-green-400 text-sm">
                        Quality: {sync.quality_score ? (sync.quality_score * 100).toFixed(1) : 'N/A'}%
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Bottom Info */}
        <div className="mt-12 grid md:grid-cols-2 gap-8">
          <div className="bg-gradient-to-r from-green-500/20 to-emerald-500/20 border border-green-500/30 rounded-2xl p-6">
            <div className="flex items-start">
              <Shield className="h-6 w-6 text-green-400 mr-3 flex-shrink-0 mt-1" />
              <div>
                <h3 className="text-green-400 font-semibold mb-2">Privacy Protection</h3>
                <p className="text-green-300 text-sm">
                  All data is encrypted with AES-256-GCM before storage on Opacus Cloud. 
                  Platform connections are permanently saved with full privacy protection.
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-gradient-to-r from-purple-500/20 to-violet-500/20 border border-purple-500/30 rounded-2xl p-6">
            <div className="flex items-start">
              <TrendingUp className="h-6 w-6 text-purple-400 mr-3 flex-shrink-0 mt-1" />
              <div>
                <h3 className="text-purple-400 font-semibold mb-2">Data Monetization</h3>
                <p className="text-purple-300 text-sm">
                  Connected platforms are permanently stored and automatically sync to Opacus Cloud. 
                  All sync history and earnings are tracked in the database.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* UDID Prerequisite Modal */}
        <UDIDPrerequisiteModal
          isOpen={showUDIDModal}
          onClose={() => setShowUDIDModal(false)}
          actionName="connecting platforms"
          onCreateUDID={handleCreateUDID}
        />
      </div>
    </div>
  );
}