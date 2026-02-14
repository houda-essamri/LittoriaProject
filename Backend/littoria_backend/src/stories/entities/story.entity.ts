import { User } from "src/users/entities/user.entity";
import { Column, Entity, ManyToMany, ManyToOne, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { Chapter } from "./chapter.entity";
import { Like } from "./like.entity";



@Entity('story')
export class Story{

    @PrimaryGeneratedColumn()
    id : number;
    
    @Column()
    title : string;

    @Column()
    genre : string;

    @Column({ type : 'text' })
    description : string;

    @Column({ nullable: true })
    cover : string;

    @Column({
        type: 'enum',
        enum: ['DRAFT', 'PUBLISHED'],
        default: 'DRAFT'
    })
    status: 'DRAFT' | 'PUBLISHED';

    @ManyToOne(()=>User, user => user.stories, { nullable : false , onDelete: 'CASCADE' })
    author : User;

    @OneToMany(()=> Chapter, chapter => chapter.story)
    chapters : Chapter[];

    @ManyToMany(() => User, user => user.favorites,{ onDelete: 'CASCADE'})
    favoritedBy: User[];

    @OneToMany(() => Like, like => like.story)
    likes: Like[];
}
