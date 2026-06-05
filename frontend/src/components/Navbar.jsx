import { Layout, LogOut, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Navbar = () => {
  const navigate = useNavigate();
  const [userData, setUserData] = useState(null);
  const token = localStorage.getItem('token');

  // Hàm lấy thông tin người dùng mới nhất từ Server
  const fetchUserData = async () => {
    if (!token) return;
    try {
      const res = await axios.get('http://localhost:5000/api/users/me', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUserData(res.data);
      // Cập nhật lại localStorage để các phần khác đồng bộ nếu cần
      localStorage.setItem('user', JSON.stringify(res.data));
    } catch (err) {
      console.error("Lỗi lấy thông tin Navbar:", err);
      if (err.response?.status === 401) handleLogout();
    }
  };

  useEffect(() => {
    fetchUserData();

    // Lắng nghe sự kiện 'userUpdate' từ trang Profile gửi sang
    window.addEventListener('userUpdate', fetchUserData);

    // Dọn dẹp khi component unmount
    return () => {
      window.removeEventListener('userUpdate', fetchUserData);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  // Nếu chưa load xong dữ liệu thì hiện placeholder hoặc null
  if (!userData) return (
    <nav className="bg-white border-b border-gray-200 px-6 py-3 flex justify-between items-center shadow-sm h-[65px]">
       <div className="flex items-center gap-2 text-blue-600 font-bold text-xl">
        <Layout size={24} />
        <span>Trello Clone</span>
      </div>
    </nav>
  );

  return (
    <nav className="bg-white border-b border-gray-200 px-6 py-3 flex justify-between items-center shadow-sm">
      {/* Logo & Brand */}
      <div 
        className="flex items-center gap-2 text-blue-600 font-bold text-xl cursor-pointer"
        onClick={() => navigate('/')}
      >
        <Layout size={24} />
        <span>Trello Clone</span>
      </div>
      
      <div className="flex items-center gap-4">
        {/* Profile Section - Click để vào Profile */}
        <div 
          className="flex items-center gap-2 cursor-pointer hover:bg-black/5 p-1 px-2 rounded-lg transition-all"
          onClick={() => navigate('/profile')}
        >
          <img 
            src={userData.AvatarUrl || `https://ui-avatars.com/api/?name=${userData.FullName}&background=random`} 
            className="w-9 h-9 rounded-full border border-gray-200 object-cover shadow-sm"
            alt="User Avatar"
          />
          <div className="hidden sm:block text-right">
            <p className="text-sm font-bold text-gray-800 leading-tight">{userData.FullName}</p>
            <div className="flex justify-end">
                <p className="text-[10px] bg-blue-50 text-blue-600 px-1.5 rounded font-bold uppercase tracking-tighter">
                    {userData.Role}
                </p>
            </div>
          </div>
        </div>
        
        {/* Đường kẻ phân cách dọc */}
        <div className="h-8 w-[1px] bg-gray-200 mx-1"></div>

        {/* Nút Đăng xuất */}
        <button 
          onClick={handleLogout} 
          className="text-gray-500 hover:text-red-600 flex items-center gap-1.5 font-bold text-sm transition-colors px-2 py-1 rounded-lg hover:bg-red-50"
        >
          <LogOut size={18}/> 
          <span className="hidden md:inline">Đăng xuất</span>
        </button>
      </div>
    </nav>
  );
};

export default Navbar;