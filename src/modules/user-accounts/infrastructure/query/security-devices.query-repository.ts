import { Injectable } from '@nestjs/common';
import { DeviceSessionViewDto } from '../../api/view-dto/device-session.view-dto';
import { InjectRepository } from '@nestjs/typeorm';
import { MoreThan, Repository } from 'typeorm';
import { DeviceSession } from '../../domain/device-session.entity';

@Injectable()
export class SecurityDevicesQueryRepository {
   constructor(
      @InjectRepository(DeviceSession)
      private readonly securityDeviceOrmQueryRepo: Repository<DeviceSession>,
   ) {}

   async findAllByUserId(userId: string): Promise<DeviceSessionViewDto[]> {
      const findAllActiveSessionByUserId =
         await this.securityDeviceOrmQueryRepo.find({
            select: {
               deviceId: true,
               ip: true,
               title: true,
               lastActiveDate: true,
            },
            where: { userId, expirationDate: MoreThan(new Date()) },
         });

      return findAllActiveSessionByUserId.map((session) =>
         DeviceSessionViewDto.mapToView(session),
      );
   }
}
