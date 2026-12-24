import { Injectable } from '@nestjs/common';
import { BlogViewDto } from '../../api/view-dto/blog.view-dto';
import { PaginatedViewDto } from '../../../../../core/dto/paginated.view-dto';
import { GetBlogsQueryParams } from '../../api/input-dto/get-blogs-query-params.input-dto';
import { isUUID } from 'class-validator';
import { InjectRepository } from '@nestjs/typeorm';
import { Blog } from '../../domain/blog.entity';
import { FindOptionsWhere, ILike, Repository } from 'typeorm';

@Injectable()
export class BlogsQueryRepository {
   constructor(
      @InjectRepository(Blog)
      private readonly blogOrmQueryRepo: Repository<Blog>,
   ) {}

   async findById(id: string): Promise<BlogViewDto | null> {
      if (!isUUID(id)) {
         return null;
      }

      const findBlogById = await this.blogOrmQueryRepo.findOne({
         select: {
            id: true,
            name: true,
            description: true,
            websiteUrl: true,
            isMembership: true,
            createdAt: true,
         },
         where: { id },
      });

      if (!findBlogById) {
         return null;
      }

      return BlogViewDto.mapToView(findBlogById);
   }

   async findAll(
      query: GetBlogsQueryParams,
   ): Promise<PaginatedViewDto<BlogViewDto>> {
      const searchConditions: FindOptionsWhere<Blog>[] = [];

      if (query.searchNameTerm) {
         searchConditions.push({
            name: ILike(`%${query.searchNameTerm}%`),
         });
      }

      const allowedSortFields = [
         'id',
         'name',
         'description',
         'websiteUrl',
         'isMembership',
         'createdAt',
      ];

      let sortBy = 'createdAt';

      if (allowedSortFields.includes(query.sortBy)) {
         sortBy = query.sortBy;
      }

      const [blogs, totalCount] = await this.blogOrmQueryRepo.findAndCount({
         select: {
            id: true,
            name: true,
            description: true,
            websiteUrl: true,
            isMembership: true,
            createdAt: true,
         },
         where: searchConditions,
         order: {
            [sortBy]: query.sortDirection,
         },
         skip: query.calculateSkip(),
         take: query.pageSize,
      });

      const blogsPageItems = blogs.map((blog) => BlogViewDto.mapToView(blog));

      return PaginatedViewDto.mapToView({
         items: blogsPageItems,
         page: query.pageNumber,
         pageSize: query.pageSize,
         totalCount: totalCount,
      });
   }
}
