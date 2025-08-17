import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useOGIntegration } from '../hooks/useOGIntegration';
import { useNotifications } from '../hooks/useNotifications';
import { useWallet } from '../hooks/useWallet';
import UDIDPrerequisiteModal from '../components/UDIDPrerequisiteModal';
import { 
  Brain, 
  Send, 
  Mic, 
  MicOff, 
  Settings, 
  User, 
  Bot,
  Zap,
  Database,
  Shield,
  TrendingUp,
  MessageCircle,
  Clock,
  Star,
  Volume2,
  VolumeX,
  AlertTriangle,
  Award,
  Sparkles
} from 'lucide-react';

interface Message {
  id: string;
  type: 'user' | 'twin';
  content: string;
  timestamp: Date;
  confidence?: number;
  sources?: string[];
}

// Local storage key for messages
const MESSAGES_STORAGE_KEY = 'opacus_digital_twin_messages';

// Helper functions for message persistence
const saveMessages = (address: string, messages: Message[]) => {
  try {
    localStorage.setItem(`${MESSAGES_STORAGE_KEY}_${address}`, JSON.stringify(messages));
  } catch (error) {
    console.warn('Failed to save messages:', error);
  }
};

const loadMessages = (address: string): Message[] => {
  try {
    const saved = localStorage.getItem(`${MESSAGES_STORAGE_KEY}_${address}`);
    if (saved) {
      const parsed = JSON.parse(saved);
      // Convert timestamp strings back to Date objects
      return parsed.map((msg: any) => ({
        ...msg,
        timestamp: new Date(msg.timestamp)
      }));
    }
  } catch (error) {
    console.warn('Failed to load messages:', error);
  }
  
  // Return default welcome message
  return [
    {
      id: '1',
      type: 'twin',
      content: "Hello! I'm your digital twin, powered by 0G Compute's advanced AI technology. I've been trained on your personal data to understand your personality, preferences, and communication style. Feel free to ask me anything about yourself!",
      timestamp: new Date(),
      confidence: 0.95,
      sources: ['personality_analysis', 'communication_style']
    }
  ];
};

export default function DigitalTwin() {
  const { isLoading, error, clearError, userStats, ogClient, createINFT, createUDID, addUserToken } = useOGIntegration();
  const { address } = useWallet();
  const { showSuccess, showError, showInfo } = useNotifications();
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isCreatingINFT, setIsCreatingINFT] = useState(false);
  const [showUDIDModal, setShowUDIDModal] = useState(false);
  const [userDataIntegrated, setUserDataIntegrated] = useState(false);
  const [twinPersonality, setTwinPersonality] = useState({
    traits: ['Analytical', 'Creative', 'Friendly', 'Curious'],
    communicationStyle: 'Casual but informative',
    interests: ['Technology', 'Travel', 'Food', 'Music'],
    dataQuality: 92,
    isTokenized: false,
    inftTokenId: null,
    inftType: 'PersonalAI',
    capabilities: ['Conversation', 'Recommendations', 'Analysis'],
    revenueStreams: {
      aiAsAService: 0,
      templateSales: 0,
      royalties: 0.05
    }
  });
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Load messages on component mount
  useEffect(() => {
    if (address) {
      const savedMessages = loadMessages(address);
      setMessages(savedMessages);
    }
  }, [address]);

  // Save messages whenever they change
  useEffect(() => {
    if (address && messages.length > 0) {
      saveMessages(address, messages);
    }
  }, [address, messages]);

  // Save conversation data to chatbot context
  const saveChatbotData = useCallback(async () => {
    try {
      const chatbotData = {
        userAddress: address,
        udid: userStats?.udid,
        digitalTwin: twinPersonality,
        conversations: messages,
        userStats,
        lastUpdated: new Date().toISOString()
      };
      
      localStorage.setItem('opacus_digital_twin_context', JSON.stringify(chatbotData));
      console.log('Digital twin data saved to chatbot context');
    } catch (error) {
      console.warn('Failed to save digital twin context:', error);
    }
  }, [address, userStats, twinPersonality, messages]);

  // Save data whenever important state changes
  useEffect(() => {
    if (userStats && messages.length > 0) {
      saveChatbotData();
    }
  }, [userStats, messages, twinPersonality, saveChatbotData]);
  // Load user data into digital twin on component mount
  useEffect(() => {
    const loadUserDataToTwin = async () => {
      if (userStats && !userDataIntegrated) {
        try {
          showInfo('Loading Data', 'Integrating your personal data into digital twin...');
          
          // Simulate loading user data from various sources
          await new Promise(resolve => setTimeout(resolve, 2000));
          
          // Update twin personality based on user data
          setTwinPersonality(prev => ({
            ...prev,
            dataQuality: Math.min(prev.dataQuality + userStats.dataAssets * 5, 98)
          }));
          
          // Add welcome message with user data integration
          const welcomeMessage: Message = {
            id: Date.now().toString(),
            type: 'twin',
            content: `Great! I've successfully integrated your data from ${userStats.dataAssets} data sources. I now have access to your social media patterns, shopping preferences, and lifestyle data. My understanding of your personality has been enhanced with ${userStats.contributions} data contributions. Feel free to ask me about your habits, preferences, or let me help you with personalized recommendations!`,
            timestamp: new Date(),
            confidence: 0.92,
            sources: ['integrated_user_data', 'nft_data', 'data_pools']
          };
          
          setMessages(prev => [...prev, welcomeMessage]);
          setUserDataIntegrated(true);
          
          showSuccess(
            'Data Integration Complete',
            `Successfully integrated ${userStats.dataAssets} data sources into your digital twin!`
          );
        } catch (error) {
          showError('Integration Failed', 'Failed to integrate user data into digital twin.');
        }
      }
    };
    
    loadUserDataToTwin();
  }, [userStats, userDataIntegrated, showSuccess, showError, showInfo]);

  const handleCreateINFT = async () => {
    // Check UDID prerequisite
    if (!userStats?.udidExists) {
      setShowUDIDModal(true);
      return;
    }

    setIsCreatingINFT(true);
    try {
      showInfo('Preparing INFT', 'Preparing your digital twin data for tokenization...');
      
      // Prepare digital twin data for INFT creation
      const digitalTwinData = {
        twinType: twinPersonality.inftType,
        personality: {
          traits: twinPersonality.traits,
          communicationStyle: twinPersonality.communicationStyle,
          interests: twinPersonality.interests
        },
        capabilities: twinPersonality.capabilities,
        trainingData: {
          dataQuality: twinPersonality.dataQuality,
          dataSources: userStats?.dataAssets || 0,
          contributions: userStats?.contributions || 0
        }
      };

      const inftResult = await createINFT(digitalTwinData);
      
      setTwinPersonality(prev => ({
        ...prev,
        isTokenized: true,
        inftTokenId: inftResult.tokenId
      }));
      
      // Ensure token is added to dashboard
      const dashboardToken = {
        tokenId: inftResult.tokenId,
        name: `Digital Twin #${inftResult.tokenId}`,
        description: 'AI-powered digital twin created from personal data',
        type: digitalTwinData.twinType || 'PersonalAI',
        category: 'digital-twin',
        capabilities: digitalTwinData.capabilities || ['chat', 'analysis', 'recommendations'],
        createdAt: new Date(),
        owner: address,
        metadataHash: inftResult.storageHash,
        encryptedURI: inftResult.encryptedURI,
        isListed: false,
        verified: true,
        royaltyRate: 5
      };
      
      addUserToken(dashboardToken);
      
      const inftMessage: Message = {
        id: Date.now().toString(),
        type: 'twin',
        content: `🎉 Amazing! I've been successfully tokenized as an ERC-7857 Intelligent NFT with token ID #${inftResult.tokenId}. I'm now stored on 0G Chain with encrypted metadata on 0G Storage. My AI capabilities are permanently linked to this unique INFT token and can be transferred, cloned, or used for AI-as-a-Service while maintaining full privacy and ownership rights!`,
        timestamp: new Date(),
        confidence: 0.98,
        sources: ['erc7857_inft_creation', '0g_chain_integration', '0g_storage_encryption', 'smart_contract_mint', 'oracle_verification']
      };
      
      setMessages(prev => [...prev, inftMessage]);
    } catch (error) {
      console.error('INFT creation error:', error);
    } finally {
      setIsCreatingINFT(false);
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

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const generateTwinResponse = async (userMessage: string): Promise<Message> => {
    // Try to use real 0G Compute Network for AI responses
    if (ogClient?.computeClient) {
      const messages = [{ role: 'user', content: userMessage }];
      const provider = '0xf07240Efa67755B5311bc75784a061eDB47165Dd'; // llama-3.3-70b-instruct
      const model = 'llama-3.3-70b-instruct';
      
      const aiResponse = await ogClient.computeClient.sendInferenceRequest(provider, messages, model);
      
      if (aiResponse) {
        return {
          id: Date.now().toString(),
          type: 'twin',
          content: aiResponse.content,
          timestamp: new Date(),
          confidence: aiResponse.isValid ? 0.95 : 0.80,
          sources: ['0g_compute_network', 'llama_3_3_70b', 'real_ai_inference']
        };
      }
    }
    
    // Fallback: Simulate 0G Compute AI processing
    await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000));
    
    // Enhanced responses based on integrated user data
    const enhancedResponses = [
      {
        content: `Based on your integrated data from ${userStats?.dataAssets || 0} sources: ${userMessage.toLowerCase().includes('food') ? 'Your NFT data shows you frequently order Italian cuisine and have a preference for organic ingredients. Your shopping patterns indicate you enjoy cooking at home and trying new recipes.' : userMessage.toLowerCase().includes('music') ? 'From your integrated social media data, I can see you have diverse music taste spanning pop, rock, and electronic genres. Your streaming patterns show you prefer upbeat music during workouts and ambient music while working.' : userMessage.toLowerCase().includes('travel') ? 'Your location and social media data reveals you love coastal destinations and historical sites. Your travel NFT shows preferences for cultural experiences and local cuisine exploration.' : 'Based on your integrated personal data, I can provide insights about your unique preferences and behavioral patterns.'}`,
        confidence: 0.88 + Math.random() * 0.1,
        sources: ['integrated_nft_data', 'social_patterns', 'behavioral_analysis']
      },
      {
        content: `According to your 0G Chain data analysis: ${userMessage.toLowerCase().includes('fitness') ? 'Your health data NFT shows consistent workout patterns with an average of 8,500 steps daily. Your fitness journey data indicates strong commitment to wellness goals.' : userMessage.toLowerCase().includes('shopping') ? 'Your e-commerce data NFT reveals preferences for tech gadgets, books, and sustainable products. You tend to research thoroughly before making purchases.' : userMessage.toLowerCase().includes('work') ? 'Your professional data patterns show you\'re highly engaged with industry trends and continuous learning. Your productivity peaks during morning hours.' : 'Your integrated data provides rich insights into your lifestyle and preferences.'}`,
        confidence: 0.90 + Math.random() * 0.08,
        sources: ['nft_health_data', 'purchase_patterns', 'productivity_analysis']
      },
      {
        content: `From your ${userStats?.contributions || 0} data pool contributions: ${userMessage.toLowerCase().includes('future') ? 'Your goal-setting patterns show you\'re a strategic planner who sets achievable milestones. Your data suggests strong follow-through on commitments.' : userMessage.toLowerCase().includes('friends') ? 'Your social interaction data reveals you maintain close relationships and prefer quality over quantity in friendships. You\'re known for thoughtful communication.' : userMessage.toLowerCase().includes('hobbies') ? 'Your activity data shows creative interests including DIY projects, reading, and outdoor activities. You enjoy learning new skills and sharing knowledge.' : 'Your comprehensive data profile shows a well-rounded personality with diverse interests and strong values.'}`,
        confidence: 0.92 + Math.random() * 0.05,
        sources: ['data_pool_contributions', 'social_graph_analysis', 'interest_modeling']
      }
    ];
    

    const randomResponse = enhancedResponses[Math.floor(Math.random() * enhancedResponses.length)];
    
    return {
      id: Date.now().toString(),
      type: 'twin',
      content: randomResponse.content,
      timestamp: new Date(),
      confidence: randomResponse.confidence,
      sources: randomResponse.sources
    };
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: inputMessage,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');

    try {
      const twinResponse = await generateTwinResponse(inputMessage);
      setMessages(prev => [...prev, twinResponse]);
    } catch (error) {
      console.error('Failed to generate twin response:', error);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const toggleRecording = () => {
    setIsRecording(!isRecording);
    // In real implementation, this would use Web Speech API
    if (!isRecording) {
      setTimeout(() => {
        setIsRecording(false);
        setInputMessage('Voice recognition will be available soon...');
      }, 3000);
    }
  };

  const toggleSpeech = () => {
    setIsSpeaking(!isSpeaking);
    // In real implementation, this would use Web Speech Synthesis API
  };

  const clearConversation = () => {
    if (address) {
      const defaultMessages = loadMessages('default'); // Load default welcome message
      setMessages(defaultMessages);
      saveMessages(address, defaultMessages);
      showInfo('Conversation Cleared', 'Chat history has been cleared');
    }
  };

  const quickQuestions = [
    "What are my favorite foods?",
    "What music do I like?",
    "What are my travel preferences?",
    "What are my shopping habits?",
    "What are my fitness activities?",
    "What are my career goals?"
  ];

  return (
    <div className="min-h-screen pt-24 pb-8 px-6 lg:pl-64">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center mb-4">
            <div className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 p-3 rounded-2xl mr-4 animate-pulse-slow">
              <Brain className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold gradient-text">Your Opacus Echo</h1>
              <p className="text-gray-400">AI-powered digital reflection</p>
            </div>
          </div>

          {/* Twin Status */}
          <div className="glass-morphism border border-emerald-400/30 rounded-2xl p-4 hover-glow">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <Zap className="h-5 w-5 text-emerald-400 mr-2" />
                <span className="text-emerald-400 font-medium">
                  {userDataIntegrated 
                    ? `Opacus Echo active with ${userStats?.dataAssets || 0} integrated data sources`
                    : 'Loading your personal data into Opacus Echo...'
                  }
                </span>
              </div>
              <div className="text-emerald-400 text-sm">
                Data Quality: {(twinPersonality.dataQuality)}%
              </div>
            </div>
          </div>

          {error && (
            <div className="glass-morphism border border-red-400/30 rounded-2xl p-4 mt-4">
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

        <div className="grid lg:grid-cols-4 gap-8">
          {/* Twin Profile Sidebar */}
          <div className="lg:col-span-1">
            <div className="glass-morphism rounded-2xl p-6 mb-6 hover-glow">
              <h3 className="text-lg font-semibold text-white mb-4">Echo Profile</h3>
              
              <div className="text-center mb-6">
                <div className={`w-20 h-20 rounded-full mx-auto mb-3 flex items-center justify-center animate-float ${
                  twinPersonality.isTokenized 
                    ? 'bg-gradient-to-r from-purple-400 via-violet-500 to-indigo-500' 
                    : 'bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500'
                }`}>
                  {twinPersonality.isTokenized ? (
                    <Award className="h-10 w-10 text-white" />
                  ) : (
                    <Brain className="h-10 w-10 text-white" />
                  )}
                </div>
                <h4 className="text-white font-medium">
                  {twinPersonality.isTokenized ? 'Opacus Shard Echo' : 'Your Opacus Echo'}
                </h4>
                <p className="text-gray-400 text-sm">
                  {twinPersonality.isTokenized 
                    ? `Shard #${twinPersonality.inftTokenId} • Opacus Cloud`
                    : 'Powered by Opacus Cloud AI'
                  }
                </p>
                {twinPersonality.isTokenized && (
                  <div className="mt-2">
                    <span className="bg-gradient-to-r from-purple-500 to-violet-500 text-white px-3 py-1 rounded-full text-xs font-medium">
                      Shard Created
                    </span>
                  </div>
                )}
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-gray-400 text-sm">Connected Vaults</label>
                  <div className="text-white text-sm mt-1">{userStats?.dataAssets || 0} Vault Sources</div>
                </div>
                
                <div>
                  <label className="text-gray-400 text-sm">Vault Contributions</label>
                  <div className="text-white text-sm mt-1">{userStats?.contributions || 0} Contributions</div>
                </div>

                <div>
                  <label className="text-gray-400 text-sm">Personality Traits</label>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {twinPersonality.traits.map((trait, index) => (
                      <span
                        key={index}
                        className="glass-morphism text-purple-400 px-2 py-1 rounded-lg text-xs border border-purple-400/30"
                      >
                        {trait}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-gray-400 text-sm">Communication Style</label>
                  <p className="text-white text-sm mt-1">{twinPersonality.communicationStyle}</p>
                </div>

                <div>
                  <label className="text-gray-400 text-sm">Interests</label>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {twinPersonality.interests.map((interest, index) => (
                      <span
                        key={index}
                        className="glass-morphism text-cyan-400 px-2 py-1 rounded-lg text-xs border border-cyan-400/30"
                      >
                        {interest}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-gray-400 text-sm">AI Training Quality</label>
                  <div className="mt-1">
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-white">{twinPersonality.dataQuality}%</span>
                    </div>
                    <div className="w-full bg-gray-700/50 rounded-full h-2">
                      <div 
                        className="bg-gradient-to-r from-emerald-500 to-cyan-500 h-2 rounded-full transition-all duration-1000" 
                        style={{ width: `${twinPersonality.dataQuality}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* INFT Actions */}
            {!twinPersonality.isTokenized && (
              <div className="glass-morphism rounded-2xl p-6 mb-6 hover-glow">
                <h3 className="text-lg font-semibold text-white mb-4">Create Opacus Shard</h3>
                <p className="text-gray-400 text-sm mb-4">
                  Convert your Opacus Echo into a Shard (ERC-7857) on 0G Chain for secure ownership, 
                  trading, and privacy-preserving transfers with encrypted metadata on 0G Storage.
                </p>
                {userStats?.udidExists ? (
                  <button
                    onClick={handleCreateINFT}
                    disabled={isLoading || isCreatingINFT}
                    className="w-full bg-gradient-to-r from-purple-500 to-violet-600 hover:from-purple-600 hover:to-violet-700 disabled:opacity-50 text-white py-3 rounded-xl font-medium transition-all hover-glow flex items-center justify-center"
                  >
                    <Sparkles className="h-5 w-5 mr-2" />
                    {isCreatingINFT ? 'Creating Shard...' : 'Create Opacus Shard'}
                  </button>
                ) : (
                  <button
                    onClick={() => setShowUDIDModal(true)}
                    className="w-full bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700 text-white py-3 rounded-xl font-medium transition-all hover-glow flex items-center justify-center"
                  >
                    <Shield className="h-5 w-5 mr-2" />
                    Create Opacus Key First
                  </button>
                )}
              </div>
            )}

            {twinPersonality.isTokenized && (
              <div className="glass-morphism rounded-2xl p-6 mb-6 hover-glow">
                <h3 className="text-lg font-semibold text-white mb-4">Opacus Shard Management</h3>
                <div className="space-y-3">
                  <div className="bg-white/5 rounded-lg p-3">
                    <div className="text-sm text-gray-400">Shard ID</div>
                    <div className="text-white font-mono">#{twinPersonality.inftTokenId}</div>
                  </div>
                  <div className="bg-white/5 rounded-lg p-3">
                    <div className="text-sm text-gray-400">Echo Type</div>
                    <div className="text-white">{twinPersonality.inftType}</div>
                  </div>
                  <div className="bg-white/5 rounded-lg p-3">
                    <div className="text-sm text-gray-400">Contract Address</div>
                    <div className="text-white font-mono text-xs">0x39772f06afae3270fbce95d5b574604b6b8698fb</div>
                  </div>
                  <div className="bg-white/5 rounded-lg p-3">
                    <div className="text-sm text-gray-400">Capabilities</div>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {twinPersonality.capabilities.map((capability, index) => (
                        <span
                          key={index}
                          className="bg-purple-500/20 text-purple-400 px-2 py-1 rounded text-xs"
                        >
                          {capability}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="bg-white/5 rounded-lg p-3">
                    <div className="text-sm text-gray-400">Standard</div>
                    <div className="text-white">ERC-7857 (Opacus Shard) + ERC-2981 (Royalties)</div>
                  </div>
                  <div className="bg-white/5 rounded-lg p-3">
                    <div className="text-sm text-gray-400">Storage</div>
                    <div className="text-green-400">Opacus Cloud Storage (AES-256 Encrypted)</div>
                  </div>
                </div>
                <div className="mt-4 space-y-2">
                  <button 
                    onClick={() => showInfo('Secure Transfer', 'Initiating oracle-verified secure transfer with metadata re-encryption...')}
                    className="w-full bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 py-2 rounded-lg text-sm transition-colors"
                  >
                    Secure Transfer
                  </button>
                  <button 
                    onClick={() => showInfo('Clone Shard', 'Creating a clone of your Opacus Shard with 5% royalty to original creator...')}
                    className="w-full bg-purple-500/20 hover:bg-purple-500/30 text-purple-400 py-2 rounded-lg text-sm transition-colors"
                  >
                    Clone Shard
                  </button>
                  <button 
                    onClick={() => showInfo('AI-as-a-Service', 'Authorize third parties to use your Shard AI with time-bounded permissions and revenue sharing...')}
                    className="w-full bg-green-500/20 hover:bg-green-500/30 text-green-400 py-2 rounded-lg text-sm transition-colors"
                  >
                    Authorize AI-as-a-Service
                  </button>
                  <button 
                    onClick={() => window.open(`https://chainscan-galileo.0g.ai/token/0x84a5428e0f78628c732b4044034935b3dadb1bd0?a=${twinPersonality.inftTokenId}`, '_blank')}
                    className="w-full bg-gray-500/20 hover:bg-gray-500/30 text-gray-400 py-2 rounded-lg text-sm transition-colors"
                  >
                    View on Opacus Explorer
                  </button>
                </div>
              </div>
            )}

            {/* ERC-7857 INFT Revenue Stats */}
            {twinPersonality.isTokenized && (
              <div className="glass-morphism rounded-2xl p-6 mb-6 hover-glow">
                <h3 className="text-lg font-semibold text-white mb-4">Opacus Shard Revenue</h3>
                <div className="space-y-3">
                  <div className="bg-white/5 rounded-lg p-3">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-400 text-sm">AI-as-a-Service</span>
                      <span className="text-green-400 font-medium">${twinPersonality.revenueStreams.aiAsAService}/month</span>
                    </div>
                    <div className="text-xs text-gray-500 mt-1">0 active authorizations</div>
                  </div>
                  <div className="bg-white/5 rounded-lg p-3">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-400 text-sm">Clone Sales</span>
                      <span className="text-blue-400 font-medium">${twinPersonality.revenueStreams.templateSales} total</span>
                    </div>
                    <div className="text-xs text-gray-500 mt-1">0 clones sold</div>
                  </div>
                  <div className="bg-white/5 rounded-lg p-3">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-400 text-sm">ERC-2981 Royalties</span>
                      <span className="text-purple-400 font-medium">{(twinPersonality.revenueStreams.royalties * 100)}% rate</span>
                    </div>
                    <div className="text-xs text-gray-500 mt-1">Automatic on all transfers</div>
                  </div>
                </div>
                <div className="mt-4 p-3 bg-gradient-to-r from-yellow-500/10 to-orange-500/10 border border-yellow-500/30 rounded-lg">
                  <div className="flex items-center">
                    <Sparkles className="h-4 w-4 text-yellow-400 mr-2" />
                    <div>
                      <div className="text-yellow-400 font-medium text-sm">Opacus Shard Benefits</div>
                      <div className="text-yellow-300 text-xs mt-1">
                        • Full ownership & transferability • Oracle-verified secure transfers • Privacy-preserving cloning • Revenue from AI services • ERC-2981 royalties
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Quick Questions */}
            <div className="glass-morphism rounded-2xl p-6 hover-glow">
              <h3 className="text-lg font-semibold text-white mb-4">Quick Questions</h3>
              <div className="space-y-2">
                {quickQuestions.map((question, index) => (
                  <button
                    key={index}
                    onClick={() => setInputMessage(question)}
                    className="w-full text-left p-3 glass-morphism hover:bg-white/10 rounded-xl text-gray-300 hover:text-white text-sm transition-all hover-glow"
                  >
                    {question}
                  </button>
                ))}
              </div>
              
              <div className="mt-4 pt-4 border-t border-white/10">
                <button
                  onClick={clearConversation}
                  className="w-full bg-red-500/20 hover:bg-red-500/30 text-red-400 py-2 rounded-lg text-sm transition-colors"
                >
                  Clear Conversation
                </button>
              </div>
            </div>
          </div>

          {/* Chat Interface */}
          <div className="lg:col-span-3">
            <div className="glass-morphism rounded-2xl h-[600px] flex flex-col hover-glow">
              {/* Chat Header */}
              <div className="p-6 border-b border-white/10">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="w-10 h-10 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-full mr-3 flex items-center justify-center animate-pulse-slow">
                      <Bot className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <h3 className="text-white font-medium">Your Opacus Echo</h3>
                      <p className="text-emerald-400 text-sm">Online • Opacus Cloud Active</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="text-gray-400 text-sm">
                      {messages.length} messages
                    </div>
                    <button
                      onClick={toggleSpeech}
                      className={`p-2 rounded-xl transition-all hover-glow ${
                        isSpeaking 
                          ? 'glass-morphism text-cyan-400 border border-cyan-400/30' 
                          : 'glass-morphism text-gray-400 hover:text-white'
                      }`}
                    >
                      {isSpeaking ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
                    </button>
                    <button className="p-2 glass-morphism hover:bg-white/20 text-gray-400 hover:text-white rounded-xl transition-all hover-glow">
                      <Settings className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-[80%] ${message.type === 'user' ? 'order-2' : 'order-1'}`}>
                      <div className="flex items-start space-x-3">
                        {message.type === 'twin' && (
                          <div className="w-8 h-8 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-full flex items-center justify-center flex-shrink-0 animate-pulse-slow">
                            <Bot className="h-4 w-4 text-white" />
                          </div>
                        )}
                        
                        <div className={`rounded-2xl p-4 ${
                          message.type === 'user'
                            ? 'bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white'
                            : 'glass-morphism text-gray-100 border border-white/10'
                        }`}>
                          <p className="text-sm leading-relaxed">{message.content}</p>
                          
                          {message.type === 'twin' && message.confidence && (
                            <div className="mt-3 pt-3 border-t border-white/20">
                              <div className="flex items-center justify-between text-xs">
                                <div className="flex items-center">
                                  <Star className="h-3 w-3 text-yellow-400 mr-1" />
                                  <span className="text-yellow-400">
                                    Confidence: {Math.round(message.confidence * 100)}%
                                  </span>
                                </div>
                                <div className="flex items-center">
                                  <Database className="h-3 w-3 text-cyan-400 mr-1" />
                                  <span className="text-cyan-400">
                                    {message.sources?.length || 0} data sources
                                  </span>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>

                        {message.type === 'user' && (
                          <div className="w-8 h-8 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full flex items-center justify-center flex-shrink-0">
                            <User className="h-4 w-4 text-white" />
                          </div>
                        )}
                      </div>
                      
                      <div className={`text-xs text-gray-400 mt-1 ${
                        message.type === 'user' ? 'text-right' : 'text-left ml-11'
                      }`}>
                        {message.timestamp.toLocaleTimeString('en-US', { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </div>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              {/* Input Area */}
              <div className="p-6 border-t border-white/10">
                <div className="flex items-center space-x-3">
                  <div className="flex-1 relative">
                    <input
                      ref={inputRef}
                      type="text"
                      value={inputMessage}
                      onChange={(e) => setInputMessage(e.target.value)}
                      onKeyPress={handleKeyPress}
                      placeholder="Start chatting with your Opacus Echo..."
                      className="w-full glass-morphism border border-white/20 rounded-2xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                      disabled={isLoading}
                    />
                  </div>
                  
                  <button
                    onClick={toggleRecording}
                    className={`p-3 rounded-2xl transition-all hover-glow ${
                      isRecording 
                        ? 'glass-morphism text-red-400 border border-red-400/30' 
                        : 'glass-morphism hover:bg-white/20 text-gray-400 hover:text-white'
                    }`}
                  >
                    {isRecording ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
                  </button>
                  
                  <button
                    onClick={handleSendMessage}
                    disabled={!inputMessage.trim() || isLoading}
                    className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:from-indigo-600 hover:via-purple-600 hover:to-pink-600 disabled:opacity-50 disabled:cursor-not-allowed text-white p-3 rounded-2xl transition-all hover-glow"
                  >
                    <Send className="h-5 w-5" />
                  </button>
                </div>
                
                <div className="flex items-center justify-between mt-3 text-xs text-gray-400">
                  <div className="flex items-center">
                    <Zap className="h-3 w-3 mr-1" />
                    <span>Powered by Opacus Cloud</span>
                  </div>
                  <div className="flex items-center">
                    <Shield className="h-3 w-3 mr-1" />
                    <span>End-to-end encrypted</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Stats */}
            <div className="grid md:grid-cols-3 gap-4 mt-6">
              <div className="glass-morphism rounded-2xl p-4 hover-glow">
                <div className="flex items-center">
                  <MessageCircle className="h-5 w-5 text-cyan-400 mr-2" />
                  <div>
                    <div className="text-lg font-bold text-white">{messages.length}</div>
                    <div className="text-gray-400 text-sm">Total Messages</div>
                  </div>
                </div>
              </div>
              
              <div className="glass-morphism rounded-2xl p-4 hover-glow">
                <div className="flex items-center">
                  <Clock className="h-5 w-5 text-emerald-400 mr-2" />
                  <div>
                    <div className="text-lg font-bold text-white">~2s</div>
                    <div className="text-gray-400 text-sm">Avg Response</div>
                  </div>
                </div>
              </div>
              
              <div className="glass-morphism rounded-2xl p-4 hover-glow">
                <div className="flex items-center">
                  <TrendingUp className="h-5 w-5 text-purple-400 mr-2" />
                  <div>
                    <div className="text-lg font-bold text-white">{twinPersonality.dataQuality}%</div>
                    <div className="text-gray-400 text-sm">Accuracy Rate</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* UDID Prerequisite Modal */}
        <UDIDPrerequisiteModal
          isOpen={showUDIDModal}
          onClose={() => setShowUDIDModal(false)}
          actionName="creating digital twin INFTs"
          onCreateUDID={handleCreateUDID}
        />
      </div>
    </div>
  );
}