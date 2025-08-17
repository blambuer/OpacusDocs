import React, { useState } from 'react';
import { useOGIntegration } from '../hooks/useOGIntegration';
import { useNotifications } from '../hooks/useNotifications';
import UDIDPrerequisiteModal from '../components/UDIDPrerequisiteModal';
import Modal from '../components/Modal';
import { 
  Users, 
  Database, 
  TrendingUp, 
  Plus, 
  Award,
  Activity,
  Coins,
  Brain,
  Shield,
  ChevronRight,
  Calendar,
  FileText,
  AlertTriangle
} from 'lucide-react';

export default function DataPool() {
  const { contributeToPool, createDataPool, isLoading, error, clearError, userStats, createUDID } = useOGIntegration();
  const { showSuccess, showError, showInfo } = useNotifications();
  const [activeTab, setActiveTab] = useState('overview');
  const [isContributing, setIsContributing] = useState(false);
  const [isCreatingPool, setIsCreatingPool] = useState(false);
  const [showContributeModal, setShowContributeModal] = useState(false);
  const [showCreatePoolModal, setShowCreatePoolModal] = useState(false);
  const [showUDIDModal, setShowUDIDModal] = useState(false);
  const [selectedPool, setSelectedPool] = useState<any>(null);
  const [createPoolForm, setCreatePoolForm] = useState({
    name: '',
    category: 'health',
    rewardRate: '0.5',
    description: ''
  });

  const poolStats = [
    {
      icon: Users,
      label: 'Total Contributors',
      value: '12,847',
      change: '+247',
      color: 'from-blue-500 to-cyan-600'
    },
    {
      icon: Database,
      label: 'Data Points',
      value: '2.1M',
      change: '+15.2K',
      color: 'from-green-500 to-emerald-600'
    },
    {
      icon: Coins,
      label: 'Total Rewards',
      value: '847K OG',
      change: '+12.3K',
      color: 'from-purple-500 to-violet-600'
    },
    {
      icon: TrendingUp,
      label: 'Pool Value',
      value: '$1.2M',
      change: '+8.7%',
      color: 'from-orange-500 to-red-600'
    }
  ];

  const dataPools = [
    {
      name: 'Health & Fitness',
      description: 'Anonymized fitness and health data for medical research',
      contributors: 3247,
      reward: '125 OG',
      totalValue: '$342K',
      category: 'Health',
      status: 'active',
      myContribution: true,
      lastReward: '2 days ago'
    },
    {
      name: 'Social Media Analytics',
      description: 'Engagement patterns and social behavior data',
      contributors: 5689,
      reward: '89 OG',
      totalValue: '$198K',
      category: 'Social',
      status: 'active',
      myContribution: false,
      lastReward: null
    },
    {
      name: 'E-commerce Behavior',
      description: 'Shopping patterns and consumer preference data',
      contributors: 2156,
      reward: '156 OG',
      totalValue: '$267K',
      category: 'Commerce',
      status: 'active',
      myContribution: true,
      lastReward: '5 days ago'
    },
    {
      name: 'Crypto Trading Patterns',
      description: 'Anonymous trading behavior and market sentiment',
      contributors: 1834,
      reward: '203 OG',
      totalValue: '$445K',
      category: 'Finance',
      status: 'high-demand',
      myContribution: false,
      lastReward: null
    },
    {
      name: 'Location Intelligence',
      description: 'Anonymized location data for urban planning',
      contributors: 897,
      reward: '278 OG',
      totalValue: '$156K',
      category: 'Location',
      status: 'new',
      myContribution: false,
      lastReward: null
    }
  ];

  const myContributions = [
    {
      pool: 'Health & Fitness',
      dataType: 'Fitbit Data',
      contributed: '847 data points',
      earned: '47.2 OG',
      lastUpdate: '2 hours ago'
    },
    {
      pool: 'E-commerce Behavior',
      dataType: 'Amazon Orders',
      contributed: '234 orders',
      earned: '28.9 OG',
      lastUpdate: '1 day ago'
    },
    {
      pool: 'Social Media Analytics',
      dataType: 'Instagram Engagement',
      contributed: '1.2K interactions',
      earned: '15.7 OG',
      lastUpdate: '3 days ago'
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-500/20 text-green-400';
      case 'high-demand':
        return 'bg-orange-500/20 text-orange-400';
      case 'new':
        return 'bg-blue-500/20 text-blue-400';
      default:
        return 'bg-gray-500/20 text-gray-400';
    }
  };

  const handleContributeToPool = async (poolName: string, poolIndex: number) => {
    // Check UDID prerequisite
    if (!userStats?.udidExists) {
      setShowUDIDModal(true);
      return;
    }

    const pool = dataPools.find(p => p.name === poolName);
    setSelectedPool({ ...pool, index: poolIndex });
    setShowContributeModal(true);
  };

  const confirmContribute = async () => {
    if (!selectedPool) return;
    
    const { name: poolName, index: poolIndex } = selectedPool;
    setIsContributing(true);
    clearError();
    setShowContributeModal(false);
    
    try {
      const userData = {
        platform: poolName.toLowerCase().replace(/\s+/g, '_'),
        size: Math.floor(Math.random() * 1000) + 500,
        quality: 0.8 + Math.random() * 0.2,
        category: poolName.includes('Health') ? 'health' : 
                 poolName.includes('Social') ? 'social' : 
                 poolName.includes('Commerce') ? 'ecommerce' : 'finance',
        timestamp: Date.now()
      };
      
      const result = await contributeToPool(userData, poolIndex);
      // Success notification is now handled in useOGIntegration hook
    } catch (error) {
      console.error('Failed to contribute to pool:', error);
      // Error notification is now handled in useOGIntegration hook
    } finally {
      setIsContributing(false);
      setSelectedPool(null);
    }
  };

  const handleCreatePool = async () => {
    // Check UDID prerequisite
    if (!userStats?.udidExists) {
      setShowUDIDModal(true);
      return;
    }

    setShowCreatePoolModal(true);
  };

  const submitCreatePool = async () => {
    if (!createPoolForm.name || !createPoolForm.rewardRate) {
      showError('Validation Error', 'Please fill in all required fields.');
      return;
    }

    setIsCreatingPool(true);
    clearError();
    setShowCreatePoolModal(false);
    
    try {
      const rewardRate = parseFloat(createPoolForm.rewardRate);
      const minContribution = 1000; // Default minimum contribution
      const result = await createDataPool(createPoolForm.name, createPoolForm.category, rewardRate, minContribution);
      // Success notification is now handled in useOGIntegration hook
      
      setCreatePoolForm({ name: '', category: 'health', rewardRate: '0.5', description: '' });
    } catch (error) {
      console.error('Failed to create pool:', error);
      // Error notification is now handled in useOGIntegration hook
    } finally {
      setIsCreatingPool(false);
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
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center mb-4">
            <div className="bg-gradient-to-r from-green-500 to-emerald-600 p-3 rounded-lg mr-4">
              <Users className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">Opacus Vault</h1>
              <p className="text-gray-400">Collaborate and earn from shared data</p>
            </div>
          </div>

          {/* Pool Status */}
          <div className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-500/30 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <Brain className="h-5 w-5 text-purple-400 mr-2" />
                <span className="text-purple-400 font-medium">Real-time AI optimization powered by Opacus Cloud</span>
              </div>
              <div className="text-purple-400 text-sm">
                Next distribution in 2 days
              </div>
            </div>
          </div>

          {error && (
            <div className="bg-gradient-to-r from-red-500/20 to-red-600/20 border border-red-500/30 rounded-lg p-4 mt-4">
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

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {poolStats.map((stat, index) => (
            <div
              key={index}
              className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-all"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`bg-gradient-to-r ${stat.color} p-3 rounded-lg`}>
                  <stat.icon className="h-6 w-6 text-white" />
                </div>
                <span className="text-green-400 text-sm font-medium">{stat.change}</span>
              </div>
              <div className="text-2xl font-bold text-white mb-1">{stat.value}</div>
              <div className="text-gray-400 text-sm">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Navigation Tabs */}
        <div className="flex space-x-2 mb-8 border-b border-white/10">
          <TabButton
            id="overview"
            label="All Pools"
            active={activeTab === 'overview'}
            onClick={() => setActiveTab('overview')}
          />
          <TabButton
            id="contributions"
            label="My Contributions"
            active={activeTab === 'contributions'}
            onClick={() => setActiveTab('contributions')}
          />
          <TabButton
            id="rewards"
            label="Rewards"
            active={activeTab === 'rewards'}
            onClick={() => setActiveTab('rewards')}
          />
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-white">Available Opacus Vaults</h2>
              {userStats?.udidExists ? (
                <button 
                  onClick={handleCreatePool}
                  disabled={isCreatingPool}
                  className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 disabled:opacity-50 text-white px-6 py-2 rounded-lg font-medium transition-all flex items-center hover-glow"
                >
                  <Plus className="h-5 w-5 mr-2" />
                  {isCreatingPool ? 'Creating...' : 'Create Vault'}
                </button>
              ) : (
                <button 
                  onClick={() => setShowUDIDModal(true)}
                  className="bg-gray-500/20 hover:bg-gray-500/30 text-gray-400 px-6 py-2 rounded-lg font-medium transition-all flex items-center"
                >
                  <Shield className="h-5 w-5 mr-2" />
                  Create Opacus Key First
                </button>
              )}
            </div>

            <div className="grid gap-6">
              {dataPools.map((pool, index) => (
                <div
                  key={index}
                  className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-all group"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center mb-2">
                        <h3 className="text-lg font-semibold text-white mr-3">{pool.name}</h3>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(pool.status)}`}>
                          {pool.status.replace('-', ' ')}
                        </span>
                        {pool.myContribution && (
                          <span className="bg-purple-500/20 text-purple-400 px-2 py-1 rounded-full text-xs font-medium ml-2">
                            Contributing
                          </span>
                        )}
                      </div>
                      <p className="text-gray-400 text-sm mb-3">{pool.description}</p>
                      <div className="flex items-center text-sm text-gray-300">
                        <span className="mr-4">
                          <Users className="h-4 w-4 inline mr-1" />
                          {pool.contributors.toLocaleString()} contributors
                        </span>
                        <span className="mr-4">Category: {pool.category}</span>
                        {pool.lastReward && (
                          <span>Last reward: {pool.lastReward}</span>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-semibold text-green-400 mb-1">{pool.reward}</div>
                      <div className="text-sm text-gray-400">per contribution</div>
                      <div className="text-xs text-gray-500 mt-1">Pool value: {pool.totalValue}</div>
                    </div>
                  </div>

                  <div className="flex justify-between items-center">
                    <div className="flex space-x-3">
                      {!pool.myContribution ? (
                        <button 
                          onClick={() => handleContributeToPool(pool.name, index)}
                          disabled={isContributing || isLoading}
                          className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all hover-glow"
                        >
                          {isContributing ? 'Contributing...' : 'Contribute to 0G'}
                        </button>
                      ) : (
                        <button 
                          onClick={() => handleContributeToPool(pool.name, index)}
                          disabled={isContributing || isLoading}
                          className="bg-blue-500/20 hover:bg-blue-500/30 disabled:opacity-50 text-blue-400 px-4 py-2 rounded-lg text-sm font-medium transition-colors hover-glow"
                        >
                          {isContributing ? 'Updating...' : 'Update on 0G'}
                        </button>
                      )}
                      <button className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
                        View on 0G Chain
                      </button>
                    </div>
                    <ChevronRight className="h-5 w-5 text-gray-400 group-hover:text-white transition-colors" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'contributions' && (
          <div>
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-white mb-2">My Vault Contributions</h2>
              <p className="text-gray-400">Track your active contributions and earnings</p>
            </div>

            <div className="grid gap-6">
              {myContributions.map((contribution, index) => (
                <div
                  key={index}
                  className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-2xl p-6"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-semibold text-white mb-1">{contribution.pool}</h3>
                      <p className="text-gray-400 text-sm">{contribution.dataType}</p>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-semibold text-green-400">+{contribution.earned}</div>
                      <div className="text-sm text-gray-400">earned</div>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-3 gap-4 mb-4">
                    <div className="bg-white/5 rounded-lg p-3">
                      <label className="text-gray-400 text-xs">Contributed</label>
                      <div className="text-white font-medium">{contribution.contributed}</div>
                    </div>
                    <div className="bg-white/5 rounded-lg p-3">
                      <label className="text-gray-400 text-xs">Last Update</label>
                      <div className="text-white font-medium">{contribution.lastUpdate}</div>
                    </div>
                    <div className="bg-white/5 rounded-lg p-3">
                      <label className="text-gray-400 text-xs">Status</label>
                      <div className="text-green-400 font-medium">Active</div>
                    </div>
                  </div>

                  <div className="flex space-x-3">
                    <button 
                      onClick={() => alert(`Syncing ${contribution.pool} data with 0G Storage...`)}
                      className="bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 px-4 py-2 rounded-lg text-sm font-medium transition-colors hover-glow"
                    >
                      Sync to 0G
                    </button>
                    <button 
                      onClick={() => alert('Withdrawing contribution from 0G Chain...')}
                      className="bg-gray-500/20 hover:bg-gray-500/30 text-gray-400 px-4 py-2 rounded-lg text-sm font-medium transition-colors hover-glow"
                    >
                      Withdraw
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'rewards' && (
          <div>
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-white mb-2">Reward Distribution</h2>
              <p className="text-gray-400">Your earnings from data pool contributions</p>
            </div>

            <div className="grid lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-6">
                {/* Reward Summary */}
                <div className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-2xl p-6">
                  <h3 className="text-lg font-semibold text-white mb-4">Recent Rewards</h3>
                  <div className="space-y-4">
                    {[
                      { pool: 'Health & Fitness', amount: '12.5 OG', date: '2 days ago', type: 'Contribution Reward' },
                      { pool: 'E-commerce Behavior', amount: '8.3 OG', date: '5 days ago', type: 'Quality Bonus' },
                      { pool: 'Social Media Analytics', amount: '15.7 OG', date: '1 week ago', type: 'Contribution Reward' },
                      { pool: 'Health & Fitness', amount: '5.2 OG', date: '1 week ago', type: 'AI Optimization Bonus' }
                    ].map((reward, index) => (
                      <div key={index} className="flex items-center justify-between p-4 bg-white/5 rounded-lg">
                        <div className="flex items-center">
                          <div className="bg-gradient-to-r from-green-500 to-emerald-600 p-2 rounded-lg mr-3">
                            <Award className="h-4 w-4 text-white" />
                          </div>
                          <div>
                            <div className="text-white font-medium">{reward.pool}</div>
                            <div className="text-gray-400 text-sm">{reward.type}</div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-green-400 font-semibold">+{reward.amount}</div>
                          <div className="text-gray-400 text-sm">{reward.date}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Reward Distribution Schedule */}
                <div className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-2xl p-6">
                  <h3 className="text-lg font-semibold text-white mb-4">Distribution Schedule</h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                      <div className="flex items-center">
                        <Calendar className="h-5 w-5 text-blue-400 mr-2" />
                        <span className="text-white">0G Chain Weekly Distribution</span>
                      </div>
                      <span className="text-blue-400">Every Sunday</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                      <div className="flex items-center">
                        <Brain className="h-5 w-5 text-purple-400 mr-2" />
                        <span className="text-white">0G Compute AI Bonus</span>
                      </div>
                      <span className="text-purple-400">Monthly</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                      <div className="flex items-center">
                        <Shield className="h-5 w-5 text-green-400 mr-2" />
                        <span className="text-white">0G Storage Quality Bonus</span>
                      </div>
                      <span className="text-green-400">On demand</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Reward Stats Sidebar */}
              <div className="space-y-6">
                <div className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-2xl p-6">
                  <h3 className="text-lg font-semibold text-white mb-4">Total Earnings</h3>
                  <div className="text-3xl font-bold text-green-400 mb-2">127.8 OG</div>
                  <div className="text-gray-400 text-sm mb-4">≈ $245.30 USD</div>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">This Month</span>
                      <span className="text-white">42.1 OG</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">Last Month</span>
                      <span className="text-white">85.7 OG</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">All Time</span>
                      <span className="text-white">127.8 OG</span>
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-r from-blue-500/20 to-purple-500/20 border border-blue-500/30 rounded-lg p-4">
                  <div className="flex items-start">
                    <Activity className="h-5 w-5 text-blue-400 mr-2 flex-shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-blue-400 font-medium text-sm">0G Optimization Tip</h4>
                      <p className="text-blue-300 text-xs mt-1">
                        Regular data updates to 0G Storage and high-quality contributions earn bonus rewards via 0G Compute Network analysis.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Contribute to Pool Modal */}
        <Modal
          isOpen={showContributeModal}
          onClose={() => setShowContributeModal(false)}
          title="Contribute to Data Pool"
          size="md"
        >
          {selectedPool && (
            <div className="space-y-6">
              <div className="text-center">
                <h3 className="text-lg font-semibold text-white mb-2">
                  {selectedPool.name}
                </h3>
                <p className="text-gray-300 text-sm mb-4">
                  {selectedPool.description}
                </p>
                <div className="text-2xl font-bold gradient-text">
                  +{selectedPool.reward}
                </div>
                <p className="text-gray-400 text-sm">
                  Estimated reward per contribution
                </p>
              </div>

              <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-4">
                <h4 className="text-green-400 font-medium text-sm mb-2">Contribution Details:</h4>
                <ul className="text-green-300 text-xs space-y-1">
                  <li>• Your data will be anonymized and encrypted</li>
                  <li>• Stored securely on 0G Storage network</li>
                  <li>• Rewards distributed based on data quality</li>
                  <li>• You retain ownership of your original data</li>
                </ul>
              </div>

              <div className="bg-purple-500/10 border border-purple-500/30 rounded-xl p-4">
                <div className="flex items-start">
                  <Brain className="h-5 w-5 text-purple-400 mr-2 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-purple-400 font-medium text-sm">AI Optimization</h4>
                    <p className="text-purple-300 text-xs mt-1">
                      0G Compute will analyze your contribution quality and optimize 
                      rewards based on data uniqueness and market demand.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  onClick={() => setShowContributeModal(false)}
                  className="flex-1 glass-morphism hover:bg-white/20 text-white py-3 rounded-xl font-medium transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmContribute}
                  disabled={isContributing}
                  className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 disabled:opacity-50 text-white py-3 rounded-xl font-medium transition-all hover-glow"
                >
                  {isContributing ? 'Contributing...' : 'Contribute Now'}
                </button>
              </div>
            </div>
          )}
        </Modal>

        {/* Create Pool Modal */}
        <Modal
          isOpen={showCreatePoolModal}
          onClose={() => setShowCreatePoolModal(false)}
          title="Create Data Pool"
          size="lg"
        >
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Pool Name *
              </label>
              <input
                type="text"
                value={createPoolForm.name}
                onChange={(e) => setCreatePoolForm(prev => ({ ...prev, name: e.target.value }))}
                className="w-full glass-morphism border border-white/20 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                placeholder="Enter pool name"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Category *
              </label>
              <select
                value={createPoolForm.category}
                onChange={(e) => setCreatePoolForm(prev => ({ ...prev, category: e.target.value }))}
                className="w-full glass-morphism border border-white/20 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                <option value="health" className="bg-gray-800">Health & Fitness</option>
                <option value="social" className="bg-gray-800">Social Media</option>
                <option value="ecommerce" className="bg-gray-800">E-commerce</option>
                <option value="finance" className="bg-gray-800">Finance</option>
                <option value="location" className="bg-gray-800">Location</option>
                <option value="entertainment" className="bg-gray-800">Entertainment</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Reward Rate (0.1 - 1.0) *
              </label>
              <input
                type="number"
                value={createPoolForm.rewardRate}
                onChange={(e) => setCreatePoolForm(prev => ({ ...prev, rewardRate: e.target.value }))}
                className="w-full glass-morphism border border-white/20 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                placeholder="0.5"
                min="0.1"
                max="1.0"
                step="0.1"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Description
              </label>
              <textarea
                value={createPoolForm.description}
                onChange={(e) => setCreatePoolForm(prev => ({ ...prev, description: e.target.value }))}
                className="w-full glass-morphism border border-white/20 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 h-24 resize-none"
                placeholder="Describe the purpose and goals of this data pool"
              />
            </div>

            <div className="bg-cyan-500/10 border border-cyan-500/30 rounded-xl p-4">
              <div className="flex items-start">
                <Database className="h-5 w-5 text-cyan-400 mr-2 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-cyan-400 font-medium text-sm">Pool Benefits</h4>
                  <p className="text-cyan-300 text-xs mt-1">
                    Creating a data pool allows multiple contributors to collaborate 
                    and earn rewards based on collective data value and AI optimization.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex space-x-3 pt-4">
              <button
                onClick={() => setShowCreatePoolModal(false)}
                className="flex-1 glass-morphism hover:bg-white/20 text-white py-3 rounded-xl font-medium transition-all"
              >
                Cancel
              </button>
              <button
                onClick={submitCreatePool}
                disabled={isCreatingPool}
                className="flex-1 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 disabled:opacity-50 text-white py-3 rounded-xl font-medium transition-all hover-glow"
              >
                {isCreatingPool ? 'Creating...' : 'Create Pool'}
              </button>
            </div>
          </div>
        </Modal>

        {/* UDID Prerequisite Modal */}
        <UDIDPrerequisiteModal
          isOpen={showUDIDModal}
          onClose={() => setShowUDIDModal(false)}
          actionName="using data pool features"
          onCreateUDID={handleCreateUDID}
        />
      </div>
    </div>
  );
}