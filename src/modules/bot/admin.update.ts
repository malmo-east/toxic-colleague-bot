import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Bot, Context } from 'grammy';
import { isMessageCategory, MESSAGE_CATEGORIES, MessageCategory } from '../messages/message-category.enum';
import { MessagesService } from '../messages/messages.service';
import { clampToxicity, MAX_TOXICITY, MIN_TOXICITY } from '../messages/toxicity.constants';
import { BOT } from './bot.constants';
import { BotConfig } from './config/bot-config.type';

const TELEGRAM_MAX = 3900; // с запасом до лимита в 4096

const HELP = [
    '🛠 <b>Админ-панель токсика</b>',
    '',
    `Категории: <code>${MESSAGE_CATEGORIES.join('</code>, <code>')}</code>`,
    '',
    '<b>/add</b> &lt;категория&gt; [уровень] &lt;текст&gt; — добавить сообщение',
    `   уровень токсичности от ${MIN_TOXICITY} (доброе) до ${MAX_TOXICITY} (злое), по умолчанию 0`,
    '<b>/edit</b> &lt;id&gt; &lt;новый текст&gt; — заменить текст сообщения',
    '<b>/del</b> &lt;id&gt; — удалить сообщение',
    '<b>/list</b> [категория] — показать сообщения с их id',
    '<b>/adminhelp</b> — эта справка',
].join('\n');

@Injectable()
export class AdminUpdate implements OnModuleInit {
    private readonly adminIds: Set<number>;

    constructor(
        @Inject(BOT) private readonly bot: Bot,
        private readonly messages: MessagesService,
        config: ConfigService,
    ) {
        const botCfg = config.get<BotConfig>('bot');
        this.adminIds = new Set(botCfg?.adminIds ?? []);
    }

    onModuleInit(): void {
        this.bot.command('adminhelp', ctx => this.help(ctx));
        this.bot.command('add', ctx => this.add(ctx));
        this.bot.command('edit', ctx => this.edit(ctx));
        this.bot.command('del', ctx => this.del(ctx));
        this.bot.command('list', ctx => this.list(ctx));
    }

    private async help(ctx: Context): Promise<void> {
        if (!(await this.ensureAdmin(ctx))) return;
        await ctx.reply(HELP, { parse_mode: 'HTML' });
    }

    private async add(ctx: Context): Promise<void> {
        if (!(await this.ensureAdmin(ctx))) return;

        const args = this.args(ctx);
        const [category, ...rest] = args.split(/\s+/).filter(Boolean);

        if (!category || !isMessageCategory(category)) {
            await ctx.reply(`Категория кривая. Допустимые: ${MESSAGE_CATEGORIES.join(', ')}`);
            return;
        }

        let level = 0;
        let words = rest;
        if (rest.length > 1 && /^-?\d+$/.test(rest[0])) {
            level = clampToxicity(Number.parseInt(rest[0], 10));
            words = rest.slice(1);
        }

        const text = words.join(' ').trim();
        if (!text) {
            await ctx.reply('А текст-то где? Формат: /add <категория> [уровень] <текст>');
            return;
        }

        const doc = await this.messages.addMessage(category, text, level, ctx.from?.id);
        await ctx.reply(`✅ Добавил в <code>${category}</code> (уровень ${level}).\nid: <code>${doc.id}</code>`, {
            parse_mode: 'HTML',
        });
    }

    private async edit(ctx: Context): Promise<void> {
        if (!(await this.ensureAdmin(ctx))) return;

        const args = this.args(ctx);
        const [id, ...rest] = args.split(/\s+/).filter(Boolean);
        const text = rest.join(' ').trim();

        if (!id || !text) {
            await ctx.reply('Формат: /edit <id> <новый текст>');
            return;
        }

        const doc = await this.messages.editMessage(id, text);
        if (!doc) {
            await ctx.reply('Не нашёл сообщение с таким id.');
            return;
        }
        await ctx.reply(`✏️ Обновил <code>${doc.id}</code>.`, { parse_mode: 'HTML' });
    }

    private async del(ctx: Context): Promise<void> {
        if (!(await this.ensureAdmin(ctx))) return;

        const id = this.args(ctx).trim();
        if (!id) {
            await ctx.reply('Формат: /del <id>');
            return;
        }

        const ok = await this.messages.deleteMessage(id);
        await ctx.reply(ok ? '🗑 Удалил.' : 'Не нашёл сообщение с таким id.');
    }

    private async list(ctx: Context): Promise<void> {
        if (!(await this.ensureAdmin(ctx))) return;

        const raw = this.args(ctx).trim();
        if (raw && !isMessageCategory(raw)) {
            await ctx.reply(`Категория кривая. Допустимые: ${MESSAGE_CATEGORIES.join(', ')}`);
            return;
        }

        const docs = await this.messages.listMessages(raw ? (raw as MessageCategory) : undefined);
        if (docs.length === 0) {
            await ctx.reply('Пусто. Добавь что-нибудь через /add.');
            return;
        }

        const lines = docs.map(
            d => `<code>${d.id}</code> · <b>${d.category}</b> · lvl ${d.level}\n${this.escape(d.text)}`,
        );

        for (const chunk of this.chunk(lines)) {
            await ctx.reply(chunk, { parse_mode: 'HTML' });
        }
    }

    // ── helpers ──────────────────────────────────────────────────────────────

    private async ensureAdmin(ctx: Context): Promise<boolean> {
        const id = ctx.from?.id;
        if (id && this.adminIds.has(id)) {
            return true;
        }
        await ctx.reply('Эта команда не для тебя, малой. 🚫');
        return false;
    }

    /** Текст после команды (grammy кладёт его в ctx.match, учитывая /cmd@botname). */
    private args(ctx: Context): string {
        return typeof ctx.match === 'string' ? ctx.match : '';
    }

    private escape(text: string): string {
        return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    /** Склеивает строки в сообщения не длиннее лимита Telegram. */
    private chunk(lines: string[]): string[] {
        const out: string[] = [];
        let buf = '';
        for (const line of lines) {
            if (buf && buf.length + line.length + 2 > TELEGRAM_MAX) {
                out.push(buf);
                buf = '';
            }
            buf = buf ? `${buf}\n\n${line}` : line;
        }
        if (buf) out.push(buf);
        return out;
    }
}
