import { Inject, Injectable, Logger, OnApplicationBootstrap, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Bot } from 'grammy';
import { BOT } from './bot.constants';

@Injectable()
export class BotService implements OnApplicationBootstrap, OnModuleDestroy {
    private readonly logger = new Logger(BotService.name);
    private started = false;

    constructor(
        @Inject(BOT) private readonly bot: Bot,
        private readonly config: ConfigService,
    ) {}

    async onApplicationBootstrap(): Promise<void> {
        if (this.config.get<string>('TELEGRAM_SKIP_LAUNCH') === 'true') {
            return;
        }

        await this.bot.api.setMyCommands([
            { command: 'start', description: 'Приветствие' },
            { command: 'future', description: 'Получить предсказание на день' },
            { command: 'idi_nahui', description: 'Послать токсика на хуй' },
            { command: 'smoke', description: 'Покурить с токсиком' },
        ]);

        this.started = true;
        // bot.start() держит long polling до остановки — не блокируем bootstrap.
        void this.bot
            .start({ onStart: info => this.logger.log(`Bot @${info.username} запущен`) })
            .catch(err => this.logger.error('Ошибка long polling', err));
    }

    async onModuleDestroy(): Promise<void> {
        if (this.started) {
            await this.bot.stop();
        }
    }
}
