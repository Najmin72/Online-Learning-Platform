import React, { useState } from 'react';

const PaymentModal = ({ isOpen, onClose, onSubmit, courseName, coursePrice }) => {
  const [transactionId, setTransactionId] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!transactionId.trim()) {
      alert('Please enter transaction ID');
      return;
    }

    setLoading(true);
    try {
      await onSubmit(transactionId);
      setTransactionId('');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 relative">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* Header */}
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Complete Payment</h2>
          <p className="text-gray-600">{courseName}</p>
          <p className="text-2xl font-bold text-blue-600 mt-2">৳{coursePrice}</p>
        </div>

        {/* Payment Instructions */}
        <div className="bg-gradient-to-r from-pink-500 to-purple-600 rounded-xl p-4 mb-6 text-white">
          <h3 className="font-semibold text-lg mb-3">bKash Payment Instructions</h3>
          <ol className="space-y-2 text-sm">
            <li>1. Open your bKash app</li>
            <li>2. Send Money to: <span className="font-bold text-yellow-300">01776018072</span></li>
            <li>3. Amount: <span className="font-bold">৳{coursePrice}</span></li>
            <li>4. Copy the transaction ID from bKash</li>
            <li>5. Enter it below and submit</li>
          </ol>
        </div>

        {/* bKash Number Highlight */}
        <div className="bg-pink-50 border-2 border-pink-500 rounded-lg p-4 mb-6 text-center">
          <p className="text-sm text-gray-600 mb-1">Send Money to</p>
          <p className="text-3xl font-bold text-pink-600">01776018072</p>
          <button
            onClick={() => {
              navigator.clipboard.writeText('01776018072');
              alert('Number copied to clipboard!');
            }}
            className="mt-2 text-sm text-pink-600 hover:text-pink-700 underline"
          >
            Copy Number
          </button>
        </div>

        {/* Transaction ID Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Transaction ID <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={transactionId}
              onChange={(e) => setTransactionId(e.target.value)}
              placeholder="Enter bKash transaction ID"
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
              required
            />
            <p className="text-xs text-gray-500 mt-1">
              Example: 9AB12CD3EF
            </p>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-3 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !transactionId.trim()}
              className={`flex-1 px-4 py-3 rounded-lg font-medium text-white ${
                loading || !transactionId.trim()
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700'
              }`}
            >
              {loading ? 'Submitting...' : 'Submit'}
            </button>
          </div>
        </form>

        {/* Note */}
        <p className="text-xs text-center text-gray-500 mt-4">
          Your enrollment will be verified within 24 hours after payment confirmation.
        </p>
      </div>
    </div>
  );
};

export default PaymentModal;
