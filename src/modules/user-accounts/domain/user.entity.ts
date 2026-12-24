import { CreateUserDomainDto } from './dto/create-user.domain-dto';
import { EmailConfirmation } from './email-confirmation';
import { PasswordRecovery } from './password-recovery';
import {
   Column,
   CreateDateColumn,
   DeleteDateColumn,
   Entity,
   OneToMany,
   PrimaryGeneratedColumn,
   UpdateDateColumn,
} from 'typeorm';
import { DeviceSession } from './device-session.entity';

export const loginConstraints = {
   minLength: 3,
   maxLength: 10,
   match: /^[a-zA-Z0-9_-]*$/,
};

export const passwordConstraints = {
   minLength: 6,
   maxLength: 20,
};

export const emailConstraints = {
   match: /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/,
};

@Entity('users')
export class User {
   @PrimaryGeneratedColumn('uuid')
   id: string;

   @Column({ type: 'varchar', length: 10, collation: 'C', unique: true })
   login: string;

   @Column({ type: 'varchar', unique: true })
   email: string;

   @Column({ name: 'password_hash', type: 'varchar' })
   passwordHash: string;

   @Column(() => EmailConfirmation, { prefix: false })
   emailConfirmation: EmailConfirmation;

   @Column(() => PasswordRecovery, { prefix: false })
   passwordRecovery: PasswordRecovery;

   @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
   createdAt: Date;

   @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
   updatedAt: Date;

   @DeleteDateColumn({
      name: 'deleted_at',
      type: 'timestamptz',
      nullable: true,
   })
   deletedAt: Date | null;

   @OneToMany(() => DeviceSession, (device) => device.user, {})
   deviceSession: DeviceSession[];

   static createInstance(dto: CreateUserDomainDto): User {
      const user = new this();

      user.login = dto.login;
      user.email = dto.email;
      user.passwordHash = dto.passwordHash;
      user.emailConfirmation = {
         confirmationCode: null,
         expirationDate: null,
         isConfirmed: false,
      };
      user.passwordRecovery = {
         recoveryCode: null,
         expirationDate: null,
      };
      user.deletedAt = null;

      return user;
   }

   setConfirmationCode(code: string, expirationDate: Date): boolean {
      if (this.emailConfirmation.isConfirmed) {
         return false;
      }

      this.emailConfirmation.confirmationCode = code;
      this.emailConfirmation.expirationDate = expirationDate;

      return true;
   }

   confirmEmail(
      confirmationCode: string,
      currentDate: Date = new Date(),
   ): boolean {
      if (this.emailConfirmation.isConfirmed) {
         return false;
      }

      if (this.emailConfirmation.confirmationCode !== confirmationCode) {
         return false;
      }

      const expirationDate = this.emailConfirmation.expirationDate;

      if (
         !expirationDate ||
         expirationDate.getTime() <= currentDate.getTime()
      ) {
         return false;
      }

      this.emailConfirmation.isConfirmed = true;

      return true;
   }

   setPasswordRecoveryCode(recoveryCode: string, expirationDate: Date): void {
      this.passwordRecovery.recoveryCode = recoveryCode;
      this.passwordRecovery.expirationDate = expirationDate;
   }

   isPasswordRecoveryCodeValid(
      recoveryCode: string,
      currentDate: Date = new Date(),
   ): boolean {
      if (this.passwordRecovery.recoveryCode !== recoveryCode) {
         return false;
      }

      const expirationDate = this.passwordRecovery.expirationDate;

      if (
         !expirationDate ||
         expirationDate.getTime() <= currentDate.getTime()
      ) {
         return false;
      }

      return true;
   }

   setNewPasswordHash(passwordHash: string): void {
      this.passwordHash = passwordHash;

      this.passwordRecovery.recoveryCode = null;
      this.passwordRecovery.expirationDate = null;
   }

   makeDeleted(): void {
      if (this.deletedAt !== null) {
         throw new Error('User is already deleted');
      }

      this.deletedAt = new Date();
   }
}
