import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { BotModule } from './modules/bot/bot.module';
import botConfig from './modules/bot/config/bot.config';
import { MongoModule, mongoConfig } from './infra/mongo';

@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
            load: [botConfig, mongoConfig],
            envFilePath: ['.env'],
        }),
        MongoModule,
        BotModule,
    ],
    controllers: [AppController],
    providers: [AppService],
})
export class AppModule {}
