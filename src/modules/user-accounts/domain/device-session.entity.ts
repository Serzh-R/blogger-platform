import type { CreateDeviceSessionDomainDto } from './dto/create-device-session.domain-dto';
import { Column, Entity, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { User } from './user.entity';

@Entity('device_sessions')
export class DeviceSession {
   @Column({ name: 'user_id', type: 'uuid' })
   userId: string;

   @PrimaryColumn({ name: 'device_id', type: 'uuid' })
   deviceId: string;

   @Column({ type: 'text' })
   ip: string;

   @Column({ type: 'varchar' })
   title: string;

   @Column({ name: 'last_active_date', type: 'timestamptz' })
   lastActiveDate: Date;

   @Column({ name: 'expiration_date', type: 'timestamptz' })
   expirationDate: Date;

   @ManyToOne(() => User, (user) => user.deviceSession, {
      nullable: false,
   })
   @JoinColumn({
      name: 'user_id',
   })
   user: User;

   static createInstance(dto: CreateDeviceSessionDomainDto): DeviceSession {
      const session = new this();

      session.userId = dto.userId;
      session.deviceId = dto.deviceId;
      session.ip = dto.ip;
      session.title = dto.title;
      session.lastActiveDate = dto.lastActiveDate;
      session.expirationDate = dto.expirationDate;

      return session;
   }

   updateDates(lastActiveDate: Date, expirationDate: Date): void {
      this.lastActiveDate = lastActiveDate;
      this.expirationDate = expirationDate;
   }
}
