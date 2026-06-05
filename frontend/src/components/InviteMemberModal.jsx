import React, { useState } from 'react';
import axios from 'axios';
import { X, UserPlus, Search, Check } from 'lucide-react';

const InviteMemberModal = ({ isOpen, onClose, projectId }) => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const token = localStorage.getItem('token');

  const handleInvite = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      // API này bạn cần có ở Backend: POST /api/projects/:projectId/invite
      await axios.post(`http://localhost:5000/api/projects/${projectId}/invite`, 
        { email }, 
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      setMessage({ type: 'success', text: 'Đã mời thành viên thành công!' });
      setEmail('');
      setTimeout(onClose, 1500);
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Lỗi khi mời thành viên' });
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100] backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden">
        <div className="p-4 border-b flex justify-between items-center bg-gray-50">
          <div className="flex items-center gap-2 font-bold text-gray-700">
            <UserPlus size={20} className="text-blue-600" />
            <span>Mời thành viên vào dự án</span>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleInvite} className="p-6">
          <p className="text-sm text-gray-500 mb-4">
            Nhập email của thành viên bạn muốn cộng tác. Họ phải có tài khoản trong hệ thống.
          </p>
          
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="email"
              required
              className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              placeholder="example@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          {message.text && (
            <div className={`mb-4 p-3 rounded-lg text-sm flex items-center gap-2 ${
              message.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
            }`}>
              {message.type === 'success' && <Check size={16} />}
              {message.text}
            </div>
          )}

          <div className="flex justify-end gap-3 mt-6">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-600 font-semibold hover:bg-gray-100 rounded-lg transition-all"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition-all disabled:opacity-50"
            >
              {loading ? 'Đang gửi...' : 'Gửi lời mời'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default InviteMemberModal;