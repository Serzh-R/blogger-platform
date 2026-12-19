import { Column } from 'typeorm';

export class EmailConfirmation {
   @Column({ name: 'email_confirmation_code', type: 'varchar', nullable: true })
   confirmationCode: string | null;
   @Column({
      name: 'email_confirmation_expiration_date',
      type: 'timestamptz',
      nullable: true,
   })
   expirationDate: Date | null;
   @Column({
      name: 'email_confirmation_is_confirmed',
      type: 'boolean',
      default: false,
   })
   isConfirmed: boolean;
}
