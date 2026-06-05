import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { X, AlertCircle } from 'lucide-react';

const CreateProjectModal = ({ isOpen, onClose, onProjectCreated }) => {
  // Hàm lấy ngày hiện tại định dạng YYYY-MM-DD
  const getTodayDate = () => new Date().toISOString().split('T')[0];

  const [formData, setFormData] = useState({
    ProjectName: '',
    Description: '',
    StartDate: getTodayDate(),
    EndDate: ''
  });

  const [error, setError] = useState('');
  const token = localStorage.getItem('token');

  // Reset form và lỗi mỗi khi đóng/mở modal
  useEffect(() => {
    if (!isOpen) {
      setFormData({
        ProjectName: '',
        Description: '',
        StartDate: getTodayDate(),
        EndDate: ''
      });
      setError('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); // Xóa lỗi cũ trước khi kiểm tra mới

    // KIỂM TRA ĐIỀU KIỆN: Ngày kết thúc không được sớm hơn ngày bắt đầu
    if (formData.EndDate && new Date(formData.EndDate) < new Date(formData.StartDate)) {
      setError("Ngày kết thúc không thể sớm hơn ngày bắt đầu. Vui lòng kiểm tra lại!");
      return; 
    }

    try {
      await axios.post('http://localhost:5000/api/projects', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      onProjectCreated(); // Load lại danh sách dự án ở Dashboard
      onClose(); // Đóng modal
    } catch (err) {
      setError(err.response?.data?.message || "Lỗi hệ thống khi tạo dự án!");
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b">
          <h3 className="text-xl font-bold text-gray-800">Tạo dự án mới</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X size={24} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Hiển thị thông báo lỗi nếu có */}
          {error && (
            <div className="flex items-center gap-2 bg-red-50 text-red-600 p-3 rounded-lg text-sm border border-red-100 animate-shake">
              <AlertCircle size={18} />
              <span className="font-medium">{error}</span>
            </div>
          )}

          {/* Tên dự án */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">Tên dự án *</label>
            <input
              required
              className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              placeholder="VD: Hệ thống Quản lý Task"
              value={formData.ProjectName}
              onChange={(e) => setFormData({...formData, ProjectName: e.target.value})}
            />
          </div>

          {/* Hàng chứa Ngày bắt đầu & Ngày kết thúc */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Ngày bắt đầu</label>
              <input
                type="date"
                className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                value={formData.StartDate}
                onChange={(e) => setFormData({...formData, StartDate: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Ngày kết thúc</label>
              <input
                type="date"
                className={`w-full p-2.5 border rounded-lg focus:ring-2 outline-none transition-all ${
                  error ? 'border-red-500 focus:ring-red-500 bg-red-50' : 'focus:ring-blue-500'
                }`}
                value={formData.EndDate}
                min={formData.StartDate} // Chặn chọn ngày trước StartDate trên lịch trình duyệt
                onChange={(e) => {
                  setFormData({...formData, EndDate: e.target.value});
                  setError(''); // Xóa cảnh báo lỗi khi người dùng bắt đầu sửa lại
                }}
              />
            </div>
          </div>
          
          {/* Mô tả */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">Mô tả</label>
            <textarea
              className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none h-24 resize-none"
              placeholder="Mô tả ngắn gọn về mục tiêu dự án..."
              value={formData.Description}
              onChange={(e) => setFormData({...formData, Description: e.target.value})}
            />
          </div>

          {/* Nút hành động */}
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg text-gray-700 font-bold hover:bg-gray-50 transition-colors"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 shadow-lg shadow-blue-200 transition-all active:scale-95"
            >
              Tạo dự án
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateProjectModal;