import { Injectable } from '@nestjs/common';
//import { InjectModel } from '@nestjs/mongoose';
//import { QueryFilter, Types } from 'mongoose';
//import { LikesQueryRepository } from '../../../likes/infrastructure/query/likes.query-repository';
//import { LikeStatus } from '../../../likes/domain/like-status.enum';
import { PostViewDto } from '../../api/view-dto/post.view-dto';
import { Post } from '../../domain/post.entity';
//import type { PostModelType } from '../../domain/post.entity';
import { PaginatedViewDto } from '../../../../../core/dto/paginated.view-dto';
import { GetPostsQueryParams } from '../../api/input-dto/get-posts-query-params.input-dto';
import { isUUID } from 'class-validator';
import { PostgresService } from '../../../../../core/postgres.service';

@Injectable()
export class PostsQueryRepository {
   constructor(
      //@InjectModel(Post.name)
      //private readonly PostModel: PostModelType,
      //private readonly likesQueryRepository: LikesQueryRepository,
      private readonly postgresService: PostgresService,
   ) {}

   // ************* SQL **********************************************

   async findById(
      id: string,
      _userId: string | null = null,
   ): Promise<PostViewDto | null> {
      if (!isUUID(id)) {
         return null;
      }

      const findPostByIdSql =
         'SELECT posts.id, posts.title, posts.short_description, posts.content, posts.blog_id, posts.created_at, blogs.name as blog_name\n' +
         '\tFROM posts\n' +
         '\tJOIN blogs ON posts.blog_id = blogs.id\n' +
         '\tWHERE posts.id = $1';

      const postResponse = await this.postgresService.pool.query(
         findPostByIdSql,
         [id],
      );

      const post = postResponse.rows[0];

      if (!post) {
         return null;
      }

      /* const postId = post.id;*/

      /* const myStatusesMap = await this.likesQueryRepository.findMyStatuses(
         [postId],
         userId,
      );*/

      /*const likes =
         await this.likesQueryRepository.findThreeNewestLikesByPostId(postId);*/

      /*const newestLikes = likes.map((like) => ({
         addedAt: like.createdAt.toISOString(),
         userId: like.authorId,
         login: like.authorLogin,
      }));*/

      return PostViewDto.mapToView(
         post,
         /*newestLikes,
         myStatusesMap.get(postId) ?? LikeStatus.None,*/
      );
   }

   async findAll(
      query: GetPostsQueryParams,
      blogId?: string,
      _userId: string | null = null,
   ): Promise<PaginatedViewDto<PostViewDto>> {
      // 1. Готовим фильтр, общий для обоих запросов.
      const sqlValues: (string | number)[] = [];
      let whereSql = '';

      if (blogId !== undefined) {
         sqlValues.push(blogId);
         whereSql = 'WHERE posts.blog_id = $1';
      }

      // 2. Считаем все посты, подходящие под фильтр.
      const countSql = `
         SELECT COUNT(*) AS total_count
         FROM posts
                 ${whereSql}
      `;

      const countResponse = await this.postgresService.pool.query(
         countSql,
         sqlValues,
      );

      const totalCount = Number(countResponse.rows[0].total_count);

      // 3. Выбираем столбец и направление сортировки.
      let sortColumn = 'posts.created_at';

      switch (query.sortBy) {
         case 'id':
            sortColumn = 'posts.id';
            break;
         case 'title':
            sortColumn = 'posts.title';
            break;
         case 'shortDescription':
            sortColumn = 'posts.short_description';
            break;
         case 'content':
            sortColumn = 'posts.content';
            break;
         case 'blogId':
            sortColumn = 'posts.blog_id';
            break;
         case 'blogName':
            sortColumn = 'blogs.name';
            break;
      }

      const sortDirection = query.sortDirection === 'asc' ? 'ASC' : 'DESC';

      // 4. Добавляем размер страницы и количество пропускаемых постов.
      const pageSizePosition = sqlValues.push(query.pageSize);
      const pageSizePlaceholder = '$' + pageSizePosition;

      const offsetPosition = sqlValues.push(query.calculateSkip());
      const offsetPlaceholder = '$' + offsetPosition;

      // 5. Получаем страницу постов вместе с названиями блогов.
      const postsPageSql = `
      SELECT
         posts.id,
         posts.title,
         posts.short_description,
         posts.content,
         posts.blog_id,
         posts.created_at,
         blogs.name AS blog_name
      FROM posts
      JOIN blogs ON posts.blog_id = blogs.id
      ${whereSql}
      ORDER BY ${sortColumn} ${sortDirection}, posts.id
      LIMIT ${pageSizePlaceholder}
      OFFSET ${offsetPlaceholder}
   `;

      const postsResponse = await this.postgresService.pool.query(
         postsPageSql,
         sqlValues,
      );

      // 6. Превращаем строки SQL в посты для ответа API.
      const items = postsResponse.rows.map((post) =>
         // PostViewDto.mapToView(post, []),
         PostViewDto.mapToView(post),
      );

      return PaginatedViewDto.mapToView({
         items,
         page: query.pageNumber,
         pageSize: query.pageSize,
         totalCount,
      });
   }
   // ****************************************************************

   /*async findById(
      id: string,
      userId: string | null = null,
   ): Promise<PostViewDto | null> {
      if (!Types.ObjectId.isValid(id)) {
         return null;
      }

      const post = await this.PostModel.findById(id);

      if (!post) {
         return null;
      }

      const postId = post._id.toString();

      const myStatusesMap = await this.likesQueryRepository.findMyStatuses(
         [postId],
         userId,
      );

      const likes =
         await this.likesQueryRepository.findThreeNewestLikesByPostId(postId);

      const newestLikes = likes.map((like) => ({
         addedAt: like.createdAt.toISOString(),
         userId: like.authorId,
         login: like.authorLogin,
      }));

      return PostViewDto.mapToView(
         post,
         newestLikes,
         myStatusesMap.get(postId) ?? LikeStatus.None,
      );
   }*/

   /*async findAll(
      query: GetPostsQueryParams,
      blogId?: string,
      userId: string | null = null,
   ): Promise<PaginatedViewDto<PostViewDto>> {
      const filter: QueryFilter<Post> = {};

      if (blogId !== undefined) {
         filter.blogId = blogId;
      }

      const [totalCount, posts] = await Promise.all([
         this.PostModel.countDocuments(filter),

         this.PostModel.find(filter)
            .sort({ [query.sortBy]: query.sortDirection })
            .skip(query.calculateSkip())
            .limit(query.pageSize),
      ]);

      const postIds = posts.map((post) => post._id.toString());

      const myStatusesMap = await this.likesQueryRepository.findMyStatuses(
         postIds,
         userId,
      );

      const items = await Promise.all(
         posts.map(async (post): Promise<PostViewDto> => {
            const postId = post._id.toString();

            const likes =
               await this.likesQueryRepository.findThreeNewestLikesByPostId(
                  postId,
               );

            const newestLikes = likes.map((like) => ({
               addedAt: like.createdAt.toISOString(),
               userId: like.authorId,
               login: like.authorLogin,
            }));

            return PostViewDto.mapToView(
               post,
               newestLikes,
               myStatusesMap.get(postId) ?? LikeStatus.None,
            );
         }),
      );

      return PaginatedViewDto.mapToView({
         items,
         page: query.pageNumber,
         pageSize: query.pageSize,
         totalCount,
      });
   }*/
}
