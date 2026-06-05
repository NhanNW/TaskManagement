import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { X, Save } from 'lucide-react';

const EditProjectModal = ({ isOpen, onClose, project, onProjectUpdated }) => {
  const [formData, setFormData] = useState({
    ProjectName: '',
    Description: '',
    StartDate: '',
    EndDate: ''
  });
  const [error, setError] = useState('');

  useEffect(() => {
    if (project) {
      setFormData({
        ProjectName: project.ProjectName || '',
        Description: project.Description || '',
        StartDate: project.StartDate ? project.StartDate.split('T')[0] : '',
        EndDate: project.EndDate ? project.EndDate.split('T')[0] : ''
      });
    }
  }, [project]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.EndDate && new Date(formData.EndDate) < new Date(formData.StartDate)) {
      setError("Ngày kết thúc không được sớm hơn ngày bắt đầu!");
      return;
    }

    try {
      const res = await axios.put(`http://localhost:5000/api/projects/${project.ProjectID}`, formData, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      alert(res.data.message); // Thông báo thành công
      onProjectUpdated();
      onClose();
    } catch (err) {
      alert("Lỗi cập nhật: " + (err.response?.data?.message || err.message));
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[110] flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="flex justify-between items-center p-6 border-b">
          <h3 className="text-xl font-bold text-gray-800">Chỉnh sửa dự án</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X size={24} /></button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && <p className="text-red-500 text-sm font-bold italic">{error}</p>}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">Tên dự án *</label>
            <input
              required
              className="w-full p-2.5 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
              value={formData.ProjectName}
              onChange={(e) => setFormData({...formData, ProjectName: e.target.value})}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Ngày bắt đầu</label>
              <input
                type="date"
                className="w-full p-2.5 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                value={formData.StartDate}
                onChange={(e) => setFormData({...formData, StartDate: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Ngày kết thúc</label>
              <input
                type="date"
                className="w-full p-2.5 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                value={formData.EndDate}
                min={formData.StartDate}
                onChange={(e) => setFormData({...formData, EndDate: e.target.value})}
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">Mô tả</label>
            <textarea
              className="w-full p-2.5 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 h-24 resize-none"
              value={formData.Description}
              onChange={(e) => setFormData({...formData, Description: e.target.value})}
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button type="button" onClick={onClose} className="flex-1 px-4 py-2.5 border rounded-lg font-bold">Hủy</button>
            <button type="submit" className="flex-1 px-4 py-2.5 bg-green-600 text-white rounded-lg font-bold flex items-center justify-center gap-2">
              <Save size={18} /> Lưu thay đổi
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditProjectModal;