const router = require('express').Router();

const adminRouter = require('./AdminRouter');
const hodRouter = require('./HODRouter');
const facultyRouter = require('./FacultyRouter');
const studentRouter = require('./StudentRouter');

const ApiResponse = require('../utils/ApiResponse');
const {verifyToken} = require('../utils/JWTConfig')

router.use((req,res,next)=>
{
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer '))
        return res.status(401).json(new ApiResponse(false,"Token Not Found or Malformed !",null,null));
    else
    {
        const token = authHeader.slice(7).trim();
        if (!token) return res.status(401).json(new ApiResponse(false,"Token Not Found or Malformed !",null,null));
        verifyToken(token,(err,tokendata)=>
        {
            if (err)
               return res.status(401).json(new ApiResponse(false,"Token Invalid or Expired !",null,null));
            else
            {
                req.loginuser = tokendata;
                return next();
            }
        })
    }
});


router.use("/admin",adminRouter);
router.use("/hod",hodRouter);
router.use("/faculty",facultyRouter);
router.use("/student",studentRouter);

module.exports  = router;
