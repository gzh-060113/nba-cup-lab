/* 预测模型：Elo 风格的实力评分 + 主场/状态/健康/关键球修正 + 蒙特卡洛淘汰赛模拟 */
(function () {
  "use strict";

  const DATA = window.CUP_DATA;
  const TEAMS = DATA.teams;
  const BRACKET = DATA.bracket;

  const DEFAULT_PARAMS = {
    homeAdv: 2.2,      // 主场优势（分）
    formWeight: 0.8,   // 近期状态权重
    healthWeight: 0.6, // 健康权重
    clutchWeight: 0.4, // 关键球权重
    scale: 8,          // logistic 温度，越小越“强者必胜”
    upset: 0.12,       // 爆冷系数：把胜率向 50% 压缩的比例
    trials: 5000
  };

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  function gaussian(rng) {
    let u = 0, v = 0;
    while (u === 0) u = rng();
    while (v === 0) v = rng();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }

  function adjustedRating(key, overrides) {
    const t = TEAMS[key];
    if (!t) return 0;
    return t.rating + ((overrides && overrides[key]) || 0);
  }

  /* 返回某对阵的预期净胜分与胜率 */
  function matchup(aKey, bKey, params, overrides, homeKey) {
    const a = TEAMS[aKey], b = TEAMS[bKey];
    let margin = adjustedRating(aKey, overrides) - adjustedRating(bKey, overrides);
    margin += (a.form - b.form) / 10 * params.formWeight;
    margin += (a.health - b.health) / 10 * params.healthWeight;
    margin += (a.clutch - b.clutch) / 10 * params.clutchWeight;
    if (homeKey === aKey) margin += params.homeAdv;
    if (homeKey === bKey) margin -= params.homeAdv;

    let p = 1 / (1 + Math.exp(-margin / params.scale));
    p = 0.5 + (p - 0.5) * (1 - params.upset);
    return { margin, p, a: aKey, b: bKey, home: homeKey || null };
  }

  function playOne(aKey, bKey, params, overrides, rng, homeKey, neutral) {
    const m = matchup(aKey, bKey, params, overrides, homeKey);
    const win = rng() < m.p;
    const winner = win ? aKey : bKey;
    const loser = win ? bKey : aKey;
    const gap = Math.max(1, Math.round(Math.abs(m.margin) + 3 + gaussian(rng) * 7));
    const total = Math.round(113.5 + gaussian(rng) * 11);
    const high = Math.max(95, total + gap);
    const low = Math.max(80, total - gap);
    const score = {};
    score[winner] = high;
    score[loser] = low;
    return { winner, loser, score, p: m.p, margin: m.margin };
  }

  function simulateBracket(params, overrides, rng) {
    const w = {};
    const games = [];
    for (const q of BRACKET.quarterfinals) {
      const r = playOne(q.home, q.away, params, overrides, rng, q.home, false);
      w[q.id] = r.winner;
      games.push(r);
    }
    for (const s of BRACKET.semifinals) {
      const a = w[s.from[0]], b = w[s.from[1]];
      // 半决赛在高种子主场，用调整后实力近似种子顺序
      const home = adjustedRating(a, overrides) >= adjustedRating(b, overrides) ? a : b;
      const r = playOne(a, b, params, overrides, rng, home, false);
      w[s.id] = r.winner;
      games.push(r);
    }
    const fa = w["s1"], fb = w["s2"];
    const final = playOne(fa, fb, params, overrides, rng, null, true);
    w.f = final.winner;
    games.push(final);
    return { winners: w, champion: final.winner, runnerUp: final.loser, games };
  }

  function monteCarlo(params, overrides, seed) {
    const rng = mulberry32(seed || 20261204);
    const keys = Object.keys(TEAMS);
    const champion = {}, runnerUp = {}, finalFour = {}, quarterfinalWins = {};
    keys.forEach(k => { champion[k] = 0; runnerUp[k] = 0; finalFour[k] = 0; quarterfinalWins[k] = 0; });
    const trials = params.trials;
    let championScores = [];

    for (let i = 0; i < trials; i++) {
      const r = simulateBracket(params, overrides, rng);
      champion[r.champion]++;
      runnerUp[r.runnerUp]++;
      const semis = [r.winners.s1, r.winners.s2];
      semis.forEach(k => finalFour[k]++);
      ["q1", "q2", "q3", "q4"].forEach(q => quarterfinalWins[r.winners[q]]++);
      if (i < 1000) championScores.push(r.games[r.games.length - 1].score[r.champion]);
    }
    const toProb = obj => {
      const out = {};
      keys.forEach(k => { out[k] = obj[k] / trials; });
      return out;
    };
    const avg = arr => arr.reduce((s, x) => s + x, 0) / Math.max(1, arr.length);
    return {
      trials,
      champion: toProb(champion),
      runnerUp: toProb(runnerUp),
      finalFour: toProb(finalFour),
      quarterfinalWins: toProb(quarterfinalWins),
      avgChampionScore: avg(championScores),
      params: Object.assign({}, params),
      overrides: Object.assign({}, overrides || {})
    };
  }

  function normalizeMarket() {
    const out = {};
    let sum = 0;
    Object.keys(DATA.marketOdds).forEach(k => {
      const o = parseInt(String(DATA.marketOdds[k]).replace("+", ""), 10);
      out[k] = 100 / (o + 100);
      sum += out[k];
    });
    Object.keys(out).forEach(k => { out[k] = out[k] / sum; });
    return out;
  }

  function simulateScore(aKey, bKey, params, overrides, seed) {
    const rng = mulberry32(seed == null ? Math.floor(Math.random() * 1e9) : seed);
    return playOne(aKey, bKey, params, overrides, rng, null, true);
  }

  window.CUP_MODEL = {
    DEFAULT_PARAMS,
    mulberry32,
    matchup,
    simulateBracket,
    monteCarlo,
    normalizeMarket,
    simulateScore
  };
})();
