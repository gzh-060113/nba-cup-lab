/* 2026 阿联酋航空 NBA 杯 — 真实赛况、球队指标与市场赔率
 * 数据截至 2026-11-29，来源见页面底部 SOURCES */
window.CUP_DATA = {
  meta: {
    season: "2026-27",
    edition: "第 4 届 Emirates NBA Cup",
    groupStage: "2026.10.30 – 11.27",
    quarterfinals: "2026.12.4 – 12.5",
    semifinals: "2026.12.8 – 12.9",
    final: "2026.12.11 · Hinkle Fieldhouse, Indianapolis, IN",
    prize: "$604,985 / 人（双向合同 $302,493）",
    note: "小组赛、1/4 决赛、半决赛计入常规赛战绩；决赛不计入。"
  },

  /* 八强球队：strength 为模型中“对联盟平均球队的中立场地每场净胜分”估计 */
  teams: {
    spurs:     { name: "圣安东尼奥马刺", en: "Spurs",     abbr: "SAS", conf: "西", seed: "外卡", rating: 9.4, off: 92, def: 90, pace: 70, form: 95, health: 88, clutch: 90, color: "#8a8d93", market: "+275", key: "文班亚马 30.3分 / 11.7篮板 / 4.4盖帽", note: "10 连胜进入收官战；对湖人半场落后 20 分仍 99-96 逆转；攻防均列联盟前五。" },
    pistons:   { name: "底特律活塞",   en: "Pistons",   abbr: "DET", conf: "东", seed: "东部 1 号种子", rating: 8.6, off: 82, def: 86, pace: 72, form: 90, health: 90, clutch: 82, color: "#e0323a", market: "+425", key: "坎宁安（MVP 赔率 +450）", note: "小组赛 3 胜 1 负、净胜分 +46，凭净胜分力压猛龙和魔术拿到东部头名。" },
    celtics:   { name: "波士顿凯尔特人", en: "Celtics",  abbr: "BOS", conf: "东", seed: "东部外卡", rating: 9.0, off: 88, def: 94, pace: 68, form: 82, health: 85, clutch: 85, color: "#007a33", market: "+475", key: "塔图姆（MVP 赔率 +500）", note: "开局 11 胜 3 负；进攻效率 118.2（第 4）、防守效率 106.1（第 2），净效率 +12 联盟顶级。" },
    blazers:   { name: "波特兰开拓者", en: "Trail Blazers", abbr: "POR", conf: "西", seed: "西部 C 组第一", rating: 7.0, off: 84, def: 82, pace: 73, form: 86, health: 86, clutch: 78, color: "#e03a3e", market: "+500", key: "阿夫迪亚（MVP 赔率候选）", note: "小组赛 3 胜 1 负、净胜分 +34；收官战 116-94 大胜勇士锁定 C 组第一。" },
    sixers:    { name: "费城 76 人",   en: "76ers",     abbr: "PHI", conf: "东", seed: "东部 B 组第一", rating: 7.2, off: 83, def: 84, pace: 70, form: 85, health: 80, clutch: 80, color: "#006bb6", market: "+525", key: "詹姆斯、马克西", note: "小组赛 3 胜 1 负、净胜分 +12，凭直接交锋压过热火拿到 B 组第一。" },
    mavericks: { name: "达拉斯独行侠", en: "Mavericks", abbr: "DAL", conf: "西", seed: "西部 1 号种子", rating: 7.8, off: 84, def: 80, pace: 74, form: 92, health: 88, clutch: 86, color: "#00538c", market: "+1100", key: "弗拉格（收官战 34分7板8助5断4帽）", note: "小组赛唯一 4 战全胜（净胜分 +40），锁定西部头号种子，首轮主场对马刺。" },
    hawks:     { name: "亚特兰大老鹰", en: "Hawks",     abbr: "ATL", conf: "东", seed: "东部 C 组第一", rating: 6.4, off: 81, def: 80, pace: 76, form: 84, health: 82, clutch: 80, color: "#e03a3e", market: "+1200", key: "亚历山大-沃克、约翰逊", note: "收官战 87-86 绝杀凯尔特人拿下 C 组第一，并凭直接交锋获得首轮主场。" },
    grizzlies: { name: "孟菲斯灰熊",   en: "Grizzlies", abbr: "MEM", conf: "西", seed: "西部 B 组第一", rating: 6.0, off: 86, def: 72, pace: 78, form: 80, health: 70, clutch: 75, color: "#5d76a9", market: "+2500", key: "莫兰特；埃迪与波斯特伤缺", note: "小组赛 3 胜 1 负、净胜分 +23，收官 114-109 击败森林狼抢下 B 组第一；内线伤病是隐患。" }
  },

  /* 小组赛最终排名（截至 11/27） */
  groups: [
    { conf: "西", name: "A 组", rows: [
      { team: "mavericks", w: 4, l: 0, diff: 40, pts: 0, status: "第一 · 西部头号种子" },
      { team: "nuggets", w: 3, l: 1, diff: 10, pts: 0, status: "小组第二" },
      { team: "rockets", w: 2, l: 2, diff: 5, pts: 0, status: "淘汰" },
      { team: "suns", w: 1, l: 3, diff: -13, pts: 0, status: "淘汰" },
      { team: "jazz", w: 0, l: 4, diff: -42, pts: 0, status: "淘汰" }
    ]},
    { conf: "西", name: "B 组", rows: [
      { team: "grizzlies", w: 3, l: 1, diff: 23, pts: 0, status: "第一 · 直接交锋占优" },
      { team: "timberwolves", w: 3, l: 1, diff: 34, pts: 0, status: "小组第二" },
      { team: "thunder", w: 2, l: 2, diff: 29, pts: 0, status: "淘汰" },
      { team: "pelicans", w: 1, l: 3, diff: -42, pts: 0, status: "淘汰" },
      { team: "clippers", w: 1, l: 3, diff: -44, pts: 0, status: "淘汰" }
    ]},
    { conf: "西", name: "C 组", rows: [
      { team: "blazers", w: 3, l: 1, diff: 34, pts: 0, status: "第一 · 直接交锋占优" },
      { team: "spurs", w: 3, l: 1, diff: 51, pts: 0, status: "西部外卡" },
      { team: "warriors", w: 2, l: 2, diff: -24, pts: 0, status: "淘汰" },
      { team: "lakers", w: 2, l: 2, diff: -12, pts: 0, status: "淘汰" },
      { team: "kings", w: 0, l: 4, diff: -49, pts: 0, status: "淘汰" }
    ]},
    { conf: "东", name: "A 组", rows: [
      { team: "pistons", w: 3, l: 1, diff: 46, pts: 0, status: "第一 · 东部头号种子" },
      { team: "raptors", w: 3, l: 1, diff: 34, pts: 0, status: "小组第二" },
      { team: "magic", w: 3, l: 1, diff: -1, pts: 0, status: "淘汰" },
      { team: "nets", w: 1, l: 3, diff: -35, pts: 0, status: "淘汰" },
      { team: "bucks", w: 0, l: 4, diff: -44, pts: 0, status: "淘汰" }
    ]},
    { conf: "东", name: "B 组", rows: [
      { team: "sixers", w: 3, l: 1, diff: 12, pts: 0, status: "第一 · 直接交锋占优" },
      { team: "heat", w: 3, l: 1, diff: 28, pts: 0, status: "小组第二" },
      { team: "cavaliers", w: 2, l: 2, diff: 2, pts: 0, status: "淘汰" },
      { team: "pacers", w: 1, l: 3, diff: -51, pts: 0, status: "淘汰" },
      { team: "knicks", w: 1, l: 3, diff: 9, pts: 0, status: "卫冕冠军 · 淘汰" }
    ]},
    { conf: "东", name: "C 组", rows: [
      { team: "hawks", w: 3, l: 1, diff: 22, pts: 0, status: "第一 · 直接交锋占优" },
      { team: "celtics", w: 3, l: 1, diff: 67, pts: 0, status: "东部外卡" },
      { team: "wizards", w: 2, l: 2, diff: -2, pts: 0, status: "淘汰" },
      { team: "bulls", w: 2, l: 2, diff: -16, pts: 0, status: "淘汰" },
      { team: "hornets", w: 0, l: 4, diff: -71, pts: 0, status: "淘汰" }
    ]}
  ],

  /* 未进八强的球队名称（积分榜展示用） */
  teamNames: {
    nuggets: "丹佛掘金", rockets: "休斯顿火箭", suns: "菲尼克斯太阳", jazz: "犹他爵士",
    timberwolves: "明尼苏达森林狼", thunder: "俄克拉荷马城雷霆", pelicans: "新奥尔良鹈鹕", clippers: "洛杉矶快船",
    warriors: "金州勇士", lakers: "洛杉矶湖人", kings: "萨克拉门托国王",
    raptors: "多伦多猛龙", magic: "奥兰多魔术", nets: "布鲁克林篮网", bucks: "密尔沃基雄鹿",
    heat: "迈阿密热火", cavaliers: "克利夫兰骑士", pacers: "印第安纳步行者", knicks: "纽约尼克斯",
    wizards: "华盛顿奇才", bulls: "芝加哥公牛", hornets: "夏洛特黄蜂"
  },

  /* 淘汰赛对阵：home 为高种子主场；final 为中立场地 */
  bracket: {
    quarterfinals: [
      { id: "q1", date: "12月4日 07:00 ET", home: "hawks", away: "sixers", side: "A" },
      { id: "q2", date: "12月4日 09:30 ET", home: "mavericks", away: "spurs", side: "A" },
      { id: "q3", date: "12月5日 07:30 ET", home: "pistons", away: "celtics", side: "B" },
      { id: "q4", date: "12月5日 10:00 ET", home: "blazers", away: "grizzlies", side: "B" }
    ],
    semifinals: [
      { id: "s1", date: "12月8日 / 9日", from: ["q1", "q2"] },
      { id: "s2", date: "12月8日 / 9日", from: ["q3", "q4"] }
    ],
    final: { id: "f", date: "12月11日", venue: "Hinkle Fieldhouse · Indianapolis", from: ["s1", "s2"] }
  },

  /* 市场赔率（腾讯新闻 11/29 汇总），用于与模型对照 */
  marketOdds: {
    spurs: "+275", pistons: "+425", celtics: "+475", blazers: "+500",
    sixers: "+525", mavericks: "+1100", hawks: "+1200", grizzlies: "+2500"
  },
  mvpOdds: [
    { player: "文班亚马", team: "spurs", odds: "+290" },
    { player: "坎宁安", team: "pistons", odds: "+450" },
    { player: "塔图姆", team: "celtics", odds: "+500" },
    { player: "阿夫迪亚", team: "blazers", odds: "—" },
    { player: "马克西", team: "sixers", odds: "—" },
    { player: "弗拉格", team: "mavericks", odds: "—" }
  ],
  history: [
    { year: 2023, champion: "洛杉矶湖人", runner: "印第安纳步行者", status: "本赛季小组赛出局" },
    { year: 2024, champion: "密尔沃基雄鹿", runner: "俄克拉荷马城雷霆", status: "本赛季小组赛出局" },
    { year: 2025, champion: "纽约尼克斯", runner: "圣安东尼奥马刺", status: "本赛季小组赛出局" }
  ],
  keyFacts: [
    "四届赛事出现过四支不同冠军；过去三届冠军本届全部止步小组赛。",
    "马刺是本届唯一一支进攻与防守均列联盟前五的球队。",
    "独行侠是小组赛唯一 4 战全胜球队，但首轮就遭遇最大热门马刺。",
    "凯尔特人净胜分 +12 联盟顶级，却只能以外卡身份客场挑战东部头名活塞。",
    "决赛首次从拉斯维加斯移师印第安纳波利斯的 Hinkle Fieldhouse（约 9,100 座）。",
    "淘汰赛场次计入常规赛战绩，进决赛的球队赛季将打 83 场。"
  ],
  sources: [
    { name: "NBA 官方 · 晋级形势与小组赛结果", url: "https://www.nba.com/news/emirates-nba-cup-2026-clinching-scenarios", date: "2026-11-27" },
    { name: "NBA 官方 · 关键日期与完整赛程", url: "https://www.nba.com/news/emirates-nba-cup-key-dates-schedule", date: "2026-11-28" },
    { name: "懂球帝 · 八强对阵与最终积分榜", url: "https://www.dongqiudi.com/articles/6707337.html", date: "2026-11-28" },
    { name: "腾讯新闻 · 夺冠与 MVP 赔率", url: "https://news.qq.com/rain/a/20261129A04MZ700", date: "2026-11-29" },
    { name: "NBA.com · 球队效率与状态分析", url: "https://www.nba.com/news/trending-topics-western-conference-team-most-impressive-start", date: "2026-11" },
    { name: "PickFinder · 球队攻防数据", url: "https://www.pickfinder.app/leagues/nba/team-rankings", date: "2026-11" },
    { name: "Forepitch · 实力评分", url: "https://forepitch.com/basketball/nba/power", date: "2026-11-26" }
  ]
};
