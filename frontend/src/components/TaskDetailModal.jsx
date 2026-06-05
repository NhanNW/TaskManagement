import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { X, Clock, Activity } from 'lucide-react';

const TaskDetailModal = ({ isOpen, onClose, task }) => {
  const [history, setHistory] = useState([]);
  const token = localStorage.getItem('token');

  useEffect(() => {
    if (isOpen && task) {
      const fetchHistory = async () => {
        try {
          const res = await axios.get(`http://localhost:5000/api/tasks/${task.TaskID}/history`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          setHistory(res.data);
        } catch (err) {
          console.error("Không lấy được lịch sử task");
        }
      };
      fetchHistory();
    }
  }, [isOpen, task, token]);

  // Hàm định dạng ngày tháng an toàn
  const formatDate = (dateString) => {
    if (!dateString) return "Không rõ thời gian";
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "Ngày không hợp lệ"; 
    return date.toLocaleString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (!isOpen || !task) return null;

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[70] p-4 backdrop-blur-sm">
      <div className="bg-white rounded-xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-5 border-b flex justify-between items-start bg-gray-50">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">{task.Title}</h2>
            <p className="text-sm text-gray-500 mt-1 uppercase tracking-tighter font-semibold">
              Trong cột: <span className="text-blue-600">{task.Status}</span>
            </p>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-gray-200 rounded-full transition-colors">
            <X size={24} className="text-gray-400" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-8">
          {/* Mô tả */}
          <div>
            <div className="flex items-center gap-2 mb-3 text-gray-700 font-bold">
              <Activity size={18} /> <h3>Mô tả</h3>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg border text-gray-600 leading-relaxed whitespace-pre-wrap">
              {task.Description || "Không có mô tả chi tiết cho thẻ này."}
            </div>
          </div>

          {/* Lịch sử hoạt động */}
          <div>
            <div className="flex items-center gap-2 mb-4 text-gray-700 font-bold">
              <Clock size={18} /> <h3>Hoạt động</h3>
            </div>
            <div className="space-y-4">
              {history.length > 0 ? history.map((log, idx) => (
                <div key={idx} className="flex gap-3">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold text-xs shrink-0">
                    {log.ChangedByName?.charAt(0) || 'A'}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-gray-800">
                      <span className="font-bold">{log.ChangedByName}</span> đã thay đổi trạng thái từ 
                      <span className="mx-1 px-2 py-0.5 bg-gray-200 rounded text-xs">{log.OldStatus}</span> sang 
                      <span className="mx-1 px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-xs font-bold">{log.NewStatus}</span>
                    </p>
                    <p className="text-[11px] text-gray-400 mt-1">
                      {/* SỬA LỖI TẠI ĐÂY: Dùng log.ChangedDay cho khớp với SQL */}
                      {formatDate(log.ChangedDay)} 
                    </p>
                  </div>
                </div>
              )) : (
                <p className="text-sm text-gray-400 italic ml-10">Chưa có hoạt động nào được ghi nhận.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskDetailModal;