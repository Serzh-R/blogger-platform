import type { CreatePostDomainDto } from './dto/create-post.domain-dto';
import { UpdatePostDomainDto } from './dto/update-post.domain-dto';
import {
   Column,
   CreateDateColumn,
   Entity,
   JoinColumn,
   ManyToOne,
   PrimaryGeneratedColumn,
} from 'typeorm';
import { Blog } from '../../blogs/domain/blog.entity';

@Entity('posts')
export class Post {
   @PrimaryGeneratedColumn('uuid')
   id: string;

   @Column({ type: 'varchar', length: 30 })
   title: string;

   @Column({ name: 'short_description', type: 'varchar', length: 100 })
   shortDescription: string;

   @Column({ type: 'varchar', length: 1000 })
   content: string;

   @Column({ name: 'blog_id', type: 'uuid' })
   blogId: string;

   blogName: string;
   likesCount: number;
   dislikesCount: number;

   @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
   createdAt: Date;

   //@UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
   updatedAt: Date;

   @ManyToOne(() => Blog, (blog) => blog.post, {
      nullable: false,
      onDelete: 'CASCADE',
   })
   @JoinColumn({
      name: 'blog_id',
   })
   blog: Blog;

   static createInstance(dto: CreatePostDomainDto): Post {
      const post = new this();

      post.title = dto.title;
      post.shortDescription = dto.shortDescription;
      post.content = dto.content;
      post.blogId = dto.blogId;
      post.blogName = dto.blogName;
      post.likesCount = 0;
      post.dislikesCount = 0;

      return post;
   }

   update(dto: UpdatePostDomainDto): void {
      this.title = dto.title;
      this.shortDescription = dto.shortDescription;
      this.content = dto.content;
      this.blogId = dto.blogId;
      this.blogName = dto.blogName;
   }
}
