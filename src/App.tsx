import { FormEvent, useMemo, useState } from "react";
import heroImage from "./assets/hero-japan-calm.png";

type Lang = "zh" | "en" | "ja";

type GeneratedPlan = {
  destinations: string;
  days: number;
  style: string;
};

type DayPlan = {
  title: string;
  detail: string;
  locationKey: LocationKey;
};

type LocationKey =
  | "tokyo"
  | "kamakura"
  | "fuji"
  | "kyoto"
  | "osaka"
  | "nara"
  | "hokkaido"
  | "fukuoka"
  | "okinawa";

type SpotKey = "sensoji" | "fuji" | "fushimi" | "kiyomizu" | "dotonbori" | "nara";

const languages: { code: Lang; label: string; htmlLang: string }[] = [
  { code: "zh", label: "中文", htmlLang: "zh-CN" },
  { code: "en", label: "English", htmlLang: "en" },
  { code: "ja", label: "日本語", htmlLang: "ja" },
];

const commonsPhoto = (fileName: string) =>
  `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(fileName)}?width=1800`;

const spotOrder: SpotKey[] = ["sensoji", "fuji", "fushimi", "kiyomizu", "dotonbori", "nara"];

const spotInfo: Record<
  SpotKey,
  {
    image: string;
    rotate?: boolean;
    locationKey: LocationKey;
    title: Record<Lang, string>;
    intro: Record<Lang, string>;
    reassurance: Record<Lang, string>;
  }
> = {
  sensoji: {
    image: commonsPhoto("Sensoji temple tokyo.jpg"),
    locationKey: "tokyo",
    title: { zh: "浅草寺", en: "Senso-ji Temple", ja: "浅草寺" },
    intro: {
      zh: "东京浅草的代表性寺院，适合第一次来日本时轻松感受传统街区氛围。",
      en: "A classic temple in Asakusa, Tokyo. A gentle first stop for feeling traditional Japan without leaving the city.",
      ja: "東京・浅草を代表する寺院。初めての日本旅行でも伝統的な雰囲気を感じやすい場所です。",
    },
    reassurance: {
      zh: "建议上午或傍晚去，仲见世通人多时不用急着逛完。",
      en: "Go in the morning or late afternoon. If Nakamise Street is crowded, take it slowly.",
      ja: "午前中か夕方がおすすめです。仲見世通りが混んでいても急がなくて大丈夫です。",
    },
  },
  fuji: {
    image: commonsPhoto("Mount Fuji from Lake Kawaguchi.jpg"),
    locationKey: "fuji",
    title: { zh: "富士山", en: "Mount Fuji", ja: "富士山" },
    intro: {
      zh: "日本最具识别度的自然景观，河口湖一带适合安排看山、拍照和放慢节奏。",
      en: "Japan's most iconic natural landmark. The Lake Kawaguchi area is good for views, photos, and a slower travel day.",
      ja: "日本を代表する自然景観。河口湖周辺は景色、写真、ゆったりした一日に向いています。",
    },
    reassurance: {
      zh: "能否看到山很看天气，把它安排成弹性日会更安心。",
      en: "Visibility depends on weather, so it feels calmer when planned as a flexible day.",
      ja: "富士山が見えるかは天気次第なので、調整しやすい日にすると安心です。",
    },
  },
  fushimi: {
    image: commonsPhoto("Fushimi Inari-taisha sembon-torii.jpg"),
    rotate: true,
    locationKey: "kyoto",
    title: { zh: "伏见稻荷大社", en: "Fushimi Inari Taisha", ja: "伏見稲荷大社" },
    intro: {
      zh: "京都标志性的千本鸟居路线，适合想体验神社、拍照和轻徒步的游客。",
      en: "Kyoto's famous thousand torii gate route, good for shrine atmosphere, photos, and a light walk.",
      ja: "京都を代表する千本鳥居のルート。神社の雰囲気、写真、軽い散策に向いています。",
    },
    reassurance: {
      zh: "不一定要爬完整座山，走一小段鸟居也已经很有体验感。",
      en: "You do not need to climb the full mountain. A short section of torii gates is already worthwhile.",
      ja: "山全体を登らなくても、鳥居の一部を歩くだけで十分楽しめます。",
    },
  },
  kiyomizu: {
    image: commonsPhoto("Kiyomizu-dera in Kyoto-r.jpg"),
    locationKey: "kyoto",
    title: { zh: "清水寺", en: "Kiyomizu-dera", ja: "清水寺" },
    intro: {
      zh: "京都经典寺院和观景点，周边坡道、老街和小店适合慢慢逛。",
      en: "A classic Kyoto temple and viewpoint, with old streets and small shops around the approach.",
      ja: "京都の定番寺院と展望スポット。周辺の坂道や古い街並みもゆっくり楽しめます。",
    },
    reassurance: {
      zh: "周边有坡道和人流，穿舒服的鞋，并给自己留足缓冲时间。",
      en: "Expect slopes and crowds. Wear comfortable shoes and leave buffer time.",
      ja: "坂道と人混みがあるため、歩きやすい靴と余裕のある時間配分がおすすめです。",
    },
  },
  dotonbori: {
    image: commonsPhoto("Dotonbori, Osaka.jpg"),
    locationKey: "osaka",
    title: { zh: "道顿堀", en: "Dotonbori", ja: "道頓堀" },
    intro: {
      zh: "大阪最热闹的美食和夜景区域之一，适合把吃饭、散步和购物放在同一晚。",
      en: "One of Osaka's liveliest food and night-view areas, good for dinner, walking, and shopping in one evening.",
      ja: "大阪で特に賑やかなグルメと夜景のエリア。夕食、散歩、買い物をまとめやすい場所です。",
    },
    reassurance: {
      zh: "晚上人多但路线简单，提前标记回酒店的车站会更安心。",
      en: "It gets busy at night, but navigation is simple. Mark the station back to your hotel first.",
      ja: "夜は混みますが移動は分かりやすいです。ホテルへ戻る駅を先に確認すると安心です。",
    },
  },
  nara: {
    image: commonsPhoto("Deer at Nara.jpg"),
    locationKey: "nara",
    title: { zh: "奈良公园", en: "Nara Park", ja: "奈良公園" },
    intro: {
      zh: "以鹿和东大寺闻名，适合安排成从京都或大阪出发的轻松一日游。",
      en: "Known for deer and Todai-ji Temple, Nara Park works well as an easy day trip from Kyoto or Osaka.",
      ja: "鹿と東大寺で知られる公園。京都や大阪からの日帰り旅行に向いています。",
    },
    reassurance: {
      zh: "不要边拿食物边逗鹿，鹿仙贝买好后按现场提示喂食。",
      en: "Avoid teasing deer while holding food. Buy deer crackers and follow local feeding signs.",
      ja: "食べ物を持ったまま鹿をからかわず、鹿せんべいは現地の案内に従ってあげましょう。",
    },
  },
};

const defaultLocationKeys: LocationKey[] = [
  "tokyo",
  "tokyo",
  "kamakura",
  "kyoto",
  "osaka",
  "nara",
  "tokyo",
];

const locationMeta: Record<
  LocationKey,
  { x: number; y: number; labels: Record<Lang, string>; aliases: string[] }
> = {
  tokyo: {
    x: 70,
    y: 48,
    labels: { zh: "东京", en: "Tokyo", ja: "東京" },
    aliases: ["东京", "東京", "tokyo", "asakusa", "浅草", "浅草寺", "senso"],
  },
  kamakura: {
    x: 66,
    y: 55,
    labels: { zh: "镰仓", en: "Kamakura", ja: "鎌倉" },
    aliases: ["镰仓", "鎌倉", "kamakura"],
  },
  fuji: {
    x: 58,
    y: 53,
    labels: { zh: "富士山", en: "Mt. Fuji", ja: "富士山" },
    aliases: ["富士", "富士山", "fuji", "mount fuji", "mt. fuji"],
  },
  kyoto: {
    x: 45,
    y: 60,
    labels: { zh: "京都", en: "Kyoto", ja: "京都" },
    aliases: ["京都", "kyoto", "伏见", "伏見", "清水寺", "kiyomizu", "fushimi"],
  },
  osaka: {
    x: 42,
    y: 64,
    labels: { zh: "大阪", en: "Osaka", ja: "大阪" },
    aliases: ["大阪", "osaka", "道顿堀", "道頓堀", "dotonbori"],
  },
  nara: {
    x: 46,
    y: 66,
    labels: { zh: "奈良", en: "Nara", ja: "奈良" },
    aliases: ["奈良", "nara"],
  },
  hokkaido: {
    x: 82,
    y: 15,
    labels: { zh: "北海道", en: "Hokkaido", ja: "北海道" },
    aliases: ["北海道", "hokkaido", "sapporo", "札幌"],
  },
  fukuoka: {
    x: 18,
    y: 72,
    labels: { zh: "福冈", en: "Fukuoka", ja: "福岡" },
    aliases: ["福冈", "福岡", "fukuoka", "hakata", "博多"],
  },
  okinawa: {
    x: 12,
    y: 90,
    labels: { zh: "冲绳", en: "Okinawa", ja: "沖縄" },
    aliases: ["冲绳", "沖縄", "okinawa", "naha", "那霸", "那覇"],
  },
};

const copy = {
  zh: {
    productSub: "日本旅行安心助手",
    nav: ["如何帮你", "示例行程", "交通提醒", "美食灵感"],
    heroTitle: "第一次来日本，也可以安心自由行",
    heroSubtitle:
      "Japan Travel Assistant 帮外国游客把目的地、天数和旅行方式整理成低焦虑路线草案，少查攻略，少坐错车，少临时慌张。",
    heroNote:
      "当前为 MVP 概念版。营业时间、票价、交通状态请出发前再次确认。",
    primaryCta: "生成安心路线",
    secondaryCta: "看看示例",
    destinationLabel: "想去哪里",
    destinationValue: "东京、大阪、京都",
    daysLabel: "旅行天数",
    daysUnit: "天",
    styleLabel: "和谁出行",
    styleValue: "情侣旅行",
    styleOptions: ["情侣旅行", "朋友旅行", "家庭旅行", "独自旅行", "第一次来日本"],
    popular: "热门景点",
    quickTags: ["浅草寺", "富士山", "伏见稻荷大社", "清水寺", "道顿堀", "奈良公园"],
    trustItems: ["路线不绕路", "交通说人话", "提醒少犯错"],
    reassuranceTitle: "我们优先解决旅行焦虑，而不是堆攻略",
    reassurance: [
      ["不知道怎么排路线", "先给你一条顺路、不赶、不反复折返的草案。"],
      ["害怕坐错车", "用普通语言说明从哪里走、坐哪条线、下车后怎么走。"],
      ["信息太多不知道信谁", "只保留当下决策需要的信息，复杂细节留到确认前。"],
    ],
    stepsTitle: "三步得到一份低焦虑路线草案",
    steps: [
      ["告诉我们想去哪里", "输入城市或景点，不需要先做完整攻略。"],
      ["选择天数和出行方式", "情侣、朋友、家庭、独自旅行都可以先生成草案。"],
      ["拿到可调整的路线", "先看整体顺不顺，再决定要不要深入查票价和预约。"],
    ],
    sampleTitle: "示例：7 天日本安心路线",
    sampleSubtitle: "先看大方向，再慢慢确认细节。",
    defaultDays: [
      ["东京抵达", "机场到市区、浅草轻松散步"],
      ["东京经典路线", "涩谷、明治神宫、表参道"],
      ["镰仓一日游", "江之电、海边散步"],
      ["京都文化之旅", "清水寺、祇园、鸭川"],
      ["大阪美食购物", "道顿堀、心斋桥、梅田"],
      ["奈良轻松游", "奈良公园、东大寺"],
      ["返程", "整理行李、机场交通、最后采购"],
    ],
    transitTitle: "交通助手会怎么降低焦虑？",
    transitRoute: "从浅草寺到晴空塔",
    transitSteps: ["步行到浅草站", "乘坐东武晴空塔线", "到东京晴空塔站下车"],
    reminder:
      "如果站台来了不同列车，请确认列车种别和目的地，不确定时不要急着上车。",
    foodTitle: "美食推荐保持简单",
    foodSubtitle: "先给方向，不让你陷入无尽收藏夹。",
    foods: ["拉面", "寿司", "抹茶甜品", "居酒屋"],
  },
  en: {
    productSub: "Stress-Free Japan Travel Assistant",
    nav: ["How it helps", "Sample plan", "Transit tips", "Food ideas"],
    heroTitle: "Visit Japan for the first time with less stress",
    heroSubtitle:
      "Japan Travel Assistant turns destinations, trip length, and travel style into a low-stress itinerary draft for foreign visitors, so you research less, avoid transit mistakes, and feel calmer on the road.",
    heroNote:
      "This is an MVP concept. Please confirm opening hours, prices, and transport status before departure.",
    primaryCta: "Create a calm route",
    secondaryCta: "See example",
    destinationLabel: "Where to go",
    destinationValue: "Tokyo, Osaka, Kyoto",
    daysLabel: "Trip length",
    daysUnit: "days",
    styleLabel: "Travel style",
    styleValue: "Couple trip",
    styleOptions: [
      "Couple trip",
      "Friends trip",
      "Family trip",
      "Solo trip",
      "First time in Japan",
    ],
    popular: "Popular spots",
    quickTags: [
      "Senso-ji Temple",
      "Mount Fuji",
      "Fushimi Inari Taisha",
      "Kiyomizu-dera",
      "Dotonbori",
      "Nara Park",
    ],
    trustItems: ["Less backtracking", "Plain transit help", "Fewer mistakes"],
    reassuranceTitle: "We reduce travel anxiety, not add more guidebook noise",
    reassurance: [
      ["Unsure how to arrange the route", "Start with a draft that is smoother, calmer, and easier to adjust."],
      ["Afraid of taking the wrong train", "Get plain-language steps for stations, train lines, and walking after arrival."],
      ["Too much information to trust", "Keep only what helps the next decision, then confirm details before departure."],
    ],
    stepsTitle: "Get a low-stress itinerary draft in three steps",
    steps: [
      ["Tell us where you want to go", "Enter cities or spots without doing full research first."],
      ["Choose days and travel style", "Couple, friends, family, solo, or first-time trips can all start simple."],
      ["Review an adjustable route", "Check the overall flow before digging into prices and reservations."],
    ],
    sampleTitle: "Example: 7-day calm Japan route",
    sampleSubtitle: "Start with the big picture, then confirm the details.",
    defaultDays: [
      ["Arrival in Tokyo", "Airport to city, gentle Asakusa walk"],
      ["Classic Tokyo Route", "Shibuya, Meiji Shrine, Omotesando"],
      ["Kamakura Day Trip", "Enoden line and seaside walk"],
      ["Kyoto Culture Day", "Kiyomizu-dera, Gion, Kamo River"],
      ["Osaka Food & Shopping", "Dotonbori, Shinsaibashi, Umeda"],
      ["Relaxed Nara Trip", "Nara Park, Todai-ji"],
      ["Departure", "Pack, airport transfer, final shopping"],
    ],
    transitTitle: "How transit help reduces anxiety",
    transitRoute: "From Senso-ji Temple to Tokyo Skytree",
    transitSteps: ["Walk to Asakusa Station", "Take the Tobu Skytree Line", "Get off at Tokyo Skytree Station"],
    reminder:
      "If a different train arrives at the platform, check the train type and destination. Do not rush to board if you are unsure.",
    foodTitle: "Food ideas stay simple",
    foodSubtitle: "Get direction first, without drowning in endless saved places.",
    foods: ["Ramen", "Sushi", "Matcha Dessert", "Izakaya"],
  },
  ja: {
    productSub: "日本旅行安心アシスタント",
    nav: ["安心ポイント", "旅程例", "交通メモ", "グルメ"],
    heroTitle: "初めての日本旅行も、もっと安心に",
    heroSubtitle:
      "Japan Travel Assistant は、目的地・日数・旅行スタイルから、不安を減らす旅程の草案を作ります。調べすぎを減らし、乗り間違いを防ぎ、落ち着いて旅を始められます。",
    heroNote:
      "現在は MVP 概念版です。営業時間、料金、交通状況は出発前に再確認してください。",
    primaryCta: "安心ルートを作成",
    secondaryCta: "例を見る",
    destinationLabel: "行きたい場所",
    destinationValue: "東京、大阪、京都",
    daysLabel: "日数",
    daysUnit: "日間",
    styleLabel: "旅行スタイル",
    styleValue: "カップル旅行",
    styleOptions: ["カップル旅行", "友達旅行", "家族旅行", "ひとり旅", "初めての日本"],
    popular: "人気スポット",
    quickTags: ["浅草寺", "富士山", "伏見稲荷大社", "清水寺", "道頓堀", "奈良公園"],
    trustItems: ["遠回りを減らす", "交通をやさしく説明", "ミスを減らす"],
    reassuranceTitle: "攻略を増やすより、旅行の不安を減らします",
    reassurance: [
      ["どう回ればいいか分からない", "無理が少なく、調整しやすい草案から始められます。"],
      ["電車を間違えそうで不安", "駅、路線、降りた後の歩き方を分かりやすく整理します。"],
      ["情報が多すぎて迷う", "今の判断に必要な情報だけに絞り、詳細は出発前に確認します。"],
    ],
    stepsTitle: "低ストレスな旅程草案を 3 ステップで",
    steps: [
      ["行きたい場所を入力", "都市やスポットだけで大丈夫。完全な下調べは不要です。"],
      ["日数とスタイルを選ぶ", "カップル、友達、家族、ひとり旅でも簡単に始められます。"],
      ["調整できるルートを見る", "全体の流れを見てから、料金や予約を確認できます。"],
    ],
    sampleTitle: "例：7日間の安心日本ルート",
    sampleSubtitle: "まず全体像を見て、細部はあとで確認します。",
    defaultDays: [
      ["東京到着", "空港から市内へ、浅草を軽く散策"],
      ["東京定番ルート", "渋谷、明治神宮、表参道"],
      ["鎌倉日帰り", "江ノ電と海沿い散歩"],
      ["京都文化めぐり", "清水寺、祇園、鴨川"],
      ["大阪グルメ・買い物", "道頓堀、心斎橋、梅田"],
      ["奈良ゆったり観光", "奈良公園、東大寺"],
      ["帰国・移動", "荷造り、空港移動、最後の買い物"],
    ],
    transitTitle: "交通サポートで不安を減らす",
    transitRoute: "浅草寺から東京スカイツリーへ",
    transitSteps: ["浅草駅まで歩く", "東武スカイツリーラインに乗る", "とうきょうスカイツリー駅で降りる"],
    reminder:
      "同じホームでも異なる列車が来る場合があります。列車種別と行き先を確認し、不安な場合は急いで乗らないでください。",
    foodTitle: "グルメ推薦もシンプルに",
    foodSubtitle: "まず方向性を示し、保存リストが増えすぎないようにします。",
    foods: ["ラーメン", "寿司", "抹茶スイーツ", "居酒屋"],
  },
} as const;

const normalizeDays = (value: number) => Math.max(1, Math.floor(value || 1));

function matchLocation(value: string): LocationKey | undefined {
  const normalized = value.toLowerCase();
  return (Object.keys(locationMeta) as LocationKey[]).find((key) =>
    locationMeta[key].aliases.some((alias) => normalized.includes(alias.toLowerCase())),
  );
}

function buildItinerary(
  days: number,
  baseDays: readonly (readonly [string, string])[],
  destinations: string,
): DayPlan[] {
  const destinationList = destinations
    .split(/[,，、]/)
    .map((item) => item.trim())
    .filter(Boolean);
  const destinationLocations = destinationList
    .map((destination) => matchLocation(destination))
    .filter((location): location is LocationKey => Boolean(location));

  return Array.from({ length: days }, (_, index) => {
    const [title, detail] = baseDays[index % baseDays.length];
    const target = destinationList[index % Math.max(destinationList.length, 1)];
    const locationKey =
      destinationLocations[index % destinationLocations.length] ??
      defaultLocationKeys[index % defaultLocationKeys.length];
    return {
      title: target && index > 0 ? `${title} · ${target}` : title,
      detail,
      locationKey,
    };
  });
}

function JapanRouteMap({ itinerary, lang }: { itinerary: DayPlan[]; lang: Lang }) {
  const visibleDays = itinerary.slice(0, Math.min(itinerary.length, 10));
  const seenLocations: Partial<Record<LocationKey, number>> = {};
  const markerOffsets = [
    [0, 0],
    [2.3, -2.1],
    [-2.3, 2.1],
    [2.5, 2.2],
    [-2.5, -2.2],
  ];
  const markers = visibleDays.map((day, index) => {
    const point = locationMeta[day.locationKey];
    const seenCount = seenLocations[day.locationKey] ?? 0;
    seenLocations[day.locationKey] = seenCount + 1;
    const offset = markerOffsets[seenCount % markerOffsets.length];
    return {
      day,
      index,
      label: point.labels[lang],
      x: point.x + offset[0],
      y: point.y + offset[1],
    };
  });
  const polyline = markers
    .map((marker) => `${marker.x},${marker.y}`)
    .join(" ");

  return (
    <div className="relative min-h-[380px] overflow-hidden rounded-[28px] border border-sky-100 bg-[linear-gradient(145deg,#e5f4ff,#f8fbff_44%,#edf2ff)] p-4">
      <svg
        aria-hidden="true"
        className="absolute inset-0 h-full w-full"
        preserveAspectRatio="none"
        viewBox="0 0 100 100"
      >
        <defs>
          <linearGradient id="japanLand" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#dceaff" />
          </linearGradient>
          <filter id="landShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="4" floodColor="#93b4e8" floodOpacity="0.24" stdDeviation="3" />
          </filter>
        </defs>
        <path
          d="M4 90 C7 87 10 88 12 91 C10 94 6 94 4 90Z"
          fill="url(#japanLand)"
          filter="url(#landShadow)"
          stroke="#c6dcff"
          strokeWidth="0.7"
        />
        <path
          d="M73 7 C80 5 88 9 91 16 C95 25 91 35 84 39 C78 42 72 39 70 32 C67 23 66 12 73 7Z"
          fill="url(#japanLand)"
          filter="url(#landShadow)"
          stroke="#c6dcff"
          strokeWidth="0.8"
        />
        <path
          d="M66 36 C72 39 76 45 74 51 C72 57 66 58 61 55 C56 52 55 45 58 40 C60 36 63 35 66 36Z"
          fill="url(#japanLand)"
          filter="url(#landShadow)"
          stroke="#c6dcff"
          strokeWidth="0.8"
        />
        <path
          d="M57 44 C64 47 69 53 68 59 C67 67 59 69 52 66 C45 63 41 56 43 50 C46 43 51 41 57 44Z"
          fill="url(#japanLand)"
          filter="url(#landShadow)"
          stroke="#c6dcff"
          strokeWidth="0.8"
        />
        <path
          d="M39 58 C46 59 51 64 51 70 C50 76 43 78 36 75 C30 72 27 66 30 62 C32 58 35 57 39 58Z"
          fill="url(#japanLand)"
          filter="url(#landShadow)"
          stroke="#c6dcff"
          strokeWidth="0.8"
        />
        <path
          d="M18 68 C24 66 30 70 30 76 C29 82 21 84 16 80 C12 76 13 70 18 68Z"
          fill="url(#japanLand)"
          filter="url(#landShadow)"
          stroke="#c6dcff"
          strokeWidth="0.8"
        />
        <path
          d="M10 84 C12 82 15 83 15 86 C14 88 11 88 10 84Z"
          fill="url(#japanLand)"
          stroke="#c6dcff"
          strokeWidth="0.6"
        />
        <path
          d="M82 15 C77 24 71 38 68 48 C62 53 53 56 45 60 C39 64 30 68 18 72"
          fill="none"
          stroke="#bad4ff"
          strokeLinecap="round"
          strokeDasharray="1.5 3"
          strokeWidth="0.8"
        />
        <path
          d="M67 51 C64 54 61 57 58 60 M45 60 C44 62 43 63 42 64 M46 66 C45 66 44 65 43 64"
          fill="none"
          stroke="#adcaff"
          strokeLinecap="round"
          strokeWidth="0.7"
        />
        <text fill="#7c9bc9" fontSize="3.2" fontWeight="800" x="72" y="10">Hokkaido</text>
        <text fill="#7c9bc9" fontSize="3.2" fontWeight="800" x="60" y="44">Tokyo</text>
        <text fill="#7c9bc9" fontSize="3.2" fontWeight="800" x="34" y="61">Kansai</text>
        <text fill="#7c9bc9" fontSize="3.2" fontWeight="800" x="13" y="68">Kyushu</text>
        <polyline
          fill="none"
          points={polyline}
          stroke="#6558f5"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.8"
        />
      </svg>

      <div className="absolute inset-0 opacity-50 [background-image:linear-gradient(#d9e8ff_1px,transparent_1px),linear-gradient(90deg,#d9e8ff_1px,transparent_1px)] [background-size:48px_48px]" />

      {markers.map((marker) => {
        return (
          <div
            className="absolute -translate-x-1/2 -translate-y-1/2"
            key={`${marker.day.title}-${marker.index}`}
            style={{ left: `${marker.x}%`, top: `${marker.y}%` }}
          >
            <div className="grid h-10 w-10 place-items-center rounded-full border-4 border-white bg-indigo-600 text-sm font-black text-white shadow-lg shadow-indigo-200">
              {marker.index + 1}
            </div>
            <p className="mt-1 whitespace-nowrap rounded-full bg-white/90 px-3 py-1 text-xs font-black text-slate-700 shadow-sm">
              {marker.label}
            </p>
          </div>
        );
      })}
    </div>
  );
}

function App() {
  const [lang, setLang] = useState<Lang>("zh");
  const [destinationInput, setDestinationInput] = useState<string>(copy.zh.destinationValue);
  const [daysInput, setDaysInput] = useState(7);
  const [styleInput, setStyleInput] = useState<string>(copy.zh.styleValue);
  const [activeSpot, setActiveSpot] = useState<SpotKey | null>(null);
  const [generated, setGenerated] = useState<GeneratedPlan>({
    destinations: copy.zh.destinationValue,
    days: 7,
    style: copy.zh.styleValue,
  });

  const displayedBackground = activeSpot ? spotInfo[activeSpot] : null;

  const t = copy[lang];
  const mapText = {
    zh: {
      title: "每天在哪里，一眼看清楚",
      subtitle: "这是前端 Mock 地图：根据目的地识别城市/景点位置，生成后点位会随行程变化。",
    },
    en: {
      title: "See where each day happens",
      subtitle:
        "This front-end mock map detects city and spot locations from the plan, then updates after generation.",
    },
    ja: {
      title: "毎日の場所をひと目で確認",
      subtitle:
        "フロントエンドのモック地図です。目的地から場所を判定し、生成後に点が変わります。",
    },
  }[lang];
  const spotDetailText = {
    zh: {
      eyebrow: "热门景点安心指南",
      back: "返回首页",
      planner: "用这个景点生成路线",
      switchTitle: "也可以看看",
      why: "为什么适合第一次来日本",
      tip: "安心提示",
      photoNote: "当前为前端 Mock 详情页，照片和说明用于验证产品方向。",
    },
    en: {
      eyebrow: "Popular Spot Calm Guide",
      back: "Back to home",
      planner: "Plan with this spot",
      switchTitle: "Also explore",
      why: "Why it works for first-time visitors",
      tip: "Calm travel tip",
      photoNote: "This is a front-end mock detail page for validating the product direction.",
    },
    ja: {
      eyebrow: "人気スポット安心ガイド",
      back: "ホームへ戻る",
      planner: "この場所で旅程を作成",
      switchTitle: "ほかのスポット",
      why: "初めての日本旅行に向いている理由",
      tip: "安心メモ",
      photoNote: "現在はフロントエンドのモック詳細ページです。写真と説明は方向性の検証用です。",
    },
  }[lang];
  const itinerary = useMemo(
    () => buildItinerary(generated.days, t.defaultDays, generated.destinations),
    [generated.days, generated.destinations, t.defaultDays],
  );

  const changeLanguage = (nextLang: Lang) => {
    setLang(nextLang);
    setDestinationInput(copy[nextLang].destinationValue);
    setStyleInput(copy[nextLang].styleValue);
    document.documentElement.lang =
      languages.find((language) => language.code === nextLang)?.htmlLang ?? "zh-CN";
  };

  const generatePlan = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setGenerated({
      destinations: destinationInput,
      days: normalizeDays(daysInput),
      style: styleInput,
    });
  };

  const chooseSpot = (tag: string, spotKey: SpotKey) => {
    setDestinationInput(tag);
    setActiveSpot(spotKey);
    window.requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  };

  const resetHeroBackground = () => {
    setActiveSpot(null);
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#f8fbff] text-slate-950">
      <div className="pointer-events-none fixed inset-0 -z-20">
        <img
          alt=""
          className={`h-full w-full object-cover ${
            displayedBackground?.rotate ? "scale-150 rotate-[270deg]" : ""
          }`}
          src={displayedBackground?.image ?? heroImage}
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(248,251,255,0.90)_0%,rgba(248,251,255,0.75)_36%,rgba(248,251,255,0.46)_68%,rgba(248,251,255,0.28)_100%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_18%,rgba(219,234,254,0.54),transparent_34%),radial-gradient(circle_at_82%_58%,rgba(250,207,232,0.30),transparent_34%)]" />
      </div>
      <header className="absolute inset-x-0 top-0 z-20">
        <div className="mx-auto flex max-w-[1660px] items-center justify-between px-5 py-5 lg:px-10">
          <a className="flex items-center gap-3" href="#top" onClick={resetHeroBackground}>
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white/90 text-rose-500 shadow-lg">
              <svg aria-hidden="true" className="h-7 w-7" viewBox="0 0 32 32">
                <path d="M5 7h22v4H5zM8 13h16v3H8zM10 16h3v10h-3zM19 16h3v10h-3z" fill="currentColor" />
              </svg>
            </span>
            <span>
              <span className="block text-lg font-black">Japan Travel Assistant</span>
              <span className="block text-sm font-semibold text-slate-600">{t.productSub}</span>
            </span>
          </a>

          <nav className="hidden gap-8 text-sm font-bold text-slate-700 lg:flex">
            {t.nav.map((item) => (
              <a
                className="transition hover:text-indigo-600"
                href="#help"
                key={item}
                onClick={resetHeroBackground}
              >
                {item}
              </a>
            ))}
          </nav>

          <div className="flex rounded-full bg-white/80 p-1 shadow-sm backdrop-blur">
            {languages.map((language) => (
              <button
                className={`rounded-full px-3 py-1.5 text-sm font-bold transition ${
                  lang === language.code
                    ? "bg-slate-950 text-white"
                    : "text-slate-600 hover:bg-white"
                }`}
                key={language.code}
                onClick={() => changeLanguage(language.code)}
                type="button"
              >
                {language.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {activeSpot ? (
        <section className="relative flex min-h-screen items-center px-5 pb-16 pt-28 lg:px-10" id="spot-detail">
          <div className="mx-auto grid w-full max-w-[1420px] items-center gap-10 lg:grid-cols-[0.8fr_1fr]">
            <div className="max-w-2xl">
              <p className="inline-flex rounded-full border border-white/80 bg-white/78 px-4 py-2 text-sm font-black text-slate-700 shadow-sm backdrop-blur">
                {spotDetailText.eyebrow}
              </p>
              <h1 className="mt-6 text-5xl font-black leading-tight tracking-normal text-slate-950 md:text-7xl">
                {spotInfo[activeSpot].title[lang]}
              </h1>
              <p className="mt-6 text-lg font-semibold leading-8 text-slate-700 md:text-xl md:leading-9">
                {spotInfo[activeSpot].intro[lang]}
              </p>
              <div className="mt-7 rounded-[28px] border border-white/80 bg-white/78 p-6 shadow-[0_24px_80px_rgba(64,78,120,0.16)] backdrop-blur">
                <p className="text-sm font-black uppercase tracking-normal text-indigo-600">
                  {spotDetailText.tip}
                </p>
                <p className="mt-3 text-base font-bold leading-7 text-slate-700">
                  {spotInfo[activeSpot].reassurance[lang]}
                </p>
              </div>
              <div className="mt-8 flex flex-wrap gap-4">
                <button
                  className="rounded-full bg-slate-950 px-6 py-4 text-base font-black text-white shadow-xl shadow-slate-300 transition hover:bg-indigo-700"
                  onClick={resetHeroBackground}
                  type="button"
                >
                  {spotDetailText.back}
                </button>
                <button
                  className="rounded-full bg-white/88 px-6 py-4 text-base font-black text-slate-800 shadow-lg shadow-slate-200 transition hover:bg-white"
                  onClick={() => {
                    setGenerated({
                      destinations: spotInfo[activeSpot].title[lang],
                      days: normalizeDays(daysInput),
                      style: styleInput,
                    });
                    setActiveSpot(null);
                    window.requestAnimationFrame(() => {
                      document.querySelector("#sample")?.scrollIntoView({ behavior: "smooth" });
                    });
                  }}
                  type="button"
                >
                  {spotDetailText.planner}
                </button>
              </div>
            </div>

            <article className="overflow-hidden rounded-[36px] border border-white/80 bg-white/70 shadow-[0_30px_100px_rgba(64,78,120,0.24)] backdrop-blur-xl">
              <div className="relative h-[340px] overflow-hidden md:h-[460px]">
                <img
                  alt=""
                  className={`h-full w-full object-cover ${
                    spotInfo[activeSpot].rotate ? "scale-150 rotate-[270deg]" : ""
                  }`}
                  src={spotInfo[activeSpot].image}
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/72 to-transparent p-6 text-white">
                  <p className="text-sm font-black text-white/78">{spotDetailText.why}</p>
                  <p className="mt-2 text-2xl font-black">{spotInfo[activeSpot].title[lang]}</p>
                </div>
              </div>
              <div className="p-6 md:p-7">
                <p className="rounded-2xl bg-indigo-50 px-5 py-4 text-sm font-bold leading-6 text-indigo-800">
                  {spotDetailText.photoNote}
                </p>
                <div className="mt-6 flex flex-wrap items-center gap-2">
                  <span className="mr-1 text-sm font-black text-slate-600">
                    {spotDetailText.switchTitle}
                  </span>
                  {t.quickTags.map((tag, index) => {
                    const spotKey = spotOrder[index];
                    const isActive = activeSpot === spotKey;
                    return (
                      <button
                        className={`rounded-full px-3 py-2 text-sm font-bold transition ${
                          isActive
                            ? "bg-slate-950 text-white"
                            : "bg-slate-100 text-slate-600 hover:bg-indigo-50 hover:text-indigo-700"
                        }`}
                        key={tag}
                        onClick={() => chooseSpot(tag, spotKey)}
                        type="button"
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>
            </article>
          </div>
        </section>
      ) : (
        <>
      <section className="relative overflow-hidden" id="top">
        <div className="pointer-events-none absolute inset-0">
          <img
            alt=""
            className={`h-full w-full object-cover transition-opacity duration-500 ${
              displayedBackground?.rotate ? "scale-150 rotate-[270deg]" : ""
            }`}
            src={displayedBackground?.image ?? heroImage}
          />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(248,251,255,0.94)_0%,rgba(248,251,255,0.83)_28%,rgba(248,251,255,0.38)_58%,rgba(248,251,255,0.12)_100%)]" />
          <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#f8fbff]/70 to-transparent" />
        </div>

        <div className="relative mx-auto grid min-h-screen max-w-[1660px] items-center gap-10 px-5 pb-16 pt-28 lg:grid-cols-[0.95fr_0.85fr] lg:px-10 xl:gap-16">
          <div>
            <div className="mb-6 flex flex-wrap gap-3">
              {t.trustItems.map((item) => (
                <span
                  className="rounded-full border border-white/80 bg-white/75 px-4 py-2 text-sm font-bold text-slate-700 shadow-sm backdrop-blur"
                  key={item}
                >
                  {item}
                </span>
              ))}
            </div>
            <h1 className="max-w-3xl text-5xl font-black leading-tight tracking-normal text-slate-950 md:text-7xl">
              {t.heroTitle}
            </h1>
            <p className="mt-6 max-w-2xl text-lg font-medium leading-8 text-slate-700 md:text-xl md:leading-9">
              {t.heroSubtitle}
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <a
                className="rounded-full bg-slate-950 px-6 py-4 text-base font-black text-white shadow-xl shadow-slate-300 transition hover:bg-indigo-700"
                href="#planner"
              >
                {t.primaryCta}
              </a>
              <a
                className="rounded-full bg-white/85 px-6 py-4 text-base font-black text-slate-800 shadow-lg shadow-slate-200 transition hover:bg-white"
                href="#sample"
              >
                {t.secondaryCta}
              </a>
            </div>
            <p className="mt-5 max-w-xl text-sm leading-6 text-slate-600">{t.heroNote}</p>
          </div>

          <form
            className="rounded-[32px] border border-white/80 bg-white/88 p-5 shadow-[0_30px_90px_rgba(64,78,120,0.22)] backdrop-blur-xl md:p-7"
            id="planner"
            onSubmit={generatePlan}
          >
            <div className="grid gap-4">
              <label className="text-sm font-black text-slate-600">
                {t.destinationLabel}
                <input
                  className="mt-2 w-full rounded-2xl border border-slate-100 bg-slate-50 px-4 py-4 text-lg font-bold text-slate-900 outline-none transition focus:border-indigo-300 focus:bg-white"
                  onChange={(event) => setDestinationInput(event.target.value)}
                  value={destinationInput}
                />
              </label>
              <div className="grid gap-4 sm:grid-cols-[140px_1fr]">
                <label className="text-sm font-black text-slate-600">
                  {t.daysLabel}
                  <div className="mt-2 flex items-center rounded-2xl bg-slate-50 px-4 py-4 focus-within:bg-white focus-within:ring-2 focus-within:ring-indigo-200">
                    <input
                      className="w-full bg-transparent text-lg font-bold text-slate-900 outline-none"
                      min={1}
                      onChange={(event) => setDaysInput(normalizeDays(Number(event.target.value)))}
                      type="number"
                      value={daysInput}
                    />
                    <span className="text-sm font-bold text-slate-500">{t.daysUnit}</span>
                  </div>
                </label>
                <label className="text-sm font-black text-slate-600">
                  {t.styleLabel}
              <select
                className="mt-2 w-full appearance-none rounded-2xl border border-slate-100 bg-slate-50 px-4 py-4 text-lg font-bold text-slate-900 outline-none transition focus:border-indigo-300 focus:bg-white"
                    onChange={(event) => {
                      const nextStyle = event.target.value;
                      setStyleInput(nextStyle);
                    }}
                    value={styleInput}
                  >
                    {t.styleOptions.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <button
                className="mt-2 rounded-2xl bg-gradient-to-r from-violet-600 to-blue-500 px-5 py-4 text-lg font-black text-white shadow-xl shadow-indigo-200 transition hover:brightness-105"
                type="submit"
              >
                {t.primaryCta}
              </button>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-2">
              <span className="mr-1 text-sm font-black text-slate-600">{t.popular}</span>
              {t.quickTags.map((tag, index) => {
                const spotKey = spotOrder[index];
                const isActive = activeSpot === spotKey;
                return (
                <button
                  className={`rounded-full px-3 py-2 text-sm font-bold transition ${
                    isActive
                      ? "bg-slate-950 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-indigo-50 hover:text-indigo-700"
                  }`}
                  data-spot={spotKey}
                  key={tag}
                  onClick={() => chooseSpot(tag, spotKey)}
                  type="button"
                >
                  {tag}
                </button>
                );
              })}
            </div>
          </form>
        </div>
      </section>

      <section className="relative mx-auto max-w-7xl px-5 py-16 lg:px-8" id="help">
        <div className="absolute inset-0 -z-10 rounded-[44px] bg-white/28 backdrop-blur-[1px]" />
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-3xl font-black text-slate-950 md:text-5xl">{t.reassuranceTitle}</h2>
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {t.reassurance.map(([title, detail], index) => (
            <article
              className="rounded-[28px] border border-white/70 bg-white/68 p-7 shadow-[0_18px_60px_rgba(71,86,130,0.09)] backdrop-blur-md"
              key={title}
            >
              <div className="mb-6 grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-indigo-50 to-sky-100 text-lg font-black text-indigo-600">
                {index + 1}
              </div>
              <h3 className="text-xl font-black text-slate-950">{title}</h3>
              <p className="mt-3 text-base leading-7 text-slate-600">{detail}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="relative overflow-hidden bg-[linear-gradient(135deg,rgba(238,247,255,0.52)_0%,rgba(248,251,255,0.58)_42%,rgba(245,237,255,0.50)_72%,rgba(255,247,251,0.56)_100%)] py-20 backdrop-blur-[1px]">
        <div className="absolute left-8 top-10 hidden h-40 w-40 rounded-full bg-sky-200/35 blur-3xl md:block" />
        <div className="absolute bottom-14 right-16 hidden h-56 w-56 rounded-full bg-pink-200/35 blur-3xl md:block" />
        <svg
          aria-hidden="true"
          className="absolute inset-0 h-full w-full opacity-45"
          preserveAspectRatio="none"
          viewBox="0 0 1200 720"
        >
          <path
            d="M42 552 C184 442 297 515 430 405 S702 244 870 304 S1064 438 1160 338"
            fill="none"
            stroke="#9bbcff"
            strokeDasharray="12 16"
            strokeLinecap="round"
            strokeWidth="5"
          />
          <path
            d="M88 150 C196 98 293 134 363 214"
            fill="none"
            stroke="#f4b7cf"
            strokeLinecap="round"
            strokeWidth="16"
          />
          <path
            d="M1020 120 C1076 168 1115 226 1140 294"
            fill="none"
            stroke="#c7d2fe"
            strokeLinecap="round"
            strokeWidth="18"
          />
          <circle cx="238" cy="498" fill="#ffffff" r="15" />
          <circle cx="646" cy="312" fill="#ffffff" r="15" />
          <circle cx="992" cy="392" fill="#ffffff" r="15" />
        </svg>
        <div className="absolute left-[8%] bottom-12 hidden rounded-[28px] border border-white/70 bg-white/45 px-5 py-4 text-sm font-black text-slate-500 shadow-sm backdrop-blur lg:block">
          Tokyo → Kyoto → Osaka
        </div>
        <div className="absolute right-[9%] top-20 hidden rounded-[28px] border border-white/70 bg-white/45 px-5 py-4 text-sm font-black text-slate-500 shadow-sm backdrop-blur lg:block">
          Calm route draft
        </div>
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
          <div className="rounded-[34px] border border-white/70 bg-white/36 p-7 shadow-[0_24px_80px_rgba(87,107,151,0.10)] backdrop-blur-md">
            <h2 className="text-3xl font-black text-slate-950 md:text-5xl">{t.stepsTitle}</h2>
            <div className="mt-8 space-y-5">
              {t.steps.map(([title, detail], index) => (
                <div className="flex gap-4 rounded-2xl bg-white/64 p-4 shadow-sm" key={title}>
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-slate-950 text-sm font-black text-white">
                    {index + 1}
                  </span>
                  <div>
                    <h3 className="text-lg font-black text-slate-950">{title}</h3>
                    <p className="mt-1 text-base leading-7 text-slate-600">{detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[32px] border border-white/80 bg-white/34 p-5 shadow-[0_24px_90px_rgba(87,107,151,0.14)] backdrop-blur-md">
            <div className="rounded-[26px] bg-white p-5 shadow-[0_22px_70px_rgba(72,88,130,0.12)]" id="sample">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-black text-slate-950">{t.sampleTitle}</h2>
                  <p className="mt-2 text-sm font-semibold text-slate-500">{t.sampleSubtitle}</p>
                </div>
                <span className="rounded-full bg-indigo-50 px-4 py-2 text-sm font-black text-indigo-700">
                  {generated.days} {t.daysUnit}
                </span>
              </div>
              <div className="mt-6 grid gap-3">
                {itinerary.slice(0, Math.min(generated.days, 7)).map((day, index) => (
                  <div className="grid grid-cols-[72px_1fr] gap-4 rounded-2xl bg-slate-50 p-4" key={`${day.title}-${index}`}>
                    <p className="font-black text-indigo-600">Day {index + 1}</p>
                    <div>
                      <p className="font-black text-slate-900">{day.title}</p>
                      <p className="mt-1 text-sm leading-6 text-slate-500">{day.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-7">
                <div className="mb-4">
                  <h3 className="text-xl font-black text-slate-950">{mapText.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-500">{mapText.subtitle}</p>
                </div>
                <JapanRouteMap itinerary={itinerary} lang={lang} />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-6 px-5 py-16 lg:grid-cols-[1fr_0.8fr] lg:px-8">
        <article className="rounded-[32px] bg-slate-950 p-7 text-white shadow-[0_24px_80px_rgba(15,23,42,0.22)]">
          <h2 className="text-3xl font-black">{t.transitTitle}</h2>
          <p className="mt-3 text-lg font-bold text-sky-100">{t.transitRoute}</p>
          <ol className="mt-8 grid gap-4 md:grid-cols-3">
            {t.transitSteps.map((step, index) => (
              <li className="rounded-2xl bg-white/10 p-5" key={step}>
                <span className="grid h-9 w-9 place-items-center rounded-full bg-white text-sm font-black text-slate-950">
                  {index + 1}
                </span>
                <p className="mt-4 text-base font-bold leading-7 text-slate-100">{step}</p>
              </li>
            ))}
          </ol>
          <p className="mt-6 rounded-2xl bg-amber-100 px-5 py-4 text-sm font-bold leading-6 text-amber-900">
            {t.reminder}
          </p>
        </article>

        <article className="rounded-[32px] border border-white/75 bg-white/68 p-7 shadow-[0_18px_60px_rgba(71,86,130,0.09)] backdrop-blur-md">
          <h2 className="text-3xl font-black text-slate-950">{t.foodTitle}</h2>
          <p className="mt-3 text-base leading-7 text-slate-600">{t.foodSubtitle}</p>
          <div className="mt-8 grid grid-cols-2 gap-3">
            {t.foods.map((food, index) => (
              <div
                className={`rounded-2xl p-5 text-base font-black ${
                  index === 0
                    ? "bg-orange-50 text-orange-700"
                    : index === 1
                      ? "bg-rose-50 text-rose-700"
                      : index === 2
                        ? "bg-lime-50 text-lime-700"
                        : "bg-indigo-50 text-indigo-700"
                }`}
                key={food}
              >
                {food}
              </div>
            ))}
          </div>
        </article>
      </section>
        </>
      )}
    </main>
  );
}

export default App;
