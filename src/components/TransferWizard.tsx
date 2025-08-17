import React, { useState } from 'react';
import { ArrowRight, Shield, Key, CheckCircle, AlertTriangle, Clock } from 'lucide-react';
import { backendAPI } from '../services/backend-api';
import { useOGIntegration } from '../hooks/useOGIntegration';
import { useNotifications } from '../hooks/useNotifications';

interface TransferWizardProps {
  isOpen: boolean;
  onClose: () => void;
  tokenId: number;
  currentOwner: string;
}

export default function TransferWizard({ isOpen, onClose, tokenId, currentOwner }: TransferWizardProps) {
  const { ogClient } = useOGIntegration();
  const { showSuccess, showError, showInfo } = useNotifications();
  const [currentStep, setCurrentStep] = useState(1);
  const [recipientAddress, setRecipientAddress] = useState('');
  const [recipientPublicKey, setRecipientPublicKey] = useState('');
  const [oracleResult, setOracleResult] = useState<any>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handlePrepareTransfer = async () => {
    if (!recipientAddress || !recipientPublicKey) {
      showError('Validation Error', 'Please fill in all required fields');
      return;
    }

    setIsProcessing(true);
    
    try {
      showInfo('Preparing Transfer', 'Requesting oracle re-encryption...');
      
      const result = await backendAPI.prepareTransfer({
        tokenId,
        from: currentOwner,
        to: recipientAddress,
        toPublicKey: recipientPublicKey
      });
      
      setOracleResult(result);
      setCurrentStep(2);
      
      showSuccess(
        'Oracle Processing Complete',
        'Metadata re-encrypted for secure transfer'
      );
    } catch (error) {
      showError('Transfer Preparation Failed', error instanceof Error ? error.message : 'Failed to prepare transfer');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleExecuteTransfer = async () => {
    if (!ogClient || !oracleResult) {
      showError('Transfer Error', 'Oracle result not available');
      return;
    }

    setIsProcessing(true);
    
    try {
      showInfo('Executing Transfer', 'Please confirm the transaction in MetaMask...');
      
      const result = await ogClient.chainClient.secureTransfer(
        currentOwner,
        recipientAddress,
        tokenId,
        oracleResult.sealedKey,
        oracleResult.proof
      );
      
      showSuccess(
        'Transfer Complete!',
        `INFT transferred successfully! TX: ${result.slice(0, 10)}...`
      );
      
      onClose();
    } catch (error) {
      showError('Transfer Failed', error instanceof Error ? error.message : 'Failed to execute transfer');
    } finally {
      setIsProcessing(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 transition-opacity bg-black/60 backdrop-blur-sm" onClick={onClose} />

        <div className="inline-block w-full max-w-2xl p-6 my-8 overflow-hidden text-left align-middle transition-all transform glass-morphism border border-white/20 rounded-3xl shadow-2xl relative">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold gradient-text">Opacus Shard Transfer</h3>
            <button onClick={onClose} className="text-gray-400 hover:text-white">×</button>
          </div>

          {/* Progress */}
          <div className="flex items-center justify-center mb-8">
            <div className={`flex items-center justify-center w-8 h-8 rounded-full ${
              currentStep >= 1 ? 'bg-purple-500 text-white' : 'bg-gray-600 text-gray-400'
            }`}>
              1
            </div>
            <div className={`w-16 h-0.5 ${currentStep >= 2 ? 'bg-purple-500' : 'bg-gray-600'}`} />
            <div className={`flex items-center justify-center w-8 h-8 rounded-full ${
              currentStep >= 2 ? 'bg-purple-500 text-white' : 'bg-gray-600 text-gray-400'
            }`}>
              2
            </div>
          </div>

          {/* Step 1: Prepare Transfer */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <div>
                <h4 className="text-lg font-semibold text-white mb-4">Transfer Details</h4>
                <p className="text-gray-400 mb-6">
                  Enter recipient details for Opacus Cloud secure transfer
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Recipient Address *
                </label>
                <input
                  type="text"
                  value={recipientAddress}
                  onChange={(e) => setRecipientAddress(e.target.value)}
                  className="w-full glass-morphism border border-white/20 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="0x..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Recipient Public Key *
                </label>
                <textarea
                  value={recipientPublicKey}
                  onChange={(e) => setRecipientPublicKey(e.target.value)}
                  className="w-full glass-morphism border border-white/20 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 h-24 resize-none"
                  placeholder="-----BEGIN PUBLIC KEY-----..."
                />
              </div>

              <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4">
                <div className="flex items-start">
                  <Shield className="h-5 w-5 text-blue-400 mr-2 flex-shrink-0 mt-0.5" />
                  <div>
                    <h5 className="text-blue-400 font-medium text-sm">Opacus Cloud Transfer Process</h5>
                    <p className="text-blue-300 text-xs mt-1">
                      Oracle will re-encrypt metadata for the new owner while maintaining privacy and security
                    </p>
                  </div>
                </div>
              </div>

              <div className="text-center">
                <button
                  onClick={handlePrepareTransfer}
                  disabled={isProcessing || !recipientAddress || !recipientPublicKey}
                  className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 disabled:opacity-50 text-white px-8 py-3 rounded-xl font-medium transition-all hover-glow"
                >
                  {isProcessing ? 'Preparing...' : 'Prepare Transfer'}
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Execute Transfer */}
          {currentStep === 2 && oracleResult && (
            <div className="space-y-6">
              <div>
                <h4 className="text-lg font-semibold text-white mb-4">Execute Transfer</h4>
                <p className="text-gray-400 mb-6">
                  Opacus Cloud has prepared the secure transfer. Review and execute on 0G Chain.
                </p>
              </div>

              <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-6">
                <h5 className="text-green-400 font-semibold mb-4">Opacus Cloud Verification Complete</h5>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Oracle Request ID:</span>
                    <span className="text-white font-mono">{oracleResult.oracleRequestId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">New Metadata Hash:</span>
                    <span className="text-white font-mono">{oracleResult.newHash?.slice(0, 20)}...</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">New Encrypted URI:</span>
                    <span className="text-white font-mono">{oracleResult.newURI?.slice(0, 30)}...</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Proof Status:</span>
                    <span className="text-green-400">Verified ✓</span>
                  </div>
                </div>
              </div>

              <div className="bg-purple-500/10 border border-purple-500/30 rounded-xl p-4">
                <div className="flex items-start">
                  <Key className="h-5 w-5 text-purple-400 mr-2 flex-shrink-0 mt-0.5" />
                  <div>
                    <h5 className="text-purple-400 font-medium text-sm">Sealed Key Management</h5>
                    <p className="text-purple-300 text-xs mt-1">
                      New sealed key has been generated for the recipient. Only they can decrypt the metadata.
                    </p>
                  </div>
                </div>
              </div>

              <div className="text-center">
                <button
                  onClick={handleExecuteTransfer}
                  disabled={isProcessing}
                  className="bg-gradient-to-r from-purple-500 to-violet-600 hover:from-purple-600 hover:to-violet-700 disabled:opacity-50 text-white px-8 py-3 rounded-xl font-medium transition-all hover-glow"
                >
                  {isProcessing ? 'Executing...' : 'Execute Transfer on Opacus Cloud'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}