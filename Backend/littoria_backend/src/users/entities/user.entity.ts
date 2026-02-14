import { Story } from "src/stories/entities/story.entity";
import { Like } from "src/stories/entities/like.entity";
import { Column, Entity, ManyToMany, OneToMany, PrimaryGeneratedColumn, JoinTable } from "typeorm";

@Entity('user')
export class User {

    @PrimaryGeneratedColumn()
    id : number;

    @Column({ unique: true })
    username : string;

    @Column({ unique: true })
    email : string;

    @Column()
    password : string;

    @Column({ type: 'text', default: "No bio yet" })
    bio : string;

    @OneToMany(()=>Story, story => story.author)
    stories: Story[];

    @ManyToMany(() => Story, story => story.favoritedBy)
    @JoinTable()
    favorites: Story[];

    @OneToMany(() => Like, like => like.user)
    likes: Like[];
}
