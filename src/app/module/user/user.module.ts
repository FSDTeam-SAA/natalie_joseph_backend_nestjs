import { Module } from '@nestjs/common';
import { UserService } from './user.service';
import { AiApi } from '../../helper/ai/aiapi';
import { UserController } from './user.controller';

@Module({
  controllers: [UserController],
  providers: [UserService, AiApi],
})
export class UserModule {}
