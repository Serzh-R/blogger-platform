import { Column } from 'typeorm';

export class PasswordRecovery {
   @Column({ name: 'password_recovery_code', type: 'varchar', nullable: true })
   recoveryCode: string | null;
   @Column({
      name: 'password_recovery_expiration_date',
      type: 'timestamptz',
      nullable: true,
   })
   expirationDate: Date | null;
}
