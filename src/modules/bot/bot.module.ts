import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TelegrafModule } from 'nestjs-telegraf';
import { BotUpdate } from './bot.update';
import { BotService } from './bot.service';
import botConfig from './config/bot.config';

@Module({
    imports: [
        TelegrafModule.forRootAsync({
            imports: [ConfigModule.forFeature(botConfig)],
            useFactory: (configService: ConfigService) => {
                const skipLaunch =
                    configService.get<string>('TELEGRAM_SKIP_LAUNCH') === 'true';

                return {
                    token: configService.get<string>('bot.token') as string,
                    launchOptions: skipLaunch ? false : undefined,
                };
            },
            inject: [ConfigService],
        }),
    ],
    providers: [BotUpdate, BotService],
})
export class BotModule {}
