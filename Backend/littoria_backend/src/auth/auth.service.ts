import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/entities/user.entity'

@Injectable()
export class AuthService {
    constructor(
        @InjectRepository(User)
        private readonly userRepository : Repository <User>
    ){}
    async signIn(user : any){
        const {username, password} = user;
        const currentUser = await this.userRepository.findOneBy({username: username, password: password});
        if(!currentUser){
            return {
                success : false,
                message : 'user not found'
            }
        } else {
            return {
                currentUser : currentUser, 
                success : true,
                message : 'user found'
            }
        }
    }  
}
