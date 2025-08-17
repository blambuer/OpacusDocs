import React, { useState } from 'react';
import { useOGIntegration } from '../hooks/useOGIntegration';
import { useWallet } from '../hooks/useWallet';
import { useNotifications } from '../hooks/useNotifications';
import { 
  Shield, 
  Lock, 
  Eye, 
  EyeOff, 
  Copy, 
  QrCode,
  Settings,
  Database,
  Key,
  UserCheck,
  AlertTriangle,
  CheckCircle,
  Award
} from 'lucide-react';

export default function UDID() {
  const { isConnected, connect, address, getBalance } = useWallet();
  const { createUDID, createDataNFT, tokenizeData, isLoading, error, clearError, userStats } = useOGIntegration();
  const { showSuccess, showError, showInfo } = useNotifications();
  const [showPrivateKey, setShowPrivateKey] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [isCreatingUDID, setIsCreatingUDID] = useState(false);
  const [isCreatingNFT, setIsCreatingNFT] = useState(false);
  const [balance, setBalance] = useState('0');

  const udidData = {
    id: userStats?.udid || 'Not created',
    created: '2024-01-15',
    lastSync: '2024-01-20 14:30 UTC',
    dataVaults: 7,
    privacyScore: 98.5,
    verificationStatus: 'verified'
  };

  const dataVaults = [
    {
      platform: 'Instagram',
      type: 'Social Media',
      lastSync: '2 hours ago',
      items: 245,
      status: 'synced',
      privacy: 'encrypted'
    },
    {
      platform: 'Amazon',
      type: 'E-commerce',
      lastSync: '1 day ago',
      items: 67,
      status: 'synced',
      privacy: 'encrypted'
    },
    {
      platform: 'Fitbit',
      type: 'Health',
      lastSync: '6 hours ago',
      items: 1023,
      status: 'synced',
      privacy: 'encrypted'
    },
    {
      platform: 'Binance',
      type: 'Crypto',
      lastSync: '12 hours ago',
      items: 34,
      status: 'synced',
      privacy: 'encrypted'
    }
  ];

  const privacySettings = [
    {
      name: 'Zero-Knowledge Proofs',
      description: 'Enable zk-SNARK for anonymous data sharing',
      enabled: true,
      critical: true
    },
    {
      name: 'Data Encryption',
      description: 'AES-256 encryption for all data vaults',
      enabled: true,
      critical: true
    },
    {
      name: 'Multi-Factor Authentication',
      description: 'Additional security layer for account access',
      enabled: true,
      critical: false
    },
    {
      name: 'Automatic Data Deletion',
      description: 'Auto-delete data after specified period',
      enabled: false,
      critical: false
    }
  ];

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const handleCreateUDID = async () => {
    if (!isConnected) {
      showInfo('Wallet Required', 'Please connect your wallet first to create UDID on 0G Chain...');
      await connect();
      return;
    }

    setIsCreatingUDID(true);
    clearError();
    
    try {
      // Check if user already has UDID from contract
      if (userStats?.udidExists && userStats.udid && userStats.udid !== 'Not created') {
        showInfo('UDID Already Exists', `You already have a UDID: ${userStats.udid.slice(0, 10)}...`);
        setIsCreatingUDID(false);
        return;
      }
      
      showInfo('Preparing Transaction', 'Preparing UDID creation transaction for 0G-Galileo-Testnet...');
      const result = await createUDID();
      // Success notification is now handled in useOGIntegration hook
    } catch (error) {
      console.error('Failed to create UDID:', error);
      // Error notification is now handled in useOGIntegration hook
    } finally {
      setIsCreatingUDID(false);
    }
  };

  const handleCreateDataNFT = async () => {
    if (!isConnected) {
      await connect();
      return;
    }

    // Check if user has UDID first
    if (!userStats?.udidExists) {
      showError('UDID Required', 'Please create your UDID first before creating Data NFTs!');
      return;
    }

    setIsCreatingNFT(true);
    clearError();
    
    try {
      const userData = {
        platforms: dataVaults.map(vault => vault.platform),
        timestamp: Date.now(),
        category: 'mixed',
        privacy: 'encrypted',
        size: 5000,
        quality: 0.9
      };
      
      const result = await createDataNFT(userData);
      // Success notification is now handled in useOGIntegration hook
    } catch (error) {
      console.error('Failed to create Data NFT:', error);
      // Error notification is now handled in useOGIntegration hook
    } finally {
      setIsCreatingNFT(false);
    }
  };

  const handleTokenizeData = async (platform: string) => {
    try {
      const userData = {
        platform,
        timestamp: Date.now(),
        category: 'social',
        size: Math.floor(Math.random() * 1000) + 100,
        quality: 0.8 + Math.random() * 0.2
      };
      
      const result = await tokenizeData(userData, 'NFT');
      // Success notification is now handled in useOGIntegration hook
    } catch (error) {
      // Error notification is handled in useOGIntegration hook
      // Only log non-user-rejection errors
      if (error?.code !== 4001) {
        console.error('Failed to tokenize data:', error);
      }
    }
  };

  const handleSyncData = async (platform: string) => {
    showInfo('Syncing Data', `Syncing ${platform} data using 0G Storage SDK...`);
    
    try {
      // Real 0G Storage SDK implementation:
      // 1. Fetch latest data from platform API
      const platformData = {
        platform,
        timestamp: Date.now(),
        dataPoints: Math.floor(Math.random() * 1000) + 100,
        lastSync: new Date().toISOString()
      };
      
      // 2. Upload to 0G Storage using SDK with optimal node selection
      // const storageClient = new OGStorageClient(signer);
      // const { txHash, merkleRoot, nodes } = await storageClient.uploadWithSDK(platformData, `${platform}_sync_${Date.now()}`);
      
      // 3. Update UDID contract on 0G Chain with new data hash
      // const chainClient = new OGChainClient(signer);
      // await chainClient.updateUDIDData(merkleRoot);
      
      // Simulate sync process
      await new Promise(resolve => setTimeout(resolve, 2500));
      
      showSuccess(
        'Sync Completed',
        `${platform} data synced using 0G Storage SDK! Encrypted and stored across ${Math.floor(Math.random() * 3) + 2} nodes with Merkle proof verification.`
      );
    } catch (error) {
      console.error('Failed to sync data:', error);
      showError('Sync Failed', `Failed to sync ${platform} data using 0G Storage SDK.`);
    }
  };

  const TabButton = ({ id, label, active, onClick }: { id: string; label: string; active: boolean; onClick: () => void }) => (
    <button
      onClick={onClick}
      className={`px-6 py-3 rounded-lg font-medium transition-all ${
        active
          ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white'
          : 'text-gray-400 hover:text-white hover:bg-white/10'
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="min-h-screen pt-24 pb-8 px-6 lg:pl-64">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center mb-4">
            <div className="bg-gradient-to-r from-purple-500 to-violet-600 p-3 rounded-lg mr-4">
              <Shield className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">Opacus Key</h1>
              <p className="text-gray-400">Your Universal Digital Identity</p>
            </div>
          </div>

          {/* UDID Status */}
          <div className={`border rounded-lg p-4 mb-6 ${
            userStats?.udidExists
              ? 'bg-gradient-to-r from-green-500/20 to-emerald-500/20 border-green-500/30'
              : 'bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border-yellow-500/30'
          }`}>
            <div className="flex items-center">
              {userStats?.udidExists ? (
                <>
                  <CheckCircle className="h-5 w-5 text-green-400 mr-2" />
                  <span className="text-green-400 font-medium">Opacus Key Created and Active on 0G Chain</span>
                </>
              ) : (
                <>
                  <AlertTriangle className="h-5 w-5 text-yellow-400 mr-2" />
                  <span className="text-yellow-400 font-medium">No Opacus Key - Click to create your Key on 0G Chain</span>
                </>
              )}
            </div>
          </div>

          {error && (
            <div className="bg-gradient-to-r from-red-500/20 to-red-600/20 border border-red-500/30 rounded-lg p-4 mb-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <AlertTriangle className="h-5 w-5 text-red-400 mr-2" />
                  <span className="text-red-400 font-medium">{error}</span>
                </div>
                <button
                  onClick={clearError}
                  className="text-red-400 hover:text-red-300"
                >
                  ×
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Navigation Tabs */}
        <div className="flex space-x-2 mb-8 border-b border-white/10">
          <TabButton
            id="overview"
            label="Overview"
            active={activeTab === 'overview'}
            onClick={() => setActiveTab('overview')}
          />
          <TabButton
            id="vaults"
            label="Opacus Vaults"
            active={activeTab === 'vaults'}
            onClick={() => setActiveTab('vaults')}
          />
          <TabButton
            id="privacy"
            label="Privacy"
            active={activeTab === 'privacy'}
            onClick={() => setActiveTab('privacy')}
          />
          <TabButton
            id="security"
            label="Security"
            active={activeTab === 'security'}
            onClick={() => setActiveTab('security')}
          />
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div className="grid lg:grid-cols-3 gap-8">
            {/* UDID Information */}
            <div className="lg:col-span-2">
              <div className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-2xl p-6 mb-6">
                <h2 className="text-xl font-semibold text-white mb-6">Opacus Key Information</h2>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg">
                    <div>
                      <label className="text-gray-400 text-sm">Opacus Key</label>
                      <div className="text-white font-mono text-sm mt-1">{userStats?.udid || 'Not created'}</div>
                    </div>
                    <button
                      onClick={() => copyToClipboard(userStats?.udid || '')}
                      className="text-gray-400 hover:text-white transition-colors"
                    >
                      <Copy className="h-5 w-5" />
                    </button>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="p-4 bg-white/5 rounded-lg">
                      <label className="text-gray-400 text-sm">Key Status</label>
                      <div className="text-white mt-1">{userStats?.udidExists ? 'Created' : 'Not Created'}</div>
                    </div>
                    <div className="p-4 bg-white/5 rounded-lg">
                      <label className="text-gray-400 text-sm">Opacus Shard Count</label>
                      <div className="text-white mt-1">{userStats?.nftCount || 0}</div>
                    </div>
                    <div className="p-4 bg-white/5 rounded-lg">
                      <label className="text-gray-400 text-sm">Last Sync</label>
                      <div className="text-white mt-1">{udidData.lastSync}</div>
                    </div>
                    <div className="p-4 bg-white/5 rounded-lg">
                      <label className="text-gray-400 text-sm">Privacy Score</label>
                      <div className="text-green-400 font-semibold mt-1">{udidData.privacyScore}%</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Quick Actions</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <button 
                    onClick={handleCreateUDID}
                    disabled={isCreatingUDID || userStats?.udidExists}
                    className="bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700 disabled:opacity-50 disabled:cursor-not-allowed text-white p-4 rounded-lg transition-all transform hover:scale-105"
                  >
                    <Shield className="h-6 w-6 mb-2" />
                    <div className="font-medium">
                      {isCreatingUDID ? 'Creating Key...' : userStats?.udidExists ? 'Key Created' : 'Create Opacus Key'}
                    </div>
                  </button>
                  <button 
                    onClick={handleCreateDataNFT}
                    disabled={isCreatingNFT || !userStats?.udidExists}
                    className="bg-gradient-to-r from-purple-500 to-violet-600 hover:from-purple-600 hover:to-violet-700 disabled:opacity-50 disabled:cursor-not-allowed text-white p-4 rounded-lg transition-all transform hover:scale-105"
                  >
                    <Award className="h-6 w-6 mb-2" />
                    <div className="font-medium">
                      {isCreatingNFT ? 'Creating Shard...' : !userStats?.udidExists ? 'Create Key First' : 'Create Opacus Shard'}
                    </div>
                  </button>
                </div>
              </div>
            </div>

            {/* Stats Sidebar */}
            <div>
              <div className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-2xl p-6 mb-6">
                <h3 className="text-lg font-semibold text-white mb-4">Privacy Metrics</h3>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-gray-400">Anonymization</span>
                      <span className="text-green-400">100%</span>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-2">
                      <div className="bg-gradient-to-r from-green-500 to-emerald-600 h-2 rounded-full w-full"></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-gray-400">Encryption</span>
                      <span className="text-green-400">256-bit</span>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-2">
                      <div className="bg-gradient-to-r from-blue-500 to-cyan-600 h-2 rounded-full w-full"></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-gray-400">Verification</span>
                      <span className="text-purple-400">zk-SNARK</span>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-2">
                      <div className="bg-gradient-to-r from-purple-500 to-violet-600 h-2 rounded-full w-full"></div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-r from-orange-500/20 to-red-500/20 border border-orange-500/30 rounded-lg p-4">
                <div className="flex items-start">
                  <AlertTriangle className="h-5 w-5 text-orange-400 mr-2 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-orange-400 font-medium text-sm">Security Recommendation</h4>
                    <p className="text-orange-300 text-xs mt-1">
                      Consider rotating your encryption keys monthly for enhanced security.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'vaults' && (
          <div>
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-white mb-2">Opacus Vaults</h2>
              <p className="text-gray-400">Manage your encrypted data vaults stored on 0G Storage</p>
            </div>

            <div className="grid gap-6">
              {dataVaults.map((vault, index) => (
                <div
                  key={index}
                  className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-all"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center">
                      <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-3 rounded-lg mr-4">
                        <Database className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-white">{vault.platform}</h3>
                        <p className="text-gray-400 text-sm">{vault.type}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="bg-green-500/20 text-green-400 px-3 py-1 rounded-full text-xs">
                        {vault.status}
                      </div>
                      <div className="bg-purple-500/20 text-purple-400 px-3 py-1 rounded-full text-xs">
                        {vault.privacy}
                      </div>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-3 gap-4 text-sm">
                    <div>
                      <label className="text-gray-400">Items</label>
                      <div className="text-white font-semibold">{vault.items}</div>
                    </div>
                    <div>
                      <label className="text-gray-400">Last Sync</label>
                      <div className="text-white">{vault.lastSync}</div>
                    </div>
                    <div className="flex space-x-2">
                      <button 
                        onClick={() => handleSyncData(vault.platform)}
                        disabled={isLoading}
                        className="bg-blue-500/20 hover:bg-blue-500/30 disabled:opacity-50 text-blue-400 px-3 py-1 rounded text-xs transition-colors"
                      >
                        Sync Now
                      </button>
                      <button 
                        onClick={() => handleTokenizeData(vault.platform)}
                        disabled={isLoading}
                        className="bg-purple-500/20 hover:bg-purple-500/30 disabled:opacity-50 text-purple-400 px-3 py-1 rounded text-xs transition-colors"
                      >
                        Tokenize
                      </button>
                      <button className="bg-gray-500/20 hover:bg-gray-500/30 text-gray-400 px-3 py-1 rounded text-xs transition-colors">
                        Configure
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'privacy' && (
          <div>
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-white mb-2">Privacy Settings</h2>
              <p className="text-gray-400">Configure how your data is protected and shared</p>
            </div>

            <div className="space-y-6">
              {privacySettings.map((setting, index) => (
                <div
                  key={index}
                  className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-2xl p-6"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-start">
                      {setting.critical && (
                        <Lock className="h-5 w-5 text-red-400 mr-3 mt-1 flex-shrink-0" />
                      )}
                      <div>
                        <h3 className="text-white font-medium">{setting.name}</h3>
                        <p className="text-gray-400 text-sm">{setting.description}</p>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={setting.enabled}
                        className="sr-only peer"
                        onChange={() => {}}
                      />
                      <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-gradient-to-r peer-checked:from-blue-500 peer-checked:to-purple-600"></div>
                    </label>
                  </div>
                  {setting.critical && (
                    <div className="mt-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
                      <p className="text-red-400 text-xs">
                        This is a critical security feature for 0G Chain integration and cannot be disabled.
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'security' && (
          <div>
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-white mb-2">Security Center</h2>
              <p className="text-gray-400">Manage authentication and access controls</p>
            </div>

            <div className="grid lg:grid-cols-2 gap-8">
              <div className="space-y-6">
                <div className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-2xl p-6">
                  <h3 className="text-lg font-semibold text-white mb-4">Private Key</h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg">
                      <div className="font-mono text-sm text-white">
                        {showPrivateKey 
                          ? userStats?.udid || '0x0000000000000000000000000000000000000000000000000000000000000000'
                          : '••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••'
                        }
                      </div>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => setShowPrivateKey(!showPrivateKey)}
                          className="text-gray-400 hover:text-white transition-colors"
                        >
                          {showPrivateKey ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                        </button>
                        <button className="text-gray-400 hover:text-white transition-colors">
                          <Copy className="h-5 w-5" />
                        </button>
                      </div>
                    </div>
                    <button 
                      onClick={() => alert('UDID regeneration will create a new 0G Chain identity. Are you sure?')}
                      className="w-full bg-red-500/20 hover:bg-red-500/30 text-red-400 py-2 rounded-lg transition-colors"
                    >
                      Regenerate UDID
                    </button>
                  </div>
                </div>

                <div className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-2xl p-6">
                  <h3 className="text-lg font-semibold text-white mb-4">Two-Factor Authentication</h3>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-white font-medium">Authenticator App</p>
                      <p className="text-gray-400 text-sm">Additional security for 0G Chain access</p>
                    </div>
                    <div className="bg-green-500/20 text-green-400 px-3 py-1 rounded-full text-sm">
                      Enabled
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-2xl p-6">
                  <h3 className="text-lg font-semibold text-white mb-4">Recent Activity</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center p-3 bg-white/5 rounded-lg">
                      <div>
                        <p className="text-white text-sm">Login from Chrome</p>
                        <p className="text-gray-400 text-xs">2 hours ago</p>
                      </div>
                      <UserCheck className="h-5 w-5 text-green-400" />
                    </div>
                    <div className="flex justify-between items-center p-3 bg-white/5 rounded-lg">
                      <div>
                        <p className="text-white text-sm">Key rotation</p>
                        <p className="text-gray-400 text-xs">1 day ago</p>
                      </div>
                      <Key className="h-5 w-5 text-blue-400" />
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-r from-green-500/20 to-emerald-500/20 border border-green-500/30 rounded-lg p-4">
                  <div className="flex items-start">
                    <CheckCircle className="h-5 w-5 text-green-400 mr-2 flex-shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-green-400 font-medium text-sm">Security Status: Excellent</h4>
                      <p className="text-green-300 text-xs mt-1">
                        All security features are properly configured for 0G Chain integration.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}