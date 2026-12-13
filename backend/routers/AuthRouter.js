const router = require('express').Router()

const adminRouter = require('./AdminRouter')
const hodRouter = require('./HODRouter')
const facultyRouter = require('./FacultyRouter')
const studentRouter = require('./StudentRouter')
const documentRouter = require('./DocumentRouter')
const announcementRouter = require('./AnnouncementRouter')
const queryRouter = require('./QueryRouter')
const registrationRouter = require('./RegistrationRouter')

const ApiResponse = require('../utils/ApiResponse')
const {verifyToken} = require('../utils/JWTConfig')
const { User } = require('../models')

router.use((req,res,next)=>
{
    const authHeader = req.headers.authorization
    if (!authHeader || !authHeader.startsWith('Bearer '))
        return res.status(401).json(new ApiResponse(false,"Token Not Found or Malformed !",null,null))
    else
    {
        const token = authHeader.slice(7).trim()
        if (!token) return res.status(401).json(new ApiResponse(false,"Token Not Found or Malformed !",null,null))
        verifyToken(token,(err,tokendata)=>
        {
            if (err)
               return res.status(401).json(new ApiResponse(false,"Token Invalid or Expired !",null,null))
            else
            {
                User.findByPk(tokendata.userid, { attributes: ['id', 'active_status', 'role', 'email_verified', 'registration_status'] })
                    .then((user) => {
                        if (!user || !user.active_status) return res.status(401).json(new ApiResponse(false,"Account is inactive",null,null))
                        if (user.registration_status === 'pending_approval' || user.registration_status === 'rejected') return res.status(401).json(new ApiResponse(false,"Account is not approved",null,null))
                        if (user.role === 'student' && user.email_verified === false) return res.status(401).json(new ApiResponse(false,"Email verification required",null,null))
                        req.loginuser = tokendata
                        return next()
                    })
                    .catch(() => res.status(401).json(new ApiResponse(false,"Authentication unavailable",null,null)))
            }
        })
    }
})


router.use("/admin",adminRouter)
router.use("/hod",hodRouter)
router.use("/faculty",facultyRouter)
router.use("/student",studentRouter)
router.use('/documents', documentRouter)
router.use('/announcements', announcementRouter)
router.use('/queries', queryRouter)
router.use('/registration-requests', registrationRouter)

module.exports  = router
