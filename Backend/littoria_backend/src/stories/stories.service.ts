import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Story } from './entities/story.entity';
import { Like, Repository } from 'typeorm';
import { Chapter } from './entities/chapter.entity';


@Injectable()
export class StoriesService {
    constructor(
        @InjectRepository(Story)
        private readonly storyRepository : Repository <Story>,

        @InjectRepository(Chapter)
        private readonly chapterRepository : Repository <Chapter>,


    ) {}

    async saveStory(story: Story) {
        try {
            const existingStory = await this.storyRepository.findOneBy({ 
            title: story.title, 
            cover: story.cover, 
            description: story.description
        });

        if (existingStory) {
            return {
                success: false,
                message: "Already have a story with the same details",
            };
        }
            const newStory = this.storyRepository.create(story);
            const savedStory = await this.storyRepository.save(newStory);

            return {
                story: savedStory,
                success: true,
                message: 'added to draft',
            };
        } catch (error) {
            console.error(error);
            return {
                success: false,
                message: 'failed to save story',
            };
        }
    }



async createChapter(chapter: Chapter) {
    try {
        const newChapter = this.chapterRepository.create(chapter);
        const savedChapter = await this.chapterRepository.save(newChapter);
        
        const ChapIWant = await this.chapterRepository.findOne({ 
            where: { id: savedChapter.id }, 
            relations: { story: true } 
        });

        if (ChapIWant && ChapIWant.story) {
           
            if (ChapIWant.story.status === 'PUBLISHED') {
                await this.chapterRepository.update(
                    { id: ChapIWant.id },
                    { status: 'PUBLISHED' }
                );
                savedChapter.status = 'PUBLISHED';
            } else {
                await this.chapterRepository.update(
                    { id: ChapIWant.id },
                    { status: 'DRAFT' }
                );
                savedChapter.status = 'DRAFT';
            }
        }

        return {
            success: true,
            chapter: savedChapter,
            message: 'Chapter added ',
        };

    } catch (error) {
        return {
            success: false,
            message: 'Failed to add the chapter',
            error: error.message,
        };
    }
}

    async getPublishedStories() {
        try {
            const stories = await this.storyRepository.find({ where: { status: 'PUBLISHED' }});
            return {
                success : true,
                stories : stories
            }
        } catch (error) {
            return{
                success : false
            }     
        }
    }


   async readStory(storyId : number){
        try {
            const story = await this.storyRepository.findOne({ where: { id: storyId }, relations: {author: true, chapters: true}, order: {chapters : {id : 'ASC'}}});
            if(story){
                return {
                    success : true,
                    story : story
                };
            } else {
                return {
                    success : false,
                };
            }
        } catch (error) {
            console.log(error);
            return{
                success : false
            };
        }
    }

    async readChapter(chapterId : number){
        try {
            const chapter = await this.chapterRepository.findOne({ where: { id: chapterId }, relations: {story : true}});

            if(chapter){
                const story = await this.storyRepository.findOne({ where: { id: chapter.story.id }, relations: {chapters : true, author: true}});
                return {
                    success : true,
                    chapter : chapter,
                    story : story
                };
            } else {
                return {
                    success : false,
                };
            }
        } catch (error) {
            console.log(error);
            return{
                success : false
            };
        }
    }

    async deleteStory(storyId : number){
        try {
            const story = await this.storyRepository.findOne({ where: { id: storyId }});
            if(story) {
                await this.storyRepository.delete(storyId);
                return {
                    success : true,
                    message : 'Story has been deleted'
                }
            }
            else {
                return {
                    success : false,
                    message : 'Story not found'
                }
            }
        } catch (error) {
            return {
                success : false,
                message : error.message
            }
        }
    }

    async deleteChapter(chapterId : number){
        try {
            const chapter = await this.chapterRepository.findOne({ where: { id: chapterId }});
            if(chapter) {
                await this.chapterRepository.delete(chapterId);
                return {
                    success : true,
                    message : 'chapter has been deleted'
                }
            }
            else {
                return {
                    success : false,
                    message : 'chapter not found'
                }
            }
        } catch (error) {
            return {
                success : false,
                message : error.message
            }
        }
    }


       
    async searchStories(title: string) {
        const stories = await this.storyRepository.find({
            where: {
                title: Like(`%${title}%`),
                status: 'PUBLISHED'
            }
        });
        return { 
            success: true, 
            stories
        };
    }

    async updateStory(id: number, title: string, description: string, cover : string) {
        await this.storyRepository.update(id, { title: title, description: description, cover: cover});
        return { 
            success: true, 
            message: 'Story updated' 
        };
    }

    async updateChapter(id: number, title: string, content: string ) {
        await this.chapterRepository.update(id, { title: title, content: content});
        return { 
            success: true, 
            message: 'Chapter updated' 
        };
    }

    
    async changeStatus(id: number, storyStatus: 'DRAFT' | 'PUBLISHED') {
        const story = await this.storyRepository.findOneBy({ id });
        
        if (!story) {
            throw new Error(`Story not found`);
        }
        story.status = storyStatus;
        await this.storyRepository.save(story);

        await this.chapterRepository.update( { story: { id: id } }, { status: storyStatus } );

        return {
            success: true,
            message: 'Story and chapters status updated',
            story: story
        };
    }
}
