import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../components/Navbar';
import { ChevronLeft, Plus, MoreHorizontal, Trash2, Pencil, X, Layout, PieChart } from 'lucide-react';
import AddTaskModal from '../components/AddTaskModal';
import EditTaskModal from '../components/EditTaskModal';
import TaskDetailModal from '../components/TaskDetailModal';
import InviteMemberModal from '../components/InviteMemberModal';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement } from 'chart.js';
import { Pie, Bar } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

const ProjectDetail = () => {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [projectName, setProjectName] = useState('');
  const [members, setMembers] = useState([]);
  const [token] = useState(localStorage.getItem('token'));
  
  // Lấy Role từ localStorage để phân quyền UI
  const userRole = localStorage.getItem('userRole'); 
  
  const [activeTab, setActiveTab] = useState('board');
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const animation = requestAnimationFrame(() => setEnabled(true));
    return () => {
      cancelAnimationFrame(animation);
      setEnabled(false);
    };
  }, []);

  const [columns, setColumns] = useState([
    { id: 'Open', title: 'Cần làm' },
    { id: 'In Progress', title: 'Đang làm' },
    { id: 'Closed', title: 'Hoàn thành' }
  ]);
  const [isAddingList, setIsAddingList] = useState(false);
  const [newListTitle, setNewListTitle] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
 
  const [selectedStatus, setSelectedStatus] = useState('Open');
  const [selectedTask, setSelectedTask] = useState(null);
  const [openMenuColumnId, setOpenMenuColumnId] = useState(null);
  const [editingColumnId, setEditingColumnId] = useState(null);
  const [tempColumnTitle, setTempColumnTitle] = useState('');

  useEffect(() => {
    const handleClickOutside = () => setOpenMenuColumnId(null);
    if (openMenuColumnId) window.addEventListener('click', handleClickOutside);
    return () => window.removeEventListener('click', handleClickOutside);
  }, [openMenuColumnId]);

  const fetchBoardData = async () => {
    try {
      const tasksRes = await axios.get(`http://localhost:5000/api/tasks/project/${projectId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTasks(tasksRes.data);
      const projectsRes = await axios.get('http://localhost:5000/api/projects', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const currentProj = projectsRes.data.find(p => p.ProjectID === parseInt(projectId));
      setProjectName(currentProj?.ProjectName || 'Dự án');
    } catch (err) { console.error(err); }
  };

  const fetchMembers = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/projects/${projectId}/members`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMembers(res.data);
    } catch (err) { console.error(err); }
  };

  useEffect(() => {
    if (projectId) { fetchBoardData(); fetchMembers(); }
  }, [projectId]);

  const onDragEnd = async (result) => {
    const { destination, source, draggableId } = result;
    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    const updatedTasks = Array.from(tasks);
    const taskIndex = updatedTasks.findIndex(t => t.TaskID.toString() === draggableId);
    const [movedTask] = updatedTasks.splice(taskIndex, 1);
    movedTask.Status = destination.droppableId;
    updatedTasks.splice(destination.index, 0, movedTask);
    setTasks(updatedTasks);

    try {
      await axios.put(`http://localhost:5000/api/tasks/update-status`, {
        TaskID: parseInt(draggableId),
        NewStatus: destination.droppableId
      }, { headers: { Authorization: `Bearer ${token}` } });
    } catch (err) { fetchBoardData(); }
  };

  const getStats = () => {
    const statusData = columns.map(col => tasks.filter(t => t.Status === col.id).length);
    const priorityData = ['High', 'Medium', 'Low'].map(p => tasks.filter(t => t.Priority === p).length);
    
    return {
      status: {
        labels: columns.map(c => c.title),
        datasets: [{
          data: statusData,
          backgroundColor: ['#3b82f6', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6'],
        }]
      },
      priority: {
        labels: ['Cao', 'Trung bình', 'Thấp'],
        datasets: [{
          label: 'Số lượng công việc',
          data: priorityData,
          backgroundColor: ['#fee2e2', '#ffedd5', '#dcfce7'],
          borderColor: ['#ef4444', '#f59e0b', '#22c55e'],
          borderWidth: 1,
        }]
      }
    };
  };

  const handleSaveColumnTitle = (id) => {
    setColumns(columns.map(c => c.id === id ? { ...c, title: tempColumnTitle } : c));
    setEditingColumnId(null);
  };

  const renderColumn = (status, title, bgColor) => {
    const filteredTasks = tasks.filter(t => t.Status === status);
    const isEditing = editingColumnId === status;

    return (
      <Droppable droppableId={status} key={status}>
        {(provided) => (
          <div {...provided.droppableProps} ref={provided.innerRef} className={`w-80 ${bgColor} rounded-xl p-3 flex flex-col max-h-[80vh] shadow-lg border border-gray-200/50 relative`}>
            <div className="flex justify-between items-center mb-3 px-1 text-gray-600">
              {isEditing ? (
                <input autoFocus className="font-bold uppercase text-[11px] tracking-wider bg-white border-2 border-blue-500 rounded px-1 outline-none w-full shadow-inner" value={tempColumnTitle} onChange={(e) => setTempColumnTitle(e.target.value)} onBlur={() => handleSaveColumnTitle(status)} onKeyDown={(e) => e.key === 'Enter' && handleSaveColumnTitle(status)} />
              ) : (
                <h3 className="font-bold uppercase text-[11px] tracking-wider">{title} ({filteredTasks.length})</h3>
              )}
              
              {/* CHỈ MANAGER MỚI CÓ QUYỀN SỬA/XÓA CỘT */}
              {userRole === 'Manager' && (
                <div className="relative">
                  <button onClick={(e) => { e.stopPropagation(); setOpenMenuColumnId(openMenuColumnId === status ? null : status); }} className="p-1 hover:bg-gray-200 rounded-md transition-colors"><MoreHorizontal size={18} /></button>
                  {openMenuColumnId === status && (
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl border z-[100] py-1 animate-in fade-in zoom-in duration-100">
                      <button onClick={() => { setEditingColumnId(status); setTempColumnTitle(title); setOpenMenuColumnId(null); }} className="w-full text-left px-4 py-2 text-xs font-bold text-gray-700 hover:bg-gray-100 flex items-center gap-2"><Pencil size={14} className="text-blue-500" /> Đổi tên</button>
                      <button onClick={() => { if(window.confirm('Xóa cột?')) { setColumns(columns.filter(c => c.id !== status)); setTasks(tasks.filter(t => t.Status !== status)); } }} className="w-full text-left px-4 py-2 text-xs font-bold text-red-600 hover:bg-red-50 flex items-center gap-2"><Trash2 size={14} /> Xóa cột</button>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 min-h-[50px] pr-1 scrollbar-thin">
              {filteredTasks.map((task, index) => (
                <Draggable key={task.TaskID.toString()} draggableId={task.TaskID.toString()} index={index}>
                  {(provided, snapshot) => (
                    <div ref={provided.innerRef} {...provided.draggableProps} {...provided.dragHandleProps} onClick={() => { setSelectedTask(task); setIsDetailModalOpen(true); }} className={`bg-white p-3 rounded-lg shadow-sm relative group transition-all border border-transparent hover:border-blue-300 ${snapshot.isDragging ? 'rotate-2 shadow-2xl ring-2 ring-blue-400' : ''}`}>
                      
                      {/* NÚT SỬA/XÓA NHANH CHỈ CHO MANAGER */}
                      {userRole === 'Manager' && (
                        <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-all z-10">
                          <button onClick={(e) => { e.stopPropagation(); setSelectedTask(task); setIsEditModalOpen(true); }} className="p-1 hover:text-blue-600 bg-white rounded shadow-sm border border-gray-100"><Pencil size={12} /></button>
                          <button onClick={(e) => { e.stopPropagation(); if(window.confirm('Xóa task?')) axios.delete(`http://localhost:5000/api/tasks/${task.TaskID}`, { headers: { Authorization: `Bearer ${token}` } }).then(fetchBoardData); }} className="p-1 hover:text-red-600 bg-white rounded shadow-sm border border-gray-100"><Trash2 size={12} /></button>
                        </div>
                      )}

                      <div className="mb-2"><span className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase ${task.Priority === 'High' ? 'bg-red-100 text-red-600' : task.Priority === 'Medium' ? 'bg-orange-100 text-orange-600' : 'bg-green-100 text-green-600'}`}>{task.Priority}</span></div>
                      <h4 className="text-sm font-semibold text-gray-800 leading-snug">{task.Title}</h4>
                      <div className="flex items-center justify-between mt-3 pt-2 border-t border-gray-50">
                        <span className="text-[10px] font-medium text-gray-500">{task.AssignedToName || 'Chưa giao'}</span>
                        <span className="text-[10px] text-gray-400 bg-gray-50 px-1.5 py-0.5 rounded italic">{task.Deadline ? new Date(task.Deadline).toLocaleDateString('vi-VN') : 'N/A'}</span>
                      </div>
                    </div>
                  )}
                </Draggable>
              ))}
              {provided.placeholder}
            </div>

            {/* MEMBER VẪN CÓ THỂ THÊM THẺ MỚI (TÙY Ý BẠN, Ở ĐÂY TÔI ĐỂ MỞ CHO CẢ HAI) */}
            <button onClick={() => { setSelectedStatus(status); setIsModalOpen(true); }} className="mt-3 flex items-center gap-2 text-gray-500 hover:bg-gray-200/50 hover:text-gray-700 p-2 rounded-lg text-xs font-bold transition-colors"><Plus size={16} /> Thêm thẻ mới</button>
          </div>
        )}
      </Droppable>
    );
  };

  if (!enabled) return null;

  return (
    <div className="min-h-screen bg-blue-600 flex flex-col overflow-hidden">
      <Navbar />
      <div className="px-6 py-4 flex items-center justify-between bg-black/10 backdrop-blur-md border-b border-white/10">
        <div className="flex items-center gap-4 text-white">
          <button onClick={() => navigate('/dashboard')} className="hover:bg-white/20 p-1.5 rounded-lg transition-colors"><ChevronLeft size={22} /></button>
          <div>
            <h2 className="text-xl font-extrabold tracking-tight">{projectName}</h2>
            <div className="flex gap-4 mt-1">
               <button onClick={() => setActiveTab('board')} className={`text-[10px] uppercase font-bold tracking-widest flex items-center gap-1.5 transition-all ${activeTab === 'board' ? 'border-b-2 border-white opacity-100' : 'opacity-50 hover:opacity-80'}`}><Layout size={12} /> Bảng</button>
               <button onClick={() => setActiveTab('analytics')} className={`text-[10px] uppercase font-bold tracking-widest flex items-center gap-1.5 transition-all ${activeTab === 'analytics' ? 'border-b-2 border-white opacity-100' : 'opacity-50 hover:opacity-80'}`}><PieChart size={12} /> Thống kê</button>
            </div>
          </div>
          <div className="flex items-center ml-6 border-l border-white/20 pl-6 space-x-[-8px]">
            {members.map((m) => (
              <img key={m.UserID} title={m.FullName} className="h-8 w-8 rounded-full border-2 border-blue-600 object-cover bg-gray-200" src={m.AvatarUrl || `https://ui-avatars.com/api/?name=${m.FullName}`} alt="" />
            ))}
            
            {/* NÚT DẤU CỘNG MỜI THÀNH VIÊN NHANH CHỈ CHO MANAGER */}
            {userRole === 'Manager' && (
              <button onClick={() => setIsInviteModalOpen(true)} className="h-8 w-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white border border-dashed border-white/40 ml-2">+</button>
            )}
          </div>
        </div>

        {/* NÚT MỜI THÀNH VIÊN CHÍNH CHỈ CHO MANAGER */}
        {userRole === 'Manager' && (
          <button onClick={() => setIsInviteModalOpen(true)} className="bg-white hover:bg-gray-100 text-blue-600 px-4 py-2 rounded-lg text-sm font-bold shadow-lg">Mời thành viên</button>
        )}
      </div>

      {activeTab === 'board' ? (
        <DragDropContext onDragEnd={onDragEnd}>
          <div className="flex-1 overflow-x-auto p-6 flex items-start gap-5 scrollbar-thin">
            {columns.map((col) => renderColumn(col.id, col.title, 'bg-[#ebedf0]'))}
            
            {/* THÊM DANH SÁCH MỚI CHỈ CHO MANAGER */}
            {userRole === 'Manager' && (
              <div className="w-80 shrink-0">
                {isAddingList ? (
                  <div className="bg-[#ebedf0] p-3 rounded-xl shadow-xl border border-gray-300">
                    <input autoFocus className="w-full p-2.5 rounded-lg border-2 border-blue-500 outline-none mb-2 text-sm font-medium" placeholder="Tiêu đề..." value={newListTitle} onChange={(e) => setNewListTitle(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && setColumns([...columns, {id: newListTitle, title: newListTitle}])} />
                    <div className="flex gap-2">
                      <button onClick={() => {if(newListTitle.trim()) {setColumns([...columns, {id: newListTitle, title: newListTitle}]); setNewListTitle(''); setIsAddingList(false);}}} className="bg-blue-600 text-white px-4 py-2 rounded-lg font-bold text-xs">Thêm</button>
                      <button onClick={() => setIsAddingList(false)} className="text-gray-500"><X size={20} /></button>
                    </div>
                  </div>
                ) : (
                  <button onClick={() => setIsAddingList(true)} className="w-full bg-black/10 hover:bg-black/20 text-white text-left p-4 rounded-xl font-bold text-sm border border-dashed border-white/30 flex items-center gap-2 transition-all"><Plus size={18} /> Thêm danh sách khác</button>
                )}
              </div>
            )}
          </div>
        </DragDropContext>
      ) : (
        <div className="flex-1 overflow-y-auto p-8 bg-gray-50">
          <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2"><Layout className="text-blue-500" size={20} /> Trạng thái công việc</h3>
              <div className="aspect-square max-h-[300px] mx-auto"><Pie data={getStats().status} options={{ plugins: { legend: { position: 'bottom' } } }} /></div>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2"><PieChart className="text-red-500" size={20} /> Mức độ ưu tiên</h3>
              <div className="aspect-square max-h-[300px] mx-auto"><Bar data={getStats().priority} options={{ plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } } }} /></div>
            </div>
          </div>
        </div>
      )}

      <AddTaskModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} projectId={projectId} status={selectedStatus} onTaskAdded={fetchBoardData} />
      <EditTaskModal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} task={selectedTask} onTaskUpdated={fetchBoardData} />
      <TaskDetailModal isOpen={isDetailModalOpen} onClose={() => setIsDetailModalOpen(false)} task={selectedTask} />
      <InviteMemberModal isOpen={isInviteModalOpen} onClose={() => setIsInviteModalOpen(false)} projectId={projectId} onMemberInvited={fetchMembers} />
    </div>
  );
};

export default ProjectDetail;