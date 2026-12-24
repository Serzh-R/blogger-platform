import { Injectable } from '@nestjs/common';
import { Blog } from '../domain/blog.entity';
import { isUUID } from 'class-validator';
import { UpdateBlogDomainDto } from '../domain/dto/update-blog.domain-dto';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';

@Injectable()
export class BlogsRepository {
   constructor(
      @InjectRepository(Blog)
      private readonly blogOrmRepo: Repository<Blog>,
   ) {}

   async create(blog: Blog) {
      const savedBlog = await this.blogOrmRepo.save(blog);

      return savedBlog.id;
   }

   async update(id: string, dto: UpdateBlogDomainDto): Promise<boolean> {
      if (!isUUID(id)) {
         return false;
      }

      const updateBlog = await this.blogOrmRepo.update(id, dto);

      return updateBlog.affected === 1;
   }

   async delete(id: string): Promise<boolean> {
      if (!isUUID(id)) {
         return false;
      }

      const deleteBlog = await this.blogOrmRepo.delete(id);

      return deleteBlog.affected === 1;
   }
}
