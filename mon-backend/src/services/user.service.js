import { userRepository } from "../repositories/user.repository.js";

export const userService = {

    async listAll(){
        return userRepository.getAll();
    },

    async createUser(){
        // A completer après
    }
}