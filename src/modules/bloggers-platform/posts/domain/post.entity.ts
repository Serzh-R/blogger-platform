import type { CreatePostDomainDto } from './dto/create-post.domain-dto';
import { UpdatePostDomainDto } from './dto/update-post.domain-dto';

export class Post {
   title: string;
   shortDescription: string;
   content: string;
   blogId: string;
   blogName: string;
   likesCount: number;
   dislikesCount: number;

   createdAt: Date;
   updatedAt: Date;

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
