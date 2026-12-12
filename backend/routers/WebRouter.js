const router = require('express').Router();
const {User} = require('../models/index');
const ApiResponse = require('../utils/ApiResponse');
const constants = require('../utils/SystemConstants')

const {generateToken} = require('../utils/JWTConfig');
const bcrypt = require('bcryptjs');
const { rateLimit } = require('express-rate-limit');
const { validateRegistration } = require('../utils/validation');

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: new ApiResponse(false, 'Too many login attempts. Try again later.', null, null),
});

router.post("/register",async (req,res)=>
{
    try{
        const validationError = validateRegistration(req.body);
        if (validationError) return res.status(400).json(new ApiResponse(false, validationError, null, null));
        const { name, email, password, department } = req.body;
        const passwordHash = await bcrypt.hash(password, 12);
        await User.create({ name: name.trim(), email: email.trim().toLowerCase(), password: passwordHash, department, role: 'student', active_status: true });
        res.json(new ApiResponse(true,"Registeration Done",null,null));
    }catch(err){
        if (err.name === 'SequelizeUniqueConstraintError') return res.status(409).json(new ApiResponse(false,"Email is already registered",null,null));
        console.error(err);
        return res.status(500).json(new ApiResponse(false,"Registeration Failed",null,null));
    }
});

router.post("/login", loginLimiter, async (req,res)=>
{
    const {email,password} = req.body;
    if(email==undefined || email.length==0)
        res.json(new ApiResponse(false,"Email Not Found",null,null));
    else if(password==undefined || password.length==0)
            res.json(new ApiResponse(false,"Password Not Found",null,null));
        else
        {
            const userobj = await User.findOne({ where : {email: email.trim().toLowerCase(), active_status: true} });
            const passwordMatches = userobj && await bcrypt.compare(password, userobj.password);
            if(!userobj || !passwordMatches)
                return res.status(401).json(new ApiResponse(false,"Email or Password Invalid",null,null));
            else
            {
                const token = generateToken(userobj.id,userobj.role);
                return res.json(new ApiResponse(true,"Login Success",{
                    name : userobj.name ,
                    role : userobj.role,
                    token
                },null));
            }
        }
});


router.get("/constants",(req,res)=>
{
    res.json(new ApiResponse(true,"Constants Data",{ ...constants, roles: constants.publicRoles }));
})

module.exports = router;
