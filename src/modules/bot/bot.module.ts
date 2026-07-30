import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { Bot } from 'grammy';
import { BOT } from './bot.constants';
import { BotUpdate } from './bot.update';
import { AdminUpdate } from './admin.update';
import { BotService } from './bot.service';
import botConfig from './config/bot.config';
import { BotConfig } from './config/bot-config.type';
import { MessagesModule } from '../messages/messages.module';

@Module({
    imports: [ConfigModule.forFeature(botConfig), MessagesModule],
    providers: [
        {
            provide: BOT,
            inject: [ConfigService],
            useFactory: (configService: ConfigService): Bot => {
                const cfg = configService.get<BotConfig>('bot') as BotConfig;
                return new Bot(cfg.token);
            },
        },
        BotUpdate,
        AdminUpdate,
        BotService,
    ],
})
export class BotModule {}
