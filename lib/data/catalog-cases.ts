export type CaseCategory = "run" | "cycling" | "swim" | "triathlon";

export type DisplayRarity = "common" | "rare" | "epic" | "legendary";

export type TabFilter = "all" | CaseCategory;

export interface CatalogPrize {
  name: string;
  rarity: DisplayRarity;
}

export interface CatalogCase {
  id: string;
  name: string;
  category: CaseCategory;
  priceCoins: number;
  glowColor: string;
  emoji: string;
  type: "base" | "premium";
  prizes: CatalogPrize[];
}

export const CATEGORY_TABS: { id: TabFilter; label: string }[] = [
  { id: "all", label: "Все" },
  { id: "run", label: "Бег 🏃‍♂️" },
  { id: "cycling", label: "Велоспорт 🚴‍♂️" },
  { id: "swim", label: "Плавание 🏊‍♂️" },
  { id: "triathlon", label: "Триатлон 👑" },
];

export const DISPLAY_RARITY_META: Record<
  DisplayRarity,
  { label: string; labelRu: string; color: string; border: string; bg: string }
> = {
  common: {
    label: "Common",
    labelRu: "Обычное",
    color: "text-emerald-400",
    border: "border-emerald-600/40",
    bg: "bg-emerald-950/30",
  },
  rare: {
    label: "Rare",
    labelRu: "Редкое",
    color: "text-blue-400",
    border: "border-blue-600/40",
    bg: "bg-blue-950/30",
  },
  epic: {
    label: "Epic",
    labelRu: "Эпическое",
    color: "text-purple-400",
    border: "border-purple-600/40",
    bg: "bg-purple-950/30",
  },
  legendary: {
    label: "Legendary",
    labelRu: "Легендарное",
    color: "text-amber-400",
    border: "border-amber-500/50",
    bg: "bg-amber-950/30",
  },
};

export const CATALOG_CASES: CatalogCase[] = [
  {
    id: "b0000000-0000-0000-0000-000000000001",
    name: "Marathon Hunter",
    category: "run",
    priceCoins: 300,
    glowColor: "#10B981",
    emoji: "🏃‍♂️",
    type: "base",
    prizes: [
      { name: "Беговые носки", rarity: "common" },
      { name: "Энергетический гель", rarity: "common" },
      { name: "Фляга 500 мл", rarity: "common" },
      { name: "Шнурки для кроссовок", rarity: "common" },
      { name: "Беговая футболка", rarity: "rare" },
      { name: "Перчатки для бега", rarity: "rare" },
      { name: "Очки Arena Cobra", rarity: "rare" },
      { name: "Кепка Marathon", rarity: "rare" },
      { name: "Слот на забег", rarity: "epic" },
      { name: "Кроссовки Asics Gel-Nimbus", rarity: "epic" },
      { name: "Garmin Forerunner 265", rarity: "legendary" },
      { name: "Garmin Fenix 8", rarity: "legendary" },
    ],
  },
  {
    id: "b0000000-0000-0000-0000-000000000002",
    name: "Velodrome Elite",
    category: "cycling",
    priceCoins: 500,
    glowColor: "#06B6D4",
    emoji: "🚴‍♂️",
    type: "base",
    prizes: [
      { name: "Изотоник велосипедиста", rarity: "common" },
      { name: "Энергобатончик", rarity: "common" },
      { name: "Фляга aero 750 мл", rarity: "common" },
      { name: "Набор заплаток", rarity: "common" },
      { name: "Велоперчатки", rarity: "rare" },
      { name: "Футболка велоклуба", rarity: "rare" },
      { name: "Очки Oakley", rarity: "rare" },
      { name: "Кепка Velodrome", rarity: "rare" },
      { name: "Слот на велогонку", rarity: "epic" },
      { name: "Велоджерси Castelli", rarity: "epic" },
      { name: "Garmin Edge 540", rarity: "legendary" },
      { name: "Garmin Edge 1050", rarity: "legendary" },
    ],
  },
  {
    id: "b0000000-0000-0000-0000-000000000003",
    name: "Liquid Oxygen",
    category: "swim",
    priceCoins: 400,
    glowColor: "#0EA5E9",
    emoji: "🏊‍♂️",
    type: "base",
    prizes: [
      { name: "Шапочка для плавания", rarity: "common" },
      { name: "Беруши Arena", rarity: "common" },
      { name: "Питьевая бутылка", rarity: "common" },
      { name: "Шнурки для ласт", rarity: "common" },
      { name: "Плавки Arena", rarity: "rare" },
      { name: "Перчатки для открытой воды", rarity: "rare" },
      { name: "Очки Arena Cobra Ultra", rarity: "rare" },
      { name: "Кепка Swim Club", rarity: "rare" },
      { name: "Слот на заплыв", rarity: "epic" },
      { name: "Гидрокостюм Orca", rarity: "epic" },
      { name: "Умные очки FORM Smart Swim", rarity: "legendary" },
      { name: "Garmin Swim 2", rarity: "legendary" },
    ],
  },
  {
    id: "b0000000-0000-0000-0000-000000000004",
    name: "Iron Titan",
    category: "triathlon",
    priceCoins: 1500,
    glowColor: "#F59E0B",
    emoji: "👑",
    type: "premium",
    prizes: [
      { name: "Триатлонные носки", rarity: "common" },
      { name: "Гель + электролиты", rarity: "common" },
      { name: "Фляга tri-bottle", rarity: "common" },
      { name: "Шнурки Quick-Lace", rarity: "common" },
      { name: "Триатлонная футболка", rarity: "rare" },
      { name: "Перчатки для велоэтапа", rarity: "rare" },
      { name: "Очки Arena + Oakley", rarity: "rare" },
      { name: "Кепка Ironman", rarity: "rare" },
      { name: "Слот на Ironman 70.3", rarity: "epic" },
      { name: "Кроссовки Asics Metaspeed", rarity: "epic" },
      { name: "Трисьют Orca Alpha", rarity: "epic" },
      { name: "Garmin Fenix 8 Pro", rarity: "legendary" },
      { name: "Garmin Edge 1050 Solar", rarity: "legendary" },
      { name: "Умные очки FORM", rarity: "legendary" },
    ],
  },
];

export const CATALOG_CASE_MAP = new Map(
  CATALOG_CASES.map((c) => [c.id, c]),
);

export function groupPrizesByRarity(prizes: CatalogPrize[]) {
  const order: DisplayRarity[] = ["common", "rare", "epic", "legendary"];
  return order
    .map((rarity) => ({
      rarity,
      items: prizes.filter((p) => p.rarity === rarity),
    }))
    .filter((group) => group.items.length > 0);
}
