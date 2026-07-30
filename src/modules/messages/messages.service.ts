import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { MessageCategory } from './message-category.enum';
import { SEED_MESSAGES } from './messages.seed';
import { Message, MessageDocument } from './schemas/message.schema';
import { User, UserDocument } from './schemas/user.schema';
import { clampToxicity, DEFAULT_TOXICITY, FUTURE_ESCALATION_EVERY, MAX_TOXICITY } from './toxicity.constants';

@Injectable()
export class MessagesService implements OnModuleInit {
    private readonly logger = new Logger(MessagesService.name);

    constructor(
        @InjectModel(Message.name)
        private readonly messageModel: Model<MessageDocument>,
        @InjectModel(User.name)
        private readonly userModel: Model<UserDocument>,
    ) {}

    async onModuleInit(): Promise<void> {
        const count = await this.messageModel.estimatedDocumentCount();
        if (count > 0) {
            return;
        }

        await this.messageModel.insertMany(
            SEED_MESSAGES.map(m => ({
                category: m.category,
                text: m.text,
                level: m.level ?? 0,
            })),
        );
        this.logger.log(`Seeded ${SEED_MESSAGES.length} messages`);
    }

    // ── Ответы пользователям ────────────────────────────────────────────────

    /**
     * Предсказание на день под текущий уровень токсичности пользователя.
     * Каждый FUTURE_ESCALATION_EVERY-й вызов бот звереет сам на +1.
     */
    async getFuture(telegramId: number, username?: string): Promise<string | null> {
        const user = await this.userModel.findOneAndUpdate(
            { telegramId },
            { $set: { username }, $inc: { futureCount: 1 }, $setOnInsert: { toxicity: DEFAULT_TOXICITY } },
            { new: true, upsert: true },
        );

        if (user.futureCount % FUTURE_ESCALATION_EVERY === 0 && user.toxicity < MAX_TOXICITY) {
            await this.userModel.updateOne(
                { telegramId, toxicity: { $lt: MAX_TOXICITY } },
                { $inc: { toxicity: 1 } },
            );
            user.toxicity += 1;
        }

        return this.pickByLevel(MessageCategory.FUTURE, user.toxicity);
    }

    /**
     * Пользователь послал токсика: поднимаем уровень (до +MAX_TOXICITY) и
     * отвечаем сообщением под новый, более злой уровень.
     */
    async reactToInsult(telegramId: number, username?: string): Promise<string | null> {
        const user = await this.shiftToxicity(telegramId, +1, username);
        return this.pickByLevel(MessageCategory.INSULT, user.toxicity);
    }

    /**
     * Пользователь зовёт покурить: снижаем уровень (до -MAX_TOXICITY) и
     * отвечаем миролюбивым сообщением под новый уровень.
     */
    async reactToSmoke(telegramId: number, username?: string): Promise<string | null> {
        const user = await this.shiftToxicity(telegramId, -1, username);
        return this.pickByLevel(MessageCategory.SMOKE, user.toxicity);
    }

    /** Текущий уровень токсичности пользователя (0, если его ещё нет в базе). */
    async getToxicity(telegramId: number): Promise<number> {
        const user = await this.userModel.findOne({ telegramId }).select('toxicity').lean();
        return user?.toxicity ?? DEFAULT_TOXICITY;
    }

    // ── Админский CRUD ──────────────────────────────────────────────────────

    async addMessage(category: MessageCategory, text: string, level = 0, createdBy?: number): Promise<MessageDocument> {
        return this.messageModel.create({ category, text, level, createdBy });
    }

    async editMessage(id: string, text: string): Promise<MessageDocument | null> {
        if (!Types.ObjectId.isValid(id)) {
            return null;
        }
        return this.messageModel.findByIdAndUpdate(id, { $set: { text } }, { new: true });
    }

    async deleteMessage(id: string): Promise<boolean> {
        if (!Types.ObjectId.isValid(id)) {
            return false;
        }
        const res = await this.messageModel.deleteOne({ _id: id });
        return res.deletedCount === 1;
    }

    async listMessages(category?: MessageCategory): Promise<MessageDocument[]> {
        const filter = category ? { category } : {};
        return this.messageModel.find(filter).sort({ category: 1, level: 1 }).exec();
    }

    // ── Внутреннее ──────────────────────────────────────────────────────────

    /**
     * Сдвигает уровень токсичности пользователя на delta, зажимая в допустимый
     * диапазон, и возвращает обновлённого пользователя.
     */
    private async shiftToxicity(telegramId: number, delta: number, username?: string): Promise<UserDocument> {
        const user = await this.userModel.findOneAndUpdate(
            { telegramId },
            { $set: { username }, $setOnInsert: { toxicity: DEFAULT_TOXICITY, futureCount: 0 } },
            { new: true, upsert: true },
        );

        const next = clampToxicity(user.toxicity + delta);
        if (next !== user.toxicity) {
            await this.userModel.updateOne({ telegramId }, { $set: { toxicity: next } });
            user.toxicity = next;
        }
        return user;
    }

    /**
     * Берёт случайное сообщение категории с уровня, ближайшего к желаемому.
     * Если точного уровня нет — выбирается ближайший доступный (при равном
     * расстоянии предпочитается более токсичный).
     */
    private async pickByLevel(category: MessageCategory, desiredLevel: number): Promise<string | null> {
        const [nearest] = await this.messageModel.aggregate<{ _id: number }>([
            { $match: { category, enabled: true } },
            { $group: { _id: '$level' } },
            { $addFields: { dist: { $abs: { $subtract: ['$_id', desiredLevel] } } } },
            { $sort: { dist: 1, _id: -1 } },
            { $limit: 1 },
        ]);
        if (!nearest) {
            return null;
        }

        const [doc] = await this.messageModel.aggregate<MessageDocument>([
            { $match: { category, enabled: true, level: nearest._id } },
            { $sample: { size: 1 } },
        ]);
        return doc?.text ?? null;
    }
}
