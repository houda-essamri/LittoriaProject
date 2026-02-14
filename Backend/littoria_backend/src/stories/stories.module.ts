import { Module } from '@nestjs/common';
import { StoriesController } from './stories.controller';
import { StoriesService } from './stories.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Story } from './entities/story.entity';
import { Chapter } from './entities/chapter.entity';
import { Like } from './entities/like.entity';

@Module({
  imports : [TypeOrmModule.forFeature([Story, Chapter, Like])],  
  controllers: [StoriesController],
  providers: [StoriesService],
  exports: [TypeOrmModule],
})
export class StoriesModule {}
