import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { Bot, Context } from 'grammy';
import { BOT } from './bot.constants';
import { MessagesService } from '../messages/messages.service';

const GREETING = [
    'Здарова, заебал! 👋',
    'Я — твой токсичный коллега, и у меня есть суперсила 😏',
    'Могу предсказать, как пройдёт твой день: /future',
    'Если не понравится и решишь меня послать (/idi_nahui) — в следующий раз получишь версию пожёстче.',
    'А захочешь задобрить — покури со мной кальян: /smoke 🤙',
].join('\n');

const FALLBACK = 'Чёт я растерялся и слов не нашёл. Приходи позже, токсик отдыхает.';

@Injectable()
export class BotUpdate implements OnModuleInit {
    constructor(
        @Inject(BOT) private readonly bot: Bot,
        private readonly messages: MessagesService,
    ) {}

    onModuleInit(): void {
        this.bot.command('start', ctx => this.start(ctx));
        this.bot.command('future', ctx => this.future(ctx));
        this.bot.command('idi_nahui', ctx => this.insult(ctx));
        this.bot.command('smoke', ctx => this.smoke(ctx));
    }

    private async start(ctx: Context): Promise<void> {
        await ctx.reply(GREETING);
    }

    private async future(ctx: Context): Promise<void> {
        const text = await this.messages.getFuture(ctx.from!.id, ctx.from?.username);
        await ctx.reply(text ?? FALLBACK);
    }

    private async insult(ctx: Context): Promise<void> {
        const text = await this.messages.reactToInsult(ctx.from!.id, ctx.from?.username);
        await ctx.reply(text ?? FALLBACK);
    }

    private async smoke(ctx: Context): Promise<void> {
        const text = await this.messages.reactToSmoke(ctx.from!.id, ctx.from?.username);
        await ctx.reply(text ?? FALLBACK);
    }
}
