import { Injectable } from '@nestjs/common';
import { User } from '../domain/user.entity';
import { PostgresService } from '../../../core/postgres.service';
import { isUUID } from 'class-validator';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';

@Injectable()
export class UsersRepository {
   constructor(
      @InjectRepository(User)
      private readonly userOrmRepo: Repository<User>,
      private readonly postgresService: PostgresService,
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

   ///////////////////////////////////////////////////////////////////////////

   async findByEmailForConfirmation(email: string): Promise<User | null> {
      const findUserByEmailSql =
         'SELECT id, email, email_confirmation_is_confirmed\n' +
         '\tFROM users\n' +
         '\tWHERE deleted_at IS NULL AND email = $1';

      const resultResponse = await this.postgresService.pool.query(
         findUserByEmailSql,
         [email],
      );

      const foundUser = resultResponse.rows[0];

      if (!foundUser) {
         return null;
      }

      const user = new User();

      user.id = foundUser.id;
      user.email = foundUser.email;

      user.emailConfirmation = {
         confirmationCode: null,
         expirationDate: null,
         isConfirmed: foundUser.email_confirmation_is_confirmed,
      };

      user.passwordRecovery = {
         recoveryCode: null,
         expirationDate: null,
      };

      return user;
   }

   async updateEmailConfirmation(user: User): Promise<boolean> {
      const confirmEmailSql =
         'UPDATE users\n' +
         '\tSET updated_at = now(), email_confirmation_code=$2, email_confirmation_expiration_date=$3\n' +
         '\tWHERE id = $1 AND (deleted_at IS NULL AND email_confirmation_is_confirmed=false)';

      const updateResponse = await this.postgresService.pool.query(
         confirmEmailSql,
         [
            user.id,
            user.emailConfirmation.confirmationCode,
            user.emailConfirmation.expirationDate,
         ],
      );

      return updateResponse.rowCount === 1;
   }

   async updatePasswordRecoveryCode(user: User): Promise<boolean> {
      const confirmUpdatePasswordSql =
         'UPDATE users\n' +
         '\tSET updated_at=now(), password_recovery_code=$2, password_recovery_expiration_date=$3\n' +
         '\tWHERE id = $1 AND deleted_at IS NULL';

      const updateResponse = await this.postgresService.pool.query(
         confirmUpdatePasswordSql,
         [
            user.id,
            user.passwordRecovery.recoveryCode,
            user.passwordRecovery.expirationDate,
         ],
      );

      return updateResponse.rowCount === 1;
   }

   async findByPasswordRecoveryCode(
      recoveryCode: string,
   ): Promise<User | null> {
      const findByPasswordRecoverySql =
         'SELECT id, password_recovery_code, password_recovery_expiration_date\n' +
         '\tFROM users\n' +
         '\tWHERE password_recovery_code = $1 AND deleted_at IS NULL';

      const resultResponse = await this.postgresService.pool.query(
         findByPasswordRecoverySql,
         [recoveryCode],
      );

      const foundUser = resultResponse.rows[0];

      if (!foundUser) {
         return null;
      }

      const user = new User();

      user.id = foundUser.id;

      user.passwordRecovery = {
         recoveryCode: foundUser.password_recovery_code,
         expirationDate: foundUser.password_recovery_expiration_date,
      };

      return user;
   }

   async updatePasswordHash(
      user: User,
      recoveryCode: string,
   ): Promise<boolean> {
      const confirmUpdatePasswordHashSql =
         'UPDATE users\n' +
         '\tSET updated_at=now(), password_hash=$2, password_recovery_code=null, password_recovery_expiration_date=null' +
         '\tWHERE id = $1 AND password_recovery_code = $3 AND deleted_at IS NULL AND password_recovery_expiration_date > now()';

      const updateResponse = await this.postgresService.pool.query(
         confirmUpdatePasswordHashSql,
         [user.id, user.passwordHash, recoveryCode],
      );

      return updateResponse.rowCount === 1;
   }
}
