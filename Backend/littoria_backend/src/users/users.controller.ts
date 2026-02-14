import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
    constructor (
        private readonly usersService : UsersService
    ) {}

    @Post('signUp')
    signUp(@Body() user: any){
        return this.usersService.signUp(user);
    }

    @Patch(':id/bio')
    async updateBio(@Param('id') id: number, @Body('bio') bio: string) {
        return this.usersService.updateBio(id, bio);
    }

    @Patch(':id/username')
    async updateUsername(@Param('id') id: number, @Body('username') username: string) {
        return this.usersService.updateUsername(id, username);
    }

    @Get(':id/profile')
    async getProfile(@Param('id') id: number) {
        return this.usersService.getProfile(+id);
    }

    @Post('addToFavorites')
    addToFavorites(@Body() body : {currentUserId : number, storyId : number}){
        return this.usersService.addToFavorites(body.currentUserId, body.storyId);
    }

    @Post('manageLike')
    manageLike(@Body() body : {userId : number, storyId : number}){
        return this.usersService.manageLike(body.userId, body.storyId);
    }

    @Get('story-status/:userId/:storyId')
    async getStatus(@Param('userId') userId: number, @Param('storyId') storyId: number) {
        return await this.usersService.getStoryStatus(userId, storyId);
    }

    @Get(':userId/favorites')
    getFavorteStories(@Param('userId') userId : number){
        return this.usersService.getFavorteStories(userId);
    }

    @Get(':userId/likes')
    getLikedStories(@Param('userId') userId: number) {
        return this.usersService.getLikedStories(userId);
    }

    @Get(':id/profilePub')
    async getProfilePublic(@Param('id') id: number) {
        return await this.usersService.getPublicProfile(id);
    }
}
