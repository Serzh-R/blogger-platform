import { Injectable } from '@nestjs/common';
import { PostViewDto } from '../../api/view-dto/post.view-dto';
import { PaginatedViewDto } from '../../../../../core/dto/paginated.view-dto';
import { GetPostsQueryParams } from '../../api/input-dto/get-posts-query-params.input-dto';
import { isUUID } from 'class-validator';
import { PostgresService } from '../../../../../core/postgres.service';
import { LikesQueryRepository } from '../../../likes/infrastructure/query/likes.query-repository';
import { LikeStatus } from '../../../likes/domain/like-status.enum';
import { InjectRepository } from '@nestjs/typeorm';
import { Post } from '../../domain/post.entity';
import { Repository } from 'typeorm';

@Injectable()
export class PostsQueryRepository {
   constructor(
      @InjectRepository(Post)
      private readonly postOrmQueryRepo: Repository<Post>,
      private readonly likesQueryRepository: LikesQueryRepository,
      private readonly postgresService: PostgresService,
   ) {}

   async findById(
      id: string,
      userId: string | null = null,
   ): Promise<PostViewDto | null> {
      if (!isUUID(id)) {
         return null;
      }

      const findPostById = await this.postOrmQueryRepo
         .createQueryBuilder('post')
         .select([
            'post.id',
            'post.title',
            'post.shortDescription',
            'post.content',
            'post.blogId',
            'post.createdAt',
         ])
         .leftJoinAndSelect('post.blog', 'blog')
         .where('post.id = :id', { id })
         .getOne();

      if (!findPostById) {
         return null;
      }

      /* const likesCount = await this.likesQueryRepository.countPostLikes(
         findPostById.id,
      );*/

      /* const dislikesCount = await this.likesQueryRepository.countPostDislikes(
         findPostById.id,
      );*/

      /*const myStatusesMap = await this.likesQueryRepository.findMyPostStatuses(
         [findPostById.id],
         userId,
      );*/

      /*const likes =
         await this.likesQueryRepository.findThreeNewestLikesByPostId(
            findPostById.id,
         );*/

      //const myStatus = myStatusesMap.get(findPostById.id) ?? LikeStatus.None;

      /*const newestLikes = likes.map((like) => ({
         addedAt: like.created_at.toISOString(),
         userId: like.author_id,
         login: like.author_login,
      }));*/

      return PostViewDto.mapToView(findPostById);
   }

   /*async findById(
      id: string,
      userId: string | null = null,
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

      const postId = post.id;

      const likesCount = await this.likesQueryRepository.countPostLikes(postId);

      const dislikesCount =
         await this.likesQueryRepository.countPostDislikes(postId);

      const myStatusesMap = await this.likesQueryRepository.findMyPostStatuses(
         [postId],
         userId,
      );

      const likes =
         await this.likesQueryRepository.findThreeNewestLikesByPostId(postId);

      const myStatus = myStatusesMap.get(postId) ?? LikeStatus.None;

      const newestLikes = likes.map((like) => ({
         addedAt: like.created_at.toISOString(),
         userId: like.author_id,
         login: like.author_login,
      }));

      return PostViewDto.mapToView(
         post,
         myStatus,
         likesCount,
         dislikesCount,
         newestLikes,
      );
   }*/

   async findAll(
      query: GetPostsQueryParams,
      blogId?: string,
      userId: string | null = null,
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

      const postIds = postsResponse.rows.map((post) => post.id);

      const myStatusesMap = await this.likesQueryRepository.findMyPostStatuses(
         postIds,
         userId,
      );

      const likesCountMap =
         await this.likesQueryRepository.countPostsLikesInfo(postIds);

      const newestLikesMap =
         await this.likesQueryRepository.findThreeNewestLikesByPostIds(postIds);

      // 6. Превращаем строки SQL в посты для ответа API.
      const items = postsResponse.rows.map((post) => {
         const myStatus = myStatusesMap.get(post.id) ?? LikeStatus.None;

         const likesInfo = likesCountMap.get(post.id) ?? {
            likesCount: 0,
            dislikesCount: 0,
         };

         const newestLikes = newestLikesMap.get(post.id) ?? [];

         const newestLikesView = newestLikes.map((like) => ({
            addedAt: like.created_at.toISOString(),
            userId: like.author_id,
            login: like.author_login,
         }));

         return PostViewDto.mapToView(
            post,
            myStatus,
            likesInfo.likesCount,
            likesInfo.dislikesCount,
            newestLikesView,
         );
      });

      return PaginatedViewDto.mapToView({
         items,
         page: query.pageNumber,
         pageSize: query.pageSize,
         totalCount,
      });
   }
}
