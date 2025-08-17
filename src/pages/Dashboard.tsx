import React from 'react';
import { Link } from 'react-router-dom';
import { useOGIntegration } from '../hooks/useOGIntegration';
import { useWallet } from '../hooks/useWallet';
import { useNotifications } from '../hooks/useNotifications';
import UDIDPrerequisiteModal from '../components/UDIDPrerequisiteModal';
import { 
  Database, 
  Coins, 
  Shield, 
  TrendingUp, 
  Users, 
  Activity,
  DollarSign,
  Lock,
  Globe,
  Brain,
  Award,
  Eye,
  Settings,
  ExternalLink,
  AlertTriangle,
  Plus
} from 'lucide-react';

export default function Dashboard() {
  const { userStats, balance, isLoading, refreshStats, userTokens, marketplaceListings, createUDID, createListing } = useOGIntegration();
  const { address } = useWallet();
  const { showSuccess, showError, showInfo } = useNotifications();
  const [showUDIDModal, setShowUDIDModal] = React.useState(false);

  const stats = [
    {
      icon: DollarSign,
      label: 'Total Earnings',
      value: userStats ? `${userStats.earnings.toLocaleString()} OG` : '0 OG',
      change: '+12.3%',
      color: 'from-green-500 to-emerald-600'
    },
    {
      icon: Database,
      label: 'My Shards',
      value: userStats ? userStats.dataAssets.toString() : '0',
      change: '+3',
      color: 'from-blue-500 to-cyan-600'
    },
    {
      icon: Shield,
      label: 'Opacus Key',
      value: userStats?.udidExists ? 'Active' : 'Create Key',
      change: '+2.1%',
      color: 'from-purple-500 to-violet-600'
    },
    {
      icon: Activity,
      label: 'Vault Contributions',
      value: userStats ? userStats.contributions.toString() : '0',
      change: '+1',
      color: 'from-orange-500 to-red-600'
    }
  ];

  const recentActivity = [
    {
      type: 'sale',
      description: 'ERC-7857 INFT created and listed on marketplace',
      amount: '+45.5 OG',
      time: '2 hours ago',
      status: 'completed'
    },
    {
      type: 'contribution',
      description: 'UDID created successfully on 0G Chain',
      amount: '+15 OG',
      time: '6 hours ago',
      status: 'completed'
    },
    {
      type: 'tokenization',
      description: 'Digital twin data encrypted and stored on 0G Storage',
      amount: 'INFT Created',
      time: '1 day ago',
      status: 'completed'
    },
    {
      type: 'reward',
      description: 'Marketplace transaction completed on 0G Chain',
      amount: '+78.2 OG',
      time: '2 days ago',
      status: 'completed'
    }
  ];

  const quickActions = [
    {
      title: 'Manage UDID',
      description: 'Update identity settings and privacy controls',
      icon: Shield,
      to: '/udid',
      color: 'from-purple-500 to-violet-600'
    },
    {
      title: 'Connect Platforms',
      description: 'Link new social media and e-commerce accounts',
      icon: Globe,
      to: '/integrations',
      color: 'from-blue-500 to-cyan-600'
    },
    {
      title: 'Data Pool',
      description: 'Contribute to collaborative datasets',
      icon: Users,
      to: '/data-pool',
      color: 'from-green-500 to-emerald-600'
    },
    {
      title: 'Marketplace',
      description: 'Buy and sell data tokens',
      icon: Coins,
      to: '/marketplace',
      color: 'from-orange-500 to-red-600'
    }
  ];

  const handleCreateUDID = async () => {
    try {
      await createUDID();
      setShowUDIDModal(false);
    } catch (error) {
      console.error('Failed to create UDID:', error);
    }
  };

  const handleListINFT = async (token: any) => {
    try {
      showInfo('Listing INFT', 'Creating marketplace listing...');
      
      // Create marketplace listing
      const price = 50 + Math.random() * 100; // Random price for demo
      await createListing(token.metadataHash || `0x${Math.random().toString(16).substr(2, 64)}`, price, token.category || 'ai-assistant');
      
      // Update token status
      const updatedTokens = userTokens.map((t: any) => {
        if (t.tokenId === token.tokenId) {
          return { ...t, isListed: true, price: price.toFixed(1) };
        }
        return t;
      });
      
      // Save to localStorage to persist across pages
      if (address) {
        localStorage.setItem(`opacus_user_tokens_${address}`, JSON.stringify(updatedTokens));
      }
      
      // Add to marketplace listings
      const newListing = {
        tokenId: token.tokenId,
        name: token.name,
        description: token.description,
        price: price.toFixed(1),
        seller: address,
        category: token.category || 'ai-assistant',
        capabilities: token.capabilities || ['ai', 'assistant'],
        verified: true,
        createdAt: new Date(),
        isListed: true
      };
      
      const existingListings = JSON.parse(localStorage.getItem('opacus_marketplace_listings') || '[]');
      const updatedListings = [...existingListings, newListing];
      localStorage.setItem('opacus_marketplace_listings', JSON.stringify(updatedListings));
      
      showSuccess('INFT Listed!', `Your INFT has been listed for ${price.toFixed(1)} OG`);
      
      // Refresh page to show updated status
      window.location.reload();
    } catch (error) {
      showError('Listing Failed', error instanceof Error ? error.message : 'Failed to list INFT');
    }
  };

  const handleTransferINFT = async (token: any) => {
    showInfo('Transfer INFT', 'Opening agent detail page for secure transfer options...');
    window.open(`/agent/${token.tokenId}`, '_blank');
  };

  return (
    <div className="min-h-screen pt-24 pb-8 px-6 lg:pl-64">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">OpacusAI Dashboard</h1>
              <p className="text-gray-400">Monitor your Opacus Shards and earnings</p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <div className="text-sm text-gray-400">0G Chain Balance</div>
                <div className="text-lg font-semibold text-green-400">{balance} 0G</div>
              </div>
              <button
                onClick={refreshStats}
                disabled={isLoading}
                className="bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 px-4 py-2 rounded-lg transition-colors disabled:opacity-50"
              >
                {isLoading ? 'Syncing 0G Chain...' : 'Refresh from 0G'}
              </button>
            </div>
          </div>

          {/* UDID Status Alert */}
          {!userStats?.udidExists && (
            <div className="bg-gradient-to-r from-amber-500/20 to-orange-500/20 border border-amber-500/30 rounded-lg p-4 mt-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <AlertTriangle className="h-5 w-5 text-amber-400 mr-2" />
                  <div>
                    <span className="text-amber-400 font-medium">UDID Required</span>
                    <p className="text-amber-300 text-sm">Create your Universal Decentralized Identity to access all platform features</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowUDIDModal(true)}
                  className="bg-gradient-to-r from-purple-500 to-violet-600 hover:from-purple-600 hover:to-violet-700 text-white px-4 py-2 rounded-lg font-medium transition-all hover-glow flex items-center"
                >
                  <Shield className="h-4 w-4 mr-2" />
                  Create UDID
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => (
            <div
              key={index}
              className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-all"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`bg-gradient-to-r ${stat.color} p-3 rounded-lg`}>
                  <stat.icon className="h-6 w-6 text-white" />
                </div>
                <span className={`text-sm font-medium ${
                  stat.change.startsWith('+') ? 'text-green-400' : 'text-red-400'
                }`}>
                  {stat.change}
                </span>
              </div>
              <div className="text-2xl font-bold text-white mb-1">
                {isLoading ? '...' : stat.value}
              </div>
              <div className="text-gray-400 text-sm">{stat.label}</div>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Quick Actions */}
          <div className="lg:col-span-2">
            {/* My INFTs Management */}
            <div className="mb-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-white">My Opacus Shards</h2>
                {userStats?.udidExists ? (
                  <Link
                    to="/digital-twin"
                    className="bg-gradient-to-r from-purple-500 to-violet-600 hover:from-purple-600 hover:to-violet-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all hover-glow flex items-center"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Create New Shard
                  </Link>
                ) : (
                  <button
                    onClick={() => setShowUDIDModal(true)}
                    className="bg-gray-500/20 hover:bg-gray-500/30 text-gray-400 px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center"
                  >
                    <Shield className="h-4 w-4 mr-2" />
                    Create Opacus Key First
                  </button>
                )}
              </div>
              
              {userTokens && userTokens.length > 0 ? (
                <div className="grid md:grid-cols-2 gap-4">
                  {userTokens.slice(0, 4).map((token, index) => (
                    <div key={index} className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-2xl p-4 hover:bg-white/10 transition-all">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center">
                          <div className="bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 p-2 rounded-lg mr-3">
                            <Award className="h-5 w-5 text-white" />
                          </div>
                          <div>
                            <h3 className="text-white font-medium">{token.name || `Opacus Shard #${token.tokenId}`}</h3>
                            <p className="text-gray-400 text-sm">{token.type || 'PersonalAI'}</p>
                          </div>
                        </div>
                        <div className="bg-purple-500/20 text-purple-400 px-2 py-1 rounded-full text-xs">
                          Opacus Shard
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-3 mb-3">
                        <div className="bg-white/5 rounded p-2">
                          <div className="text-xs text-gray-400">Created</div>
                          <div className="text-white text-sm">{token.createdAt.toLocaleDateString()}</div>
                        </div>
                        <div className="bg-white/5 rounded p-2">
                          <div className="text-xs text-gray-400">Status</div>
                          <div className={`text-sm ${token.isListed ? 'text-green-400' : 'text-gray-400'}`}>
                            {token.isListed ? 'Listed' : 'Not Listed'}
                          </div>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <div className="flex space-x-2">
                          <button 
                            onClick={() => window.open(`/agent/${token.tokenId}`, '_blank')}
                            className="flex-1 bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 py-2 px-3 rounded-lg text-sm transition-colors flex items-center justify-center"
                          >
                            <Eye className="h-4 w-4 mr-1" />
                            View Details
                          </button>
                          <button 
                            onClick={() => handleListINFT(token)}
                            disabled={token.isListed}
                            className="flex-1 bg-green-500/20 hover:bg-green-500/30 disabled:opacity-50 text-green-400 py-2 px-3 rounded-lg text-sm transition-colors flex items-center justify-center"
                          >
                            <Coins className="h-4 w-4 mr-1" />
                            {token.isListed ? 'Listed' : 'List for Sale'}
                          </button>
                        </div>
                        <button 
                          onClick={() => handleTransferINFT(token)}
                          className="w-full bg-purple-500/20 hover:bg-purple-500/30 text-purple-400 py-2 px-3 rounded-lg text-sm transition-colors flex items-center justify-center"
                        >
                          <Shield className="h-4 w-4 mr-1" />
                          Secure Transfer
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-2xl p-8 text-center">
                  <Award className="h-16 w-16 text-gray-400 mx-auto mb-4 opacity-50" />
                  <h3 className="text-white font-medium mb-2">No Opacus Shards Created Yet</h3>
                  <p className="text-gray-400 text-sm mb-4">
                    {userStats?.udidExists 
                      ? 'Create your first Opacus Shard to start monetizing your digital twin'
                      : 'Create your Opacus Key first, then create your first Shard'
                    }
                  </p>
                  {userStats?.udidExists ? (
                    <Link
                      to="/digital-twin"
                      className="bg-gradient-to-r from-purple-500 to-violet-600 hover:from-purple-600 hover:to-violet-700 text-white px-6 py-2 rounded-lg text-sm font-medium transition-all hover-glow"
                    >
                      Create Opacus Shard
                    </Link>
                  ) : (
                    <button
                      onClick={() => setShowUDIDModal(true)}
                      className="bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700 text-white px-6 py-2 rounded-lg text-sm font-medium transition-all hover-glow"
                    >
                      Create Opacus Key First
                    </button>
                  )}
                </div>
              )}
            </div>

            <h2 className="text-xl font-semibold text-white mb-6">Quick Actions</h2>
            <div className="grid md:grid-cols-2 gap-6 mb-8">
              {quickActions.map((action, index) => (
                <Link
                  key={index}
                  to={action.to}
                  className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-all transform hover:scale-105 group"
                >
                  <div className={`bg-gradient-to-r ${action.color} p-3 rounded-lg w-fit mb-4 group-hover:scale-110 transition-transform`}>
                    <action.icon className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-2">{action.title}</h3>
                  <p className="text-gray-400 text-sm">{action.description}</p>
                </Link>
              ))}
            </div>

            {/* AI Insights */}
            <div className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 backdrop-blur-lg border border-white/20 rounded-2xl p-6">
              <div className="flex items-center mb-4">
                <div className="bg-gradient-to-r from-purple-500 to-pink-600 p-3 rounded-lg mr-4">
                  <Brain className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white">AI Insights</h3>
                  <p className="text-gray-400 text-sm">Real-time analysis powered by 0G Compute</p>
                </div>
              </div>
              <div className="space-y-3">
                <div className="bg-white/10 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-white font-medium">Real-time 0G Chain Data</span>
                    <span className="text-green-400 text-sm">Live</span>
                  </div>
                  <p className="text-gray-400 text-sm">
                    Your UDID: {userStats?.udid ? `${userStats.udid.slice(0, 10)}...` : 'Not created'} | 
                    Balance: {userStats?.nftCount || 0} INFTs | 
                    Contract: 0x84a5...1bd0
                  </p>
                </div>
                <div className="bg-white/10 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-white font-medium">Marketplace Activity</span>
                    <span className="text-blue-400 text-sm">{marketplaceListings.length} Listings</span>
                  </div>
                  <p className="text-gray-400 text-sm">
                    {marketplaceListings.length} ERC-7857 INFTs available on marketplace. 
                    Average price: {marketplaceListings.length > 0 ? 
                      (marketplaceListings.reduce((sum, item) => sum + parseFloat(item.price), 0) / marketplaceListings.length).toFixed(1) 
                      : '0'} OG
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          <div>
            <h2 className="text-xl font-semibold text-white mb-6">Recent Activity</h2>
            <div className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-2xl p-6">
              <div className="space-y-4">
                {recentActivity.map((activity, index) => (
                  <div
                    key={index}
                    className="flex items-start space-x-3 p-4 rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
                  >
                    <div className="flex-shrink-0">
                      <div className={`w-3 h-3 rounded-full mt-2 ${
                        activity.status === 'completed' ? 'bg-green-500' : 'bg-yellow-500'
                      }`}></div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-sm font-medium">{activity.description}</p>
                      <div className="flex items-center justify-between mt-1">
                        <p className="text-gray-400 text-xs">{activity.time}</p>
                        <span className={`text-sm font-medium ${
                          activity.amount.startsWith('+') ? 'text-green-400' : 'text-blue-400'
                        }`}>
                          {activity.amount}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Performance Chart */}
            <div className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-2xl p-6 mt-6">
              <h3 className="text-lg font-semibold text-white mb-4">Earnings Trend</h3>
              <div className="h-32 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-lg flex items-end justify-between p-4">
                {[40, 65, 45, 80, 60, 90, 75].map((height, index) => (
                  <div
                    key={index}
                    className="bg-gradient-to-t from-blue-500 to-purple-600 rounded-t"
                    style={{ height: `${height}%`, width: '12%' }}
                  />
                ))}
              </div>
              <div className="flex justify-between text-xs text-gray-400 mt-2">
                <span>Mon</span>
                <span>Tue</span>
                <span>Wed</span>
                <span>Thu</span>
                <span>Fri</span>
                <span>Sat</span>
                <span>Sun</span>
              </div>
            </div>
          </div>
        </div>

        {/* UDID Prerequisite Modal */}
        <UDIDPrerequisiteModal
          isOpen={showUDIDModal}
          onClose={() => setShowUDIDModal(false)}
          actionName="accessing dashboard features"
          onCreateUDID={handleCreateUDID}
        />
      </div>
    </div>
  );
}