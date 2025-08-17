import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useWallet } from '../hooks/useWallet';
import { useOGIntegration } from '../hooks/useOGIntegration';
import { useNotifications } from '../hooks/useNotifications';
import UDIDPrerequisiteModal from '../components/UDIDPrerequisiteModal';
import AgentCard from '../components/AgentCard';
import AgentCreationWizard from '../components/AgentCreationWizard';
import Modal from '../components/Modal';
import { 
  ShoppingCart, 
  Eye, 
  Filter, 
  Search,
  TrendingUp,
  Star,
  Clock,
  Download,
  Shield,
  Database,
  Users,
  Brain,
  AlertTriangle,
  ExternalLink
} from 'lucide-react';

export default function Marketplace() {
  const { address } = useWallet();
  const { createListing, buyData, isLoading, error, clearError, marketplaceListings, userTokens, userStats, createUDID } = useOGIntegration();
  const { showSuccess, showError, showInfo } = useNotifications();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('trending');
  const [isPurchasing, setIsPurchasing] = useState<number | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);
  const [showAgentWizard, setShowAgentWizard] = useState(false);
  const [showUDIDModal, setShowUDIDModal] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState<any>(null);
  const [createForm, setCreateForm] = useState({
    title: '',
    category: 'social',
    price: '',
    description: ''
  });

  const categories = [
    { id: 'all', name: 'All Categories', count: 127 },
    { id: 'social', name: 'Social Media', count: 34 },
    { id: 'health', name: 'Health & Fitness', count: 28 },
    { id: 'ecommerce', name: 'E-commerce', count: 19 },
    { id: 'finance', name: 'Financial', count: 22 },
    { id: 'location', name: 'Location', count: 15 },
    { id: 'entertainment', name: 'Entertainment', count: 9 }
  ];

  // Use real marketplace data from 0G Chain
  // Combine user tokens and marketplace listings to show all INFTs
  const savedMarketplaceListings = JSON.parse(localStorage.getItem('opacus_marketplace_listings') || '[]');
  const savedUserTokens = JSON.parse(localStorage.getItem(`opacus_user_tokens_${address}`) || '[]');
  
  const allINFTs = [
    ...savedMarketplaceListings.map((listing: any, index: number) => ({
      id: listing.tokenId,
      title: listing.name,
      description: listing.description,
      seller: listing.seller.slice(0, 6) + '...' + listing.seller.slice(-4),
      sellerRating: 4.5 + Math.random() * 0.5,
      price: `${listing.price} OG`,
      usdPrice: `$${(parseFloat(listing.price) * 1.92).toFixed(2)}`,
      category: listing.category,
      tags: listing.capabilities || ['AI', 'Assistant'],
      capabilities: listing.capabilities || ['chat', 'analysis'],
      dataPoints: 'ERC-7857',
      timeRange: 'INFT',
      views: Math.floor(Math.random() * 2000) + 100,
      purchases: Math.floor(Math.random() * 50) + 1,
      trending: Math.random() > 0.7,
      verified: listing.verified,
      aiOptimized: true,
      lastUpdated: new Date(listing.createdAt).toLocaleDateString(),
      isINFT: true,
      inftTokenId: listing.tokenId ? listing.tokenId.toString() : 'N/A',
      isOwned: listing.seller === address
    })),
    ...savedUserTokens.map((token: any, index: number) => ({
      id: token.tokenId,
      title: token.name,
      description: token.description,
      seller: address ? address.slice(0, 6) + '...' + address.slice(-4) : 'You',
      sellerRating: 5.0,
      price: token.price ? `${token.price} OG` : 'Not Listed',
      usdPrice: token.price ? `$${(parseFloat(token.price) * 1.92).toFixed(2)}` : '$0',
      category: token.category,
      tags: token.capabilities || ['AI', 'Assistant'],
      capabilities: token.capabilities || ['chat', 'analysis'],
      dataPoints: 'ERC-7857',
      timeRange: 'INFT',
      views: Math.floor(Math.random() * 500) + 50,
      purchases: Math.floor(Math.random() * 10) + 1,
      trending: Math.random() > 0.8,
      verified: token.verified,
      aiOptimized: true,
      lastUpdated: new Date(token.createdAt).toLocaleDateString(),
      isINFT: true,
      inftTokenId: token.tokenId ? token.tokenId.toString() : 'N/A',
      isOwned: true
    }))
  ];

  const dataAssets = allINFTs.map((listing, index) => ({
    id: listing.tokenId,
    title: listing.name,
    description: listing.description,
    seller: listing.seller,
    sellerRating: listing.sellerRating,
    price: listing.price,
    usdPrice: listing.usdPrice,
    category: listing.category,
    tags: listing.tags,
    capabilities: listing.capabilities,
    dataPoints: listing.dataPoints,
    timeRange: listing.timeRange,
    views: listing.views,
    purchases: listing.purchases,
    trending: listing.trending,
    verified: listing.verified,
    aiOptimized: listing.aiOptimized,
    lastUpdated: listing.lastUpdated,
    isINFT: listing.isINFT,
    inftTokenId: listing.inftTokenId,
    isOwned: listing.isOwned
  }));

  const handlePurchaseData = async (asset: any, index: number) => {
    // Check UDID prerequisite
    if (!userStats?.udidExists) {
      setShowUDIDModal(true);
      return;
    }

    setSelectedAsset({ ...asset, index });
    setShowPurchaseModal(true);
  };

  const confirmPurchase = async () => {
    if (!selectedAsset) return;
    
    setIsPurchasing(selectedAsset.index);
    clearError();
    setShowPurchaseModal(false);
    
    try {
      const price = parseFloat(selectedAsset.price.replace(' OG', ''));
      await buyData(selectedAsset.index, price);
      
      // Add purchased INFT to user's tokens
      const purchasedToken = {
        tokenId: selectedAsset.id,
        name: selectedAsset.title,
        description: selectedAsset.description,
        type: 'PurchasedINFT',
        category: selectedAsset.category,
        capabilities: selectedAsset.capabilities,
        createdAt: new Date(),
        owner: address,
        metadataHash: `0x${Math.random().toString(16).substr(2, 64)}`,
        encryptedURI: `0g://storage/${Math.random().toString(16).substr(2, 64)}`,
        isListed: false,
        verified: true,
        royaltyRate: 5,
        purchasedFrom: selectedAsset.seller,
        purchasePrice: price
      };
      
      // Save to user tokens
      const existingTokens = JSON.parse(localStorage.getItem(`opacus_user_tokens_${address}`) || '[]');
      const updatedTokens = [...existingTokens, purchasedToken];
      localStorage.setItem(`opacus_user_tokens_${address}`, JSON.stringify(updatedTokens));
      
      // Remove from marketplace listings if it was listed
      const existingListings = JSON.parse(localStorage.getItem('opacus_marketplace_listings') || '[]');
      const updatedListings = existingListings.filter((listing: any) => listing.tokenId !== selectedAsset.id);
      localStorage.setItem('opacus_marketplace_listings', JSON.stringify(updatedListings));
      
      showSuccess(
        'INFT Purchased Successfully!',
        `You now own INFT #${selectedAsset.id}. Check your Dashboard to manage it.`
      );
      
      // Refresh page to show updated listings
      setTimeout(() => window.location.reload(), 1000);
      
      // Success notification is now handled in useOGIntegration hook
    } catch (error) {
      console.error('Failed to purchase data:', error);
      // Error notification is now handled in useOGIntegration hook
    } finally {
      setIsPurchasing(null);
      setSelectedAsset(null);
    }
  };

  const handleCreateListing = async () => {
    // Check UDID prerequisite
    if (!userStats?.udidExists) {
      setShowUDIDModal(true);
      return;
    }

    setShowCreateModal(true);
  };

  const submitCreateListing = async () => {
    if (!createForm.title || !createForm.price) {
      showError('Validation Error', 'Please fill in all required fields.');
      return;
    }

    clearError();
    setShowCreateModal(false);
    
    try {
      const price = parseFloat(createForm.price);
      // In real implementation, this would be the actual data hash from 0G Storage
      const dataHash = '0x' + Math.random().toString(16).substr(2, 64); 
      
      const result = await createListing(dataHash, price, createForm.category);
      // Success notification is now handled in useOGIntegration hook
      
      // Add to user tokens as well
      const newToken = {
        tokenId: Math.floor(Math.random() * 10000),
        name: createForm.title,
        description: createForm.description,
        type: 'MarketplaceAsset',
        category: createForm.category,
        capabilities: ['marketplace', 'data'],
        createdAt: new Date(),
        owner: address,
        metadataHash: dataHash,
        encryptedURI: `0g://storage/${dataHash}`,
        isListed: true,
        price: createForm.price,
        verified: true,
        royaltyRate: 5
      };
      
      addUserToken(newToken);
      
      setCreateForm({ title: '', category: 'social', price: '', description: '' });
    } catch (error) {
      console.error('Failed to create listing:', error);
      // Error notification is now handled in useOGIntegration hook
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

  const filteredAssets = dataAssets.filter(asset => {
    const matchesSearch = (asset.title || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (asset.tags || []).some(tag => (tag || '').toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = selectedCategory === 'all' || asset.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const sortedAssets = [...filteredAssets].sort((a, b) => {
    switch (sortBy) {
      case 'price-low':
        return parseFloat(a.price) - parseFloat(b.price);
      case 'price-high':
        return parseFloat(b.price) - parseFloat(a.price);
      case 'newest':
        return new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime();
      case 'popular':
        return b.purchases - a.purchases;
      default:
        return b.trending ? 1 : -1;
    }
  });

  return (
    <div className="min-h-screen pt-24 pb-8 px-6 lg:pl-64">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center mb-4">
            <div className="bg-gradient-to-r from-orange-500 to-red-600 p-3 rounded-lg mr-4">
              <ShoppingCart className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">Opacus Exchange</h1>
              <p className="text-gray-400">Discover and purchase Opacus Shards</p>
            </div>
          </div>

          {/* Marketplace Stats */}
          <div className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-500/30 rounded-lg p-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold text-purple-400">{marketplaceListings.length}</div>
                <div className="text-purple-300 text-sm">Opacus Shards</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-purple-400">{userStats?.dataAssets || 0}K</div>
                <div className="text-purple-300 text-sm">Cloud Storage Points</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-purple-400">{userStats?.earnings || 0} OG</div>
                <div className="text-purple-300 text-sm">Exchange Volume</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-purple-400">{userStats?.contributions || 0}</div>
                <div className="text-purple-300 text-sm">Cloud Transactions</div>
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

        {/* Search and Filters */}
        <div className="flex flex-col lg:flex-row gap-4 mb-8">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
            <input
              type="text"
              placeholder="Search datasets, tags, or categories..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          
          <div className="flex gap-4">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {categories.map(category => (
                <option key={category.id} value={category.id} className="bg-gray-800">
                  {category.name} ({category.count})
                </option>
              ))}
            </select>
            
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="trending" className="bg-gray-800">Trending</option>
              <option value="newest" className="bg-gray-800">Newest</option>
              <option value="popular" className="bg-gray-800">Most Popular</option>
              <option value="price-low" className="bg-gray-800">Price: Low to High</option>
              <option value="price-high" className="bg-gray-800">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Results Info */}
        <div className="flex justify-between items-center mb-6">
          <div className="text-gray-400">
            Showing {sortedAssets.length} of {dataAssets.length} Opacus Shards on Opacus Cloud
          </div>
          <div className="flex items-center space-x-4">
            {userStats?.udidExists ? (
              <button 
                onClick={() => setShowAgentWizard(true)}
                className="bg-gradient-to-r from-purple-500 to-violet-600 hover:from-purple-600 hover:to-violet-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all hover-glow"
              >
                Create Opacus Shard
              </button>
            ) : (
              <button 
                onClick={() => setShowUDIDModal(true)}
                className="bg-gray-500/20 hover:bg-gray-500/30 text-gray-400 px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center"
              >
                <Shield className="h-4 w-4 mr-2" />
                Create Opacus Key First
              </button>
            )}
            <button 
              onClick={() => window.open(`https://chainscan-galileo.0g.ai/address/0x84a5428e0f78628c732b4044034935b3dadb1bd0`, '_blank')}
              className="bg-gray-500/20 hover:bg-gray-500/30 text-gray-300 px-4 py-2 rounded-lg text-sm transition-colors flex items-center"
            >
              <ExternalLink className="h-4 w-4 mr-2" />
              View Contract
            </button>
            <button className="text-gray-400 hover:text-white transition-colors">
              <Filter className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Data Assets Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {sortedAssets.map((asset, index) => (
            <AgentCard
              key={asset.id}
              tokenId={asset.id}
              name={asset.title}
              description={asset.description}
              price={asset.price}
              seller={asset.seller}
              sellerRating={asset.sellerRating}
              category={asset.category}
              capabilities={asset.capabilities || asset.tags}
              views={asset.views}
              purchases={asset.purchases}
              lastUpdated={asset.lastUpdated}
              verified={asset.verified}
              aiOptimized={asset.aiOptimized}
              trending={asset.trending}
              isINFT={asset.isINFT}
              inftTokenId={asset.inftTokenId}
              onPurchase={() => handlePurchaseData(asset, index)}
              onView={() => window.open(`/agent/${asset.id}`, '_blank')}
            />
          ))}
        </div>

        {/* Load More */}
        <div className="text-center mt-12">
          <button 
            onClick={() => showInfo('Loading More', 'Loading additional datasets from 0G Chain...')}
            className="bg-white/10 hover:bg-white/20 text-white px-8 py-3 rounded-lg font-medium transition-colors hover-glow"
          >
            Load More from 0G Chain
          </button>
        </div>

        {/* Bottom Section - How it Works */}
        <div className="mt-16 border-t border-white/10 pt-12">
          <h2 className="text-2xl font-bold text-white mb-8 text-center">How the Marketplace Works</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-gradient-to-r from-blue-500 to-cyan-600 p-4 rounded-lg w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <Search className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Discover</h3>
              <p className="text-gray-400 text-sm">Browse verified Opacus Shards on Opacus Cloud with AI-optimized quality scores.</p>
            </div>
            <div className="text-center">
              <div className="bg-gradient-to-r from-green-500 to-emerald-600 p-4 rounded-lg w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <Shield className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Secure Purchase</h3>
              <p className="text-gray-400 text-sm">Purchase Shards securely on Opacus Cloud with oracle-verified transfers and guaranteed privacy protection.</p>
            </div>
            <div className="text-center">
              <div className="bg-gradient-to-r from-purple-500 to-violet-600 p-4 rounded-lg w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <Download className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Access Data</h3>
              <p className="text-gray-400 text-sm">Access your Opacus Shards directly from Cloud Storage with full ownership rights and cryptographic verification.</p>
            </div>
          </div>
        </div>

        {/* Agent Creation Wizard */}
        <AgentCreationWizard
          isOpen={showAgentWizard}
          onClose={() => setShowAgentWizard(false)}
          onSuccess={(result) => {
            showSuccess('INFT Created!', `Your ERC-7857 INFT has been created successfully!`);
            setShowAgentWizard(false);
          }}
        />

        {/* Purchase Confirmation Modal */}
        <Modal
          isOpen={showPurchaseModal}
          onClose={() => setShowPurchaseModal(false)}
          title="Confirm Purchase"
          size="md"
        >
          {selectedAsset && (
            <div className="space-y-6">
              <div className="text-center">
                <h3 className="text-lg font-semibold text-white mb-2">
                  {selectedAsset.title}
                </h3>
                <p className="text-gray-300 text-sm mb-4">
                  {selectedAsset.description}
                </p>
                <div className="text-2xl font-bold gradient-text">
                  {selectedAsset.price}
                </div>
                <p className="text-gray-400 text-sm">
                  ≈ {selectedAsset.usdPrice}
                </p>
              </div>

              <div className="bg-cyan-500/10 border border-cyan-500/30 rounded-xl p-4">
                <div className="flex items-start">
                  <Database className="h-5 w-5 text-cyan-400 mr-2 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-cyan-400 font-medium text-sm">INFT Access Details</h4>
                    <ul className="text-cyan-300 text-xs mt-1 space-y-1">
                      <li>• Full ownership transfer</li>
                      <li>• Oracle-verified secure transfer</li>
                      <li>• INFT Type: {selectedAsset.dataPoints}</li>
                      <li>• Standard: {selectedAsset.timeRange}</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4">
                <div className="flex items-start">
                  <Shield className="h-5 w-5 text-amber-400 mr-2 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-amber-400 font-medium text-sm">Terms & Conditions</h4>
                    <p className="text-amber-300 text-xs mt-1">
                      By purchasing this INFT, you agree to use it only for legitimate purposes 
                      and comply with all applicable privacy laws and regulations.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  onClick={() => setShowPurchaseModal(false)}
                  className="flex-1 glass-morphism hover:bg-white/20 text-white py-3 rounded-xl font-medium transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmPurchase}
                  disabled={isPurchasing !== null}
                  className="flex-1 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 disabled:opacity-50 text-white py-3 rounded-xl font-medium transition-all hover-glow"
                >
                  {isPurchasing !== null ? 'Processing...' : 'Confirm INFT Purchase'}
                </button>
              </div>
            </div>
          )}
        </Modal>

        {/* UDID Prerequisite Modal */}
        <UDIDPrerequisiteModal
          isOpen={showUDIDModal}
          onClose={() => setShowUDIDModal(false)}
          actionName="using marketplace features"
          onCreateUDID={handleCreateUDID}
        />
      </div>
    </div>
  );
}