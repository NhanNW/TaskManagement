const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');
const { verifyToken, isManager } = require('../middleware/authMiddleware');

router.post('/', verifyToken, isManager, taskController.createTask);
router.put('/update-status', verifyToken, taskController.updateTaskStatus);
router.get('/project/:projectId', verifyToken, taskController.getTasksByProject);
router.get('/:taskId/history', verifyToken, taskController.getTaskHistory);
router.delete('/:taskId', verifyToken, isManager, taskController.deleteTask);
router.put('/:taskId', verifyToken, taskController.updateTaskDetail);

// --- CÁC ROUTE PHÂN TÍCH (ANALYTICS) ---

// Thống kê trạng thái Task (Doughnut Chart)
router.get('/analytics/stats/:projectId', verifyToken, taskController.getProjectTaskStats);

// Thống kê hiệu suất thành viên (Bar Chart) - Chỉ Manager mới được xem
router.get('/analytics/performance/:projectId', verifyToken, isManager, taskController.getMemberPerformance);

// Danh sách Task quá hạn (Alerts)
router.get('/analytics/overdue/:projectId', verifyToken, taskController.getOverdueTasks);

module.exports = router;