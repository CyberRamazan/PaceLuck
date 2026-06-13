# СпортКейсы

Геймифицированная платформа для спортсменов в стиле CS:GO drop-сайтов. Кейсы открываются за спорт-коины, которые начисляются за тренировки из Strava.

## Стек

- Next.js 16 (App Router)
- Tailwind CSS 4
- Supabase (Auth, PostgreSQL, RLS)

## Быстрый старт

```bash
cp .env.example .env.local
# Заполните переменные Supabase и Strava

npm install
npm run dev
```

## Миграции

Примените SQL из `supabase/migrations/` в Supabase SQL Editor или через CLI:

```bash
supabase db push
```

## Переменные окружения

См. `.env.example`

## Основные маршруты

| Маршрут | Описание |
|---------|----------|
| `/` | Каталог кейсов |
| `/cases/[id]` | Открытие кейса (рулетка) |
| `/profile` | Баланс, Strava, инвентарь |
| `/api/strava/webhook` | Вебхук начисления коинов |
| `/api/strava/callback` | OAuth привязка Strava |

## Формулы коинов

- Бег: 1 км = 10 коинов
- Велосипед: 1 км = 4 коина
- Плавание: 100 м = 5 коинов
- Premium: ×2
# PaceLuck
