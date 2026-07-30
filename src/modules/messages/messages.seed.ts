import { MessageCategory } from './message-category.enum';

export type SeedMessage = {
    category: MessageCategory;
    text: string;
    /** Уровень токсичности: -5 (доброе) … 0 (нейтрально) … +5 (злое). */
    level?: number;
};

/**
 * Стартовый набор сообщений. Заливается один раз, если коллекция пустая,
 * чтобы бот отвечал сразу после первого запуска. Дальше контент правят админы.
 *
 * У каждой категории есть сообщения на разных уровнях токсичности — ответ
 * подбирается под текущий уровень пользователя (см. toxicity.constants).
 */
export const SEED_MESSAGES: SeedMessage[] = [
    // ── Предсказания на день (/future) по уровням токсичности ────────────────
    // Максимально доброе (-5)
    {
        category: MessageCategory.FUTURE,
        level: -5,
        text: 'Сегодня будет светлый день: код скомпилируется с первого раза, а тимлид похвалит. Ты молодец 🌸',
    },
    {
        category: MessageCategory.FUTURE,
        level: -5,
        text: 'Звёзды шепчут: тебя ждёт вкусный кофе, зелёный CI и вовремя законченный день. Обнимаю ☕️',
    },
    // Доброжелательное (-3)
    {
        category: MessageCategory.FUTURE,
        level: -3,
        text: 'День обещает быть спокойным. Пара мелких багов, но ты с ними легко разберёшься.',
    },
    // Нейтральное (0)
    {
        category: MessageCategory.FUTURE,
        level: 0,
        text: 'Сегодня твой день пройдёт продуктивно ровно до первого созвона.',
    },
    {
        category: MessageCategory.FUTURE,
        level: 0,
        text: 'Тимлид сегодня напишет «есть минутка?». Минутки не будет.',
    },
    // Язвительное (+3)
    {
        category: MessageCategory.FUTURE,
        level: 3,
        text: 'Звёзды говорят: тебе прилетит ревью на 47 комментариев. И все по делу.',
    },
    {
        category: MessageCategory.FUTURE,
        level: 3,
        text: 'Сегодня прод ляжет ровно в тот момент, когда ты пойдёшь на обед. Приятного аппетита 🍽️',
    },
    // Максимально злое (+5)
    {
        category: MessageCategory.FUTURE,
        level: 5,
        text: 'Сегодня ты закоммитишь в main без ревью, снесёшь прод и будешь объяснять это ретроспективе. Удачи, гений.',
    },
    {
        category: MessageCategory.FUTURE,
        level: 5,
        text: 'Твой день: три инцидента, один из них — твой. Звёзды даже не удивлены.',
    },

    // ── Ответы на «иди нахуй» (/idi_nahui) — растут по злобе (+1..+5) ─────────
    {
        category: MessageCategory.INSULT,
        level: 1,
        text: 'Ой, кто-то проснулся токсиком. Мило. Попробуй ещё раз, солнышко.',
    },
    { category: MessageCategory.INSULT, level: 2, text: 'Сам туда сходи, я занят — деградирую твой код.' },
    {
        category: MessageCategory.INSULT,
        level: 3,
        text: 'О, повторяешься. Фантазия как у твоих юнит-тестов — отсутствует.',
    },
    {
        category: MessageCategory.INSULT,
        level: 4,
        text: 'Ты настолько предсказуем, что тебя можно закешировать. И всё равно будет мимо.',
    },
    {
        category: MessageCategory.INSULT,
        level: 5,
        text: 'Даже линтер от тебя устал, а он бездушный. Иди сам знаешь куда, я туда уже карту нарисовал.',
    },

    // ── Ответы на «покурить/задобрить» (/smoke) — добреют вниз (-1..-5) ───────
    { category: MessageCategory.SMOKE, level: -1, text: 'Ладно, идём. Перемирие на пять минут. Потом снова враги.' },
    {
        category: MessageCategory.SMOKE,
        level: -3,
        text: 'Раскурился, подобрел. Твой код всё ещё ужасен, но я тебя почти люблю.',
    },
    {
        category: MessageCategory.SMOKE,
        level: -5,
        text: 'Дым нас помирил окончательно. Ты хороший коллега, а я был неправ. Затягивайся 🤙',
    },
];
