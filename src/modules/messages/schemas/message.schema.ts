import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { MessageCategory } from '../message-category.enum';

export type MessageDocument = HydratedDocument<Message>;

@Schema({ collection: 'messages', timestamps: true })
export class Message {
    @Prop({ type: String, required: true, enum: MessageCategory, index: true })
    category: MessageCategory;

    @Prop({ type: String, required: true, trim: true })
    text: string;

    /**
     * Уровень токсичности сообщения: -5 (максимально доброе) … 0 (нейтрально)
     * … +5 (максимально злое). Ответ подбирается под текущий уровень
     * пользователя, поэтому у каждой категории свои сообщения на разных уровнях.
     */
    @Prop({ type: Number, default: 0, min: -5, max: 5, index: true })
    level: number;

    @Prop({ type: Boolean, default: true })
    enabled: boolean;

    /** Telegram id администратора, добавившего сообщение (для аудита). */
    @Prop({ type: Number, required: false })
    createdBy?: number;
}

export const MessageSchema = SchemaFactory.createForClass(Message);
