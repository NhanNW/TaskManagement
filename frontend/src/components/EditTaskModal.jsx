import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { X } from 'lucide-react';

const EditTaskModal = ({ isOpen, onClose, task, onTaskUpdated }) => {
  const [formData, setFormData] = useState({
    Title: '',
    Description: '',
    Priority: 'Medium',
    Deadline: '',
    Status: ''
  });

  const token = localStorage.getItem('token');

  useEffect(() => {
    if (task && isOpen) {
      setFormData({
        Title: task.Title,
        Description: task.Description || '',
        Priority: task.Priority,
        Deadline: task.Deadline ? task.Deadline.split('T')[0] : '',
        Status: task.Status
      });
    }
  }, [task, isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`http://localhost:5000/api/tasks/${task.TaskID}`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      onTaskUpdated();
      onClose();
    } catch (err) {
      alert("Lỗi khi cập nhật!");
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-4 font-sans">
      <div className="bg-white rounded-lg w-full max-w-md shadow-2xl overflow-hidden">
        <div className="flex justify-between items-center p-4 border-b bg-gray-50">
          <h3 className="font-bold text-gray-700">Chỉnh sửa thẻ</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X size={20}/></button>
        </div>
        <form onSubmit={handleSubmit} className="p-4 space-y-4 text-sm">
          <div>
            <label className="block font-bold text-gray-600 mb-1">TIÊU ĐỀ</label>
            <input className="w-full border rounded p-2 outline-none focus:border-blue-500" value={formData.Title} onChange={(e) => setFormData({...formData, Title: e.target.value})} required />
          </div>
          <div>
            <label className="block font-bold text-gray-600 mb-1">MÔ TẢ</label>
            <textarea className="w-full border rounded p-2 outline-none h-24" value={formData.Description} onChange={(e) => setFormData({...formData, Description: e.target.value})} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-gray-600 mb-1">ƯU TIÊN</label>
              <select className="w-full border rounded p-2" value={formData.Priority} onChange={(e) => setFormData({...formData, Priority: e.target.value})}>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>
            <div>
              <label className="block font-bold text-gray-600 mb-1">HẠN CHÓT</label>
              <input type="date" className="w-full border rounded p-2" value={formData.Deadline} onChange={(e) => setFormData({...formData, Deadline: e.target.value})} required />
            </div>
          </div>
          <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 rounded transition-all shadow-md">Lưu thay đổi</button>
        </form>
      </div>
    </div>
  );
};

export default EditTaskModal;