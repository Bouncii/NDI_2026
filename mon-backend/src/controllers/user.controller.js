import { userService } from "../services/user.service.js";

export const userController = {

    async getAll(req, res, next){
        try{
            const users = await userService.listAll();
            res.json(users);
        }catch(err){
            next(err)
        }
    }


}