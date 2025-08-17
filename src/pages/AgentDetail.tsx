import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  Brain, 
  Shield, 
  Award, 
  Users, 
  Clock, 
  Star,
  Copy,
  ExternalLink,
  Settings,
  Coins,
  Key,
  Database,
  Activity
} from 'lucide-react';
import TransferWizard from '../components/TransferWizard';
import UsageManager from '../components/UsageManager';
import { useOGIntegration } from '../hooks/useOGIntegration';
import { useWallet } from '../hooks/useWallet';
import { useNotifications } from '../hooks/useNotifications';

export default function AgentDetail() {
  const { tokenId } = useParams<{ tokenId: string }>();
  const { ogClient } = useOGIntegration();
  const { address } = useWallet();
  const { showSuccess, showError, showInfo } = useNotifications();
  const [showTransferWizard, setShowTransferWizard] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [isLoading, setIsLoading] = useState(true);
  const [agentData, setAgentData] = useState<any>(null);

  // Mock agent data - in real app this would come from contract + backend
  useEffect(() => {
    const loadAgentData = async () => {
      setIsLoading(true);
      
      // Simulate loading from contract
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Try to get real token data from userTokens first
      const savedTokens = JSON.parse(localStorage.getItem(`opacus_user_tokens_${address}`) || '[]');
      const realToken = savedTokens.find((t: any) => t.tokenId === parseInt(tokenId || '1'));
      
      if (realToken) {
        setAgentData({
          tokenId: realToken.tokenId,
          name: realToken.name,
          description: realToken.description,
          owner: realToken.owner || address,
          creator: realToken.owner || address,
          twinType: realToken.type,
          capabilities: realToken.capabilities,
          metadataHash: realToken.metadataHash,
          encryptedURI: realToken.encryptedURI,
          royaltyRate: realToken.royaltyRate,
          isListed: realToken.isListed,
          price: realToken.price ? `${realToken.price} OG` : 'Not Listed',
          category: realToken.category,
          verified: realToken.verified,
          createdAt: new Date(realToken.createdAt),
          lastUpdated: new Date(realToken.updatedAt || realToken.createdAt),
          totalTransfers: 0,
          totalEarnings: 0,
          activeAuthorizations: 0,
          usageCount: 0
        });
      } else {
        // Fallback to mock data
        setAgentData({
          tokenId: parseInt(tokenId || '1'),
          name: 'AI Assistant Alpha',
          description: 'Advanced personal AI assistant trained on productivity and lifestyle data',
          owner: address || '0x1234567890123456789012345678901234567890',
          creator: address || '0x1234567890123456789012345678901234567890',
          twinType: 'PersonalAI',
          capabilities: ['chat', 'analysis', 'recommendations', 'scheduling'],
          metadataHash: '0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890',
          encryptedURI: '0g://storage/abcdef1234567890abcdef1234567890abcdef12',
          royaltyRate: 5,
          isListed: true,
          price: '45.5 OG',
          category: 'productivity',
          verified: true,
          createdAt: new Date('2024-01-15'),
          lastUpdated: new Date('2024-01-20'),
          totalTransfers: 3,
          totalEarnings: 127.8,
          activeAuthorizations: 2,
          usageCount: 5847
        });
      }
      
      setIsLoading(false);
    };

    if (tokenId) {
      loadAgentData();
    }
  }, [tokenId, address]);

  const isOwner = agentData?.owner?.toLowerCase() === address?.toLowerCase();

  const handleClone = async () => {
    if (!ogClient || !agentData) return;
    
    try {
      showInfo('Cloning INFT', 'Please confirm the transaction in MetaMask...');
      
      const result = await ogClient.cloneINFTForUser(agentData.tokenId, address);
      
      showSuccess(
        'INFT Cloned Successfully!',
        `New INFT created with Token ID: ${result.newTokenId}. Original creator will receive ${result.royaltyRate * 100}% royalty. TX: ${result.cloneTx.slice(0, 10)}...`
      );
    } catch (error) {
      showError('Clone Failed', error instanceof Error ? error.message : 'Failed to clone INFT');
    }
  };

  const handleUpdateRoyalty = async () => {
    if (!ogClient || !agentData) return;
    
    try {
      showInfo('Updating Royalty', 'Please confirm the transaction in MetaMask...');
      
      const result = await ogClient.chainClient.updateMetadata(
        agentData.tokenId,
        agentData.metadataHash,
        agentData.encryptedURI
      );
      
      showSuccess(
        'Royalty Updated!',
        `Metadata updated successfully. TX: ${result.slice(0, 10)}...`
      );
    } catch (error) {
      showError('Update Failed', error instanceof Error ? error.message : 'Failed to update royalty');
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    showInfo('Copied', 'Copied to clipboard');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen py-8 px-4 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-purple-500 mx-auto mb-4"></div>
          <p className="text-gray-400">Loading INFT details from 0G Chain...</p>
        </div>
      </div>
    );
  }

  if (!agentData) {
    return (
      <div className="min-h-screen py-8 px-4 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-white mb-4">Opacus Shard Not Found</h2>
          <p className="text-gray-400 mb-6">The requested Opacus Shard does not exist or has been burned.</p>
          <Link to="/marketplace" className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-6 py-3 rounded-xl">
            Back to Opacus Exchange
          </Link>
        </div>
      </div>
    );
  }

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
          <div className="flex items-start justify-between">
            <div className="flex items-center">
              <div className="bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 p-4 rounded-2xl mr-6">
                <Award className="h-10 w-10 text-white" />
              </div>
              <div>
                <div className="flex items-center mb-2">
                  <h1 className="text-3xl font-bold text-white mr-4">{agentData.name}</h1>
                  <div className="bg-yellow-500/20 text-yellow-400 px-3 py-1 rounded-full text-sm font-medium">
                    ERC-7857 INFT
                  </div>
                </div>
                <p className="text-gray-400 mb-2">{agentData.description}</p>
                <div className="flex items-center space-x-4 text-sm">
                  <span className="text-gray-300">Token ID: #{agentData.tokenId}</span>
                  <span className="text-gray-300">Type: {agentData.twinType}</span>
                  <span className="text-gray-300">Category: {agentData.category}</span>
                </div>
              </div>
            </div>
            
            <div className="text-right">
              <div className="text-2xl font-bold text-green-400 mb-1">{agentData.price}</div>
              <div className="text-sm text-gray-400">Current Price</div>
              {agentData.isListed && (
                <div className="bg-green-500/20 text-green-400 px-3 py-1 rounded-full text-xs mt-2">
                  Listed for Sale
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white/5 rounded-xl p-4 text-center">
            <div className="text-2xl font-bold text-purple-400 mb-1">{agentData.totalTransfers}</div>
            <div className="text-gray-400 text-sm">Transfers</div>
          </div>
          <div className="bg-white/5 rounded-xl p-4 text-center">
            <div className="text-2xl font-bold text-green-400 mb-1">{agentData.totalEarnings} OG</div>
            <div className="text-gray-400 text-sm">Total Earnings</div>
          </div>
          <div className="bg-white/5 rounded-xl p-4 text-center">
            <div className="text-2xl font-bold text-blue-400 mb-1">{agentData.activeAuthorizations}</div>
            <div className="text-gray-400 text-sm">Active Grants</div>
          </div>
          <div className="bg-white/5 rounded-xl p-4 text-center">
            <div className="text-2xl font-bold text-orange-400 mb-1">{agentData.usageCount.toLocaleString()}</div>
            <div className="text-gray-400 text-sm">Total Usage</div>
          </div>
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
            id="metadata"
            label="Metadata"
            active={activeTab === 'metadata'}
            onClick={() => setActiveTab('metadata')}
          />
          <TabButton
            id="usage"
            label="Usage Management"
            active={activeTab === 'usage'}
            onClick={() => setActiveTab('usage')}
          />
          <TabButton
            id="history"
            label="Transaction History"
            active={activeTab === 'history'}
            onClick={() => setActiveTab('history')}
          />
        </div>

        {/* Tab Content */}
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            {activeTab === 'overview' && (
              <div className="space-y-6">
                {/* Agent Info */}
                <div className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-2xl p-6">
                  <h3 className="text-lg font-semibold text-white mb-4">Agent Information</h3>
                  
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="text-white font-medium mb-3">Capabilities</h4>
                      <div className="flex flex-wrap gap-2">
                        {agentData.capabilities.map((capability: string, index: number) => (
                          <span
                            key={index}
                            className="bg-purple-500/20 text-purple-400 px-3 py-1 rounded-lg text-sm"
                          >
                            {capability}
                          </span>
                        ))}
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="text-white font-medium mb-3">Technical Details</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-400">Standard:</span>
                          <span className="text-white">ERC-7857</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-400">Royalty:</span>
                          <span className="text-white">{agentData.royaltyRate}%</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-400">Network:</span>
                          <span className="text-white">0G Chain</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Owner Actions */}
                {isOwner && (
                  <div className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-2xl p-6">
                    <h3 className="text-lg font-semibold text-white mb-4">Shard Owner Actions</h3>
                    <div className="grid md:grid-cols-2 gap-4">
                      <button
                        onClick={() => setShowTransferWizard(true)}
                        className="bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700 text-white p-4 rounded-xl transition-all hover-glow flex items-center"
                      >
                        <Shield className="h-5 w-5 mr-3" />
                        <div className="text-left">
                          <div className="font-medium">Secure Transfer</div>
                          <div className="text-xs opacity-80">Oracle-verified transfer</div>
                        </div>
                      </button>
                      
                      <button
                        onClick={handleClone}
                        className="bg-gradient-to-r from-purple-500 to-violet-600 hover:from-purple-600 hover:to-violet-700 text-white p-4 rounded-xl transition-all hover-glow flex items-center"
                      >
                        <Copy className="h-5 w-5 mr-3" />
                        <div className="text-left">
                          <div className="font-medium">Clone Shard</div>
                          <div className="text-xs opacity-80">Create copy with royalty</div>
                        </div>
                      </button>
                      
                      <button
                        onClick={handleUpdateRoyalty}
                        className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white p-4 rounded-xl transition-all hover-glow flex items-center"
                      >
                        <Coins className="h-5 w-5 mr-3" />
                        <div className="text-left">
                          <div className="font-medium">Update Royalty</div>
                          <div className="text-xs opacity-80">Modify ERC-2981 settings</div>
                        </div>
                      </button>
                      
                      <button
                        onClick={() => setActiveTab('usage')}
                        className="bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white p-4 rounded-xl transition-all hover-glow flex items-center"
                      >
                        <Users className="h-5 w-5 mr-3" />
                        <div className="text-left">
                          <div className="font-medium">Manage Usage</div>
                          <div className="text-xs opacity-80">AI-as-a-Service grants</div>
                        </div>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'metadata' && (
              <div className="space-y-6">
                <div className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-2xl p-6">
                  <h3 className="text-lg font-semibold text-white mb-4">Opacus Cloud Metadata</h3>
                  
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg">
                      <div>
                        <label className="text-gray-400 text-sm">Metadata Hash</label>
                        <div className="text-white font-mono text-sm">{agentData.metadataHash}</div>
                      </div>
                      <button
                        onClick={() => copyToClipboard(agentData.metadataHash)}
                        className="text-gray-400 hover:text-white transition-colors"
                      >
                        <Copy className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg">
                      <div>
                        <label className="text-gray-400 text-sm">Encrypted URI (Opacus Cloud)</label>
                        <div className="text-white font-mono text-sm">{agentData.encryptedURI}</div>
                      </div>
                      <button
                        onClick={() => copyToClipboard(agentData.encryptedURI)}
                        className="text-gray-400 hover:text-white transition-colors"
                      >
                        <Copy className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="p-4 bg-white/5 rounded-lg">
                        <label className="text-gray-400 text-sm">Contract Address</label>
                        <div className="text-white font-mono text-sm">0x84a5428e0f78628c732b4044034935b3dadb1bd0</div>
                      </div>
                      <div className="p-4 bg-white/5 rounded-lg">
                        <label className="text-gray-400 text-sm">Shard Standard</label>
                        <div className="text-white text-sm">Opacus Shard + ERC-2981</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Decrypted Preview (only for owner) */}
                {isOwner && (
                  <div className="bg-green-500/10 border border-green-500/30 rounded-2xl p-6">
                    <h3 className="text-green-400 font-semibold mb-4">Decrypted Shard Preview</h3>
                    <div className="bg-white/5 rounded-lg p-4">
                      <pre className="text-green-300 text-sm overflow-x-auto">
{JSON.stringify({
  name: agentData.name,
  description: agentData.description,
  twinType: agentData.twinType,
  capabilities: agentData.capabilities,
  version: "1.0",
  createdAt: agentData.createdAt.toISOString(),
  personality: {
    traits: ["analytical", "helpful", "creative"],
    communicationStyle: "professional yet friendly"
  }
}, null, 2)}
                      </pre>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'usage' && (
              <UsageManager tokenId={agentData.tokenId} isOwner={isOwner} />
            )}

            {activeTab === 'history' && (
              <div className="space-y-6">
                <div className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-2xl p-6">
                  <h3 className="text-lg font-semibold text-white mb-4">Opacus Shard History</h3>
                  
                  <div className="space-y-4">
                    {[
                      {
                        type: 'mint',
                        from: '0x0000...0000',
                        to: agentData.owner,
                        txHash: '0xabc123...def456',
                        timestamp: agentData.createdAt,
                        value: 'Minted'
                      },
                      {
                        type: 'transfer',
                        from: '0x1111...2222',
                        to: agentData.owner,
                        txHash: '0xdef456...abc123',
                        timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
                        value: '25.5 OG'
                      },
                      {
                        type: 'authorization',
                        from: agentData.owner,
                        to: '0x3333...4444',
                        txHash: '0x789abc...def012',
                        timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
                        value: 'AI Service Grant'
                      }
                    ].map((tx, index) => (
                      <div key={index} className="flex items-center justify-between p-4 bg-white/5 rounded-lg hover:bg-white/10 transition-colors">
                        <div className="flex items-center">
                          <div className={`w-3 h-3 rounded-full mr-3 ${
                            tx.type === 'mint' ? 'bg-green-500' :
                            tx.type === 'transfer' ? 'bg-blue-500' : 'bg-purple-500'
                          }`} />
                          <div>
                            <div className="text-white font-medium capitalize">{tx.type}</div>
                            <div className="text-gray-400 text-sm">
                              {tx.from.slice(0, 6)}...{tx.from.slice(-4)} → {tx.to.slice(0, 6)}...{tx.to.slice(-4)}
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-white font-medium">{tx.value}</div>
                          <div className="text-gray-400 text-xs">{tx.timestamp.toLocaleDateString()}</div>
                        </div>
                        <button
                          onClick={() => window.open(`https://chainscan-galileo.0g.ai/tx/${tx.txHash}`, '_blank')}
                          className="text-gray-400 hover:text-white transition-colors"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Owner Info */}
            <div className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-2xl p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Ownership</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="text-gray-400 text-sm">Current Owner</label>
                  <div className="flex items-center justify-between">
                    <span className="text-white font-mono text-sm">
                      {agentData.owner.slice(0, 10)}...{agentData.owner.slice(-8)}
                    </span>
                    <button
                      onClick={() => copyToClipboard(agentData.owner)}
                      className="text-gray-400 hover:text-white transition-colors"
                    >
                      <Copy className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div>
                  <label className="text-gray-400 text-sm">Original Creator</label>
                  <div className="flex items-center justify-between">
                    <span className="text-white font-mono text-sm">
                      {agentData.creator.slice(0, 10)}...{agentData.creator.slice(-8)}
                    </span>
                    <div className="flex items-center">
                      <Star className="h-4 w-4 text-yellow-400 mr-1" />
                      <span className="text-yellow-400 text-sm">4.9</span>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="text-gray-400 text-sm">ERC-2981 Royalty</label>
                  <div className="text-white">{agentData.royaltyRate}% to creator</div>
                </div>
              </div>
            </div>

            {/* Technical Details */}
            <div className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-2xl p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Opacus Cloud Details</h3>
              
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-400">Shard ID:</span>
                  <span className="text-white">#{agentData.tokenId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Created:</span>
                  <span className="text-white">{agentData.createdAt.toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Last Updated:</span>
                  <span className="text-white">{agentData.lastUpdated.toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Storage:</span>
                  <span className="text-green-400">Opacus Cloud</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Encryption:</span>
                  <span className="text-green-400">AES-256-GCM</span>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-white/10">
                <button
                  onClick={() => window.open(`https://chainscan-galileo.0g.ai/token/0x84a5428e0f78628c732b4044034935b3dadb1bd0?a=${agentData.tokenId}`, '_blank')}
                  className="w-full bg-gray-500/20 hover:bg-gray-500/30 text-gray-300 py-2 rounded-lg text-sm transition-colors flex items-center justify-center"
                >
                  <ExternalLink className="h-4 w-4 mr-2" />
                  View on Opacus Explorer
                </button>
              </div>
            </div>

            {/* Performance Metrics */}
            <div className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-2xl p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Performance</h3>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-gray-400 text-sm">Usage Efficiency</span>
                  <span className="text-green-400 font-medium">94.2%</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <div className="bg-gradient-to-r from-green-500 to-emerald-600 h-2 rounded-full w-[94%]"></div>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-gray-400 text-sm">Revenue Performance</span>
                  <span className="text-blue-400 font-medium">87.6%</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <div className="bg-gradient-to-r from-blue-500 to-cyan-600 h-2 rounded-full w-[88%]"></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Transfer Wizard */}
        <TransferWizard
          isOpen={showTransferWizard}
          onClose={() => setShowTransferWizard(false)}
          tokenId={agentData.tokenId}
          currentOwner={agentData.owner}
        />
      </div>
    </div>
  );
}