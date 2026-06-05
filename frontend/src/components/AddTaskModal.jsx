import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { X } from 'lucide-react';

const AddTaskModal = ({ isOpen, onClose, projectId, status, onTaskAdded }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [deadline, setDeadline] = useState('');
  const [assigneeId, setAssigneeId] = useState('');
  const [members, setMembers] = useState([]);

  const token = localStorage.getItem('token');

  // Lấy danh sách thành viên để gán task
  useEffect(() => {
    if (isOpen) {
      const fetchMembers = async () => {
        try {
          const res = await axios.get('http://localhost:5000/api/users/members', {
            headers: { Authorization: `Bearer ${token}` }
          });
          setMembers(res.data);
        } catch (err) {
          console.error("Lỗi lấy thành viên:", err);
        }
      };
      fetchMembers();
    }
  }, [isOpen]);

    const handleSubmit = async (e) => {
    e.preventDefault();
    try {
        await axios.post('http://localhost:5000/api/tasks', {
        ProjectID: parseInt(projectId),
        Title: title,
        Description: description,
        Status: status,
        Priority: priority,
        Deadline: deadline,
        AssignedTo: assigneeId
        }, {
        headers: { Authorization: `Bearer ${token}` }
        });

        onTaskAdded();
        onClose();
        setTitle(''); 
    } catch (err) {
        alert("Lỗi: " + (err.response?.data?.message || err.message));
    }
    };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg w-full max-w-md shadow-2xl">
        <div className="flex justify-between items-center p-4 border-b">
          <h3 className="font-bold text-gray-700">Thêm thẻ mới vào [{status}]</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X size={20}/></button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          <div>
            <label className="block text-xs font-bold text-gray-500 mb-1 italic uppercase">Tiêu đề task</label>
            <input 
              className="w-full border rounded p-2 focus:ring-2 focus:ring-blue-500 outline-none"
              value={title} onChange={(e) => setTitle(e.target.value)} required 
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-500 mb-1 italic uppercase">Người thực hiện</label>
            <select 
              className="w-full border rounded p-2 outline-none"
              value={assigneeId} onChange={(e) => setAssigneeId(e.target.value)} required
            >
              <option value="">-- Chọn thành viên --</option>
              {members.map(m => <option key={m.UserID} value={m.UserID}>{m.FullName}</option>)}
            </select>
          </div>

          <div className="flex gap-4">
            <div className="flex-1">
              <label className="block text-xs font-bold text-gray-500 mb-1 italic uppercase">Ưu tiên</label>
              <select className="w-full border rounded p-2 outline-none" value={priority} onChange={(e) => setPriority(e.target.value)}>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>
            <div className="flex-1">
              <label className="block text-xs font-bold text-gray-500 mb-1 italic uppercase">Hạn chót</label>
              <input type="date" className="w-full border rounded p-2 outline-none" value={deadline} onChange={(e) => setDeadline(e.target.value)} required />
            </div>
          </div>

          <button type="submit" className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-2 rounded transition-all">
            Tạo thẻ
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddTaskModal;