(function () {
  "use strict";

  const D = window.CUP_DATA;
  const M = window.CUP_MODEL;
  const T = D.teams;
  const KEYS = Object.keys(T);
  const $ = id => document.getElementById(id);
  const pct = v => (v * 100).toFixed(1) + "%";
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  let params = Object.assign({}, M.DEFAULT_PARAMS);
  let overrides = {};
  let baseline = null;
  let lastSim = null;
  let currentGroup = 0;

  const PARAM_DEFS = [
    { key: "homeAdv", label: "主场优势（分）", min: 0, max: 5, step: 0.1 },
    { key: "formWeight", label: "状态权重", min: 0, max: 2, step: 0.1 },
    { key: "healthWeight", label: "健康权重", min: 0, max: 2, step: 0.1 },
    { key: "clutchWeight", label: "关键球权重", min: 0, max: 2, step: 0.1 },
    { key: "scale", label: "logistic 温度", min: 4, max: 16, step: 0.5 },
    { key: "upset", label: "爆冷系数", min: 0, max: 0.5, step: 0.02 },
    { key: "trials", label: "模拟次数", min: 500, max: 20000, step: 500 }
  ];

  function initTheme() {
    const saved = localStorage.getItem("cup-theme");
    document.documentElement.dataset.theme = saved || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    $("themeToggle").addEventListener("click", () => {
      const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = next;
      localStorage.setItem("cup-theme", next);
    });
  }

  function teamLabel(k) { return T[k] ? T[k].name : (D.teamNames[k] || k); }

  function renderHeroOdds() {
    const market = M.normalizeMarket();
    const sorted = KEYS.slice().sort((a, b) => market[b] - market[a]);
    const max = market[sorted[0]];
    $("heroOdds").innerHTML = sorted.slice(0, 6).map(k => `
      <div class="odds-row"><span>${T[k].abbr}</span><div class="odds-track"><div class="odds-fill" style="width:${market[k] / max * 100}%"></div></div><b>${pct(market[k])}</b></div>`).join("");
    $("heroNote").textContent = `领跑：${T[sorted[0]].name} ${pct(market[sorted[0]])} · 市场赔率 ${D.marketOdds[sorted[0]]}`;
  }

  function renderFacts() {
    const items = [
      ["8", "支晋级球队"], ["12.4–12.11", "淘汰赛日期"], ["Hinkle Fieldhouse", "决赛场地"], ["$604,985", "冠军球员奖金"]
    ];
    $("facts").innerHTML = items.map(([b, s]) => `<div class="fact"><b>${b}</b><span>${s}</span></div>`).join("");
  }

  function renderBracket() {
    $("bracketGrid").innerHTML = D.bracket.quarterfinals.map(q => `
      <div class="match">
        <div class="match__meta"><span>${q.date}</span><span>${q.side} 区</span></div>
        <div class="match__side"><span class="match__team"><i class="team-dot" style="background:${T[q.home].color}"></i>${T[q.home].name}</span><span class="match__tag">主场</span></div>
        <div class="match__vs">VS</div>
        <div class="match__side"><span class="match__team"><i class="team-dot" style="background:${T[q.away].color}"></i>${T[q.away].name}</span><span class="match__tag">客场</span></div>
      </div>`).join("");
    $("timelineBar").innerHTML = [
      ["小组赛", D.meta.groupStage], ["1/4 决赛", D.meta.quarterfinals], ["半决赛", D.meta.semifinals], ["决赛", D.meta.final]
    ].map(([k, v]) => `<span><b>${k}</b> · ${v}</span>`).join("");
  }

  function renderGroupTabs() {
    $("groupTabs").innerHTML = D.groups.map((g, i) => `<button class="tab ${i === currentGroup ? "is-active" : ""}" data-i="${i}">${g.conf} ${g.name}</button>`).join("");
    $("groupTabs").querySelectorAll(".tab").forEach(btn => btn.addEventListener("click", () => {
      currentGroup = Number(btn.dataset.i);
      renderGroupTabs();
      renderGroupTable();
    }));
  }
  function renderGroupTable() {
    const g = D.groups[currentGroup];
    $("groupTable").innerHTML = `<table><thead><tr><th>#</th><th>球队</th><th class="num">胜</th><th class="num">负</th><th class="num">净胜分</th><th>状态</th></tr></thead><tbody>${g.rows.map((r, i) => {
      const cls = r.status.includes("外卡") ? "pill--wc" : (r.status.includes("种子") || r.status.includes("第一")) ? "pill--in" : "";
      return `<tr><td>${i + 1}</td><td><i class="team-dot" style="display:inline-block;margin-right:8px;background:${T[r.team] ? T[r.team].color : "#9ca3af"}"></i>${teamLabel(r.team)}</td><td class="num">${r.w}</td><td class="num">${r.l}</td><td class="num">${r.diff > 0 ? "+" : ""}${r.diff}</td><td><span class="pill ${cls}">${esc(r.status)}</span></td></tr>`;
    }).join("")}</tbody></table>`;
  }

  function renderTeams() {
    $("teamGrid").innerHTML = KEYS.map(k => {
      const t = T[k];
      const bars = [
        ["进攻", t.off, false], ["防守", t.def, false], ["状态", t.form, false],
        ["健康", t.health, t.health < 75], ["关键球", t.clutch, false]
      ].map(([label, v, bad]) => `<div class="metric ${bad ? "metric--bad" : ""}"><div class="metric__head"><span>${label}</span><span>${v}</span></div><div class="metric__track"><div class="metric__fill" style="width:${v}%"></div></div></div>`).join("");
      return `<article class="team-card" style="--team-color:${t.color}">
        <div class="team-card__head"><h3>${t.name}</h3><span class="team-card__seed">${t.seed}</span></div>
        <div class="team-card__key">${esc(t.key)}</div>
        <p>${esc(t.note)}</p>
        <div class="metric"><div class="metric__head"><span>实力 rating</span><span>+${t.rating.toFixed(1)}</span></div><div class="metric__track"><div class="metric__fill" style="width:${Math.min(100, t.rating * 8)}%"></div></div></div>
        ${bars}
      </article>`;
    }).join("");
  }

  function renderParams() {
    $("paramGrid").innerHTML = PARAM_DEFS.map(p => `
      <label class="field"><span>${p.label} <b id="pv-${p.key}">${params[p.key]}</b></span>
      <input type="range" id="p-${p.key}" min="${p.min}" max="${p.max}" step="${p.step}" value="${params[p.key]}"></label>`).join("");
    PARAM_DEFS.forEach(p => {
      $("p-" + p.key).addEventListener("input", e => {
        params[p.key] = Number(e.target.value);
        $("pv-" + p.key).textContent = params[p.key];
      });
    });

    $("scenarioTeam").innerHTML = KEYS.map(k => `<option value="${k}">${T[k].name}</option>`).join("");
    $("scenarioTeam").value = "spurs";
    $("scenarioTeam").addEventListener("change", updateOverrides);
    $("scenarioDelta").addEventListener("input", () => {
      $("deltaValue").textContent = Number($("scenarioDelta").value).toFixed(1);
      updateOverrides();
    });
  }
  function updateOverrides() {
    const k = $("scenarioTeam").value;
    const d = Number($("scenarioDelta").value);
    overrides = {};
    if (d !== 0) overrides[k] = d;
  }

  function renderProbChart(sim, market) {
    const rows = KEYS.slice().sort((a, b) => sim.champion[b] - sim.champion[a]);
    const max = Math.max.apply(null, rows.map(k => Math.max(sim.champion[k], market[k]))) || 1;
    $("probChart").innerHTML = rows.map(k => {
      const m = sim.champion[k], mk = market[k];
      return `<div class="prob-row"><span>${T[k].abbr}</span>
        <div class="prob-bars"><div class="prob-bar prob-bar--model" style="width:${m / max * 100}%"></div></div>
        <div class="prob-bars"><div class="prob-bar prob-bar--market" style="width:${mk / max * 100}%"></div></div>
        <b>${pct(m)}</b></div>`;
    }).join("");
  }

  function renderStageTable(sim) {
    const rows = KEYS.slice().sort((a, b) => sim.champion[b] - sim.champion[a]);
    $("stageTable").innerHTML = `<table><thead><tr><th>球队</th><th class="num">夺冠</th><th class="num">进决赛</th><th class="num">进四强</th><th class="num">赢首轮</th></tr></thead><tbody>${rows.map(k => `<tr>
      <td><i class="team-dot" style="display:inline-block;margin-right:7px;background:${T[k].color}"></i>${T[k].name}</td>
      <td class="num">${pct(sim.champion[k])}</td><td class="num">${pct(sim.runnerUp[k] + sim.champion[k])}</td>
      <td class="num">${pct(sim.finalFour[k])}</td><td class="num">${pct(sim.quarterfinalWins[k])}</td></tr>`).join("")}</tbody></table>`;
  }

  function renderInsight(sim, market) {
    const top = KEYS.slice().sort((a, b) => sim.champion[b] - sim.champion[a]);
    const biggest = top[0], second = top[1];
    const marketTop = KEYS.slice().sort((a, b) => market[b] - market[a])[0];
    const gaps = KEYS.map(k => ({ k, diff: sim.champion[k] - market[k] })).sort((a, b) => b.diff - a.diff);
    const over = gaps[0], under = gaps[gaps.length - 1];
    const avgScore = sim.avgChampionScore.toFixed(0);
    $("insight").innerHTML = `
      <p>模型给出 <strong>${T[biggest].name}</strong> 夺冠概率 <strong>${pct(sim.champion[biggest])}</strong>，${T[second].name} 以 ${pct(sim.champion[second])} 紧随其后。市场最看好的是 ${T[marketTop].name}（${pct(market[marketTop])}）。</p>
      <p>相对市场，模型最“高估” <strong>${T[over.k].name}</strong>（+${((over.diff) * 100).toFixed(1)} 个百分点），最“低估” ${T[under.k].name}（${(under.diff * 100).toFixed(1)} 个百分点）——差异主要来自赛程对位与主场权重。</p>
      <p>冠军球队决赛场均得分约 <strong>${avgScore}</strong> 分。短程淘汰赛方差很大，概率第一不等于一定夺冠。</p>`;
  }

  function runSim() {
    updateOverrides();
    const t0 = performance.now();
    lastSim = M.monteCarlo(params, overrides, 20261204);
    const ms = Math.round(performance.now() - t0);
    const market = M.normalizeMarket();
    renderProbChart(lastSim, market);
    renderStageTable(lastSim);
    renderInsight(lastSim, market);

    if (baseline && Object.keys(overrides).length) {
      const k = Object.keys(overrides)[0];
      const delta = (lastSim.champion[k] - baseline.champion[k]) * 100;
      $("deltaNote").innerHTML = `情景调整：<strong>${T[k].name}</strong> 实力 ${overrides[k] > 0 ? "+" : ""}${overrides[k].toFixed(1)} 分 → 夺冠概率从 ${pct(baseline.champion[k])} 变为 <strong>${pct(lastSim.champion[k])}</strong>（${delta > 0 ? "+" : ""}${delta.toFixed(1)} 个百分点）。`;
    } else if (Object.keys(overrides).length === 0) {
      $("deltaNote").innerHTML = "当前为基准情景。拖动“实力增减”滑块，可看到该队夺冠概率的即时变化。";
    } else {
      $("deltaNote").innerHTML = "已调整模型参数；点击“恢复默认”回到基准情景。";
    }
    $("simStatus").textContent = `完成 ${params.trials.toLocaleString()} 次模拟，用时 ${ms} ms。随机种子固定为 20261204，结果可复现。`;
  }

  function exportCSV() {
    if (!lastSim) return;
    const market = M.normalizeMarket();
    const lines = ["球队,夺冠概率,进决赛概率,进四强概率,赢首轮概率,市场概率"];
    KEYS.forEach(k => lines.push([
      T[k].name, (lastSim.champion[k] * 100).toFixed(2), ((lastSim.champion[k] + lastSim.runnerUp[k]) * 100).toFixed(2),
      (lastSim.finalFour[k] * 100).toFixed(2), (lastSim.quarterfinalWins[k] * 100).toFixed(2), (market[k] * 100).toFixed(2)
    ].join(",")));
    const blob = new Blob(["\ufeff" + lines.join("\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "nba-cup-2026-simulation.csv";
    a.click();
    URL.revokeObjectURL(a.href);
  }

  function setupH2H() {
    const opts = KEYS.map(k => `<option value="${k}">${T[k].name} (+${T[k].rating.toFixed(1)})</option>`).join("");
    $("h2hA").innerHTML = opts; $("h2hB").innerHTML = opts;
    $("h2hA").value = "spurs"; $("h2hB").value = "celtics";

    function updatePreview() {
      const a = $("h2hA").value, b = $("h2hB").value, venue = $("h2hVenue").value;
      const home = venue === "a" ? a : venue === "b" ? b : null;
      const m = M.matchup(a, b, params, overrides, home);
      $("h2hResult").innerHTML = `<h3>${T[a].name} vs ${T[b].name}</h3><div class="score">${pct(m.p)}</div>
        <p>${T[a].name} 胜率 · 预期净胜分 ${m.margin > 0 ? "+" : ""}${m.margin.toFixed(1)} · ${venue === "neutral" ? "中立场地" : (home === a ? T[a].name + " 主场" : T[b].name + " 主场")}</p>`;
      renderDist(a, b, home);
    }
    function renderDist(a, b, home) {
      const bins = [-1, -2, -3, -4, -5, -6, -7, -8];
      const counts = [0, 0, 0, 0, 0, 0, 0, 0];
      for (let i = 0; i < 1000; i++) {
        const r = M.simulateScore(a, b, params, overrides, 9000 + i);
        const d = r.score[a] - r.score[b];
        if (d <= -16) counts[0]++; else if (d <= -9) counts[1]++; else if (d <= -4) counts[2]++;
        else if (d <= 3) counts[3]++; else if (d <= 8) counts[4]++; else if (d <= 15) counts[5]++;
        else if (d <= 24) counts[6]++; else counts[7]++;
      }
      const labels = ["≤-16", "-15~-9", "-8~-4", "-3~3", "4~8", "9~15", "16~24", "≥25"];
      const max = Math.max.apply(null, counts);
      $("scoreDist").innerHTML = counts.map((c, i) => `<div class="dist-row"><span>${labels[i]}</span><div class="dist-track"><div class="dist-fill" style="width:${c / max * 100}%"></div></div><span>${c}</span></div>`).join("");
    }
    ["h2hA", "h2hB", "h2hVenue"].forEach(id => $(id).addEventListener("change", updatePreview));
    $("playH2H").addEventListener("click", () => {
      const a = $("h2hA").value, b = $("h2hB").value, venue = $("h2hVenue").value;
      const home = venue === "a" ? a : venue === "b" ? b : null;
      const r = M.simulateScore(a, b, params, overrides, Math.floor(Math.random() * 1e9));
      $("h2hResult").innerHTML = `<h3>${T[r.winner].name} 获胜</h3><div class="score">${r.score[a]} : ${r.score[b]}</div>
        <p>${T[a].name} ${r.score[a]} 分 / ${T[b].name} ${r.score[b]} 分 · 模拟分差 ${Math.abs(r.score[a] - r.score[b])} 分 · 赛前胜率 ${pct(r.p)}</p>`;
    });
    $("seriesH2H").addEventListener("click", () => {
      const a = $("h2hA").value, b = $("h2hB").value, venue = $("h2hVenue").value;
      let wa = 0;
      const logs = [];
      for (let i = 0; i < 7; i++) {
        const home = venue === "a" ? a : venue === "b" ? b : (i % 2 === 0 ? a : b);
        const r = M.simulateScore(a, b, params, overrides, Math.floor(Math.random() * 1e9));
        if (r.winner === a) wa++;
        logs.push(`G${i + 1} ${r.score[a]}-${r.score[b]}`);
      }
      $("h2hResult").innerHTML = `<h3>7 场系列赛：${T[a].abbr} ${wa} : ${7 - wa} ${T[b].abbr}</h3><div class="score">${wa}</div>
        <p>${logs.join(" · ")}</p>`;
    });
    updatePreview();
  }

  function renderMatrix() {
    let html = "<table><thead><tr><th></th>" + KEYS.map(k => `<th>${T[k].abbr}</th>`).join("") + "</tr></thead><tbody>";
    KEYS.forEach(a => {
      html += `<tr><td>${T[a].abbr}</td>`;
      KEYS.forEach(b => {
        if (a === b) { html += '<td class="diag">—</td>'; return; }
        const p = M.matchup(a, b, params, {}, null).p;
        const alpha = 0.25 + Math.abs(p - 0.5) * 1.3;
        const bg = p > 0.5 ? `rgba(29,78,216,${alpha})` : `rgba(220,38,38,${alpha})`;
        html += `<td style="background:${bg}">${(p * 100).toFixed(0)}</td>`;
      });
      html += "</tr>";
    });
    $("matrixCard").innerHTML = html + "</tbody></table>";
  }

  function renderHistory() {
    $("historyGrid").innerHTML = D.history.map(h => `<div class="history-card"><div class="history-card__year">${h.year}</div><h3>${h.champion}</h3><p>亚军：${h.runner}<br><span style="color:var(--amber)">${h.status}</span></p></div>`).join("");
    $("factsList").innerHTML = D.keyFacts.map(f => `<div>${esc(f)}</div>`).join("");
    $("sourcesList").innerHTML = D.sources.map(s => `<a href="${s.url}" target="_blank" rel="noopener noreferrer">${esc(s.name)} · ${s.date} ↗</a>`).join("");
  }

  function bind() {
    $("runSim").addEventListener("click", runSim);
    $("resetSim").addEventListener("click", () => {
      params = Object.assign({}, M.DEFAULT_PARAMS);
      overrides = {};
      $("scenarioDelta").value = "0";
      $("deltaValue").textContent = "0.0";
      renderParams();
      setupH2H();
      runSim();
    });
    $("exportSim").addEventListener("click", exportCSV);
  }

  initTheme();
  renderHeroOdds();
  renderFacts();
  renderBracket();
  renderGroupTabs();
  renderGroupTable();
  renderTeams();
  renderParams();
  renderHistory();
  renderMatrix();
  baseline = M.monteCarlo(params, {}, 20261204);
  bind();
  setupH2H();
  runSim();
})();
