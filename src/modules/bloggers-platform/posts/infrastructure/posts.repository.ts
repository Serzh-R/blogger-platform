import { Injectable } from '@nestjs/common';
import { Post } from '../domain/post.entity';
import { isUUID } from 'class-validator';
import { UpdatePostDto } from '../application/dto/update-post.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

@Injectable()
export class PostsRepository {
   constructor(
      @InjectRepository(Post)
      private readonly postOrmRepo: Repository<Post>,
   ) {}

   async create(post: Post) {
      const savedPost = await this.postOrmRepo.save(post);

      return savedPost.id;
   }

   async update(id: string, dto: UpdatePostDto): Promise<boolean> {
      if (!isUUID(id)) {
         return false;
      }

      if (!isUUID(dto.blogId)) {
         return false;
      }

      const updatePost = await this.postOrmRepo.update(
         { id, blogId: dto.blogId },
         {
            title: dto.title,
            shortDescription: dto.shortDescription,
            content: dto.content,
         },
      );

      return updatePost.affected === 1;
   }

   async delete(id: string): Promise<boolean> {
      if (!isUUID(id)) {
         return false;
      }

      const deletePost = await this.postOrmRepo.delete(id);

      return deletePost.affected === 1;
   }
}
