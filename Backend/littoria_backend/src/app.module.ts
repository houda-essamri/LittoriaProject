import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './users/users.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './users/entities/user.entity';
import { AuthModule } from './auth/auth.module';
import { StoriesModule } from './stories/stories.module';
import { Story } from './stories/entities/story.entity';


@Module({
  imports: [
    //TypeOrm
    TypeOrmModule.forRoot({
      type : 'postgres',
      host : 'localhost',
      port : 5432,
      username : 'postgres',
      password : 'postgres',
      database : 'Littoria_database',
      autoLoadEntities : true,
      synchronize: true,
    }),
    UsersModule,
    AuthModule,
    StoriesModule],
    
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
