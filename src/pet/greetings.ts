import type { Character } from './bearScene';

export interface AppearanceGreeting {
  kind: 'festival' | 'memorial' | 'solar-term' | 'daily';
  name: string | null;
  wish: string;
  text: string;
}

const SOLAR_TERM_NAMES = [
  '小寒', '大寒', '立春', '雨水', '惊蛰', '春分', '清明', '谷雨',
  '立夏', '小满', '芒种', '夏至', '小暑', '大暑', '立秋', '处暑',
  '白露', '秋分', '寒露', '霜降', '立冬', '小雪', '大雪', '冬至',
] as const;

// 2000–2050 年二十四节气公历日期（北京时间），每年 24 项，每项 2 位 base36：month * 32 + day。
const TERM_TABLE_START_YEAR = 2000;
const TERM_TABLE_YEARS = 51;
const PACKED_SOLAR_TERMS =
  '121h1w2b2t383o444l515h5x6f6u7b7r878n949j9zaeavb9111g1w2a2t383p444l515h5x6f6v7b7r878n949j9zaeavba'
  + '111g1w2b2u393p444m515i5x6f6v7c7r888n949j9zaeavba121g1w2b2u393p444m515i5y6f6v7c7r888n959ka0afavba'
  + '121h1w2b2t383o444l515h5x6f6u7b7r878n949j9zaeavb9111g1w2a2t383p444l515h5x6f6v7b7r878n949j9zaeavba'
  + '111g1w2b2u393p444l515i5x6f6v7b7r888n949j9zaeavba121g1w2b2u393p444m515i5y6f6v7c7r888n959ka0afavba'
  + '121h1w2b2t383o444l515h5x6f6u7b7r878m949j9zaeavb9111g1w2a2t383o444l515h5x6f6v7b7r878n949j9zaeavba'
  + '111g1w2b2u393p444l515i5x6f6v7b7r888n949j9zaeavba121g1w2b2u393p444m515i5y6f6v7c7r888n949ka0afavba'
  + '121h1w2b2t383o444l505h5x6f6u7b7r878m949j9zaeavb9111g1w2a2t383o444l515h5x6f6u7b7r878n949j9zaeavba'
  + '111g1w2b2u393p444l515i5x6f6v7b7r888n949j9zaeavba121g1w2b2u393p444m515i5y6f6v7c7r888n949ka0aeavba'
  + '121g1w2b2t383o434l505h5x6f6u7b7r878m949j9zaeavb9111g1v2a2t383o444l515h5x6f6u7b7r878n949j9zaeavba'
  + '111g1w2b2t393p444l515i5x6f6v7b7r888n949j9zaeavba111g1w2b2u393p444m515i5x6f6v7c7r888n949ka0aeavba'
  + '121g1w2b2t383o434l505h5x6e6u7b7q878m949j9zaeavb9111g1v2a2t383o444l515h5x6f6u7b7r878n949j9zaeavb9'
  + '111g1w2b2t383p444l515i5x6f6v7b7r878n949j9zaeavba111g1w2b2u393p444m515i5x6f6v7c7r888n949ka0aeavba'
  + '121g1w2b2t383o434l505h5x6e6u7b7q878m949j9zaeaub9111g1v2a2t383o444l515h5x6f6u7b7r878n949j9zaeavb9'
  + '111g1w2a2t383p444l515h5x6f6v7b7r878n949j9zaeavba111g1w2b2u393p444m515i5x6f6v7c7r888n949j9zaeavba'
  + '121g1w2b2t383o434l505h5x6e6u7b7q878m949j9zaeaub9111g1v2a2t383o444l515h5x6f6u7b7r878n949j9zaeavb9'
  + '111g1w2a2t383p444l515h5x6f6v7b7r878n949j9zaeavba111g1w2b2u393p444m515i5x6f6v7c7r888n949j9zaeavba'
  + '121g1w2b2t383o434l505h5x6e6u7b7q878m949j9zaeaub9111g1v2a2t383o444l515h5x6f6u7b7r878n949j9zaeavb9'
  + '111g1w2a2t383p444l515h5x6f6v7b7r878n949j9zaeavba111g1w2b2u393p444l515i5x6f6v7b7r888n949j9zaeavba'
  + '121g1w2b2t383o434l505h5x6e6u7b7q878m949j9zaeaub9111g1v2a2t383o444l515h5x6f6u7b7r878n949j9zaeavb9'
  + '111g1w2a2t383p444l515h5x6f6v7b7r878n949j9zaeavba111g1w2b2u393p444l515i5x6f6v7b7r888n949j9zaeavba'
  + '121g1w2b2t383o434l505h5x6e6u7b7q878m949j9zaeaub9111g1v2a2t383o444l505h5x6f6u7b7r878m949j9zaeavb9'
  + '111g1w2a2t383o444l515h5x6f6v7b7r878n949j9zaeavba111g1w2b2u393p444l515i5x6f6v7b7r888n949j9zaeavba'
  + '121g1w2b2t383o434l505h5x6e6u7b7q878m939j9zaeaub9111g1v2a2t383o434l505h5x6f6u7b7r878m949j9zaeavb9'
  + '111g1w2a2t383o444l515h5x6f6u7b7r878n949j9zaeavba111g1w2b2u393p444l515i5x6f6v7b7r888n949j9zaeavba'
  + '121g1w2b2t383o434l505h5w6e6u7b7q878m939j9zadaub9111f1v2a2t383o434l505h5x6e6u7b7q878m949j9zaeavb9'
  + '111g1v2a2t383o444l515h5x6f6u7b7r878n949j9zaeavba';

interface FestivalInfo {
  name: string;
  wish: string;
}

interface ObservanceInfo extends FestivalInfo {
  memorial?: boolean;
}

const SOLAR_OBSERVANCES: Record<string, ObservanceInfo> = {
  '1-1': { name: '元旦', wish: '元旦快乐' },
  '3-8': { name: '妇女节', wish: '妇女节快乐' },
  '5-1': { name: '劳动节', wish: '劳动节快乐' },
  '7-7': { name: '七七事变纪念日', wish: '铭记历史，吾辈自强', memorial: true },
  '8-15': { name: '日本投降日', wish: '铭记历史，珍爱和平', memorial: true },
  '9-10': { name: '教师节', wish: '教师节快乐' },
  '9-18': { name: '九一八事变纪念日', wish: '勿忘国耻，吾辈自强', memorial: true },
  '10-1': { name: '国庆节', wish: '国庆节快乐' },
  '12-13': { name: '国家公祭日', wish: '铭记历史，珍爱和平', memorial: true },
};

const LUNAR_FESTIVALS: Record<string, FestivalInfo> = {
  '1-1': { name: '春节', wish: '春节快乐' },
  '1-15': { name: '元宵节', wish: '元宵节快乐' },
  '2-2': { name: '龙抬头', wish: '龙抬头快乐' },
  '3-3': { name: '上巳节', wish: '上巳节快乐' },
  '5-5': { name: '端午节', wish: '端午节快乐' },
  '7-7': { name: '七夕节', wish: '七夕节快乐' },
  '7-15': { name: '中元节', wish: '中元节安康' },
  '8-15': { name: '中秋节', wish: '中秋节快乐' },
  '9-9': { name: '重阳节', wish: '重阳节快乐' },
  '10-1': { name: '寒衣节', wish: '寒衣节安康' },
  '10-15': { name: '下元节', wish: '下元节安康' },
  '12-8': { name: '腊八节', wish: '腊八节快乐' },
};

const DAILY_GREETINGS: Record<Character, string[]> = {
  一二: [
    '天气好的话，记得出去走走呀～',
    '就算天气不太好，也要开开心心的呀！',
    '不管晴天雨天，今天都要好好照顾自己～',
    '新的一天，慢慢来，你已经做得很好了！',
    '别太累啦，记得喝口水、伸个懒腰～',
    '今天也要认真生活，顺便想我一下哟！',
    '保持好心情，好运正在向你靠近～',
    '元气满满的一天，从微笑开始！',
    '笑口常开，好运自然来～',
    '人生不如意十之八九，不思八九，常想一二！',
  ],
  布布: [
    '天气不错的话，出去晒晒太阳吧～',
    '天气不好也没关系，开心最重要！',
    '晴天雨天都是好天，记得对自己好一点～',
    '今天也要加油，布布在旁边陪着你呢！',
    '累了就歇一会儿，天塌不下来～',
    '不要急，慢慢来，你已经很棒啦！',
    '不管今天怎么样，都要记得笑一笑呀～',
    '新的一天，好事正在路上～',
    '笑口常开，好运自然来～',
    '人生不如意十之八九，不思八九，常想一二！',
  ],
};

interface LunarDay {
  month: number;
  day: number;
  leap: boolean;
}

// 农历 1900–2100 年编码表：高 12 位依次表示正月到腊月是否为大月（30 天），
// 0x10000 表示闰月是否为大月，低 4 位为闰月月份（0 表示无闰月）。
const LUNAR_INFO = [
  0x04bd8, 0x04ae0, 0x0a570, 0x054d5, 0x0d260, 0x0d950, 0x16554, 0x056a0, 0x09ad0, 0x055d2,
  0x04ae0, 0x0a5b6, 0x0a4d0, 0x0d250, 0x1d255, 0x0b540, 0x0d6a0, 0x0ada2, 0x095b0, 0x14977,
  0x04970, 0x0a4b0, 0x0b4b5, 0x06a50, 0x06d40, 0x1ab54, 0x02b60, 0x09570, 0x052f2, 0x04970,
  0x06566, 0x0d4a0, 0x0ea50, 0x16a95, 0x05ad0, 0x02b60, 0x186e3, 0x092e0, 0x1c8d7, 0x0c950,
  0x0d4a0, 0x1d8a6, 0x0b550, 0x056a0, 0x1a5b4, 0x025d0, 0x092d0, 0x0d2b2, 0x0a950, 0x0b557,
  0x06ca0, 0x0b550, 0x15355, 0x04da0, 0x0a5b0, 0x14573, 0x052b0, 0x0a9a8, 0x0e950, 0x06aa0,
  0x0aea6, 0x0ab50, 0x04b60, 0x0aae4, 0x0a570, 0x05260, 0x0f263, 0x0d950, 0x05b57, 0x056a0,
  0x096d0, 0x04dd5, 0x04ad0, 0x0a4d0, 0x0d4d4, 0x0d250, 0x0d558, 0x0b540, 0x0b6a0, 0x195a6,
  0x095b0, 0x049b0, 0x0a974, 0x0a4b0, 0x0b27a, 0x06a50, 0x06d40, 0x0af46, 0x0ab60, 0x09570,
  0x04af5, 0x04970, 0x064b0, 0x074a3, 0x0ea50, 0x06b58, 0x05ac0, 0x0ab60, 0x096d5, 0x092e0,
  0x0c960, 0x0d954, 0x0d4a0, 0x0da50, 0x07552, 0x056a0, 0x0abb7, 0x025d0, 0x092d0, 0x0cab5,
  0x0a950, 0x0b4a0, 0x0baa4, 0x0ad50, 0x055d9, 0x04ba0, 0x0a5b0, 0x15176, 0x052b0, 0x0a930,
  0x07954, 0x06aa0, 0x0ad50, 0x05b52, 0x04b60, 0x0a6e6, 0x0a4e0, 0x0d260, 0x0ea65, 0x0d530,
  0x05aa0, 0x076a3, 0x096d0, 0x04afb, 0x04ad0, 0x0a4d0, 0x1d0b6, 0x0d250, 0x0d520, 0x0dd45,
  0x0b5a0, 0x056d0, 0x055b2, 0x049b0, 0x0a577, 0x0a4b0, 0x0aa50, 0x1b255, 0x06d20, 0x0ada0,
  0x14b63, 0x09370, 0x049f8, 0x04970, 0x064b0, 0x168a6, 0x0ea50, 0x06b20, 0x1a6c4, 0x0aae0,
  0x092e0, 0x0d2e3, 0x0c960, 0x0d557, 0x0d4a0, 0x0da50, 0x05d55, 0x056a0, 0x0a6d0, 0x055d4,
  0x052d0, 0x0a9b8, 0x0a950, 0x0b4a0, 0x0b6a6, 0x0ad50, 0x055a0, 0x0aba4, 0x0a5b0, 0x052b0,
  0x0b273, 0x06930, 0x07337, 0x06aa0, 0x0ad50, 0x14b55, 0x04b60, 0x0a570, 0x054e4, 0x0d160,
  0x0e968, 0x0d520, 0x0daa0, 0x16aa6, 0x056d0, 0x04ae0, 0x0a9d4, 0x0a2d0, 0x0d150, 0x0f252,
  0x0d520,
];
const LUNAR_INFO_START_YEAR = 1900;
const LUNAR_INFO_END_YEAR = 2100;

function lunarLeapMonth(year: number): number {
  return LUNAR_INFO[year - LUNAR_INFO_START_YEAR] & 0xf;
}

function lunarLeapDays(year: number): number {
  if (!lunarLeapMonth(year)) return 0;
  return (LUNAR_INFO[year - LUNAR_INFO_START_YEAR] & 0x10000) ? 30 : 29;
}

function lunarMonthDays(year: number, month: number): number {
  return (LUNAR_INFO[year - LUNAR_INFO_START_YEAR] & (0x10000 >> month)) ? 30 : 29;
}

function lunarYearDays(year: number): number {
  let sum = 348;
  const info = LUNAR_INFO[year - LUNAR_INFO_START_YEAR];
  for (let bit = 0x8000; bit > 0x8; bit >>= 1) {
    if (info & bit) sum += 1;
  }
  return sum + lunarLeapDays(year);
}

const LUNAR_BASE_UTC = Date.UTC(1900, 0, 31);
const DAY_MS = 86_400_000;

function lunarDayAt(date: Date): LunarDay | null {
  const year = date.getFullYear();
  if (year < LUNAR_INFO_START_YEAR || year > LUNAR_INFO_END_YEAR) return null;
  const target = Date.UTC(year, date.getMonth(), date.getDate());
  let offset = Math.round((target - LUNAR_BASE_UTC) / DAY_MS);
  if (offset < 0) return null;
  let lunarYear = LUNAR_INFO_START_YEAR;
  for (; lunarYear <= LUNAR_INFO_END_YEAR; lunarYear++) {
    const days = lunarYearDays(lunarYear);
    if (offset < days) break;
    offset -= days;
  }
  if (lunarYear > LUNAR_INFO_END_YEAR) return null;
  const leap = lunarLeapMonth(lunarYear);
  let lunarMonth = 1;
  let isLeap = false;
  for (let step = 0; step < 13 && lunarMonth <= 12; step++) {
    const days = isLeap ? lunarLeapDays(lunarYear) : lunarMonthDays(lunarYear, lunarMonth);
    if (offset < days) return { month: lunarMonth, day: offset + 1, leap: isLeap };
    offset -= days;
    if (!isLeap && leap > 0 && lunarMonth === leap) {
      isLeap = true;
    } else {
      isLeap = false;
      lunarMonth++;
    }
  }
  return null;
}

function lunarFestival(date: Date): FestivalInfo | null {
  const today = lunarDayAt(date);
  if (!today) return null;
  if (!today.leap) {
    if (today.month === 12 && (today.day === 23 || today.day === 24)) {
      return { name: '小年', wish: '小年快乐' };
    }
    const festival = LUNAR_FESTIVALS[`${today.month}-${today.day}`];
    if (festival) return festival;
  }
  const tomorrowDate = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1, 12);
  const tomorrow = lunarDayAt(tomorrowDate);
  if (today.month === 12 && !today.leap && tomorrow && !tomorrow.leap && tomorrow.month === 1 && tomorrow.day === 1) {
    return { name: '除夕', wish: '除夕快乐' };
  }
  return null;
}

const RAD = Math.PI / 180;
const ROUGH_TERM_DAYS = [5, 20, 4, 19, 5, 20, 5, 20, 5, 21, 6, 21, 7, 23, 7, 23, 8, 23, 8, 23, 7, 22, 7, 22];

function solarLongitude(jd: number): number {
  const t = (jd - 2_451_545) / 36_525;
  const meanLongitude = 280.46646 + 36_000.76983 * t + 0.0003032 * t * t;
  const meanAnomaly = (357.52911 + 35_999.05029 * t - 0.0001537 * t * t) * RAD;
  const center = (1.914602 - 0.004817 * t - 0.000014 * t * t) * Math.sin(meanAnomaly)
    + (0.019993 - 0.000101 * t) * Math.sin(2 * meanAnomaly)
    + 0.000289 * Math.sin(3 * meanAnomaly);
  const omega = (125.04 - 1934.136 * t) * RAD;
  return (((meanLongitude + center - 0.00569 - 0.00478 * Math.sin(omega)) % 360) + 360) % 360;
}

function approximateSolarTermDate(year: number, index: number): { month: number; day: number } {
  const target = (285 + index * 15) % 360;
  const monthIndex = Math.floor(index / 2);
  const center = Date.UTC(year, monthIndex, ROUGH_TERM_DAYS[index]);
  let low = center - 5 * DAY_MS;
  let high = center + 5 * DAY_MS;
  for (let step = 0; step < 40; step++) {
    const middle = (low + high) / 2;
    const jd = middle / DAY_MS + 2_440_587.5;
    const delta = ((solarLongitude(jd) - target + 540) % 360) - 180;
    if (delta < 0) low = middle;
    else high = middle;
  }
  const beijing = new Date((low + high) / 2 + 8 * 3_600_000);
  return { month: beijing.getUTCMonth() + 1, day: beijing.getUTCDate() };
}

function solarTermOn(date: Date): string | null {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  if (year >= TERM_TABLE_START_YEAR && year < TERM_TABLE_START_YEAR + TERM_TABLE_YEARS) {
    const start = (year - TERM_TABLE_START_YEAR) * SOLAR_TERM_NAMES.length * 2;
    for (let i = 0; i < SOLAR_TERM_NAMES.length; i++) {
      const code = Number.parseInt(PACKED_SOLAR_TERMS.slice(start + i * 2, start + i * 2 + 2), 36);
      if ((code >> 5) === month && (code & 31) === day) return SOLAR_TERM_NAMES[i];
    }
    return null;
  }
  for (let i = 0; i < SOLAR_TERM_NAMES.length; i++) {
    const approx = approximateSolarTermDate(year, i);
    if (approx.month === month && approx.day === day) return SOLAR_TERM_NAMES[i];
  }
  return null;
}

const lastDailyGreeting: Partial<Record<Character, string>> = {};

function dailyGreeting(character: Character): string {
  const lines = DAILY_GREETINGS[character];
  if (lines.length <= 1) return lines[0] ?? '';
  let index = Math.floor(Math.random() * lines.length);
  if (lines[index] === lastDailyGreeting[character]) index = (index + 1) % lines.length;
  lastDailyGreeting[character] = lines[index];
  return lines[index];
}

export function appearanceGreeting(date: Date, character: Character): AppearanceGreeting {
  const solar = SOLAR_OBSERVANCES[`${date.getMonth() + 1}-${date.getDate()}`];
  if (solar?.memorial) {
    return { kind: 'memorial', name: solar.name, wish: solar.wish, text: `今天是${solar.name}，${solar.wish}！` };
  }
  const festival = lunarFestival(date);
  if (solar && festival) {
    return {
      kind: 'festival',
      name: `${solar.name}·${festival.name}`,
      wish: `${solar.wish}、${festival.wish}`,
      text: `今天既是${solar.name}也是${festival.name}，${solar.wish}、${festival.wish}！`,
    };
  }
  if (solar) {
    return { kind: 'festival', name: solar.name, wish: solar.wish, text: `今天是${solar.name}，${solar.wish}！` };
  }
  if (festival) {
    return { kind: 'festival', name: festival.name, wish: festival.wish, text: `今天是${festival.name}，${festival.wish}！` };
  }
  const term = solarTermOn(date);
  if (term) {
    const wish = term === '清明' ? '清明安康' : `${term}快乐`;
    return { kind: 'solar-term', name: term, wish, text: `今天是${term}，${wish}！` };
  }
  return { kind: 'daily', name: null, wish: '', text: dailyGreeting(character) };
}
