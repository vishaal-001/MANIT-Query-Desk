require('dotenv').config()

const express = require('express')
const cors = require('cors')

const webRouter = require('./routers/WebRouter')
const authRouter = require('./routers/AuthRouter')

const server = express()
const frontendOrigin = process.env.FRONTEND_ORIGIN || 'http://localhost:5173'

server.use(cors({ origin: frontendOrigin }))

server.use(express.json())
server.use(express.urlencoded({ extended: false }))

server.use('/manitdesk', webRouter)
server.use('/auth', authRouter)


server.use((req, res) => {
    res.status(404).json({ status: false, msg: 'Route not found', data: null, error: null })
})

server.use((err, req, res, next) => {
    console.error(err)
    if (res.headersSent) return next(err)
    res.status(500).json({ status: false, msg: 'Internal server error', data: null, error: null })
})

const port = Number.parseInt(process.env.PORT || '1432', 10)
if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be an integer between 1 and 65535.')
}

server.listen(port, () => {
    console.log(`Server Running : http://localhost:${port}`)
})
