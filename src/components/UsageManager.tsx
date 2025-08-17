import React, { useState } from 'react';
import { Clock, Users, Settings, Plus, Trash2, CheckCircle, AlertTriangle } from 'lucide-react';
import { useOGIntegration } from '../hooks/useOGIntegration';
import { useNotifications } from '../hooks/useNotifications';
import { backendAPI } from '../services/backend-api';

interface UsageManagerProps {
  tokenId: number;
  isOwner: boolean;
}

interface UsageGrant {
  executor: string;
  permissions: {
    allowedActions: string[];
    maxUsagePerDay: number;
    revenueShare: number;
    duration?: number;
  };
  startTime: Date;
  endTime?: Date;
  status: 'active' | 'expired' | 'revoked';
  usageCount: number;
  earnings: number;
}

export default function UsageManager({ tokenId, isOwner }: UsageManagerProps) {
  const { ogClient } = useOGIntegration();
  const { showSuccess, showError, showInfo } = useNotifications();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [newGrant, setNewGrant] = useState({
    executor: '',
    allowedActions: [] as string[],
    maxUsagePerDay: 100,
    revenueShare: 10,
    duration: 30
  });

  // Mock usage grants data
  const [usageGrants, setUsageGrants] = useState<UsageGrant[]>([
    {
      executor: '0x1234...5678',
      permissions: {
        allowedActions: ['inference', 'chat'],
        maxUsagePerDay: 1000,
        revenueShare: 15,
        duration: 30
      },
      startTime: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      endTime: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000),
      status: 'active',
      usageCount: 2847,
      earnings: 42.5
    },
    {
      executor: '0x9abc...def0',
      permissions: {
        allowedActions: ['analysis'],
        maxUsagePerDay: 500,
        revenueShare: 20,
        duration: 7
      },
      startTime: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      endTime: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      status: 'active',
      usageCount: 156,
      earnings: 8.3
    }
  ]);

  const availableActions = [
    'inference', 'chat', 'analysis', 'recommendations', 
    'research', 'writing', 'coding', 'support'
  ];

  const handleActionToggle = (action: string) => {
    setNewGrant(prev => ({
      ...prev,
      allowedActions: prev.allowedActions.includes(action)
        ? prev.allowedActions.filter(a => a !== action)
        : [...prev.allowedActions, action]
    }));
  };

  const handleCreateGrant = async () => {
    if (!newGrant.executor || newGrant.allowedActions.length === 0) {
      showError('Validation Error', 'Please fill in all required fields');
      return;
    }

    setIsProcessing(true);
    
    try {
      showInfo('Creating Authorization', 'Please confirm the transaction in MetaMask...');
      
      const result = await backendAPI.authorizeUsage({
        tokenId,
        executor: newGrant.executor,
        permissions: {
          allowedActions: newGrant.allowedActions,
          maxUsagePerDay: newGrant.maxUsagePerDay,
          revenueShare: newGrant.revenueShare,
          duration: newGrant.duration
        }
      });
      
      // Add to local state
      const newUsageGrant: UsageGrant = {
        executor: newGrant.executor,
        permissions: {
          allowedActions: newGrant.allowedActions,
          maxUsagePerDay: newGrant.maxUsagePerDay,
          revenueShare: newGrant.revenueShare,
          duration: newGrant.duration
        },
        startTime: new Date(),
        endTime: newGrant.duration ? new Date(Date.now() + newGrant.duration * 24 * 60 * 60 * 1000) : undefined,
        status: 'active',
        usageCount: 0,
        earnings: 0
      };
      
      setUsageGrants(prev => [...prev, newUsageGrant]);
      setShowCreateModal(false);
      setNewGrant({
        executor: '',
        allowedActions: [],
        maxUsagePerDay: 100,
        revenueShare: 10,
        duration: 30
      });
      
      showSuccess(
        'Authorization Created!',
        `Usage authorization created on 0G Chain. TX: ${result.authTx.slice(0, 10)}...`
      );
    } catch (error) {
      showError('Authorization Failed', error instanceof Error ? error.message : 'Failed to create authorization');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRevokeGrant = async (executor: string) => {
    if (!ogClient) return;
    
    try {
      showInfo('Revoking Authorization', 'Please confirm the transaction in MetaMask...');
      
      const result = await ogClient.chainClient.revokeUsage(tokenId, executor);
      
      // Update local state
      setUsageGrants(prev => 
        prev.map(grant => 
          grant.executor === executor 
            ? { ...grant, status: 'revoked' as const }
            : grant
        )
      );
      
      showSuccess(
        'Authorization Revoked!',
        `Usage authorization revoked on 0G Chain. TX: ${result.slice(0, 10)}...`
      );
    } catch (error) {
      showError('Revocation Failed', error instanceof Error ? error.message : 'Failed to revoke authorization');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-500/20 text-green-400';
      case 'expired':
        return 'bg-yellow-500/20 text-yellow-400';
      case 'revoked':
        return 'bg-red-500/20 text-red-400';
      default:
        return 'bg-gray-500/20 text-gray-400';
    }
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xl font-semibold text-white">Usage Management</h3>
          <p className="text-gray-400 text-sm">Manage AI-as-a-Service authorizations for Opacus Shard #{tokenId}</p>
        </div>
        {isOwner && (
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white px-4 py-2 rounded-lg font-medium transition-all hover-glow flex items-center"
          >
            <Plus className="h-4 w-4 mr-2" />
            Authorize Usage
          </button>
        )}
      </div>

      {/* Active Grants */}
      <div className="space-y-4">
        {usageGrants.map((grant, index) => (
          <div key={index} className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-2xl p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <div className="flex items-center mb-2">
                  <h4 className="text-white font-medium mr-3">{grant.executor}</h4>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(grant.status)}`}>
                    {grant.status}
                  </span>
                </div>
                <div className="flex items-center text-sm text-gray-400">
                  <Clock className="h-4 w-4 mr-1" />
                  <span>
                    {formatDate(grant.startTime)} - {grant.endTime ? formatDate(grant.endTime) : 'Indefinite'}
                  </span>
                </div>
              </div>
              <div className="text-right">
                <div className="text-lg font-semibold text-green-400">{grant.earnings} OG</div>
                <div className="text-sm text-gray-400">earned</div>
              </div>
            </div>

            <div className="grid md:grid-cols-4 gap-4 mb-4">
              <div className="bg-white/5 rounded-lg p-3">
                <label className="text-gray-400 text-xs">Usage Count</label>
                <div className="text-white font-medium">{grant.usageCount.toLocaleString()}</div>
              </div>
              <div className="bg-white/5 rounded-lg p-3">
                <label className="text-gray-400 text-xs">Daily Limit</label>
                <div className="text-white font-medium">{grant.permissions.maxUsagePerDay}</div>
              </div>
              <div className="bg-white/5 rounded-lg p-3">
                <label className="text-gray-400 text-xs">Revenue Share</label>
                <div className="text-white font-medium">{grant.permissions.revenueShare}%</div>
              </div>
              <div className="bg-white/5 rounded-lg p-3">
                <label className="text-gray-400 text-xs">Actions</label>
                <div className="text-white font-medium">{grant.permissions.allowedActions.length}</div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex flex-wrap gap-1">
                {grant.permissions.allowedActions.map((action, actionIndex) => (
                  <span
                    key={actionIndex}
                    className="bg-purple-500/20 text-purple-400 px-2 py-1 rounded text-xs"
                  >
                    {action}
                  </span>
                ))}
              </div>
              {isOwner && grant.status === 'active' && (
                <button
                  onClick={() => handleRevokeGrant(grant.executor)}
                  className="bg-red-500/20 hover:bg-red-500/30 text-red-400 px-3 py-1 rounded-lg text-sm transition-colors flex items-center"
                >
                  <Trash2 className="h-3 w-3 mr-1" />
                  Revoke
                </button>
              )}
            </div>
          </div>
        ))}

        {usageGrants.length === 0 && (
          <div className="text-center py-12">
            <Users className="h-16 w-16 text-gray-400 mx-auto mb-4 opacity-50" />
            <h4 className="text-white font-medium mb-2">No Usage Authorizations</h4>
            <p className="text-gray-400 text-sm">
              {isOwner 
                ? 'Create usage authorizations to enable AI-as-a-Service monetization'
              : 'No active usage grants for this Opacus Shard'
              }
            </p>
          </div>
        )}
      </div>

      {/* Create Grant Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 transition-opacity bg-black/60 backdrop-blur-sm" onClick={() => setShowCreateModal(false)} />

            <div className="inline-block w-full max-w-lg p-6 my-8 overflow-hidden text-left align-middle transition-all transform glass-morphism border border-white/20 rounded-3xl shadow-2xl relative">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold gradient-text">Authorize Shard Usage</h3>
                <button onClick={() => setShowCreateModal(false)} className="text-gray-400 hover:text-white">×</button>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Executor Address *
                  </label>
                  <input
                    type="text"
                    value={newGrant.executor}
                    onChange={(e) => setNewGrant(prev => ({ ...prev, executor: e.target.value }))}
                    className="w-full glass-morphism border border-white/20 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="0x..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-3">
                    Allowed Actions *
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {availableActions.map((action) => (
                      <button
                        key={action}
                        onClick={() => handleActionToggle(action)}
                        className={`p-2 rounded-lg text-sm font-medium transition-all ${
                          newGrant.allowedActions.includes(action)
                            ? 'bg-gradient-to-r from-purple-500 to-violet-600 text-white'
                            : 'bg-white/10 text-gray-400 hover:text-white hover:bg-white/20'
                        }`}
                      >
                        {action}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Max Usage Per Day
                    </label>
                    <input
                      type="number"
                      value={newGrant.maxUsagePerDay}
                      onChange={(e) => setNewGrant(prev => ({ ...prev, maxUsagePerDay: parseInt(e.target.value) }))}
                      className="w-full glass-morphism border border-white/20 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                      min="1"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Revenue Share (%)
                    </label>
                    <input
                      type="number"
                      value={newGrant.revenueShare}
                      onChange={(e) => setNewGrant(prev => ({ ...prev, revenueShare: parseInt(e.target.value) }))}
                      className="w-full glass-morphism border border-white/20 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                      min="0"
                      max="50"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Duration (days)
                  </label>
                  <input
                    type="number"
                    value={newGrant.duration}
                    onChange={(e) => setNewGrant(prev => ({ ...prev, duration: parseInt(e.target.value) }))}
                    className="w-full glass-morphism border border-white/20 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    min="1"
                    max="365"
                  />
                  <p className="text-gray-400 text-xs mt-1">
                    Leave empty for indefinite authorization
                  </p>
                </div>

                <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4">
                  <h5 className="text-blue-400 font-medium text-sm mb-2">Authorization Summary</h5>
                  <ul className="text-blue-300 text-xs space-y-1">
                    <li>• Executor will be able to use your INFT for: {newGrant.allowedActions.join(', ')}</li>
                    <li>• Maximum {newGrant.maxUsagePerDay} uses per day</li>
                    <li>• You'll receive {newGrant.revenueShare}% of all revenue generated</li>
                    <li>• Authorization expires in {newGrant.duration} days</li>
                  </ul>
                </div>

                <div className="flex space-x-3 pt-4">
                  <button
                    onClick={() => setShowCreateModal(false)}
                    className="flex-1 glass-morphism hover:bg-white/20 text-white py-3 rounded-xl font-medium transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleCreateGrant}
                    disabled={isProcessing}
                    className="flex-1 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 disabled:opacity-50 text-white py-3 rounded-xl font-medium transition-all hover-glow"
                  >
                    {isProcessing ? 'Creating...' : 'Create Authorization'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}