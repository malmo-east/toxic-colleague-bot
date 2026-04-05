import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { BotModule } from './modules/bot/bot.module';
import botConfig from './modules/bot/config/bot.config';
import { RedisModule, redisConfig } from './infra/redis';

@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
            load: [botConfig, redisConfig],
            envFilePath: ['.env'],
        }),
        RedisModule,
        BotModule,
    ],
    controllers: [AppController],
    providers: [AppService],
})
export class AppModule { }
