const express = require('express');
const router = express.Router();
const projectController = require('../controllers/projectController');
const { verifyToken, isManager } = require('../middleware/authMiddleware');


router.get('/', verifyToken, projectController.getAllProjects);

router.post('/', verifyToken, isManager, projectController.createProject);

// Mời thành viên vào dự án
// Endpoint: POST /api/projects/:projectId/invite
router.post('/:projectId/invite', verifyToken, isManager, projectController.inviteMember);
router.get('/:projectId/members', verifyToken, projectController.getProjectMembers);

router.put('/:projectId', verifyToken, isManager, projectController.updateProject);
router.delete('/:projectId', verifyToken, isManager, projectController.deleteProject);

module.exports = router;