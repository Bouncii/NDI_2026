import { Router } from "express";
import { pingDbTest } from "../config/db.js";
import userRoutes from './user.route.js';

const router = Router();

router.get('/health', async (req, res, next)=>{
    try{
        await pingDbTest();
        res.json({status:'ok', database: 'connected'});
    }catch(err){
        next(err);
    }
})

router.use('/users', userRoutes);
export default router;