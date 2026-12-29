import { Module } from '@nestjs/common';
import { EngagementModule } from './app/module/engagement/engagement.module';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { AppController } from './app.controller';
import { LegalPagesController } from './legal-pages.controller';
import { AppService } from './app.service';
import { NewsletterModule } from './app/module/newsletter/newsletter.module';
import { UserModule } from './app/module/user/user.module';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './app/module/auth/auth.module';
import { SubscriptionModule } from './app/module/subscription/subscription.module';
import { PaymentModule } from './app/module/payment/payment.module';
import { WebhookModule } from './app/module/webhook/webhook.module';
import { CompanionsModule } from './app/module/companions/companions.module';
import { ChatModule } from './app/module/chat/chat.module';
import { SubscribePaymentCronService } from './app/helper/subscribePayment.cron';
import { CreditModule } from './app/module/credit/credit.module';
import { GiftModule } from './app/module/gift/gift.module';
import { DashboardModule } from './app/module/dashboard/dashboard.module';
import { TelegramModule } from './app/module/telegram/telegram.module';
import { APP_GUARD } from '@nestjs/core';
import { RequestLimitGuard } from './app/middlewares/request-limit.guard';
import { cronEnabled } from './app/config/deployment';
import { HealthController } from './health.controller';

@Module({
  imports: [
    EngagementModule,
    UserModule,
    PrismaModule,
    ConfigModule.forRoot({ isGlobal: true }),
    ScheduleModule.forRoot({
      cronJobs: cronEnabled(),
      intervals: cronEnabled(),
      timeouts: cronEnabled(),
    }),
    NewsletterModule,
    AuthModule,
    SubscriptionModule,
    PaymentModule,
    WebhookModule,
    TelegramModule,
    CompanionsModule,
    ChatModule,
    CreditModule,
    GiftModule,
    DashboardModule,
  ],
  controllers: [AppController, LegalPagesController, HealthController],
  providers: [
    AppService,
    SubscribePaymentCronService,
    { provide: APP_GUARD, useClass: RequestLimitGuard },
  ],
})
export class AppModule {}
