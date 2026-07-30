import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { DEFAULT_TOXICITY, MAX_TOXICITY, MIN_TOXICITY } from '../toxicity.constants';

export type UserDocument = HydratedDocument<User>;

/**
 * Состояние пользователя бота. Хранит «уровень токсичности» в диапазоне
 * [MIN_TOXICITY..MAX_TOXICITY]: растёт от /idi_nahui и падает от /smoke.
 * Под этот уровень подбираются ответы (в т.ч. предсказания /future).
 */
@Schema({ collection: 'users', timestamps: true })
export class User {
    @Prop({ type: Number, required: true, unique: true, index: true })
    telegramId: number;

    @Prop({ type: String, required: false })
    username?: string;

    /** Текущий уровень токсичности: -5 … 0 … +5. */
    @Prop({ type: Number, default: DEFAULT_TOXICITY, min: MIN_TOXICITY, max: MAX_TOXICITY })
    toxicity: number;

    /** Сколько раз пользователь звал /future — для авто-эскалации каждый N-й раз. */
    @Prop({ type: Number, default: 0, min: 0 })
    futureCount: number;
}

export const UserSchema = SchemaFactory.createForClass(User);
