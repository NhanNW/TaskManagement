const sql = require('mssql');
require('dotenv').config();

const dbConfig = {
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    server: process.env.DB_SERVER,
    database: process.env.DB_DATABASE,
    options: {
        encrypt: true, 
        trustServerCertificate: true, 
        instanceName: 'SQLEXPRESS' 
    },
    port: 1433 
};

const poolPromise = new sql.ConnectionPool(dbConfig)
    .connect()
    .then(pool => {
        console.log('Đã kết nối thành công tới SQL Server: ' + process.env.DB_DATABASE);
        return pool;
    })
    .catch(err => {
        console.log('Kết nối thất bại! Hãy kiểm tra lại SQL Server Services và file .env');
        console.error(err);
    });

module.exports = {
    sql,
    poolPromise
};