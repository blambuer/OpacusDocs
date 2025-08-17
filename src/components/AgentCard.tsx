import React from 'react';
import { Eye, Star, Clock, Award, Brain, Shield, Coins, Users } from 'lucide-react';

interface AgentCardProps {
  tokenId: number;
  name: string;
  description: string;
  price: string;
  seller: string;
  sellerRating: number;
  category: string;
  capabilities: string[];
  views: number;
  purchases: number;
  lastUpdated: string;
  verified: boolean;
  aiOptimized: boolean;
  trending: boolean;
  isINFT?: boolean;
  inftTokenId?: string;
  onPurchase: () => void;
  onView: () => void;
}

export default function AgentCard({
  tokenId,
  name,
  description,
  price,
  seller,
  sellerRating,
  category,
  capabilities,
  views,
  purchases,
  lastUpdated,
  verified,
  aiOptimized,
  trending,
  isINFT = true,
  inftTokenId,
  onPurchase,
  onView
}: AgentCardProps) {
  return (
    <div className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-all transform hover:scale-105 group">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-2">
          {trending && (
            <div className="bg-orange-500/20 text-orange-400 px-2 py-1 rounded-full text-xs font-medium">
              Trending
            </div>
          )}
          {isINFT && (
            <div className="bg-yellow-500/20 text-yellow-400 px-2 py-1 rounded-full text-xs font-medium flex items-center">
              <Award className="h-3 w-3 mr-1" />
              Opacus Shard
            </div>
          )}
          {verified && (
            <div className="bg-green-500/20 text-green-400 px-2 py-1 rounded-full text-xs font-medium flex items-center">
              <Shield className="h-3 w-3 mr-1" />
              Verified
            </div>
          )}
          {aiOptimized && (
            <div className="bg-purple-500/20 text-purple-400 px-2 py-1 rounded-full text-xs font-medium flex items-center">
              <Brain className="h-3 w-3 mr-1" />
              AI Optimized
            </div>
          )}
        </div>
        <div className="text-right">
          <div className="text-lg font-bold text-green-400">{price} OG</div>
          <div className="text-xs text-gray-400">
            {isINFT ? 'Purchase' : 'Rent/month'}
          </div>
        </div>
      </div>

      {/* Title and Description */}
      <h3 className="text-lg font-semibold text-white mb-2 line-clamp-2">{name}</h3>
      <p className="text-gray-400 text-sm mb-4 line-clamp-3">{description}</p>

      {/* INFT Token ID */}
      {isINFT && inftTokenId && (
        <div className="mb-4 p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
          <div className="flex items-center justify-between text-sm">
            <span className="text-yellow-400 font-medium">Shard ID</span>
            <span className="text-yellow-300 font-mono">#{inftTokenId}</span>
          </div>
          <div className="text-xs text-yellow-400 mt-1">Opacus Shard</div>
        </div>
      )}

      {/* Capabilities */}
      <div className="flex flex-wrap gap-1 mb-4">
        {capabilities.slice(0, 3).map((capability, index) => (
          <span
            key={index}
            className={`px-2 py-1 rounded text-xs ${
              isINFT 
                ? 'bg-yellow-500/20 text-yellow-400'
                : 'bg-blue-500/20 text-blue-400'
            }`}
          >
            {capability}
          </span>
        ))}
        {capabilities.length > 3 && (
          <span className="text-gray-400 text-xs px-2 py-1">+{capabilities.length - 3}</span>
        )}
      </div>

      {/* Seller Info */}
      <div className="flex items-center justify-between mb-4 text-sm">
        <div className="flex items-center">
          <div className="w-6 h-6 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full mr-2"></div>
          <span className="text-gray-300">{seller}</span>
        </div>
        <div className="flex items-center">
          <Star className="h-4 w-4 text-yellow-400 mr-1" />
          <span className="text-yellow-400">{sellerRating}</span>
        </div>
      </div>

      {/* Stats */}
      <div className="flex justify-between text-xs text-gray-400 mb-4">
        <div className="flex items-center">
          <Eye className="h-3 w-3 mr-1" />
          {views} views
        </div>
        <div className="flex items-center">
          <Users className="h-3 w-3 mr-1" />
          {purchases} {isINFT ? 'transfers' : 'sold'}
        </div>
        <div className="flex items-center">
          <Clock className="h-3 w-3 mr-1" />
          {lastUpdated}
        </div>
      </div>

      {/* Actions */}
      <div className="flex space-x-2">
        <button 
          onClick={onPurchase}
          className={`flex-1 text-white py-2 px-3 rounded-lg text-sm font-medium transition-all hover-glow ${
            isINFT
              ? 'bg-gradient-to-r from-purple-500 to-violet-600 hover:from-purple-600 hover:to-violet-700'
              : 'bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700'
          }`}
        >
          {isINFT ? 'Buy Shard' : 'Rent Access'}
        </button>
        <button 
          onClick={onView}
          className="bg-white/10 hover:bg-white/20 text-white p-2 rounded-lg transition-colors hover-glow"
        >
          <Eye className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}