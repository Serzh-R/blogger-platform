import { Injectable } from '@nestjs/common';
import { UserViewDto } from '../../api/view-dto/user.view-dto';
import { GetUsersQueryParams } from '../../api/input-dto/get-users-query-params.input-dto';
import { PaginatedViewDto } from '../../../../core/dto/paginated.view-dto';
import { isUUID } from 'class-validator';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, ILike, Repository } from 'typeorm';
import { User } from '../../domain/user.entity';

@Injectable()
export class UsersQueryRepository {
   constructor(
      @InjectRepository(User)
      private readonly userOrmQueryRepo: Repository<User>,
   ) {}

   async findById(id: string): Promise<UserViewDto | null> {
      if (!isUUID(id)) {
         return null;
      }

      const findUserById = await this.userOrmQueryRepo.findOne({
         select: { id: true, login: true, email: true, createdAt: true },
         where: { id },
      });

      if (!findUserById) {
         return null;
      }

      return UserViewDto.mapToView(findUserById);
   }

   async findAll(
      query: GetUsersQueryParams,
   ): Promise<PaginatedViewDto<UserViewDto>> {
      const searchConditions: FindOptionsWhere<User>[] = [];

      if (query.searchLoginTerm) {
         searchConditions.push({
            login: ILike(`%${query.searchLoginTerm}%`),
         });
      }

      if (query.searchEmailTerm) {
         searchConditions.push({
            email: ILike(`%${query.searchEmailTerm}%`),
         });
      }

      const [users, totalCount] = await this.userOrmQueryRepo.findAndCount({
         select: { id: true, login: true, email: true, createdAt: true },
         where: searchConditions,
         order: {
            [query.sortBy]: query.sortDirection,
         },
         skip: query.calculateSkip(),
         take: query.pageSize,
      });

      const usersPageItems = users.map((user) => {
         return UserViewDto.mapToView(user);
      });

      return PaginatedViewDto.mapToView({
         items: usersPageItems,
         page: query.pageNumber,
         pageSize: query.pageSize,
         totalCount,
      });
   }
}
