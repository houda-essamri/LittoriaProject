import { Module } from '@nestjs/common';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { StoriesModule } from '../stories/stories.module';
@Module({
  imports : [TypeOrmModule.forFeature([User]), StoriesModule],
  controllers: [UsersController],
  providers: [UsersService]
})
export class UsersModule {}
