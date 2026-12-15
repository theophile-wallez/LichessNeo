import type { HeroText } from './hero-texts.ts';

// The home hero's text in Russian.

export const RUSSIAN_HERO: HeroText = {
  eyebrow: 'Бесплатно · Без рекламы · Открытый код',
  title: 'Играть в шахматы онлайн',
  greetings: [
    name => `Готовы сыграть, ${name}?`,
    name => `С возвращением, ${name}!`,
    name => `Хотите партию, ${name}?`,
    name => `Ваш ход, ${name}.`,
    name => `Рады вас видеть, ${name}!`,
    name => `Доска готова, ${name}.`,
    name => `Ещё одну партию, ${name}?`,
    name => `Время сиять, ${name}!`,
    name => `Фигуры ждут, ${name}.`,
    name => `Готовы к вызову, ${name}?`,
    name => `Сыграем, ${name}!`,
    name => `Мат уже ждёт, ${name}.`,
    name => `И снова здравствуйте, ${name}!`,
    name => `В отличной форме, ${name}?`,
    name => `Быстрый блиц, ${name}?`,
    name => `Покажите своё мастерство, ${name}!`,
  ],
  sub: 'Сражайтесь с тысячами игроков по всему миру, решайте задачи и совершенствуйте свою игру — совершенно бесплатно.',
};
