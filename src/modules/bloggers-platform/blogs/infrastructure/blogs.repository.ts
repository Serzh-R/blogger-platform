import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Types } from 'mongoose';
import { Blog } from '../domain/blog.entity';
import type { BlogDocument, BlogModelType } from '../domain/blog.entity';
import { PostgresService } from '../../../../core/postgres.service';
import { isUUID } from 'class-validator';
import { BlogViewDto } from '../api/view-dto/blog.view-dto';
import { UpdateBlogDomainDto } from '../domain/dto/update-blog.domain-dto';

@Injectable()
export class BlogsRepository {
   constructor(
      @InjectModel(Blog.name)
      private readonly BlogModel: BlogModelType,
      private readonly postgresService: PostgresService,
   ) {}

   // ************* SQL **********************************************

   async create(blog: Blog) {
      const insertBlogSql = `
      INSERT INTO blogs (name, description, website_url)
      VALUES ($1, $2, $3)
      RETURNING id
   `;

      const blogValues = [blog.name, blog.description, blog.websiteUrl];

      const insertResponse = await this.postgresService.pool.query(
         insertBlogSql,
         blogValues,
      );

      return insertResponse.rows[0].id;
   }

   async update(id: string, dto: UpdateBlogDomainDto): Promise<boolean> {
      if (!isUUID(id)) {
         return false;
      }

      const updateBlogSql =
         'UPDATE blogs\n' +
         '\tSET name=$2, description=$3, website_url=$4\n' +
         '\tWHERE id = $1;';

      const updateResponse = await this.postgresService.pool.query(
         updateBlogSql,
         [id, dto.name, dto.description, dto.websiteUrl],
      );

      return updateResponse.rowCount === 1;
   }

   async delete(id: string): Promise<boolean> {
      if (!isUUID(id)) {
         return false;
      }

      const deleteBlogSql = 'DELETE FROM blogs\n' + '\tWHERE id = $1';

      const deleteResponse = await this.postgresService.pool.query(
         deleteBlogSql,
         [id],
      );

      return deleteResponse.rowCount === 1;
   }

   // ****************************************************************

   async findById(id: string): Promise<BlogDocument | null> {
      if (!Types.ObjectId.isValid(id)) {
         return null;
      }

      return this.BlogModel.findById(id);
   }

   /*async save(blog: BlogDocument): Promise<void> {
      await blog.save();
   }*/

   /*async delete(blog: BlogDocument): Promise<void> {
      await blog.deleteOne();
   }*/
}
