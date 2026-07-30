export enum MessageCategory {
    /** Предсказание на день (/future) */
    FUTURE = 'future',
    /** Ответ на попытку послать токсика (/idi_nahui) — с уровнями жёсткости */
    INSULT = 'insult',
    /** Ответ на предложение покурить/задобрить (/smoke) */
    SMOKE = 'smoke',
}

export const MESSAGE_CATEGORIES: MessageCategory[] = Object.values(MessageCategory);

export function isMessageCategory(value: string): value is MessageCategory {
    return MESSAGE_CATEGORIES.includes(value as MessageCategory);
}
