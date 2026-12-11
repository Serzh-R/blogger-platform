import { Injectable } from '@nestjs/common';
import { CreateUserInputDto } from '../../api/input-dto/create-user.input-dto';
import { User } from '../../domain/user.entity';
import { UsersRepository } from '../../infrastructure/users.repository';
import { BcryptService } from '../bcrypt.service';
import { DomainException } from '../../../../core/exceptions/domain-exceptions';
import { DomainExceptionCode } from '../../../../core/exceptions/domain-exception-codes';

@Injectable()
export class UsersFactory {
   constructor(
      private readonly usersRepository: UsersRepository,
      private readonly bcryptService: BcryptService,
   ) {}

   async create(dto: CreateUserInputDto): Promise<User> {
      const userByLogin = await this.usersRepository.isLoginTaken(dto.login);

      if (userByLogin) {
         throw new DomainException({
            code: DomainExceptionCode.BadRequest,
            message: 'User with this login already exists',
            extensions: [
               {
                  field: 'login',
                  message: 'login should be unique',
               },
            ],
         });
      }

      const userByEmail = await this.usersRepository.isEmailTaken(dto.email);

      if (userByEmail) {
         throw new DomainException({
            code: DomainExceptionCode.BadRequest,
            message: 'User with this email already exists',
            extensions: [
               {
                  field: 'email',
                  message: 'email should be unique',
               },
            ],
         });
      }

      const passwordHash = await this.bcryptService.generateHash(dto.password);

      return User.createInstance({
         login: dto.login,
         email: dto.email,
         passwordHash,
      });
   }
}
