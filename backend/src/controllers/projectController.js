const { sql, poolPromise } = require('../config/dbConfig');

const createProject = async (req, res) => {
    try {
        const { ProjectName, Description, EndDate } = req.body;
        // Lấy UserID của người đang đăng nhập từ verifyToken middleware
        const creatorId = req.user.UserID; 

        if (!ProjectName) {
            return res.status(400).json({ message: "Tên dự án không được để trống!" });
        }

        const pool = await poolPromise;
        
        // Sử dụng Transaction hoặc chạy tuần tự để đảm bảo tính toàn vẹn
        // Bước 1: Chèn dự án và lấy ra ID vừa tạo bằng OUTPUT INSERTED.ProjectID
        const result = await pool.request()
            .input('name', sql.NVarChar, ProjectName)
            .input('desc', sql.NVarChar, Description)
            .input('end', sql.DateTime, EndDate || null)
            .query(`
                INSERT INTO Projects (ProjectName, Description, EndDate) 
                OUTPUT INSERTED.ProjectID
                VALUES (@name, @desc, @end)
            `);

        const newProjectId = result.recordset[0].ProjectID;

        // Bước 2: Tự động thêm người tạo vào danh sách thành viên dự án
        await pool.request()
            .input('pId', sql.Int, newProjectId)
            .input('uId', sql.Int, creatorId)
            .query(`
                INSERT INTO ProjectMembers (ProjectID, UserID, AddedDate) 
                VALUES (@pId, @uId, GETDATE())
            `);

        res.status(201).json({ 
            message: "Tạo dự án thành công!", 
            projectId: newProjectId 
        });
    } catch (error) {
        console.error("Lỗi Controller:", error);
        res.status(500).json({ error: "Lỗi hệ thống: " + error.message });
    }
};
const getAllProjects = async (req, res) => {
    try {
        // Lấy UserID từ middleware verifyToken (đã có trong req.user)
        const userId = req.user.UserID; 

        const pool = await poolPromise;
        
        // SỬA ĐỔI: Chỉ SELECT những dự án nằm trong bảng ProjectMembers của User này
        const result = await pool.request()
            .input('uId', sql.Int, userId)
            .query(`
                SELECT p.* 
                FROM Projects p
                JOIN ProjectMembers pm ON p.ProjectID = pm.ProjectID
                WHERE pm.UserID = @uId
                ORDER BY p.StartDate DESC
            `);

        res.json(result.recordset);
    } catch (error) {
        console.error("Lỗi lấy danh sách dự án theo User:", error);
        res.status(500).json({ error: "Lỗi hệ thống: " + error.message });
    }
};

const inviteMember = async (req, res) => {
    const { projectId } = req.params;
    const { email } = req.body;
    try {
        const pool = await poolPromise;
        const userCheck = await pool.request()
            .input('email', sql.VarChar, email)
            .query('SELECT UserID FROM Users WHERE UserEmail = @email');

        if (userCheck.recordset.length === 0) {
            return res.status(404).json({ message: "Không tìm thấy người dùng!" });
        }

        const userId = userCheck.recordset[0].UserID;
        const memberCheck = await pool.request()
            .input('pId', sql.Int, projectId)
            .input('uId', sql.Int, userId)
            .query('SELECT * FROM ProjectMembers WHERE ProjectID = @pId AND UserID = @uId');

        if (memberCheck.recordset.length > 0) {
            return res.status(400).json({ message: "Đã là thành viên!" });
        }

        await pool.request()
            .input('pId', sql.Int, projectId)
            .input('uId', sql.Int, userId)
            .query('INSERT INTO ProjectMembers (ProjectID, UserID) VALUES (@pId, @uId)');

        res.json({ message: "Mời thành công!" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Lấy danh sách thành viên kèm Avatar để hiện lên Header
const getProjectMembers = async (req, res) => {
    const { projectId } = req.params;
    try {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('pId', sql.Int, projectId)
            .query(`
                SELECT u.UserID, u.FullName, u.UserName, u.UserEmail as Email, u.AvatarUrl 
                FROM Users u
                JOIN ProjectMembers pm ON u.UserID = pm.UserID
                WHERE pm.ProjectID = @pId
            `);
        res.json(result.recordset);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const updateProject = async (req, res) => {
    const { projectId } = req.params;
    const { ProjectName, Description, StartDate, EndDate } = req.body;

    try {
        if (!ProjectName) {
            return res.status(400).json({ message: "Tên dự án không được để trống!" });
        }

        const pool = await poolPromise;
        await pool.request()
            .input('pId', sql.Int, projectId)
            .input('name', sql.NVarChar, ProjectName)
            .input('desc', sql.NVarChar, Description)
            .input('start', sql.DateTime, StartDate)
            .input('end', sql.DateTime, EndDate || null)
            .query(`
                UPDATE Projects 
                SET ProjectName = @name, Description = @desc, StartDate = @start, EndDate = @end
                WHERE ProjectID = @pId
            `);

        res.json({ message: "Cập nhật dự án thành công!" });
    } catch (error) {
        console.error("Lỗi Update Project:", error);
        res.status(500).json({ error: "Lỗi hệ thống: " + error.message });
    }
};

// XÓA DỰ ÁN
const deleteProject = async (req, res) => {
    const { projectId } = req.params;

    try {
        const pool = await poolPromise;

        // 1. Xóa thành viên của dự án trước
        await pool.request()
            .input('pId', sql.Int, projectId)
            .query('DELETE FROM ProjectMembers WHERE ProjectID = @pId');

        // 2. Xóa các Task thuộc dự án này (nếu bạn chưa để CASCADE ở DB)
        await pool.request()
            .input('pId', sql.Int, projectId)
            .query('DELETE FROM Tasks WHERE ProjectID = @pId');

        // 3. Cuối cùng mới xóa dự án
        await pool.request()
            .input('pId', sql.Int, projectId)
            .query('DELETE FROM Projects WHERE ProjectID = @pId');

        res.json({ message: "Đã xóa dự án thành công!" });
    } catch (error) {
        console.error("Lỗi khi xóa dự án:", error);
        res.status(500).json({ error: "Lỗi hệ thống: " + error.message });
    }
};

module.exports = { 
    createProject, 
    getAllProjects, 
    inviteMember, 
    getProjectMembers,
    updateProject,
    deleteProject 
};