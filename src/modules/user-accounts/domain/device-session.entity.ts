import type { CreateDeviceSessionDomainDto } from './dto/create-device-session.domain-dto';

export class DeviceSession {
   userId: string;
   deviceId: string;
   ip: string;
   title: string;
   lastActiveDate: Date;
   expirationDate: Date;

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
