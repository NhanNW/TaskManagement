import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';
import { 
  PlusCircle, Folder, Search, Clock, LayoutGrid, X, 
  MoreHorizontal, Edit2, Trash2 
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import EditProjectModal from "../components/EditProjectModal";


const CreateProjectModal = ({ isOpen, onClose, onProjectCreated }) => {
  const getTodayDate = () => new Date().toISOString().split('T')[0];
  const [formData, setFormData] = useState({
    ProjectName: '',
    Description: '',
    StartDate: getTodayDate(),
    EndDate: ''
  });
  const token = localStorage.getItem('token');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/projects', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      onProjectCreated();
      onClose();
      setFormData({ ProjectName: '', Description: '', StartDate: getTodayDate(), EndDate: '' });
    } catch (err) {
      alert("Lỗi khi tạo dự án: " + (err.response?.data?.message || err.message));
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="flex justify-between items-center p-6 border-b">
          <h3 className="text-xl font-bold text-gray-800">Tạo dự án mới</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X size={24} /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">Tên dự án *</label>
            <input required className="w-full p-2.5 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
              value={formData.ProjectName} onChange={(e) => setFormData({...formData, ProjectName: e.target.value})} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Ngày bắt đầu</label>
              <input type="date" className="w-full p-2.5 border rounded-lg outline-none"
                value={formData.StartDate} onChange={(e) => setFormData({...formData, StartDate: e.target.value})} />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Ngày kết thúc</label>
              <input type="date" className="w-full p-2.5 border rounded-lg outline-none"
                value={formData.EndDate} onChange={(e) => setFormData({...formData, EndDate: e.target.value})} />
            </div>
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">Mô tả</label>
            <textarea className="w-full p-2.5 border rounded-lg h-24 resize-none outline-none focus:ring-2 focus:ring-blue-500"
              value={formData.Description} onChange={(e) => setFormData({...formData, Description: e.target.value})} />
          </div>
          <div className="flex gap-3 pt-4">
            <button type="button" onClick={onClose} className="flex-1 px-4 py-2.5 border rounded-lg font-bold hover:bg-gray-50">Hủy</button>
            <button type="submit" className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700">Tạo dự án</button>
          </div>
        </form>
      </div>
    </div>
  );
};

const Dashboard = () => {
  const [projects, setProjects] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [recentProjects, setRecentProjects] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState(null); // ID của project đang mở menu ba chấm
  
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [projectToEdit, setProjectToEdit] = useState(null);

  const token = localStorage.getItem('token');
  // Ép kiểu về chữ thường để so sánh chuẩn xác nhất
  const userRole = localStorage.getItem('userRole')?.toString().toLowerCase(); 
  const isManager = userRole === 'manager';

  const userStr = localStorage.getItem('user');
  const userData = userStr ? JSON.parse(userStr) : null;
  const userId = userData?.UserID || 'guest'; 

  const RECENT_KEY = `recentlyViewed_${userId}`;

  const navigate = useNavigate();

const fetchProjects = async () => {
  try {
    const res = await axios.get('http://localhost:5000/api/projects', {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    const serverProjects = res.data;
    setProjects(serverProjects);

    // 3. LOGIC QUAN TRỌNG: Dọn dẹp dự án đã xóa
    const savedRecent = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
    
    // Chỉ giữ lại những dự án "Đã xem" mà vẫn còn tồn tại trong danh sách từ Server
    const cleanedRecent = savedRecent.filter(recentProj => 
      serverProjects.some(serverProj => serverProj.ProjectID === recentProj.ProjectID)
    );

    setRecentProjects(cleanedRecent);
    localStorage.setItem(RECENT_KEY, JSON.stringify(cleanedRecent));

  } catch (err) {
    console.error("Lỗi lấy danh sách dự án:", err);
  }
};

useEffect(() => {
    fetchProjects();
    
    const savedRecent = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
    setRecentProjects(savedRecent);

    const handleOutsideClick = () => setActiveMenu(null);
    window.addEventListener('click', handleOutsideClick);
    return () => window.removeEventListener('click', handleOutsideClick);
  }, [token, RECENT_KEY]); 

const handleProjectClick = (project) => {
  // Lấy danh sách cũ từ đúng RECENT_KEY của User đó
  const savedRecent = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
  
  // Tạo mảng mới: đưa dự án vừa click lên đầu, lọc bỏ trùng lặp và giới hạn 4 cái
  const updatedRecent = [
    project,
    ...savedRecent.filter(p => p.ProjectID !== project.ProjectID)
  ].slice(0, 4);
  
  // Cập nhật State để giao diện thay đổi ngay
  setRecentProjects(updatedRecent);
  
  // Lưu lại vào LocalStorage theo Key riêng (ví dụ: recentlyViewed_1)
  localStorage.setItem(RECENT_KEY, JSON.stringify(updatedRecent));
  
  // Chuyển hướng sang trang chi tiết
  navigate(`/project/${project.ProjectID}`);
};

const handleDeleteProject = async (e, projectId) => {
  e.stopPropagation();
  if (window.confirm("Bạn có chắc muốn xóa dự án này?")) {
    try {
      await axios.delete(`http://localhost:5000/api/projects/${projectId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      // 4. Xóa ngay lập tức khỏi mục "Đã xem gần đây" trong State và Storage
      const updatedRecent = recentProjects.filter(p => p.ProjectID !== projectId);
      setRecentProjects(updatedRecent);
      localStorage.setItem(RECENT_KEY, JSON.stringify(updatedRecent));

      fetchProjects(); // Tải lại danh sách dự án chính
      setActiveMenu(null);
    } catch (err) {
      alert("Lỗi xóa: " + (err.response?.data?.message || err.message));
    }
  }
};



  const handleEditClick = (e, project) => {
    e.stopPropagation();
    setProjectToEdit(project);
    setIsEditModalOpen(true);
    setActiveMenu(null);
  };

  const filteredProjects = projects.filter((p) =>
    p.ProjectName.toLowerCase().includes(searchTerm.toLowerCase())
  );


  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="bg-white border-b border-gray-200 px-8 py-3">
        <div className="max-w-6xl mx-auto relative">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Tìm kiếm dự án..."
              className="w-full pl-10 pr-4 py-2 bg-gray-100 border-transparent rounded-lg focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto p-8">
        {recentProjects.length > 0 && !searchTerm && (
          <div className="mb-10 animate-in fade-in slide-in-from-top-4 duration-500">
            <h3 className="text-gray-600 font-bold text-sm uppercase tracking-wider flex items-center gap-2 mb-4">
              <Clock size={18} /> Đã xem gần đây
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              {recentProjects.map((project) => (
                <div 
                  key={`recent-${project.ProjectID}`}
                  onClick={() => handleProjectClick(project)}
                  className="h-28 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-lg p-4 text-white font-bold cursor-pointer hover:shadow-lg transition-all hover:-translate-y-1 relative overflow-hidden group"
                >
                  <span className="relative z-10 line-clamp-2">{project.ProjectName}</span>
                  <div className="absolute right-[-10px] bottom-[-10px] opacity-10 group-hover:scale-125 transition-transform duration-500">
                    <Folder size={80} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex justify-between items-center mb-8">
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            {searchTerm ? `Kết quả: "${searchTerm}"` : <><LayoutGrid className="text-blue-500" /> Các dự án</>}
          </h2>
          {isManager && (
            <button 
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-all shadow-md active:scale-95 font-bold text-sm"
            >
              <PlusCircle size={20} /> Tạo dự án mới
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredProjects.map((project) => (
            <div 
              key={project.ProjectID}
              onClick={() => handleProjectClick(project)}
              className="bg-white p-5 rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-all cursor-pointer group hover:border-blue-300 flex flex-col justify-between min-h-[170px] relative"
            >
              {/* NÚT BA CHẤM: Chỉ hiện cho Manager */}
              {isManager && (
                <div className="absolute top-2 right-2" onClick={(e) => e.stopPropagation()}>
                  <button 
                    onClick={() => setActiveMenu(activeMenu === project.ProjectID ? null : project.ProjectID)}
                    className="p-1.5 hover:bg-gray-100 rounded-md text-gray-500 transition-colors"
                  >
                    <MoreHorizontal size={18} />
                  </button>

                  {/* Dropdown Menu giống ảnh mẫu */}
                  {activeMenu === project.ProjectID && (
                    <div className="absolute right-0 mt-1 w-40 bg-white border border-gray-200 rounded-lg shadow-xl z-50 py-1 animate-in fade-in zoom-in duration-100">
                      <button 
                        onClick={(e) => handleEditClick(e, project)}
                        className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2 font-medium"
                      >
                        <Edit2 size={14} className="text-blue-500" /> Chỉnh sửa
                      </button>
                      <button 
                        onClick={(e) => handleDeleteProject(e, project.ProjectID)}
                        className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2 font-medium"
                      >
                        <Trash2 size={14} /> Xóa dự án
                      </button>
                    </div>
                  )}
                </div>
              )}

              <div>
                <h3 className="font-bold text-gray-800 group-hover:text-blue-600 transition-colors line-clamp-1 pr-6">
                  {project.ProjectName}
                </h3>
                <p className="text-gray-500 text-xs mt-2 line-clamp-3 leading-relaxed">
                  {project.Description || "Không có mô tả dự án."}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-gray-100 flex flex-col gap-1">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-tight">
                  Bắt đầu: {new Date(project.StartDate).toLocaleDateString('vi-VN')}
                </span>
                {project.EndDate && (
                  <span className="text-[10px] font-bold text-red-400 uppercase tracking-tight">
                    Hết hạn: {new Date(project.EndDate).toLocaleDateString('vi-VN')}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <CreateProjectModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onProjectCreated={fetchProjects} 
      />

      <EditProjectModal 
        isOpen={isEditModalOpen}
        onClose={() => { setIsEditModalOpen(false); setProjectToEdit(null); }}
        project={projectToEdit}
        onProjectUpdated={fetchProjects}
      />
    </div>
  );
};

export default Dashboard;