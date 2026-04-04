import { Injectable } from '@nestjs/common';
import { Command, Ctx, Start, Update } from 'nestjs-telegraf';
import { Context } from 'telegraf';

@Update()
@Injectable()
export class BotUpdate {
    @Start()
    async start(@Ctx() ctx: Context): Promise<void> {
        await ctx.reply(`
                Здарова заебал!\nЯ - твой токсичный коллега и у меня есть суперсила 😏\nМогу предсказать как пройдёт твой день, если тебе не понравится и ты решишь меня послать, то в следующий раз получишь версию пожёстче.\nНо если хочешь меня задобрить, покури со мной кальян 🤙
            `);
    }

    // @Command('toxic')
    // async pni(@Ctx() ctx) {
    //     const text = await this.appService.getToxicMessage(ctx.from.id);
    //     return ctx.reply(text);
    // }
}
