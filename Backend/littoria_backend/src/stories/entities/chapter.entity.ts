import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { Story } from "./story.entity";

@Entity('chapter')
export class Chapter{

    @PrimaryGeneratedColumn()
    id : number;

    @Column()
    title : string;

    @Column({type : 'text'})
    content : string

    @Column({
        type: 'enum',
        enum: ['DRAFT', 'PUBLISHED'],
        default: 'DRAFT'
    })
    status: 'DRAFT' | 'PUBLISHED';

    @ManyToOne(()=>Story, story => story.chapters , { onDelete: 'CASCADE' })
    story: Story;


}