const { sql, poolPromise } = require('../config/dbConfig');

const createTask = async (req, res) => {
    const pool = await poolPromise;
    const transaction = new sql.Transaction(pool);

    try {
        const { ProjectID, Title, Description, Status, Priority, Deadline, AssignedTo } = req.body;

        // 1. Kiểm tra đầu vào cơ bản
        if (!ProjectID || !Title || !Deadline || !AssignedTo) {
            return res.status(400).json({ message: "Vui lòng nhập đầy đủ các trường bắt buộc!" });
        }

        await transaction.begin();

        // 2. KIỂM TRA BẢO MẬT: Người được gán có thuộc dự án này không?
        // Giả sử bảng trung gian của bạn tên là ProjectMembers (hoặc tên tương ứng trong DB của bạn)
        const memberCheck = await transaction.request()
            .input('pid', sql.Int, ProjectID)
            .input('uid', sql.Int, AssignedTo)
            .query(`SELECT 1 FROM ProjectMembers WHERE ProjectID = @pid AND UserID = @uid`);

        if (memberCheck.recordset.length === 0) {
            await transaction.rollback();
            return res.status(403).json({ 
                message: "Lỗi: Người dùng này không thành viên của dự án này. Không thể gán task!" 
            });
        }

        // 3. Tạo Task mới
        const taskResult = await transaction.request()
            .input('pid', sql.Int, ProjectID)
            .input('title', sql.NVarChar, Title)
            .input('desc', sql.NVarChar, Description)
            .input('status', sql.NVarChar, Status || 'Open')
            .input('priority', sql.NVarChar, Priority || 'Medium')
            .input('deadline', sql.DateTime, Deadline)
            .query(`INSERT INTO Tasks (ProjectID, Title, Description, Status, Priority, Deadline) 
                    OUTPUT INSERTED.TaskID
                    VALUES (@pid, @title, @desc, @status, @priority, @deadline)`);

        const newTaskID = taskResult.recordset[0].TaskID;

        // 4. Gán Task cho User
        await transaction.request()
            .input('tid', sql.Int, newTaskID)
            .input('uid', sql.Int, AssignedTo)
            .input('assignedDate', sql.DateTime, new Date())
            .query(`INSERT INTO TaskAssignment (TaskID, UserID, AssignedDate) 
                    VALUES (@tid, @uid, @assignedDate)`);

        await transaction.commit();
        res.status(201).json({ message: "Tạo và gán Task thành công!", TaskID: newTaskID });

    } catch (error) {
        if (transaction) await transaction.rollback();
        res.status(500).json({ error: "Lỗi hệ thống: " + error.message });
    }
};

module.exports = { createTask };

const updateTaskStatus = async (req, res) => {
    const pool = await poolPromise;
    const transaction = new sql.Transaction(pool);

    try {
        const { TaskID, NewStatus } = req.body;
        const UserID = req.user.UserID;

        await transaction.begin();

        const oldTask = await transaction.request()
            .input('tid', sql.Int, TaskID)
            .query('SELECT Status FROM Tasks WHERE TaskID = @tid');

        if (oldTask.recordset.length === 0) {
            return res.status(404).json({ message: "Không tìm thấy công việc!" });
        }
        const oldStatus = oldTask.recordset[0].Status;

        await transaction.request()
            .input('tid', sql.Int, TaskID)
            .input('status', sql.NVarChar, NewStatus)
            .query('UPDATE Tasks SET Status = @status WHERE TaskID = @tid');

        await transaction.request()
            .input('tid', sql.Int, TaskID)
            .input('uid', sql.Int, UserID)
            .input('old', sql.NVarChar, oldStatus)
            .input('new', sql.NVarChar, NewStatus)
            .query(`INSERT INTO TaskHistory (TaskID, ChangedBy, OldStatus, NewStatus) 
                    VALUES (@tid, @uid, @old, @new)`);

        await transaction.commit();
        res.json({ message: "Cập nhật trạng thái thành công!" });

    } catch (error) {
        if (transaction) await transaction.rollback();
        res.status(500).json({ error: error.message });
    }
};

const getTasksByProject = async (req, res) => {
    try {
        const { projectId } = req.params;
        const pool = await poolPromise;
        
        const result = await pool.request()
            .input('pid', sql.Int, projectId)
            .query(`
                SELECT t.*, u.FullName as AssignedToName 
                FROM Tasks t
                LEFT JOIN TaskAssignment ta ON t.TaskID = ta.TaskID
                LEFT JOIN Users u ON ta.UserID = u.UserID
                WHERE t.ProjectID = @pid
            `);
            
        res.json(result.recordset);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const getTaskHistory = async (req, res) => {
    try {
        const { taskId } = req.params;
        const pool = await poolPromise;
        const result = await pool.request()
            .input('tid', sql.Int, taskId)
            .query(`
                SELECT h.*, u.FullName as ChangedByName 
                FROM TaskHistory h
                JOIN Users u ON h.ChangedBy = u.UserID
                WHERE h.TaskID = @tid
                ORDER BY h.ChangedDay DESC
            `);
        res.json(result.recordset);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const deleteTask = async (req, res) => {
    const pool = await poolPromise;
    const transaction = new sql.Transaction(pool);
    try {
        const { taskId } = req.params;
        await transaction.begin();

        await transaction.request().input('tid', sql.Int, taskId).query('DELETE FROM TaskAssignment WHERE TaskID = @tid');
        await transaction.request().input('tid', sql.Int, taskId).query('DELETE FROM TaskHistory WHERE TaskID = @tid');
        await transaction.request().input('tid', sql.Int, taskId).query('DELETE FROM Tasks WHERE TaskID = @tid');

        await transaction.commit();
        res.json({ message: "Xóa công việc thành công!" });
    } catch (error) {
        if (transaction) await transaction.rollback();
        res.status(500).json({ error: error.message });
    }
};

const updateTaskDetail = async (req, res) => {
    const pool = await poolPromise;
    try {
        const { taskId } = req.params;
        const { Title, Description, Priority, Deadline, Status } = req.body;

        await pool.request()
            .input('tid', sql.Int, taskId)
            .input('title', sql.NVarChar, Title)
            .input('desc', sql.NVarChar, Description)
            .input('priority', sql.NVarChar, Priority)
            .input('deadline', sql.DateTime, Deadline)
            .input('status', sql.NVarChar, Status)
            .query(`UPDATE Tasks 
                    SET Title = @title, Description = @desc, Priority = @priority, Deadline = @deadline, Status = @status 
                    WHERE TaskID = @tid`);

        res.json({ message: "Cập nhật thông tin công việc thành công!" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// 7. Thống kê tổng quan cho một dự án (Vẽ biểu đồ tròn Doughnut)
const getProjectTaskStats = async (req, res) => {
    try {
        const { projectId } = req.params;
        const pool = await poolPromise;
        
        // Query lấy số lượng task theo từng status
        const result = await pool.request()
            .input('pid', sql.Int, projectId)
            .query(`
                SELECT Status, COUNT(*) as Count 
                FROM Tasks 
                WHERE ProjectID = @pid
                GROUP BY Status
            `);
            
        res.json(result.recordset);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// 8. Thống kê hiệu suất thành viên (Vẽ biểu đồ cột Bar Chart)
const getMemberPerformance = async (req, res) => {
    try {
        const { projectId } = req.params;
        const pool = await poolPromise;
        
        // Query đếm số task đã xong (Done) so với tổng task của mỗi người trong dự án
        const result = await pool.request()
            .input('pid', sql.Int, projectId)
            .query(`
                SELECT 
                    u.FullName,
                    COUNT(t.TaskID) as TotalTasks,
                    SUM(CASE WHEN t.Status = 'Done' THEN 1 ELSE 0 END) as CompletedTasks
                FROM Users u
                JOIN TaskAssignment ta ON u.UserID = ta.UserID
                JOIN Tasks t ON ta.TaskID = t.TaskID
                WHERE t.ProjectID = @pid
                GROUP BY u.FullName
            `);
            
        res.json(result.recordset);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// 9. Lấy thống kê Task quá hạn (Làm thẻ thông báo Alerts)
const getOverdueTasks = async (req, res) => {
    try {
        const { projectId } = req.params;
        const pool = await poolPromise;
        
        const result = await pool.request()
            .input('pid', sql.Int, projectId)
            .query(`
                SELECT TaskID, Title, Deadline, Status 
                FROM Tasks 
                WHERE ProjectID = @pid 
                AND Deadline < GETDATE() 
                AND Status != 'Done'
            `);
            
        res.json(result.recordset);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};


module.exports = { 
    createTask, 
    updateTaskStatus, 
    getTasksByProject, 
    getTaskHistory, 
    deleteTask,
    updateTaskDetail,
    getProjectTaskStats,        
    getMemberPerformance,   
    getOverdueTasks       
};