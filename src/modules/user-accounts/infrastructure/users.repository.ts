import { Injectable } from '@nestjs/common';
import { User } from '../domain/user.entity';
import { isUUID } from 'class-validator';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, MoreThan, Repository } from 'typeorm';

@Injectable()
export class UsersRepository {
   constructor(
      @InjectRepository(User)
      private readonly userOrmRepo: Repository<User>,
   ) {}

   async create(user: User) {
      const savedUser = await this.userOrmRepo.save(user);

      return savedUser.id;
   }

   async makeDeleted(id: string): Promise<boolean> {
      if (!isUUID(id)) {
         return false;
      }

      const deleteUser = await this.userOrmRepo.softDelete(id);

      return deleteUser.affected === 1;
   }

   async isLoginTaken(login: string): Promise<boolean> {
      const findUserByLogin = await this.userOrmRepo.exists({
         where: { login },
         withDeleted: true,
      });

      return findUserByLogin;
   }

   async isEmailTaken(email: string): Promise<boolean> {
      const findUserByEmail = await this.userOrmRepo.exists({
         where: { email },
         withDeleted: true,
      });

      return findUserByEmail;
   }

   async findByConfirmationCode(
      confirmationCode: string,
   ): Promise<User | null> {
      const findUserByConfirmationCode = await this.userOrmRepo.findOne({
         where: {
            emailConfirmation: {
               confirmationCode: confirmationCode,
            },
         },
      });

      return findUserByConfirmationCode;
   }

   async saveEmailConfirmation(user: User): Promise<void> {
      await this.userOrmRepo.update(
         { id: user.id, deletedAt: IsNull() },
         {
            emailConfirmation: {
               isConfirmed: user.emailConfirmation.isConfirmed,
            },
         },
      );
   }

   async findByLoginOrEmail(
      loginOrEmail: string,
   ): Promise<{ id: string; passwordHash: string } | null> {
      const findUserByLoginOrEmail = await this.userOrmRepo.findOne({
         select: { id: true, passwordHash: true },
         where: [{ login: loginOrEmail }, { email: loginOrEmail }],
      });

      if (!findUserByLoginOrEmail) {
         return null;
      }

      return {
         id: findUserByLoginOrEmail.id,
         passwordHash: findUserByLoginOrEmail.passwordHash,
      };
   }

   async findByEmailForConfirmation(email: string): Promise<User | null> {
      const findUserByEmail = await this.userOrmRepo.findOne({
         select: {
            id: true,
            email: true,
            emailConfirmation: { isConfirmed: true },
         },
         where: { email },
      });

      if (!findUserByEmail) {
         return null;
      }

      findUserByEmail.emailConfirmation = {
         confirmationCode: null,
         expirationDate: null,
         isConfirmed: findUserByEmail.emailConfirmation.isConfirmed,
      };

      findUserByEmail.passwordRecovery = {
         recoveryCode: null,
         expirationDate: null,
      };

      return findUserByEmail;
   }

   async updateEmailConfirmation(user: User): Promise<boolean> {
      const confirmEmail = await this.userOrmRepo.update(
         {
            id: user.id,
            deletedAt: IsNull(),
            emailConfirmation: { isConfirmed: false },
         },
         {
            emailConfirmation: {
               confirmationCode: user.emailConfirmation.confirmationCode,
               expirationDate: user.emailConfirmation.expirationDate,
            },
         },
      );

      return confirmEmail.affected === 1;
   }

   async updatePasswordRecoveryCode(user: User): Promise<boolean> {
      const confirmUpdatePassword = await this.userOrmRepo.update(
         {
            id: user.id,
            deletedAt: IsNull(),
         },
         {
            passwordRecovery: {
               recoveryCode: user.passwordRecovery.recoveryCode,
               expirationDate: user.passwordRecovery.expirationDate,
            },
         },
      );

      return confirmUpdatePassword.affected === 1;
   }

   async findByPasswordRecoveryCode(
      recoveryCode: string,
   ): Promise<User | null> {
      const findByPasswordRecovery = await this.userOrmRepo.findOne({
         select: {
            id: true,
            passwordRecovery: { recoveryCode: true, expirationDate: true },
         },
         where: {
            passwordRecovery: {
               recoveryCode: recoveryCode,
            },
         },
      });

      if (!findByPasswordRecovery) {
         return null;
      }

      return findByPasswordRecovery;
   }

   async updatePasswordHash(
      user: User,
      recoveryCode: string,
   ): Promise<boolean> {
      const confirmUpdatePasswordHash = await this.userOrmRepo.update(
         {
            id: user.id,
            deletedAt: IsNull(),
            passwordRecovery: {
               recoveryCode,
               expirationDate: MoreThan(new Date()),
            },
         },
         {
            passwordHash: user.passwordHash,
            passwordRecovery: {
               recoveryCode: null,
               expirationDate: null,
            },
         },
      );

      return confirmUpdatePasswordHash.affected === 1;
   }
}
