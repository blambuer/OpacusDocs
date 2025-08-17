import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, Brain, Shield, Coins, CheckCircle, AlertTriangle, Loader } from 'lucide-react';
import { backendAPI, AgentMetadata } from '../services/backend-api';
import { useOGIntegration } from '../hooks/useOGIntegration';
import { useNotifications } from '../hooks/useNotifications';
import { useWallet } from '../hooks/useWallet';
import UDIDPrerequisiteModal from './UDIDPrerequisiteModal';

// Contract address constant
const OPACUS_CONTRACT_ADDRESS = '0x84a5428e0f78628c732b4044034935b3dadb1bd0';

interface AgentCreationWizardProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (result: any) => void;
}

export default function AgentCreationWizard({ isOpen, onClose, onSuccess }: AgentCreationWizardProps) {
  const { ogClient, isLoading, userStats, createUDID, addUserToken } = useOGIntegration();
  const { showSuccess, showError, showInfo } = useNotifications();
  const { address } = useWallet();
  const [currentStep, setCurrentStep] = useState(1);
  const [files, setFiles] = useState<File[]>([]);
  const [metadata, setMetadata] = useState<AgentMetadata>({
    name: '',
    description: '',
    capabilities: [],
    version: '1.0',
    twinType: 'PersonalAI'
  });
  const [royaltyRate, setRoyaltyRate] = useState(5); // 5% default
  const [isProcessing, setIsProcessing] = useState(false);
  const [jobStatus, setJobStatus] = useState<any>(null);
  const [encryptionProgress, setEncryptionProgress] = useState(0);
  const [showUDIDModal, setShowUDIDModal] = useState(false);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    setFiles(acceptedFiles);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/json': ['.json'],
      'text/plain': ['.txt'],
      'application/octet-stream': ['.bin', '.model']
    },
    maxSize: 10 * 1024 * 1024, // 10MB limit
    multiple: true
  });

  const availableCapabilities = [
    'chat', 'analysis', 'recommendations', 'scheduling', 
    'research', 'writing', 'coding', 'creative', 'support'
  ];

  const handleCapabilityToggle = (capability: string) => {
    setMetadata(prev => ({
      ...prev,
      capabilities: prev.capabilities.includes(capability)
        ? prev.capabilities.filter(c => c !== capability)
        : [...prev.capabilities, capability]
    }));
  };

  const handleNext = () => {
    if (currentStep < 5) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const startEncryption = async () => {
    // Check UDID prerequisite
    if (!userStats?.udidExists) {
      setShowUDIDModal(true);
      return;
    }

    if (!ogClient) {
      showError('Integration Error', '0G client not initialized');
      return;
    }

    setIsProcessing(true);
    setEncryptionProgress(0);
    
    try {
      showInfo('Starting Encryption', 'Preparing agent data for 0G Storage...');
      
      // Simulate encryption progress
      const progressInterval = setInterval(() => {
        setEncryptionProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 300);

      // Create agent via backend API
      const ownerAddress = await ogClient.chainClient.signer.getAddress();
      const createRequest = {
        owner: ownerAddress,
        metadata,
        files,
        ownerPublicKey: `pubkey_${ownerAddress}` // Mock public key
      };

      const result = await backendAPI.createAgent(createRequest);
      
      if (result.status === 'failed') {
        clearInterval(progressInterval);
        setIsProcessing(false);
        
        if (result.error?.includes('UDID required')) {
          setShowUDIDModal(true);
          return;
        }
        
        throw new Error(result.error || 'Agent creation failed');
      }
      
      setJobStatus(result);
      
      clearInterval(progressInterval);
      setEncryptionProgress(100);
      
      showSuccess(
        'Encryption Complete!',
        `Agent data encrypted and uploaded to 0G Storage. URI: ${result.encryptedURI?.slice(0, 20)}...`
      );
      
      setCurrentStep(5); // Move to mint step
    } catch (error) {
      showError('Encryption Failed', error instanceof Error ? error.message : 'Failed to encrypt agent data');
      setIsProcessing(false);
    }
  };

  const handleMint = async () => {
    // Double-check UDID prerequisite
    if (!userStats?.udidExists) {
      setShowUDIDModal(true);
      return;
    }

    if (!ogClient || !jobStatus) {
      showError('Mint Error', 'No encryption job completed');
      return;
    }

    try {
      showInfo('Minting INFT', 'Please confirm the transaction in MetaMask...');
      
      const ownerAddress = await ogClient.chainClient.signer.getAddress();
      
      // Call contract mint function
      const result = await ogClient.chainClient.mintINFT({
        to: ownerAddress,
        encryptedURI: jobStatus.encryptedURI,
        metadataHash: jobStatus.metadataHash,
        royaltyReceiver: ownerAddress,
        royaltyBps: royaltyRate * 100 // Convert percentage to basis points
      });
      
      showSuccess(
        'INFT Minted Successfully!',
        `ERC-7857 INFT created! Token ID: ${result.tokenId} | TX: ${result.txHash.slice(0, 10)}...`
      );
      
      // Add to dashboard tokens
      const dashboardToken = {
        tokenId: result.tokenId,
        name: metadata.name,
        description: metadata.description,
        type: metadata.twinType,
        category: metadata.twinType.toLowerCase(),
        capabilities: metadata.capabilities,
        createdAt: new Date(),
        owner: address,
        metadataHash: result.storageHash,
        encryptedURI: jobStatus.encryptedURI,
        isListed: false,
        verified: true,
        royaltyRate: royaltyRate
      };
      
      addUserToken(dashboardToken);
      
      onSuccess(result);
      onClose();
    } catch (error: any) {
      console.error('INFT minting error:', error);
      
      // Handle user rejection specifically
      if (error.code === 4001 || error.message?.includes('user rejected') || error.message?.includes('User denied')) {
        // User rejected the transaction - this is expected behavior, no need to show error
        console.log('User cancelled the transaction');
        return;
      }
      
      // Handle other errors
      console.error('Failed to mint INFT:', error);
      
      if (error.message?.includes('UDID required')) {
        showError('UDID Required', 'Please create your UDID first before minting INFTs');
        setShowUDIDModal(true);
        return;
      }
      
      showError('Mint Failed', error instanceof Error ? error.message : 'Failed to mint INFT');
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

  if (!isOpen) return null;

  const steps = [
    { number: 1, title: 'Upload Data', icon: Upload },
    { number: 2, title: 'Agent Metadata', icon: Brain },
    { number: 3, title: 'Security Settings', icon: Shield },
    { number: 4, title: 'Encrypt & Upload', icon: Loader },
    { number: 5, title: 'Mint INFT', icon: Coins }
  ];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 transition-opacity bg-black/60 backdrop-blur-sm" onClick={onClose} />

        <div className="inline-block w-full max-w-4xl p-6 my-8 overflow-hidden text-left align-middle transition-all transform glass-morphism border border-white/20 rounded-3xl shadow-2xl relative">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-2xl font-bold gradient-text">Create Opacus Shard</h3>
            <button onClick={onClose} className="text-gray-400 hover:text-white">×</button>
          </div>

          {/* Progress Steps */}
          <div className="flex items-center justify-between mb-8">
            {steps.map((step, index) => (
              <div key={step.number} className="flex items-center">
                <div className={`flex items-center justify-center w-10 h-10 rounded-full border-2 ${
                  currentStep >= step.number
                    ? 'bg-gradient-to-r from-purple-500 to-violet-600 border-purple-500 text-white'
                    : 'border-gray-600 text-gray-400'
                }`}>
                  {currentStep > step.number ? (
                    <CheckCircle className="h-5 w-5" />
                  ) : (
                    <step.icon className="h-5 w-5" />
                  )}
                </div>
                <span className={`ml-2 text-sm ${
                  currentStep >= step.number ? 'text-white' : 'text-gray-400'
                }`}>
                  {step.title}
                </span>
                {index < steps.length - 1 && (
                  <div className={`w-16 h-0.5 mx-4 ${
                    currentStep > step.number ? 'bg-purple-500' : 'bg-gray-600'
                  }`} />
                )}
              </div>
            ))}
          </div>

          {/* Step Content */}
          <div className="min-h-[400px]">
            {/* Step 1: Upload Data */}
            {currentStep === 1 && (
              <div className="space-y-6">
                <div>
                  <h4 className="text-lg font-semibold text-white mb-4">Upload Shard Data</h4>
                  <p className="text-gray-400 mb-6">
                    Upload your AI model files, training data, or configuration files to Opacus Cloud (max 10MB per file)
                  </p>
                </div>

                <div
                  {...getRootProps()}
                  className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
                    isDragActive
                      ? 'border-purple-500 bg-purple-500/10'
                      : 'border-gray-600 hover:border-gray-500 hover:bg-white/5'
                  }`}
                >
                  <input {...getInputProps()} />
                  <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  {isDragActive ? (
                    <p className="text-purple-400">Drop the files here...</p>
                  ) : (
                    <div>
                      <p className="text-white mb-2">Drag & drop files here, or click to select</p>
                      <p className="text-gray-400 text-sm">Supports: .json, .txt, .bin, .model files</p>
                    </div>
                  )}
                </div>

                {files.length > 0 && (
                  <div className="space-y-2">
                    <h5 className="text-white font-medium">Selected Files:</h5>
                    {files.map((file, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                        <span className="text-gray-300">{file.name}</span>
                        <span className="text-gray-400 text-sm">
                          {(file.size / 1024 / 1024).toFixed(2)} MB
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Step 2: Agent Metadata */}
            {currentStep === 2 && (
              <div className="space-y-6">
                <div>
                  <h4 className="text-lg font-semibold text-white mb-4">Opacus Shard Metadata</h4>
                  <p className="text-gray-400 mb-6">
                    Define your Opacus Shard's identity and capabilities
                  </p>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Shard Name *</label>
                    <input
                      type="text"
                      value={metadata.name}
                      onChange={(e) => setMetadata(prev => ({ ...prev, name: e.target.value }))}
                      className="w-full glass-morphism border border-white/20 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                      placeholder="My Opacus Echo"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Echo Type</label>
                    <select
                      value={metadata.twinType}
                      onChange={(e) => setMetadata(prev => ({ ...prev, twinType: e.target.value }))}
                      className="w-full glass-morphism border border-white/20 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                    >
                      <option value="PersonalAI" className="bg-gray-800">Personal Echo</option>
                      <option value="BusinessAI" className="bg-gray-800">Business Echo</option>
                      <option value="CreativeAI" className="bg-gray-800">Creative Echo</option>
                      <option value="AnalyticsAI" className="bg-gray-800">Analytics Echo</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Description</label>
                  <textarea
                    value={metadata.description}
                    onChange={(e) => setMetadata(prev => ({ ...prev, description: e.target.value }))}
                    className="w-full glass-morphism border border-white/20 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 h-24 resize-none"
                    placeholder="Describe your Opacus Echo's purpose and capabilities..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-3">Capabilities</label>
                  <div className="grid grid-cols-3 gap-2">
                    {availableCapabilities.map((capability) => (
                      <button
                        key={capability}
                        onClick={() => handleCapabilityToggle(capability)}
                        className={`p-3 rounded-lg text-sm font-medium transition-all ${
                          metadata.capabilities.includes(capability)
                            ? 'bg-gradient-to-r from-purple-500 to-violet-600 text-white'
                            : 'bg-white/10 text-gray-400 hover:text-white hover:bg-white/20'
                        }`}
                      >
                        {capability}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Security Settings */}
            {currentStep === 3 && (
              <div className="space-y-6">
                <div>
                  <h4 className="text-lg font-semibold text-white mb-4">Opacus Cloud Security & Royalty</h4>
                  <p className="text-gray-400 mb-6">
                    Configure encryption and royalty settings for your Opacus Shard
                  </p>
                </div>

                <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-6">
                  <div className="flex items-start">
                    <Shield className="h-6 w-6 text-green-400 mr-3 flex-shrink-0 mt-1" />
                    <div>
                      <h5 className="text-green-400 font-semibold mb-2">Encryption Settings</h5>
                      <ul className="text-green-300 text-sm space-y-1">
                        <li>• AES-256-GCM encryption for all data</li>
                        <li>• Sealed key management with owner public key</li>
                        <li>• Opacus Cloud distributed storage with cryptographic proofs</li>
                        <li>• Oracle-verified secure transfers</li>
                      </ul>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-3">
                    ERC-2981 Royalty Rate (%)
                  </label>
                  <div className="flex items-center space-x-4">
                    <input
                      type="range"
                      min="0"
                      max="10"
                      step="0.5"
                      value={royaltyRate}
                      onChange={(e) => setRoyaltyRate(parseFloat(e.target.value))}
                      className="flex-1"
                    />
                    <div className="bg-white/10 px-4 py-2 rounded-lg">
                      <span className="text-white font-semibold">{royaltyRate}%</span>
                    </div>
                  </div>
                  <p className="text-gray-400 text-sm mt-2">
                    You'll receive {royaltyRate}% royalty on all future transfers and clones
                  </p>
                </div>

                <div className="bg-purple-500/10 border border-purple-500/30 rounded-xl p-4">
                  <h5 className="text-purple-400 font-medium text-sm mb-2">Opacus Shard Features</h5>
                  <ul className="text-purple-300 text-xs space-y-1">
                    <li>• Oracle-verified secure transfers with metadata re-encryption</li>
                    <li>• Privacy-preserving cloning with automatic royalty distribution</li>
                    <li>• Time-bounded usage authorizations for AI-as-a-Service</li>
                    <li>• Full ownership rights with transferability</li>
                  </ul>
                </div>
              </div>
            )}

            {/* Step 4: Encrypt & Upload */}
            {currentStep === 4 && (
              <div className="space-y-6">
                <div>
                  <h4 className="text-lg font-semibold text-white mb-4">Encrypt & Upload to Opacus Cloud</h4>
                  <p className="text-gray-400 mb-6">
                    Your Shard data will be encrypted and securely stored on Opacus Cloud network
                  </p>
                </div>

                {!isProcessing && !jobStatus && (
                  <div className="text-center">
                    <div className="bg-white/5 rounded-xl p-8 mb-6">
                      <Brain className="h-16 w-16 text-purple-400 mx-auto mb-4" />
                      <h5 className="text-white font-semibold mb-2">Ready to Process</h5>
                      <p className="text-gray-400 text-sm">
                        Click below to start the encryption and Opacus Cloud upload process
                      </p>
                    </div>
                    <button
                      onClick={startEncryption}
                      className="bg-gradient-to-r from-purple-500 to-violet-600 hover:from-purple-600 hover:to-violet-700 text-white px-8 py-3 rounded-xl font-medium transition-all hover-glow"
                    >
                      Upload to Opacus Cloud
                    </button>
                  </div>
                )}

                {isProcessing && (
                  <div className="space-y-4">
                    <div className="bg-white/5 rounded-xl p-6">
                      <div className="flex items-center mb-4">
                        <Loader className="h-5 w-5 text-purple-400 mr-2 animate-spin" />
                        <span className="text-white font-medium">Processing Shard Data...</span>
                      </div>
                      
                      <div className="w-full bg-gray-700 rounded-full h-2 mb-2">
                        <div 
                          className="bg-gradient-to-r from-purple-500 to-violet-600 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${encryptionProgress}%` }}
                        />
                      </div>
                      
                      <div className="text-sm text-gray-400">
                        {encryptionProgress < 30 && 'Compressing data...'}
                        {encryptionProgress >= 30 && encryptionProgress < 60 && 'Encrypting with AES-256-GCM...'}
                        {encryptionProgress >= 60 && encryptionProgress < 90 && 'Uploading to Opacus Cloud...'}
                        {encryptionProgress >= 90 && 'Computing metadata hash...'}
                      </div>
                    </div>
                  </div>
                )}

                {jobStatus && (
                  <div className="space-y-4">
                    <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-6">
                      <div className="flex items-center mb-4">
                        <CheckCircle className="h-6 w-6 text-green-400 mr-3" />
                        <h5 className="text-green-400 font-semibold">Encryption Complete!</h5>
                      </div>
                      
                      <div className="space-y-3 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-400">Encrypted URI:</span>
                          <span className="text-white font-mono">{jobStatus.encryptedURI?.slice(0, 30)}...</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-400">Metadata Hash:</span>
                          <span className="text-white font-mono">{jobStatus.metadataHash?.slice(0, 20)}...</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-400">Storage Hash:</span>
                          <span className="text-white font-mono">{jobStatus.storageHash?.slice(0, 20)}...</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-center">
                      <button
                        onClick={handleNext}
                        className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white px-8 py-3 rounded-xl font-medium transition-all hover-glow"
                      >
                        Proceed to Mint
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Step 5: Mint INFT */}
            {currentStep === 5 && (
              <div className="space-y-6">
                <div>
                  <h4 className="text-lg font-semibold text-white mb-4">Create Opacus Shard</h4>
                  <p className="text-gray-400 mb-6">
                    Create your Opacus Shard on 0G Chain with full ownership rights
                  </p>
                </div>

                <div className="bg-white/5 rounded-xl p-6">
                  <h5 className="text-white font-semibold mb-4">Opacus Shard Summary</h5>
                  <div className="grid md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-400">Name:</span>
                      <span className="text-white ml-2">{metadata.name}</span>
                    </div>
                    <div>
                      <span className="text-gray-400">Type:</span>
                      <span className="text-white ml-2">{metadata.twinType}</span>
                    </div>
                    <div>
                      <span className="text-gray-400">Capabilities:</span>
                      <span className="text-white ml-2">{metadata.capabilities.join(', ')}</span>
                    </div>
                    <div>
                      <span className="text-gray-400">Royalty:</span>
                      <span className="text-white ml-2">{royaltyRate}%</span>
                    </div>
                  </div>
                </div>

                <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4">
                  <div className="flex items-start">
                    <Coins className="h-5 w-5 text-yellow-400 mr-2 flex-shrink-0 mt-0.5" />
                    <div>
                      <h5 className="text-yellow-400 font-medium text-sm">Minting Details</h5>
                      <ul className="text-yellow-300 text-xs mt-1 space-y-1">
                        <li>• Contract: {OPACUS_CONTRACT_ADDRESS.slice(0, 20)}...</li>
                        <li>• Standard: ERC-7857 (Opacus Shard) + ERC-2981 (Royalties)</li>
                        <li>• Network: 0G-Galileo-Testnet</li>
                        <li>• Gas fee will be required for minting transaction</li>
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="text-center">
                  <button
                    onClick={handleMint}
                    disabled={isLoading}
                    className="bg-gradient-to-r from-purple-500 to-violet-600 hover:from-purple-600 hover:to-violet-700 disabled:opacity-50 text-white px-8 py-3 rounded-xl font-medium transition-all hover-glow"
                  >
                    {isLoading ? 'Creating...' : 'Create Opacus Shard'}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Navigation */}
          <div className="flex justify-between mt-8">
            <button
              onClick={handlePrevious}
              disabled={currentStep === 1 || isProcessing}
              className="glass-morphism hover:bg-white/20 disabled:opacity-50 text-white px-6 py-2 rounded-xl font-medium transition-all"
            >
              Previous
            </button>
            
            {currentStep < 4 && (
              <button
                onClick={handleNext}
                disabled={
                  (currentStep === 1 && files.length === 0) ||
                  (currentStep === 2 && (!metadata.name || metadata.capabilities.length === 0))
                }
                className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 disabled:opacity-50 text-white px-6 py-2 rounded-xl font-medium transition-all hover-glow"
              >
                Next
              </button>
            )}
          </div>
        </div>

        {/* UDID Prerequisite Modal */}
        <UDIDPrerequisiteModal
          isOpen={showUDIDModal}
          onClose={() => setShowUDIDModal(false)}
          actionName="creating Opacus Shards"
          onCreateUDID={handleCreateUDID}
        />
      </div>
    </div>
  );
}