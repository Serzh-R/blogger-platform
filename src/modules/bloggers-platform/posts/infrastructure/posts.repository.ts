import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Types } from 'mongoose';
import { Post } from '../domain/post.entity';
import type { PostDocument, PostModelType } from '../domain/post.entity';
import { PostgresService } from '../../../../core/postgres.service';
import { isUUID } from 'class-validator';
import { UpdatePostDto } from '../application/dto/update-post.dto';

@Injectable()
export class PostsRepository {
   constructor(
      @InjectModel(Post.name)
      private readonly PostModel: PostModelType,
      private readonly postgresService: PostgresService,
   ) {}

   // ************* SQL **********************************************

   async create(post: Post) {
      const insertPostSql = `
      INSERT INTO posts (title, short_description, content, blog_id)
      VALUES ($1, $2, $3, $4)
      RETURNING id
   `;

      const postValues = [
         post.title,
         post.shortDescription,
         post.content,
         post.blogId,
      ];

      const insertResponse = await this.postgresService.pool.query(
         insertPostSql,
         postValues,
      );

      return insertResponse.rows[0].id;
   }

   async update(id: string, dto: UpdatePostDto): Promise<boolean> {
      if (!isUUID(id)) {
         return false;
      }

      if (!isUUID(dto.blogId)) {
         return false;
      }

      const updatePostSql =
         'UPDATE posts\n' +
         '\tSET title=$1, short_description=$2, content=$3\n' +
         '\tWHERE posts.id = $4 AND posts.blog_id = $5';

      const updateResponse = await this.postgresService.pool.query(
         updatePostSql,
         [dto.title, dto.shortDescription, dto.content, id, dto.blogId],
      );

      return updateResponse.rowCount === 1;
   }

   async delete(id: string): Promise<boolean> {
      if (!isUUID(id)) {
         return false;
      }

      const deletePostSql = 'DELETE FROM posts\n' + '\tWHERE id = $1';

      const deleteResponse = await this.postgresService.pool.query(
         deletePostSql,
         [id],
      );

      return deleteResponse.rowCount === 1;
   }

   // ****************************************************************

   async findById(id: string): Promise<PostDocument | null> {
      if (!Types.ObjectId.isValid(id)) {
         return null;
      }

      return this.PostModel.findById(id);
   }

   async save(post: PostDocument): Promise<void> {
      await post.save();
   }

   /* async delete(post: PostDocument): Promise<void> {
      await post.deleteOne();
   }*/

   async updateBlogName(blogId: string, blogName: string): Promise<void> {
      await this.PostModel.updateMany({ blogId }, { $set: { blogName } });
   }

   async findIdsByBlogId(blogId: string): Promise<string[]> {
      const posts = await this.PostModel.find({ blogId }).select({ _id: 1 });

      return posts.map((post) => post._id.toString());
   }

   async deleteByBlogId(blogId: string): Promise<void> {
      await this.PostModel.deleteMany({ blogId });
   }
}
