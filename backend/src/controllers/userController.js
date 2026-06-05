const { sql, poolPromise } = require('../config/dbConfig');
const bcrypt = require('bcryptjs');
const validator = require('validator'); 
const jwt = require('jsonwebtoken');

// 1. Đăng ký
const registerUser = async (req, res) => {
    try {
        const { UserName, UserEmail, Password, FullName, Role } = req.body;
        if (!UserName || !UserEmail || !Password || !FullName || !Role) {
            return res.status(400).json({ message: "Vui lòng điền đầy đủ tất cả các trường!" });
        }
        if (!validator.isEmail(UserEmail)) {
            return res.status(400).json({ message: "Email không đúng định dạng!" });
        }
        const pool = await poolPromise;
        const checkUser = await pool.request()
            .input('username', sql.NVarChar, UserName)
            .input('email', sql.NVarChar, UserEmail)
            .query('SELECT UserID FROM Users WHERE UserName = @username OR UserEmail = @email');

        if (checkUser.recordset.length > 0) {
            return res.status(400).json({ message: "Tên đăng nhập hoặc Email đã tồn tại!" });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(Password, salt);

        await pool.request()
            .input('username', sql.NVarChar, UserName)
            .input('email', sql.NVarChar, UserEmail)
            .input('pass', sql.NVarChar, hashedPassword)
            .input('name', sql.NVarChar, FullName)
            .input('role', sql.NVarChar, Role)
            .query(`INSERT INTO Users (UserName, UserEmail, Password, FullName, Role) VALUES (@username, @email, @pass, @name, @role)`);

        res.status(201).json({ message: "Đăng ký thành công!" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// 2. Đăng nhập
const loginUser = async (req, res) => {
    try {
        const { UserEmail, Password } = req.body;
        const pool = await poolPromise;
        const result = await pool.request()
            .input('email', sql.NVarChar, UserEmail)
            .query('SELECT * FROM Users WHERE UserEmail = @email');

        const user = result.recordset[0];
        if (!user || !(await bcrypt.compare(Password, user.Password))) {
            return res.status(401).json({ message: "Email hoặc mật khẩu không chính xác!" });
        }

        const token = jwt.sign(
            { UserID: user.UserID, Role: user.Role },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        res.json({ message: "Đăng nhập thành công!", token, user: { UserID: user.UserID, FullName: user.FullName, Role: user.Role } });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// 3. Lấy toàn bộ Member (Cho Manager)
const getAllMembers = async (req, res) => {
    try {
        const pool = await poolPromise;
        const result = await pool.request().query("SELECT UserID, UserName, FullName, Role FROM Users WHERE Role = 'Member'");
        res.json(result.recordset);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// 4. Lấy Profile cá nhân
const getProfile = async (req, res) => {
    try {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('id', sql.Int, req.user.UserID)
            .query("SELECT UserID, UserName, UserEmail, FullName, Role, AvatarUrl FROM Users WHERE UserID = @id");
        
        if (result.recordset.length === 0) return res.status(404).json({ message: "Không tìm thấy user" });
        res.json(result.recordset[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// 5. Cập nhật Profile
const updateProfile = async (req, res) => {
    // Nhận thêm password từ req.body
    const { FullName, AvatarUrl, password } = req.body;
    
    try {
        if (!password) {
            return res.status(400).json({ message: "Vui lòng nhập mật khẩu xác nhận!" });
        }

        const pool = await poolPromise;

        // BƯỚC 1: Lấy mật khẩu hiện tại trong DB để đối soát
        const userResult = await pool.request()
            .input('userId', sql.Int, req.user.UserID)
            .query('SELECT Password FROM Users WHERE UserID = @userId');

        if (userResult.recordset.length === 0) {
            return res.status(404).json({ message: "Người dùng không tồn tại!" });
        }

        const storedHashedPassword = userResult.recordset[0].Password;

        // BƯỚC 2: Kiểm tra mật khẩu nhập vào có đúng không
        const isMatch = await bcrypt.compare(password, storedHashedPassword);
        if (!isMatch) {
            return res.status(401).json({ message: "Mật khẩu xác nhận không chính xác!" });
        }

        // BƯỚC 3: Nếu đúng mật khẩu, tiến hành cập nhật thông tin
        await pool.request()
            .input('userId', sql.Int, req.user.UserID)
            .input('name', sql.NVarChar, FullName)
            .input('avatar', sql.NVarChar, AvatarUrl)
            .query('UPDATE Users SET FullName = @name, AvatarUrl = @avatar WHERE UserID = @userId');

        res.json({ message: "Cập nhật thông tin thành công!" });

    } catch (error) {
        console.error("Lỗi cập nhật profile:", error);
        res.status(500).json({ error: "Lỗi hệ thống: " + error.message });
    }
};

// 6. Đổi mật khẩu
const changePassword = async (req, res) => {
    const { oldPassword, newPassword } = req.body;
    try {
        const pool = await poolPromise;
        const user = await pool.request()
            .input('userId', sql.Int, req.user.UserID)
            .query('SELECT Password FROM Users WHERE UserID = @userId');

        const isMatch = await bcrypt.compare(oldPassword, user.recordset[0].Password);
        if (!isMatch) return res.status(400).json({ message: "Mật khẩu cũ không chính xác!" });

        const salt = await bcrypt.genSalt(10);
        const hashedNewPassword = await bcrypt.hash(newPassword, salt);

        await pool.request()
            .input('userId', sql.Int, req.user.UserID)
            .input('newPass', sql.NVarChar, hashedNewPassword)
            .query('UPDATE Users SET Password = @newPass WHERE UserID = @userId');

        res.json({ message: "Đổi mật khẩu thành công!" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = { 
    registerUser, 
    loginUser, 
    getAllMembers, 
    getProfile, 
    updateProfile, 
    changePassword 
};