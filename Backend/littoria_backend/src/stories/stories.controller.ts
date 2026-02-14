import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { StoriesService } from './stories.service';


@Controller('stories')
export class StoriesController {
    constructor(
        private readonly storyService : StoriesService
    ) {}

    @Post('create')
    saveStory(@Body() story : any){
        return this.storyService.saveStory(story);
    }

    @Post('creatChapter')
    createChapter(@Body() chapter: any) {
        return this.storyService.createChapter(chapter);
    }

    @Get('published')
    getPublishedStories() {
       return this.storyService.getPublishedStories();
    }

    @Post('storyPage')
    readStory(@Body('id') storyId : number){
        return this.storyService.readStory(storyId);
    }

    @Post('chapterPage')
    readChapter(@Body('id') chapterId : number){
        return this.storyService.readChapter(chapterId);
    }
    
    @Delete(':id/delete')
    async deleteStory(@Param('id') storyId: number) {
        return this.storyService.deleteStory(storyId);
    }

    @Delete(':id/deleteChapter')
    async deleteChapter(@Param('id') chapterId: number) {
        return this.storyService.deleteChapter(chapterId);
    }

    @Get('search')
    async search(@Query('title') title: string) {
        return await this.storyService.searchStories(title);
    }

    @Patch(':id/update')
    async updateStory(@Param('id') id: number, @Body() body: { title: string; description: string, cover : string }) {
        return await this.storyService.updateStory(id, body.title, body.description, body.cover);
    }


    @Patch(':id/updateChapter')
    async updateChapter(@Param('id') id: number, @Body() body: { title: string; content: string }) {
        return await this.storyService.updateChapter(id, body.title, body.content);
    }
    
    @Patch(':id/changeStatus')
    async changeStatus(@Param('id') id: number, @Body('storyStatus') storyStatus: 'DRAFT' | 'PUBLISHED' ) {
        return await this.storyService.changeStatus(id, storyStatus);
    }
}


