import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectBot } from 'nestjs-telegraf';
import { Telegraf } from 'telegraf';

@Injectable()
export class BotService implements OnModuleInit {
    constructor(@InjectBot() private readonly bot: Telegraf) {}

    async onModuleInit(): Promise<void> {
        await this.bot.telegram.setMyCommands([
            { command: 'start', description: 'Приветствие' },
            { command: 'future', description: 'Получить предсказание на день' },
            { command: 'idi_nahui', description: 'Послать токсика на хуй' },
            { command: 'smoke', description: 'Покурить с токсиком' },
        ]);
    }
}
