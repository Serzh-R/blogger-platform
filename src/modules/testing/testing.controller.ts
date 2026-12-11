import { Controller, Delete, HttpCode, HttpStatus } from '@nestjs/common';
import { PostgresService } from '../../core/postgres.service';

@Controller('testing')
export class TestingController {
   constructor(private readonly postgresService: PostgresService) {}

   @Delete('all-data')
   @HttpCode(HttpStatus.NO_CONTENT)
   async deleteAll(): Promise<void> {
      const deleteDeviceSessionsSql = 'DELETE FROM device_sessions';

      await this.postgresService.pool.query(deleteDeviceSessionsSql);

      const deleteUsersSql = 'DELETE FROM users';

      await this.postgresService.pool.query(deleteUsersSql);

      const deleteBlogsSql = 'DELETE FROM blogs';

      await this.postgresService.pool.query(deleteBlogsSql);
   }
}
