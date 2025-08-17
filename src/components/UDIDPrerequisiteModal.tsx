import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, AlertTriangle, ArrowRight, CheckCircle } from 'lucide-react';

interface UDIDPrerequisiteModalProps {
  isOpen: boolean;
  onClose: () => void;
  actionName: string;
  onCreateUDID?: () => void;
}

export default function UDIDPrerequisiteModal({ 
  isOpen, 
  onClose, 
  actionName, 
  onCreateUDID 
}: UDIDPrerequisiteModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 transition-opacity bg-black/60 backdrop-blur-sm" onClick={onClose} />

        <div className="inline-block w-full max-w-md p-6 my-8 overflow-hidden text-left align-middle transition-all transform glass-morphism border border-white/20 rounded-3xl shadow-2xl relative">
          {/* Header */}
          <div className="flex items-center mb-6">
            <div className="bg-gradient-to-r from-amber-500 to-orange-600 p-3 rounded-xl mr-4">
              <AlertTriangle className="h-6 w-6 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">Opacus Key Required</h3>
              <p className="text-gray-400 text-sm">Create your identity first</p>
            </div>
          </div>

          {/* Content */}
          <div className="space-y-6">
            <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4">
              <p className="text-amber-300 text-sm">
                You need to create your Opacus Key (Universal Digital Identity) before {actionName}.
              </p>
            </div>

            <div className="space-y-3">
              <h4 className="text-white font-medium">What is Opacus Key?</h4>
              <ul className="text-gray-300 text-sm space-y-2">
                <li className="flex items-start">
                  <CheckCircle className="h-4 w-4 text-green-400 mr-2 flex-shrink-0 mt-0.5" />
                  <span>Your unique identity on Opacus Cloud</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle className="h-4 w-4 text-green-400 mr-2 flex-shrink-0 mt-0.5" />
                  <span>Required for all platform features</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle className="h-4 w-4 text-green-400 mr-2 flex-shrink-0 mt-0.5" />
                  <span>Enables secure data ownership in Opacus Cloud</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle className="h-4 w-4 text-green-400 mr-2 flex-shrink-0 mt-0.5" />
                  <span>Free to create</span>
                </li>
              </ul>
            </div>

            <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4">
              <div className="flex items-start">
                <Shield className="h-5 w-5 text-blue-400 mr-2 flex-shrink-0 mt-0.5" />
                <div>
                  <h5 className="text-blue-400 font-medium text-sm">Security & Privacy</h5>
                  <p className="text-blue-300 text-xs mt-1">
                    Your Opacus Key is created on 0G Chain with full privacy protection. 
                    Only you control your identity and data.
                  </p>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex space-x-3 pt-4">
              <button
                onClick={onClose}
                className="flex-1 glass-morphism hover:bg-white/20 text-white py-3 rounded-xl font-medium transition-all"
              >
                Cancel
              </button>
              
              {onCreateUDID ? (
                <button
                  onClick={() => {
                    onCreateUDID();
                    onClose();
                  }}
                  className="flex-1 bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700 text-white py-3 rounded-xl font-medium transition-all hover-glow flex items-center justify-center"
                >
                  <Shield className="h-4 w-4 mr-2" />
                  Create Opacus Key
                </button>
              ) : (
                <Link
                  to="/udid"
                  onClick={onClose}
                  className="flex-1 bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700 text-white py-3 rounded-xl font-medium transition-all hover-glow flex items-center justify-center"
                >
                  Go to Opacus Key
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}