import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Layout, User, Mail, Lock, Eye, EyeOff, ArrowLeft } from 'lucide-react';

const Register = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    UserName: '',
    UserEmail: '',
    FullName: '',
    Password: '',
    ConfirmPassword: '',
    Role: 'Member' // Gán cứng Member ở đây, không cho người dùng sửa
  });

  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.Password !== formData.ConfirmPassword) {
      return setError('Mật khẩu xác nhận không khớp!');
    }

    setLoading(true);
    try {
      // Gửi formData đi, Backend vẫn nhận đủ 5 trường (trong đó Role luôn là Member)
      const response = await axios.post('http://localhost:5000/api/users/register', formData);
      alert(response.data.message);
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.message || 'Lỗi khi đăng ký tài khoản!');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f4f5f7] py-12 px-4">
      <div className="max-w-md w-full bg-white p-10 border border-gray-200 shadow-xl rounded-2xl relative">
        
        <button 
          onClick={() => navigate('/login')}
          className="absolute left-6 top-10 text-gray-400 hover:text-blue-600 transition-colors"
        >
          <ArrowLeft size={24} />
        </button>

        <div className="flex flex-col items-center mb-8">
          <div className="p-3 bg-blue-600 rounded-xl shadow-lg shadow-blue-100 mb-3">
            <Layout className="text-white" size={32} />
          </div>
          <h1 className="text-2xl font-black text-gray-800 tracking-tight">Tạo tài khoản</h1>
          <p className="text-gray-400 text-sm mt-1">Gia nhập cộng đồng làm việc chuyên nghiệp</p>
        </div>

        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6">
            <p className="text-red-700 text-sm font-medium">{error}</p>
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-4">
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-gray-400 uppercase ml-1">Tên đăng nhập</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                name="UserName"
                type="text"
                placeholder="username123"
                className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-gray-400 uppercase ml-1">Họ và tên</label>
            <input
              name="FullName"
              type="text"
              placeholder="Nguyễn Văn A"
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              onChange={handleChange}
              required
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-gray-400 uppercase ml-1">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                name="UserEmail"
                type="email"
                placeholder="name@company.com"
                className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-gray-400 uppercase ml-1">Mật khẩu</label>
              <div className="relative">
                <input
                  name="Password"
                  type={showPass ? "text" : "password"}
                  placeholder="••••••••"
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  onChange={handleChange}
                  required
                />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-gray-400 uppercase ml-1">Xác nhận</label>
              <input
                name="ConfirmPassword"
                type={showPass ? "text" : "password"}
                placeholder="••••••••"
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 mt-4 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 shadow-lg shadow-blue-100 transition-all active:scale-[0.98]"
          >
            {loading ? 'Đang tạo...' : 'Đăng ký ngay'}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-gray-100 text-center">
          <p className="text-sm text-gray-400 italic">
            * Tài khoản mới sẽ được cấp quyền Member mặc định.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;