/**
 * Уровень токсичности пользователя — единый «регулятор настроения» бота.
 *
 *   -5 ← ... ← 0 (нейтрально, по умолчанию) → ... → +5
 *
 * Растёт, когда пользователь посылает токсика (/idi_nahui), и падает, когда
 * с ним курят (/smoke). Кроме того, поднимается сам каждый N-й вызов /future.
 */
export const MIN_TOXICITY = -5;
export const MAX_TOXICITY = 5;
export const DEFAULT_TOXICITY = 0;

/** Каждый такой по счёту вызов /future бот звереет на +1 сам по себе. */
export const FUTURE_ESCALATION_EVERY = 5;

/** Загоняет произвольное число в допустимый диапазон уровней. */
export function clampToxicity(value: number): number {
    return Math.max(MIN_TOXICITY, Math.min(MAX_TOXICITY, value));
}
