const router = require('express').Router();
const ApiResponse = require('../utils/ApiResponse');
const {Query, Document} = require('../models');
const { validateQuery } = require('../utils/validation');

router.use((req,res,next)=>
{
    if(req.loginuser.role!='student')
        return res.status(403).json(new ApiResponse(false,"UnAuthorized Access",null,null));
    else    
        next()
});

// subject  , query_text
router.post("/askquery",async (req,res)=>
{
    try{
        const validationError = validateQuery(req.body);
        if (validationError) return res.status(400).json(new ApiResponse(false, validationError, null, null));
        const obj = { subject: req.body.subject.trim(), query_text: req.body.query_text.trim(), queryby: req.loginuser.userid, status: "open", isactive: true };
    
        const newobj = await Query.create(obj);
        res.json(new ApiResponse(true,"Query Saved !",newobj,null));
    }catch(err){
        console.error(err);
        res.status(500).json(new ApiResponse(false,"Query Not Saved !",null,null));
    }
});

router.get("/myqueries",async(req,res)=>
{
    const queryby = req.loginuser.userid;
    const data = await Query.findAll({
        where : {queryby},
        include : 'answers'
    });
    res.json(new ApiResponse(true,"Query Records !",data,null));
});

router.patch("/changestatus/:qid",async (req,res)=>
{
    const id = req.params.qid;
    const obj = await Query.findOne({ where: { id, queryby: req.loginuser.userid } });
    if(obj==null)
        return res.status(404).json(new ApiResponse(false,"Query Not Found !", null, null));
    else{
        obj.status = obj.isactive?'closed':'open';
        obj.isactive = !obj.isactive;
        const newObj = await obj.save();
        return res.json(new ApiResponse(true,"Query Status Changed !",newObj));
    }
});

router.get("/docslist", async (req, res) => {
    const list = await Document.findAll();
    res.json(new ApiResponse(true, "Document Records !", list, null));
});


module.exports  = router;
