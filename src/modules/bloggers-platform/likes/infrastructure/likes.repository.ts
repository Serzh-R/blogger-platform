import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Like } from '../domain/like.entity';
import type { LikeDocument, LikeModelType } from '../domain/like.entity';
import { PostgresService } from '../../../../core/postgres.service';
import { isUUID } from 'class-validator';
import { LikeStatus } from '../domain/like-status.enum';
import { Comment } from '../../comments/domain/comment.entity';
import { UpdateCommentDto } from '../../comments/application/dto/update-comment.dto';

@Injectable()
export class LikesRepository {
   constructor(
      @InjectModel(Like.name)
      private readonly LikeModel: LikeModelType,
      private readonly postgresService: PostgresService,
   ) {}

   // ************* SQL **********************************************

   async findByAuthorIdAndCommentId(
      authorId: string,
      commentId: string,
   ): Promise<LikeStatus | null> {
      if (!isUUID(authorId)) {
         return null;
      }

      if (!isUUID(commentId)) {
         return null;
      }

      const findStatusSql =
         'SELECT status\n' +
         '\tFROM comment_likes\n' +
         '\tWHERE author_id = $1 AND comment_id = $2';

      const statusResponse = await this.postgresService.pool.query(
         findStatusSql,
         [authorId, commentId],
      );

      if (!statusResponse.rows[0]) {
         return null;
      }

      return statusResponse.rows[0].status;
   }

   async findByAuthorIdAndPostId(
      authorId: string,
      postId: string,
   ): Promise<LikeStatus | null> {
      if (!isUUID(authorId)) {
         return null;
      }

      if (!isUUID(postId)) {
         return null;
      }

      const findStatusSql =
         'SELECT status\n' +
         '\tFROM post_likes\n' +
         '\tWHERE author_id = $1 AND post_id = $2';

      const statusResponse = await this.postgresService.pool.query(
         findStatusSql,
         [authorId, postId],
      );

      if (!statusResponse.rows[0]) {
         return null;
      }

      return statusResponse.rows[0].status;
   }

   async createCommentLike(
      authorId: string,
      commentId: string,
      status: LikeStatus.Like | LikeStatus.Dislike,
   ): Promise<string> {
      const insertLikeSql = `
         INSERT INTO comment_likes(
         author_id, comment_id, status)
         VALUES ($1, $2, $3)
         RETURNING id
   `;

      const commentValues = [authorId, commentId, status];

      const insertResponse = await this.postgresService.pool.query(
         insertLikeSql,
         commentValues,
      );

      return insertResponse.rows[0].id;
   }

   async createPostLike(
      authorId: string,
      postId: string,
      status: LikeStatus.Like | LikeStatus.Dislike,
   ): Promise<string> {
      const insertLikeSql = `
         INSERT INTO post_likes(
         author_id, post_id, status)
         VALUES ($1, $2, $3)
         RETURNING id
   `;

      const postValues = [authorId, postId, status];

      const insertResponse = await this.postgresService.pool.query(
         insertLikeSql,
         postValues,
      );

      return insertResponse.rows[0].id;
   }

   async updateCommentLike(
      authorId: string,
      commentId: string,
      status: LikeStatus.Like | LikeStatus.Dislike,
   ): Promise<boolean> {
      if (!isUUID(authorId)) {
         return false;
      }

      if (!isUUID(commentId)) {
         return false;
      }

      const updateLikeSql =
         'UPDATE comment_likes\n' +
         '\tSET status=$1, created_at=now()\n' +
         '\tWHERE author_id = $2 AND comment_id = $3';

      const updateResponse = await this.postgresService.pool.query(
         updateLikeSql,
         [status, authorId, commentId],
      );

      return updateResponse.rowCount === 1;
   }

   async updatePostLike(
      authorId: string,
      postId: string,
      status: LikeStatus.Like | LikeStatus.Dislike,
   ): Promise<boolean> {
      if (!isUUID(authorId)) {
         return false;
      }

      if (!isUUID(postId)) {
         return false;
      }

      const updateLikeSql =
         'UPDATE post_likes\n' +
         '\tSET status=$1, created_at=now()\n' +
         '\tWHERE author_id = $2 AND post_id = $3';

      const updateResponse = await this.postgresService.pool.query(
         updateLikeSql,
         [status, authorId, postId],
      );

      return updateResponse.rowCount === 1;
   }

   async deleteCommentLike(
      authorId: string,
      commentId: string,
   ): Promise<boolean> {
      if (!isUUID(authorId)) {
         return false;
      }

      if (!isUUID(commentId)) {
         return false;
      }

      const deleteLikeSql =
         'DELETE FROM comment_likes\n' +
         '\tWHERE author_id = $1 AND comment_id = $2';

      const deleteResponse = await this.postgresService.pool.query(
         deleteLikeSql,
         [authorId, commentId],
      );

      return deleteResponse.rowCount === 1;
   }

   async deletePostLike(authorId: string, postId: string): Promise<boolean> {
      if (!isUUID(authorId)) {
         return false;
      }

      if (!isUUID(postId)) {
         return false;
      }

      const deleteLikeSql =
         'DELETE FROM post_likes\n' + '\tWHERE author_id = $1 AND post_id = $2';

      const deleteResponse = await this.postgresService.pool.query(
         deleteLikeSql,
         [authorId, postId],
      );

      return deleteResponse.rowCount === 1;
   }

   // ****************************************************************

   /*async findByAuthorIdAndParentId(
      authorId: string,
      parentId: string,
   ): Promise<LikeDocument | null> {
      return this.LikeModel.findOne({
         authorId,
         parentId,
      });
   }*/

   async save(like: LikeDocument): Promise<void> {
      await like.save();
   }

   async delete(like: LikeDocument): Promise<void> {
      await like.deleteOne();
   }

   async deleteByParentIds(parentIds: string[]): Promise<void> {
      await this.LikeModel.deleteMany({
         parentId: { $in: parentIds },
      });
   }
}
