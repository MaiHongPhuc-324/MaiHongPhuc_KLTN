require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const viewEngine = require('./config/viewEngine');
const initWebRoutes = require('./routes/web'); // Giữ lại cái này
const connectDB = require('./config/connectDB');

let app = express();

// 1. Cấu hình CORS (Phải đúng tham số next)
app.use(function (req, res, next) {
    res.setHeader('Access-Control-Allow-Origin', process.env.URL_REACT || "*");
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS, PUT, PATCH, DELETE');
    res.setHeader('Access-Control-Allow-Headers', 'X-Requested-With,content-type');
    next();
});

// 2. Cấu hình Body-parser (PHẢI ĐẶT TRƯỚC ROUTE)
app.use(bodyParser.json({ limit: '50mb' }));
app.use(bodyParser.urlencoded({ limit: '50mb', extended: true }));

// 3. Khởi tạo View Engine
viewEngine(app);

// 4. Khởi tạo Routes
// Theo file web.js bạn gửi lúc trước, nó đang export 'router'.
// Cách dùng đúng nhất cho cấu trúc đó là:
// app.use('/', initWebRoutes);
initWebRoutes(app);
// 5. Kết nối Database
connectDB();

// 6. Định nghĩa Port
let port = process.env.PORT || 8080;

app.listen(port, () => {
    console.log(`Backend Nodejs is running on the port: ${port}`);
});