import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../components/Navbar';
import { 
  User, Save, Camera, ShieldCheck, KeyRound, 
  ArrowLeft, Eye, EyeOff, X, Lock 
} from 'lucide-react';

const Profile = () => {
  const navigate = useNavigate();
  const [userData, setUserData] = useState({ FullName: '', UserEmail: '', AvatarUrl: '', Role: '' });
  const [passwords, setPasswords] = useState({ old: '', new: '', confirm: '' });
  
  // Quản lý Modal và trạng thái ẩn hiện pass
  const [isVerifyModalOpen, setIsVerifyModalOpen] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [showOldPass, setShowOldPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);

  const [loading, setLoading] = useState(false);
  const token = localStorage.getItem('token');

  useEffect(() => { fetchProfile(); }, []);

  const fetchProfile = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/users/me', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUserData(res.data);
    } catch (err) { console.error("Lỗi lấy thông tin:", err); }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) return alert("File quá lớn! Vui lòng chọn file dưới 2MB.");
    
    const reader = new FileReader();
    reader.onloadend = () => setUserData({ ...userData, AvatarUrl: reader.result });
    reader.readAsDataURL(file);
  };

  // 1. XỬ LÝ LƯU THÔNG TIN CÁ NHÂN (Mở Modal)
  const handleUpdateInfoClick = (e) => {
    e.preventDefault();
    setIsVerifyModalOpen(true); // Hiện modal bắt nhập pass mới cho lưu
  };

  const confirmUpdateInfo = async () => {
    if (!confirmPassword) return alert("Vui lòng nhập mật khẩu xác nhận!");
    setLoading(true);
    try {
      await axios.put('http://localhost:5000/api/users/update', 
        { FullName: userData.FullName, AvatarUrl: userData.AvatarUrl, password: confirmPassword },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert("Cập nhật thông tin thành công!");
      setIsVerifyModalOpen(false);
      setConfirmPassword('');
      window.dispatchEvent(new Event('userUpdate')); 
    } catch (err) {
      alert(err.response?.data?.message || "Mật khẩu không đúng!");
    } finally { setLoading(false); }
  };

  // 2. XỬ LÝ ĐỔI MẬT KHẨU (Gửi trực tiếp)
  const handleChangePass = async (e) => {
    e.preventDefault();
    if (passwords.new !== passwords.confirm) return alert("Mật khẩu xác nhận không khớp!");
    
    try {
      await axios.put('http://localhost:5000/api/users/change-password', 
        { oldPassword: passwords.old, newPassword: passwords.new },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert("Đổi mật khẩu thành công!");
      setPasswords({ old: '', new: '', confirm: '' }); 
    } catch (err) {
      alert(err.response?.data?.message || "Lỗi đổi mật khẩu");
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f5f7]">
      <Navbar />
      
      <div className="max-w-5xl mx-auto py-10 px-6">
        {/* NÚT QUAY LẠI - GIỮ NGUYÊN TÍNH NĂNG */}
        <button 
          onClick={() => navigate(-1)} 
          className="flex items-center gap-2 text-gray-500 hover:text-blue-600 transition-colors mb-6 font-medium group"
        >
          <div className="p-1.5 rounded-full group-hover:bg-blue-50">
            <ArrowLeft size={20} />
          </div>
          Quay lại
        </button>

        <div className="flex items-center gap-3 mb-8">
          <div className="p-2 bg-blue-600 rounded-lg text-white shadow-lg shadow-blue-200">
            <User size={24} />
          </div>
          <h1 className="text-2xl font-bold text-gray-800">Cài đặt tài khoản</h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* CỘT TRÁI: AVATAR */}
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 text-center">
              <div className="relative inline-block group cursor-pointer" onClick={() => document.getElementById('fileInput').click()}>
                <img 
                  src={userData.AvatarUrl || `https://ui-avatars.com/api/?name=${userData.FullName}`} 
                  className="w-32 h-32 rounded-full object-cover border-4 border-white shadow-lg mx-auto bg-gray-50"
                  alt="Avatar"
                />
                <div className="absolute inset-0 bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-all flex flex-col items-center justify-center text-white text-xs">
                  <Camera size={20} className="mb-1" />
                  <span>Thay đổi ảnh</span>
                </div>
                <input id="fileInput" type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
              </div>
              <h2 className="mt-4 text-xl font-bold text-gray-800">{userData.FullName}</h2>
              <div className="mt-3 inline-flex items-center gap-2 px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold uppercase tracking-wider">
                <ShieldCheck size={14} /> {userData.Role}
              </div>
            </div>
          </div>

          {/* CỘT PHẢI: FORMS */}
          <div className="md:col-span-2 space-y-6">
            
            {/* FORM THÔNG TIN CÁ NHÂN */}
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-200">
              <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">
                <User size={18} className="text-blue-600"/> Thông tin cá nhân
              </h3>
              <form onSubmit={handleUpdateInfoClick} className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <label className="text-[11px] font-bold text-gray-400 uppercase ml-1">Họ và tên</label>
                    <input type="text" className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                      value={userData.FullName} onChange={(e) => setUserData({...userData, FullName: e.target.value})} required />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[11px] font-bold text-gray-400 uppercase ml-1">Email</label>
                    <input type="text" disabled className="w-full p-3 bg-gray-100 border border-gray-200 rounded-xl text-gray-400 cursor-not-allowed" value={userData.UserEmail} />
                  </div>
                </div>
                <button type="submit" className="w-full py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 shadow-lg shadow-blue-100 transition-all flex items-center justify-center gap-2">
                  <Save size={18}/> Lưu thay đổi
                </button>
              </form>
            </div>

            {/* FORM ĐỔI MẬT KHẨU - NGƯỜI DÙNG NHẬP TRỰC TIẾP TẠI ĐÂY */}
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-200">
              <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">
                <KeyRound size={18} className="text-orange-500"/> Bảo mật & Mật khẩu
              </h3>
              <form onSubmit={handleChangePass} className="space-y-5">
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-gray-400 uppercase ml-1">Mật khẩu hiện tại</label>
                  <div className="relative">
                    <input 
                      type={showOldPass ? "text" : "password"} 
                      className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                      value={passwords.old} 
                      onChange={(e) => setPasswords({...passwords, old: e.target.value})} 
                      required 
                    />
                    <button type="button" onClick={() => setShowOldPass(!showOldPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-blue-600">
                      {showOldPass ? <EyeOff size={18}/> : <Eye size={18}/>}
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <label className="text-[11px] font-bold text-gray-400 uppercase ml-1">Mật khẩu mới</label>
                    <div className="relative">
                      <input 
                        type={showNewPass ? "text" : "password"} 
                        className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                        value={passwords.new} 
                        onChange={(e) => setPasswords({...passwords, new: e.target.value})} 
                        required 
                      />
                      <button type="button" onClick={() => setShowNewPass(!showNewPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-blue-600">
                        {showNewPass ? <EyeOff size={18}/> : <Eye size={18}/>}
                      </button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[11px] font-bold text-gray-400 uppercase ml-1">Xác nhận mật khẩu</label>
                    <input type="password" className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                      value={passwords.confirm} onChange={(e) => setPasswords({...passwords, confirm: e.target.value})} required />
                  </div>
                </div>
                <button type="submit" className="w-full py-3 bg-gray-800 text-white font-bold rounded-xl hover:bg-black transition-all">
                  Cập nhật mật khẩu
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* MODAL XÁC NHẬN KHI LƯU THÔNG TIN CÁ NHÂN */}
      {isVerifyModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[200] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden animate-in zoom-in duration-200">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-2 text-blue-600">
                    <Lock size={20}/>
                    <h3 className="text-lg font-bold">Xác nhận danh tính</h3>
                </div>
                <button onClick={() => setIsVerifyModalOpen(false)} className="text-gray-400 hover:text-gray-600"><X size={20}/></button>
              </div>
              <p className="text-sm text-gray-500 mb-6 font-medium">Vui lòng nhập mật khẩu của bạn để xác nhận lưu thay đổi thông tin cá nhân.</p>
              
              <div className="relative mb-6">
                <input 
                  type={showConfirmPass ? "text" : "password"} 
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="Mật khẩu của bạn"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoFocus
                />
                <button type="button" onClick={() => setShowConfirmPass(!showConfirmPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">
                  {showConfirmPass ? <EyeOff size={18}/> : <Eye size={18}/>}
                </button>
              </div>

              <div className="flex gap-3">
                <button onClick={() => setIsVerifyModalOpen(false)} className="flex-1 py-3 border border-gray-200 rounded-xl font-bold text-gray-600 hover:bg-gray-50 transition-colors">Hủy</button>
                <button onClick={confirmUpdateInfo} disabled={loading} className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all disabled:opacity-50">
                  {loading ? "Đang lưu..." : "Xác nhận"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;