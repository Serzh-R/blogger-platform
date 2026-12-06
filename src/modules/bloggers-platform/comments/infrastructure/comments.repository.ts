import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Types } from 'mongoose';
import { Comment } from '../domain/comment.entity';
import type {
   CommentDocument,
   CommentModelType,
} from '../domain/comment.entity';
import { PostgresService } from '../../../../core/postgres.service';
import { UpdatePostDto } from '../../posts/application/dto/update-post.dto';
import { isUUID } from 'class-validator';
import { UpdateCommentDto } from '../application/dto/update-comment.dto';

@Injectable()
export class CommentsRepository {
   constructor(
      @InjectModel(Comment.name)
      private readonly CommentModel: CommentModelType,
      private readonly postgresService: PostgresService,
   ) {}

   // ************* SQL **********************************************

   async create(comment: Comment) {
      const insertCommentSql = `
      INSERT INTO comments (content, user_id, post_id)
      VALUES ($1, $2, $3)
      RETURNING id
   `;

      const commentValues = [
         comment.content,
         comment.commentatorInfo.userId,
         comment.postId,
      ];

      const insertResponse = await this.postgresService.pool.query(
         insertCommentSql,
         commentValues,
      );

      return insertResponse.rows[0].id;
   }

   async update(id: string, dto: UpdateCommentDto): Promise<boolean> {
      if (!isUUID(id)) {
         return false;
      }

      if (!isUUID(dto.userId)) {
         return false;
      }

      const updateCommentSql =
         'UPDATE comments\n' +
         '\tSET content=$1, updated_at=now()\n' +
         '\tWHERE comments.id = $2 AND comments.user_id = $3';

      const updateResponse = await this.postgresService.pool.query(
         updateCommentSql,
         [dto.content, id, dto.userId],
      );

      return updateResponse.rowCount === 1;
   }

   async delete(id: string): Promise<boolean> {
      if (!isUUID(id)) {
         return false;
      }

      const deleteCommentSql = 'DELETE FROM comments\n' + '\tWHERE id = $1';

      const deleteResponse = await this.postgresService.pool.query(
         deleteCommentSql,
         [id],
      );

      return deleteResponse.rowCount === 1;
   }

   // ****************************************************************

   async findById(id: string): Promise<CommentDocument | null> {
      if (!Types.ObjectId.isValid(id)) {
         return null;
      }

      return this.CommentModel.findById(id);
   }

   async findIdsByPostIds(postIds: string[]): Promise<string[]> {
      const comments = await this.CommentModel.find({
         postId: { $in: postIds },
      }).select({ _id: 1 });

      return comments.map((comment) => comment._id.toString());
   }

   async deleteByPostIds(postIds: string[]): Promise<void> {
      await this.CommentModel.deleteMany({
         postId: { $in: postIds },
      });
   }

   async save(comment: CommentDocument): Promise<void> {
      await comment.save();
   }

   /*async delete(comment: CommentDocument): Promise<void> {
      await comment.deleteOne();
   }*/
}
