import React, { useState } from 'react';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';
import { Shield, CheckCircle, AlertCircle, Upload } from 'lucide-react';

const KYC = () => {
  const { user, updateWallet } = useAuth();
  const [aadharNumber, setAadharNumber] = useState('');
  const [name, setName] = useState(user?.name || '');
  const [dob, setDob] = useState('');
  const [loading, setLoading] = useState(false);

  const handleVerify = async (e) => {
    e.preventDefault();
    
    if (aadharNumber.length !== 12) {
      toast.error('Please enter valid 12-digit Aadhar number');
      return;
    }
    
    if (!name) {
      toast.error('Please enter your name as per Aadhar');
      return;
    }
    
    setLoading(true);
    try {
      const response = await axios.post('/api/kyc/verify', {
        aadharNumber,
        name,
        dob
      });
      
      if (response.data.success) {
        toast.success('KYC verified successfully!');
        // Update user context
        user.isKycVerified = true;
        setTimeout(() => {
          window.location.href = '/dashboard';
        }, 2000);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'KYC verification failed');
    } finally {
      setLoading(false);
    }
  };

  if (user?.isKycVerified) {
    return (
      <div className="p-6 max-w-2xl mx-auto">
        <div className="bg-green-50 border border-green-200 rounded-xl p-8 text-center">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-green-800 mb-2">KYC Verified!</h2>
          <p className="text-green-700">Your account is fully verified. You can now withdraw funds.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 text-white">
          <Shield className="w-12 h-12 mb-3" />
          <h1 className="text-2xl font-bold">Complete KYC Verification</h1>
          <p className="text-blue-100 mt-2">Verify your identity to unlock full wallet features</p>
        </div>

        <form onSubmit={handleVerify} className="p-6 space-y-6">
          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Aadhar Number
            </label>
            <input
              type="text"
              value={aadharNumber}
              onChange={(e) => setAadharNumber(e.target.value.replace(/\D/g, '').slice(0, 12))}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="1234 5678 9012"
              required
            />
            <p className="text-xs text-gray-500 mt-1">12-digit Unique Identification Number</p>
          </div>

          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Full Name (as per Aadhar)
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter your full name"
              required
            />
          </div>

          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Date of Birth
            </label>
            <input
              type="date"
              value={dob}
              onChange={(e) => setDob(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5" />
              <div className="text-sm text-yellow-800">
                <p className="font-medium">Important:</p>
                <p className="mt-1">Your information is secure and will only be used for verification purposes.</p>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? 'Verifying...' : 'Verify with UDAI'}
            {!loading && <Upload className="w-5 h-5" />}
          </button>
        </form>
      </div>
    </div>
  );
};

export default KYC;