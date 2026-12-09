import { Injectable } from '@nestjs/common';
import { CommentViewDto } from '../../api/view-dto/comment.view-dto';
import { GetCommentsQueryParams } from '../../api/input-dto/get-comments-query-params.input-dto';
import { PaginatedViewDto } from '../../../../../core/dto/paginated.view-dto';
import { isUUID } from 'class-validator';
import { PostgresService } from '../../../../../core/postgres.service';
import { LikesQueryRepository } from '../../../likes/infrastructure/query/likes.query-repository';
import { LikeStatus } from '../../../likes/domain/like-status.enum';

@Injectable()
export class CommentsQueryRepository {
   constructor(
      private readonly postgresService: PostgresService,
      private readonly likesQueryRepository: LikesQueryRepository,
   ) {}

   async findById(
      id: string,
      userId: string | null = null,
   ): Promise<CommentViewDto | null> {
      if (!isUUID(id)) {
         return null;
      }

      const findCommentByIdSql =
         'SELECT comments.id, comments.content, comments.user_id, comments.post_id, comments.created_at, comments.updated_at, users.login as user_login\n' +
         '\tFROM comments\n' +
         '\tJOIN users ON comments.user_id = users.id\n' +
         '\tWHERE comments.id = $1';

      const commentResponse = await this.postgresService.pool.query(
         findCommentByIdSql,
         [id],
      );

      const comment = commentResponse.rows[0];

      if (!comment) {
         return null;
      }

      const commentId = comment.id;

      const likesCount =
         await this.likesQueryRepository.countCommentLikes(commentId);

      const dislikesCount =
         await this.likesQueryRepository.countCommentDislikes(commentId);

      const myStatusesMap =
         await this.likesQueryRepository.findMyCommentStatuses(
            [commentId],
            userId,
         );

      const myStatus = myStatusesMap.get(commentId) ?? LikeStatus.None;

      return CommentViewDto.mapToView(
         comment,
         myStatus,
         likesCount,
         dislikesCount,
      );
   }

   async findCommentsByPostId(
      postId: string,
      query: GetCommentsQueryParams,
      userId: string | null = null,
   ): Promise<PaginatedViewDto<CommentViewDto>> {
      // 1. Готовим фильтр, общий для обоих запросов.
      const sqlValues: (string | number)[] = [postId];
      const whereSql = 'WHERE comments.post_id = $1';

      // 2. Считаем все комментарии, подходящие под фильтр.
      const countSql = `
      SELECT COUNT(*) AS total_count
      FROM comments
      ${whereSql}
   `;

      const countResponse = await this.postgresService.pool.query(
         countSql,
         sqlValues,
      );

      const totalCount = Number(countResponse.rows[0].total_count);

      // 3. Выбираем столбец и направление сортировки.
      const sortColumn = 'comments.created_at';

      const sortDirection = query.sortDirection === 'asc' ? 'ASC' : 'DESC';

      // 4. Добавляем размер страницы и количество пропускаемых комментариев.
      const pageSizePosition = sqlValues.push(query.pageSize);
      const pageSizePlaceholder = '$' + pageSizePosition;

      const offsetPosition = sqlValues.push(query.calculateSkip());
      const offsetPlaceholder = '$' + offsetPosition;

      // 5. Получаем страницу комментариев вместе с логинами авторов.
      const commentsPageSql = `
      SELECT
         comments.id,
         comments.content,
         comments.user_id,
         comments.post_id,
         comments.created_at,
         comments.updated_at,
         users.login AS user_login
      FROM comments
      JOIN users ON comments.user_id = users.id
      ${whereSql}
      ORDER BY ${sortColumn} ${sortDirection}, comments.id
      LIMIT ${pageSizePlaceholder}
      OFFSET ${offsetPlaceholder}
   `;

      const commentsResponse = await this.postgresService.pool.query(
         commentsPageSql,
         sqlValues,
      );

      const commentIds = commentsResponse.rows.map((comment) => comment.id);

      const myStatusesMap =
         await this.likesQueryRepository.findMyCommentStatuses(
            commentIds,
            userId,
         );

      const likesCountMap =
         await this.likesQueryRepository.countCommentsLikesInfo(commentIds);

      // 6. Превращаем строки SQL в комментарии для ответа API.
      const items = commentsResponse.rows.map((comment) => {
         const myStatus = myStatusesMap.get(comment.id) ?? LikeStatus.None;

         const likesInfo = likesCountMap.get(comment.id) ?? {
            likesCount: 0,
            dislikesCount: 0,
         };

         return CommentViewDto.mapToView(
            comment,
            myStatus,
            likesInfo.likesCount,
            likesInfo.dislikesCount,
         );
      });

      return PaginatedViewDto.mapToView({
         items,
         page: query.pageNumber,
         pageSize: query.pageSize,
         totalCount,
      });
   }

   /*async findById(
      id: string,
      userId: string | null = null,
   ): Promise<CommentViewDto | null> {
      if (!Types.ObjectId.isValid(id)) {
         return null;
      }

      const comment = await this.CommentModel.findById(id);

      if (!comment) {
         return null;
      }

      const commentId = comment._id.toString();

      const myStatusesMap = await this.likesQueryRepository.findMyStatuses(
         [commentId],
         userId,
      );

      return CommentViewDto.mapToView(
         comment,
         myStatusesMap.get(commentId) ?? LikeStatus.None,
      );
   }*/

   /*async findCommentsByPostId(
      postId: string,
      query: GetCommentsQueryParams,
      userId: string | null = null,
   ): Promise<PaginatedViewDto<CommentViewDto>> {
      const filter = { postId };

      const totalCount = await this.CommentModel.countDocuments(filter);

      const comments = await this.CommentModel.find(filter)
         .sort({ [query.sortBy]: query.sortDirection })
         .skip(query.calculateSkip())
         .limit(query.pageSize);

      const commentIds = comments.map((comment) => comment._id.toString());

      const myStatusesMap = await this.likesQueryRepository.findMyStatuses(
         commentIds,
         userId,
      );

      return PaginatedViewDto.mapToView({
         items: comments.map((comment) => {
            const commentId = comment._id.toString();

            return CommentViewDto.mapToView(
               comment,
               myStatusesMap.get(commentId) ?? LikeStatus.None,
            );
         }),
         page: query.pageNumber,
         pageSize: query.pageSize,
         totalCount,
      });
   }*/
}
