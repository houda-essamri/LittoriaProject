import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { Repository } from 'typeorm';
import { StoriesModule } from '../stories/stories.module';
import { Story } from '../stories/entities/story.entity';
import { Like } from 'src/stories/entities/like.entity';
@Injectable()
export class UsersService {
    constructor(
        @InjectRepository(User)
        private readonly userRepository : Repository <User>,
        @InjectRepository(Story)
        private storyRepository: Repository<Story>,
        @InjectRepository(Like)
        private likeRepository: Repository<Like>,
    ){}

    async signUp(user : any){
        const {username, email, password} = user;
        const checkemail = await this.findByEmail(email);
        const checkUsername = await this.findByUsername(username);

        if(checkemail){
            return {
                success : false,
                message : 'email already used'
            }
        } else if(checkUsername) {
            return{
                success : false,
                message : 'Username already used'
            }
        } else {
            const newUser = this.userRepository.create(user);
            await this.userRepository.save(newUser);
            return{
                currentUser : newUser,
                success : true,
                message : 'User added successfully'
            }
        }

    }

    findByEmail(email : string){
        return this.userRepository.findOneBy({email : email});
    }

    findByUsername(username : string){
        return this.userRepository.findOneBy({username : username});
    }

    async updateBio(userId: number, bio: string) {
        const user = await this.userRepository.findOneBy({ id: userId });
        if (!user) 
            return { 
                success: false,
                message: 'User not found' 
            };

        user.bio = bio;
        await this.userRepository.save(user);

        return { success: true, message: 'Bio updated', currentUser: user };
    }

  async updateUsername(userId: number, username: string) {
    const user = await this.userRepository.findOneBy({ id: userId });
    if (!user) return { success: false, message: 'User not found' };

    user.username = username;
    await this.userRepository.save(user);

    return { success: true, message: 'Username updated', currentUser: user };
  }

  async getProfile(userId: number) {
    const user = await this.userRepository.findOne({ where: { id: userId }, relations: {stories : true, favorites: true} , order : {stories : {id : 'ASC'}}});

    if (!user) 
        return { 
            success: false, 
            message: 'User not found' 
        };

    const publishedWorks = user.stories.filter(story => story.status === 'PUBLISHED');

    return {
      success: true,
      user: {
        id: user.id,
        username: user.username,
        bio: user.bio,
        totalWorks: user.stories.length,
        publishedWorksCount: publishedWorks.length,
        stories: user.stories, 
      },
    };
  }

    async addToFavorites(currentUserId : number, storyId : number) {
    try {
        const user = await this.userRepository.findOne({ where : {id : currentUserId}, relations : {favorites : true}});
        const story = await this.storyRepository.findOne({where : {id : storyId}, relations : {favoritedBy : true}});
        if(!user || !story) {
            return {
                success : false,
                message : 'un probleme'
            }
        } else {
            const favoriteStory = user.favorites.some((s) => s.id === storyId);
            if(favoriteStory) {
                user.favorites = user.favorites.filter((s) => s.id !== storyId);
            } else {
                user.favorites.push(story);
            }
            await this.userRepository.save(user);
            return {
                user : user,
                success : true,
                isFavorited: !favoriteStory,
                message : 'add to favorites'
            }
        }
        } catch (error) {
            return {
                success : false,
                message : error.message
            }
        }
    }
 
    async manageLike(userId: number, storyId: number) {
        try {  
            const existingLike = await this.likeRepository.findOne({where: { user: { id: userId },story: { id: storyId }}});

            if (existingLike) {
                await this.likeRepository.remove(existingLike);
                return { 
                    success: true, 
                    isLiked: false 
                };
            } else {
                const newLike = this.likeRepository.create({user: { id: userId }, story: { id: storyId }});
                await this.likeRepository.save(newLike);
                return { 
                    success: true, 
                    isLiked: true 
                };
            }
        } catch (error) {
            return { 
                success: false, 
                message: error.message 
            };
        }
    }


    async getStoryStatus(userId: number, storyId: number) {
        
        const like = await this.likeRepository.findOne({where: { user: { id: userId }, story: { id: storyId }}});
        const user = await this.userRepository.findOne({where: { id: userId },relations: ['favorites']});
        const isFavorited = user?.favorites.some(f => Number(f.id) === Number(storyId)) || false;

        return {
            isLiked: !!like,
            isFavorited: isFavorited
        };
    }

    async getFavorteStories(userId : number){
        const user = await this.userRepository.findOne({where : {id : userId} , relations : {favorites : true}});
        if(user) {
            const activeFavorites = user.favorites.filter(story => story.status === 'PUBLISHED');
            return {
                success: true,
                stories : activeFavorites
            }
        } else {
            return {
                success : false
            }
        }
    }



    async getLikedStories(userId: number) {
        try {
            const likes = await this.likeRepository.find({
                where: { user: { id: userId } },
                relations: {story : true}
            });

            const stories = likes.map(like => like.story).filter(story => story.status === 'PUBLISHED');

            return {
                success: true,
                stories: stories
            };
        } catch (error) {
            return { success: false, message: error.message };
        }
    }


    async getPublicProfile(id: number) {
    const user = await this.userRepository.findOne({
      where: { id },
      relations: {
        stories: true, 
      },
    });

    if (!user) {
      return { success: false, message: 'User not found' };
    }

    const totalWorks = user.stories.length;
    const publishedWorksCount = user.stories.filter((s) => s.status === 'PUBLISHED',).length;

    return {
      success: true,
      user: {
        id: user.id,
        username: user.username,
        bio: user.bio,
        stories: user.stories, 
        totalWorks,
        publishedWorksCount,
      },
    };
  }
}
