require('dotenv').config();

const express = require('express');
const cors = require('cors');
const fileUpload = require('express-fileupload');

const webRouter = require('./routers/WebRouter')
const authRouter = require('./routers/AuthRouter');

const server = express();
const frontendOrigin = process.env.FRONTEND_ORIGIN || 'http://localhost:5173';

server.use(cors({ origin: frontendOrigin }));

server.use(express.json());
server.use(fileUpload({
    limits: { fileSize: Number(process.env.MAX_UPLOAD_BYTES || 5 * 1024 * 1024) },
    abortOnLimit: true,
}));
server.use(express.urlencoded());

server.use("/acrodesk",webRouter);
server.use("/auth",authRouter);


server.use((req, res) => {
    res.status(404).json({ status: false, msg: 'Route not found', data: null, error: null });
});

server.use((err, req, res, next) => {
    console.error(err);
    if (res.headersSent) return next(err);
    res.status(500).json({ status: false, msg: 'Internal server error', data: null, error: null });
});

const port = Number(process.env.PORT || 1432);
server.listen(port, () => {
    console.log(`Server Running : http://localhost:${port}`);
});
