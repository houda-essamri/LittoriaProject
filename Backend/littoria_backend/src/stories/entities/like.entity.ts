import { User } from "src/users/entities/user.entity";
import { Story } from "src/stories/entities/story.entity";
import { Entity, ManyToOne, PrimaryGeneratedColumn, Unique } from "typeorm";

@Entity('like')
@Unique(['user', 'story'])
export class Like {

    @PrimaryGeneratedColumn()
    id: number;

    @ManyToOne(() => User, user => user.likes, { onDelete: 'CASCADE' })
    user: User;

    @ManyToOne(() => Story, story => story.likes, { onDelete: 'CASCADE' })
    story: Story;
}
