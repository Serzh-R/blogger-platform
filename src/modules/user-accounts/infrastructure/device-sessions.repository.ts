import { Injectable } from '@nestjs/common';
import { DeviceSession } from '../domain/device-session.entity';
import { Not, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { isUUID } from 'class-validator';

@Injectable()
export class DeviceSessionsRepository {
   constructor(
      @InjectRepository(DeviceSession)
      private readonly deviceSessionOrmRepo: Repository<DeviceSession>,
   ) {}

   async create(session: DeviceSession) {
      await this.deviceSessionOrmRepo.insert(session);
   }

   async findByDeviceId(deviceId: string): Promise<DeviceSession | null> {
      if (!isUUID(deviceId)) {
         return null;
      }

      const findSessionById = await this.deviceSessionOrmRepo.findOne({
         /*select: {
            deviceId: true,
            userId: true,
            ip: true,
            title: true,
            lastActiveDate: true,
            expirationDate: true,
         },*/
         where: { deviceId },
      });

      return findSessionById;
   }

   async updateDates(session: DeviceSession): Promise<boolean> {
      const updateDateSession = await this.deviceSessionOrmRepo.update(
         { deviceId: session.deviceId },
         {
            lastActiveDate: session.lastActiveDate,
            expirationDate: session.expirationDate,
         },
      );

      return updateDateSession.affected === 1;
   }

   async deleteByDeviceId(deviceId: string): Promise<boolean> {
      if (!isUUID(deviceId)) {
         return false;
      }

      const deleteSession = await this.deviceSessionOrmRepo.delete({
         deviceId,
      });

      return deleteSession.affected === 1;
   }

   async deleteOtherSessions(
      userId: string,
      currentDeviceId: string,
   ): Promise<void> {
      await this.deviceSessionOrmRepo.delete({
         deviceId: Not(currentDeviceId),
         userId: userId,
      });
   }
}
