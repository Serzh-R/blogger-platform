import { Injectable } from '@nestjs/common';
import { BlogViewDto } from '../../api/view-dto/blog.view-dto';
import { PaginatedViewDto } from '../../../../../core/dto/paginated.view-dto';
import { GetBlogsQueryParams } from '../../api/input-dto/get-blogs-query-params.input-dto';
import { isUUID } from 'class-validator';
import { PostgresService } from '../../../../../core/postgres.service';

@Injectable()
export class BlogsQueryRepository {
   constructor(private readonly postgresService: PostgresService) {}

   async findById(id: string): Promise<BlogViewDto | null> {
      if (!isUUID(id)) {
         return null;
      }

      const findBlogByIdSql =
         'SELECT id, name, description, website_url, is_membership, created_at\n' +
         '\tFROM blogs\n' +
         '\tWHERE id = $1';

      const blogResponse = await this.postgresService.pool.query(
         findBlogByIdSql,
         [id],
      );

      const foundBlog = blogResponse.rows[0];

      if (!foundBlog) {
         return null;
      }

      return BlogViewDto.mapToView(foundBlog);
   }

   async findAll(
      query: GetBlogsQueryParams,
   ): Promise<PaginatedViewDto<BlogViewDto>> {
      const sqlValues: (string | number)[] = [];
      const sqlSearchConditions: string[] = [];

      if (query.searchNameTerm) {
         sqlValues.push(`%${query.searchNameTerm}%`);

         sqlSearchConditions.push('name ILIKE $' + sqlValues.length);
      }

      let whereSql = '';

      if (sqlSearchConditions.length > 0) {
         whereSql = ' WHERE ' + sqlSearchConditions[0];
      }

      const sqlQueryText =
         'SELECT COUNT(*) AS total_count FROM blogs' + whereSql;

      const databaseResponse = await this.postgresService.pool.query(
         sqlQueryText,
         sqlValues,
      );

      const foundBlogsCount = Number(databaseResponse.rows[0].total_count);

      const pageSizePosition = sqlValues.push(query.pageSize);
      const pageSizePlaceholder = '$' + pageSizePosition;

      const offsetPosition = sqlValues.push(query.calculateSkip());
      const offsetPlaceholder = '$' + offsetPosition;

      const paginationSql =
         'LIMIT ' + pageSizePlaceholder + ' OFFSET ' + offsetPlaceholder;

      let sortExpression = 'created_at';

      switch (query.sortBy) {
         case 'name':
            sortExpression = 'name COLLATE "C"';
            break;
         case 'id':
            sortExpression = 'id';
            break;
         case 'description':
            sortExpression = 'description';
            break;
         case 'websiteUrl':
            sortExpression = 'website_url';
            break;
         case 'isMembership':
            sortExpression = 'is_membership';
            break;
      }

      const orderBySql =
         'ORDER BY ' + sortExpression + ' ' + query.sortDirection;

      const blogsPageQueryText =
         'SELECT id, name, description, website_url, is_membership, created_at FROM blogs' +
         whereSql +
         ' ' +
         orderBySql +
         ' ' +
         paginationSql;

      const blogsPageResponse = await this.postgresService.pool.query(
         blogsPageQueryText,
         sqlValues,
      );

      const blogsPageItems = blogsPageResponse.rows.map((blog) =>
         BlogViewDto.mapToView(blog),
      );

      return PaginatedViewDto.mapToView({
         items: blogsPageItems,
         page: query.pageNumber,
         pageSize: query.pageSize,
         totalCount: foundBlogsCount,
      });

      //const filter: QueryFilter<Blog> = {};

      /*if (query.searchNameTerm) {
         filter.name = {
            $regex: query.searchNameTerm,
            $options: 'i',
         };
      }*/

      /*const totalCount = await this.BlogModel.countDocuments(filter);

      const blogs = await this.BlogModel.find(filter)
         .sort({ [query.sortBy]: query.sortDirection })
         .skip(query.calculateSkip())
         .limit(query.pageSize);

      return PaginatedViewDto.mapToView({
         items: blogs.map((blog) => BlogViewDto.mapToView(blog)),
         page: query.pageNumber,
         pageSize: query.pageSize,
         totalCount,
      });*/
   }
}
