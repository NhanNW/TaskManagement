const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(403).json({ message: "Truy cập bị từ chối. Bạn cần đăng nhập!" });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded; 
        next();
    } catch (error) {
        return res.status(401).json({ message: "Token không hợp lệ hoặc đã hết hạn!" });
    }
};


const isManager = (req, res, next) => {
    if (req.user.Role !== 'Manager') {
        return res.status(403).json({ message: "Chỉ Manager mới có quyền thực hiện hành động này!" });
    }
    next();
};

module.exports = { verifyToken, isManager };