import { Injectable } from '@nestjs/common';
import { Post } from '../domain/post.entity';
import { PostgresService } from '../../../../core/postgres.service';
import { isUUID } from 'class-validator';
import { UpdatePostDto } from '../application/dto/update-post.dto';

@Injectable()
export class PostsRepository {
   constructor(private readonly postgresService: PostgresService) {}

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
}
