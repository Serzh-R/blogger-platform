import { Injectable } from '@nestjs/common';
import { LikeStatus } from '../../domain/like-status.enum';
import { PostgresService } from '../../../../../core/postgres.service';

type NewestLikeSql = {
   author_id: string;
   created_at: Date;
   author_login: string;
};

type LikesCountInfo = {
   likesCount: number;
   dislikesCount: number;
};

@Injectable()
export class LikesQueryRepository {
   constructor(private readonly postgresService: PostgresService) {}

   async countCommentLikes(commentId: string): Promise<number> {
      const countSql =
         'SELECT COUNT(*) AS total_count\n' +
         '\tFROM comment_likes\n' +
         '\tWHERE comment_id = $1 AND status = $2';

      const countResponse = await this.postgresService.pool.query(countSql, [
         commentId,
         LikeStatus.Like,
      ]);

      return Number(countResponse.rows[0].total_count);
   }

   async countCommentDislikes(commentId: string): Promise<number> {
      const countSql =
         'SELECT COUNT(*) AS total_count\n' +
         '\tFROM comment_likes\n' +
         '\tWHERE comment_id = $1 AND status = $2';

      const countResponse = await this.postgresService.pool.query(countSql, [
         commentId,
         LikeStatus.Dislike,
      ]);

      return Number(countResponse.rows[0].total_count);
   }

   async countPostLikes(postId: string): Promise<number> {
      const countSql =
         'SELECT COUNT(*) AS total_count\n' +
         '\tFROM post_likes\n' +
         '\tWHERE post_id = $1 AND status = $2';

      const countResponse = await this.postgresService.pool.query(countSql, [
         postId,
         LikeStatus.Like,
      ]);

      return Number(countResponse.rows[0].total_count);
   }

   async countPostDislikes(postId: string): Promise<number> {
      const countSql =
         'SELECT COUNT(*) AS total_count\n' +
         '\tFROM post_likes\n' +
         '\tWHERE post_id = $1 AND status = $2';

      const countResponse = await this.postgresService.pool.query(countSql, [
         postId,
         LikeStatus.Dislike,
      ]);

      return Number(countResponse.rows[0].total_count);
   }

   async findMyCommentStatuses(
      commentIds: string[],
      userId: string | null,
   ): Promise<Map<string, LikeStatus>> {
      const myStatusesMap = new Map<string, LikeStatus>();

      for (const commentId of commentIds) {
         myStatusesMap.set(commentId, LikeStatus.None);
      }

      if (!userId || commentIds.length === 0) {
         return myStatusesMap;
      }

      const userLikesSql =
         'SELECT comment_id, status\n' +
         '\tFROM comment_likes\n' +
         '\tWHERE author_id = $1 AND comment_id = ANY($2)';

      const likesResponse = await this.postgresService.pool.query(
         userLikesSql,
         [userId, commentIds],
      );

      for (const userLike of likesResponse.rows) {
         myStatusesMap.set(userLike.comment_id, userLike.status);
      }

      return myStatusesMap;
   }

   async findMyPostStatuses(
      postIds: string[],
      userId: string | null,
   ): Promise<Map<string, LikeStatus>> {
      const myStatusesMap = new Map<string, LikeStatus>();

      for (const postId of postIds) {
         myStatusesMap.set(postId, LikeStatus.None);
      }

      if (!userId || postIds.length === 0) {
         return myStatusesMap;
      }

      const userLikesSql =
         'SELECT post_id, status\n' +
         '\tFROM post_likes\n' +
         '\tWHERE author_id = $1 AND post_id = ANY($2)';

      const likesResponse = await this.postgresService.pool.query(
         userLikesSql,
         [userId, postIds],
      );

      for (const userLike of likesResponse.rows) {
         myStatusesMap.set(userLike.post_id, userLike.status);
      }

      return myStatusesMap;
   }

   async countCommentsLikesInfo(
      commentIds: string[],
   ): Promise<Map<string, LikesCountInfo>> {
      const likesCountMap = new Map<string, LikesCountInfo>();

      for (const commentId of commentIds) {
         likesCountMap.set(commentId, { likesCount: 0, dislikesCount: 0 });
      }

      if (commentIds.length === 0) {
         return likesCountMap;
      }

      const likesCountSql =
         'SELECT comment_id, status, COUNT(*) as total_count\n' +
         '\tFROM comment_likes\n' +
         '\tWHERE comment_id = ANY($1)\n' +
         '\tGROUP BY comment_id, status';

      const likesCountResponse = await this.postgresService.pool.query(
         likesCountSql,
         [commentIds],
      );

      for (const row of likesCountResponse.rows) {
         const likesInfo = likesCountMap.get(row.comment_id);
         if (!likesInfo) {
            continue;
         }
         if (row.status === LikeStatus.Like) {
            likesInfo.likesCount = Number(row.total_count);
         }
         if (row.status === LikeStatus.Dislike) {
            likesInfo.dislikesCount = Number(row.total_count);
         }
      }

      return likesCountMap;
   }

   async countPostsLikesInfo(
      postIds: string[],
   ): Promise<Map<string, LikesCountInfo>> {
      const likesCountMap = new Map<string, LikesCountInfo>();

      for (const postId of postIds) {
         likesCountMap.set(postId, { likesCount: 0, dislikesCount: 0 });
      }

      if (postIds.length === 0) {
         return likesCountMap;
      }

      const likesCountSql =
         'SELECT post_id, status, COUNT(*) as total_count\n' +
         '\tFROM post_likes\n' +
         '\tWHERE post_id = ANY($1)\n' +
         '\tGROUP BY post_id, status';

      const likesCountResponse = await this.postgresService.pool.query(
         likesCountSql,
         [postIds],
      );

      for (const row of likesCountResponse.rows) {
         const likesInfo = likesCountMap.get(row.post_id);
         if (!likesInfo) {
            continue;
         }
         if (row.status === LikeStatus.Like) {
            likesInfo.likesCount = Number(row.total_count);
         }
         if (row.status === LikeStatus.Dislike) {
            likesInfo.dislikesCount = Number(row.total_count);
         }
      }

      return likesCountMap;
   }

   async findThreeNewestLikesByPostId(
      postId: string,
   ): Promise<NewestLikeSql[]> {
      const newestLikesSql =
         'SELECT post_likes.author_id, post_likes.created_at, users.login as author_login\n' +
         '\tFROM post_likes\n' +
         '\tJOIN users ON users.id = post_likes.author_id\n' +
         '\tWHERE post_likes.post_id = $1 AND post_likes.status = $2\n' +
         '\tORDER BY post_likes.created_at DESC\n' +
         '\tLIMIT 3';

      const likesResponse = await this.postgresService.pool.query(
         newestLikesSql,
         [postId, LikeStatus.Like],
      );

      return likesResponse.rows;
   }

   async findThreeNewestLikesByPostIds(
      postIds: string[],
   ): Promise<Map<string, NewestLikeSql[]>> {
      const newestLikesMap = new Map<string, NewestLikeSql[]>();

      for (const postId of postIds) {
         newestLikesMap.set(postId, []);
      }

      if (postIds.length === 0) {
         return newestLikesMap;
      }

      const newestLikesSql =
         'SELECT * \n' +
         '\tFROM (\n' +
         '\t\tSELECT post_likes.post_id, post_likes.author_id, post_likes.created_at, users.login as author_login, ROW_NUMBER() OVER (\n' +
         '   \t\t\tPARTITION BY post_likes.post_id\n' +
         '   \t\t\tORDER BY post_likes.created_at DESC\n' +
         '\t\t) as row_num\n' +
         '         FROM post_likes\n' +
         '         JOIN users ON users.id = post_likes.author_id\n' +
         '         WHERE post_likes.post_id = ANY($1) AND post_likes.status = $2\n' +
         '\t) as ranked_likes\n' +
         '\tWHERE row_num <= 3\n' +
         '\tORDER BY ranked_likes.post_id, row_num';

      const newestLikesResponse = await this.postgresService.pool.query(
         newestLikesSql,
         [postIds, LikeStatus.Like],
      );

      for (const row of newestLikesResponse.rows) {
         const newestLikes = newestLikesMap.get(row.post_id);

         newestLikes?.push({
            author_id: row.author_id,
            created_at: row.created_at,
            author_login: row.author_login,
         });
      }
      return newestLikesMap;
   }
}
