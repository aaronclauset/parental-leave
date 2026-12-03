// The policy viewer: one institution's provisions for one parent, grouped by role, on the typical path after the
// birth, with the primary value's bracket above and the pay received below. Data: assets/data/viewer_<release>.json
// (one file per data set; one viewer per page). The address records the view: #policy=<id>&parent=<role>[&variant=discretionary].
function PolicyViewer(sel, release, initial) {
  const root = document.querySelector(sel);
  const NAME = { P: "Counted in the primary value", S: "Supports or limits it: job protection and government pay", A: "Available if needed" };
  // Labels for components the documents give no name (rule-made: the kind of benefit, the payer where it is not the
  // usual one, and the length).
  const KIND = {
    employer_childbirth_benefit: "Paid leave after the birth", employer_paid_leave: "Paid leave",
    employer_topup: "Top-up of the government benefit", government_benefit: "Government benefit",
    unpaid_leave: "Unpaid job-protected leave", generic_sick_or_disability_plan: "Sick-leave or disability plan",
    own_accrual: "Own sick or vacation balances", part_time_option: "Reduced appointment", tenure_clock: "Tenure-clock extension",
    donated_leave: "Donated leave", other: "Other provision",
  };
  const RELIEF = { teaching: "Teaching relief", teaching_partial: "Reduced teaching", teaching_service: "Teaching and service relief",
    teaching_service_partial: "Reduced teaching and service", duties_partial: "Reduced duties", duties: "Relief from duties" };
  const USUAL_PAYER = { employer_childbirth_benefit: "employer", employer_paid_leave: "employer", employer_topup: "employer",
    modified_duties: "employer", government_benefit: "government", unpaid_leave: "none", own_accrual: "own_balance",
    part_time_option: "employer", tenure_clock: "none", other: "none" };
  const PAYER = { employer: "employer", government: "government", state_program: "state program", insurance_plan: "insurance plan",
    employee_paid: "paid by the faculty member", own_balance: "own balances", mixed: "several payers", none: "", "": "" };
  const weeksText = w => `${PL.fmt(w)} week${w === 1 ? "" : "s"}`;
  const kindOf = c => (c.m === "modified_duties" ? RELIEF[c.r] || RELIEF.duties : KIND[c.m] || "Provision");
  const ruleLabel = (c, w) => [kindOf(c), USUAL_PAYER[c.m] !== c.p && PAYER[c.p] ? PAYER[c.p] : "", w != null ? weeksText(w) : ""]
    .filter(Boolean).join(", ");
  const label = (c, w) => c.l || ruleLabel(c, w);
  const isDisc = c => !["guaranteed", "guaranteed_on_request"].includes(c.e);
  const fillOf = p => (p == null ? "#fff" : p >= 90 ? "var(--p-full)" : p >= 45 ? "var(--p-part)" : p > 0 ? "var(--p-low)" : "#fff");
  // employer leave with no stated pay level is counted at full pay (as the published values count it)
  const EMPLOYER_LEAVE = ["employer_paid_leave", "employer_childbirth_benefit", "employer_topup", "modified_duties"];
  // pay from the faculty member's own balances, or from insurance they buy, counts as zero in the published values
  const OWN_PAY = ["own_balance", "employee_paid"];
  const countedFull = c => c.pct == null && EMPLOYER_LEAVE.includes(c.m) && !OWN_PAY.includes(c.p);
  const payOf = c => (OWN_PAY.includes(c.p) ? null : countedFull(c) ? 100 : c.pct);
  const payText = (c, open) => [c.m === "unpaid_leave" ? "unpaid" : OWN_PAY.includes(c.p) ? (c.p === "own_balance" ? "paid from own balances; not counted" : "paid by insurance the faculty member buys; not counted")
    : c.pct == null ? (countedFull(c) ? "pay level not stated; counted as full pay"
    : c.m === "tenure_clock" ? "" : "pay not stated") : `${PL.fmt(c.pct)}% pay`, open ? "no stated end" : ""].filter(Boolean).join(", ");

  let data = null, state = { id: initial, parent: "birth", disc: false };
  const wait = d3.select(root).selectAll(".viewer-wait");
  // ready: resolves once the data are in and the viewer is drawn, so show() may be called at any time
  const ready = d3.json(`${PL.BASE}assets/data/viewer_${release}.json`).then(d => { data = d.institutions; wait.remove(); setup(); })
    .catch(err => { wait.text("The policy viewer could not be loaded; reload the page to try again."); console.error(err); throw err; });

  let head, chart, notes, others, list, listWrap, summary, tip, refreshers, input, results, discButton, listButton,
    listOpen = false, listCount = 0, listFor = null;
  // the list's open state: the panel slides open or shut (CSS), and while shut it is inert (out of the tab order and
  // hidden from screen readers)
  function showList() {
    listWrap.classed("open", listOpen).attr("inert", listOpen ? null : "").attr("aria-hidden", listOpen ? null : "true");
    listButton.attr("aria-expanded", String(listOpen));
    listButton.select(".pv-count").text(` (${listCount})`);
  }
  function setup() {
    picker();
    const top = d3.select(root).append("div").attr("class", "controls");
    refreshers = [
      // a button that is already pressed does nothing
      PL.seg(top.node(), [["birth", "birth parent"], ["nonbirth", "non-birth parent"]], () => state.parent, v => { if (v === state.parent) return; state.parent = v; draw(true); say(); }, "parent"),
      PL.seg(top.node(), [[false, "guaranteed"], [true, "with discretionary"]], () => state.disc, v => { if (v === state.disc || (v && sameVariants())) return; state.disc = v; draw(true); say(); }, "benefits counted"),
    ];
    discButton = d3.select(top.node()).selectAll(".seg").filter((d, i) => i === 1).selectAll("button").filter(v => v === true);
    head = d3.select(root).append("div").attr("class", "viewer-head");
    const legend = d3.select(root).append("div").attr("class", "legend pv-legend");
    [["background:var(--p-full)", "full pay (90–100%)"], ["background:var(--p-part)", "partial pay (45–89%)"],
     ["background:#fff;border-color:var(--pale-edge)", "unpaid"],
     ["background:repeating-linear-gradient(135deg,var(--p-full) 0 3px,#fff 3px 5px)", "relief from duties (at work, lighter load)"],
     ["background:#fff;border-style:dashed", "discretionary"]]
      .forEach(([s, t]) => legend.append("span").html(`<i style="${s}"></i>${t}`));
    chart = d3.select(root).append("div").attr("class", "chart pv-chart");
    tip = PL.tipper(chart.node());
    summary = d3.select(root).append("p").attr("class", "visually-hidden").attr("id", `${root.id}-summary`);
    notes = d3.select(root).append("ul").attr("class", "pv-notes");
    others = d3.select(root).append("p").attr("class", "pv-other");
    d3.select(root).append("p").attr("class", "note").text("To share this view, copy the page address: it records the institution, the parent and the benefits counted.");
    // the full list of provisions is hidden until asked for: a disclosure button
    // the button keeps its width in both states: both labels share one grid cell and only one is visible
    listButton = d3.select(root).append("button").attr("type", "button").attr("class", "pv-list-toggle")
      .attr("aria-expanded", "false").attr("aria-controls", `${root.id}-list`)
      .on("click", () => { listOpen = !listOpen; showList(); });
    listButton.append("span").attr("class", "pv-tri").attr("aria-hidden", "true").text("▸");
    const labels = listButton.append("span").attr("class", "pv-labels");
    labels.append("span").attr("class", "pv-show").text("Show individual provisions, descriptions, and sources");
    labels.append("span").attr("class", "pv-hide").text("Hide individual provisions, descriptions, and sources");
    listButton.append("span").attr("class", "pv-count");
    listWrap = d3.select(root).append("div").attr("class", "pv-list-wrap").attr("id", `${root.id}-list`);
    list = listWrap.append("div").attr("class", "comp-list pv-list-inner");
    showList();
    fromHash();
    window.addEventListener("hashchange", () => fromHash(true));
    PL.onResize(chart.node(), () => draw(false));
  }

  // what a screen reader hears after a toggle (one polite status region per page)
  const say = () => PL.announce(`Showing ${data[state.id].full}, ${PL.parentName(state.parent)}, ${state.disc ? "with discretionary benefits" : "guaranteed benefits"}.`);

  // ---- the address ----
  function fromHash(scroll) {
    const h = new URLSearchParams(location.hash.slice(1));
    if (h.get("policy") && data[h.get("policy")]) {
      state.id = h.get("policy");
      state.parent = h.get("parent") === "nonbirth" ? "nonbirth" : "birth";
      state.disc = h.get("variant") === "discretionary";
      draw(false);
      if (scroll !== false) root.scrollIntoView({ behavior: PL.scrollBehavior(), block: "start" });
    } else draw(false);
  }
  function toHash() {
    const h = `#policy=${state.id}&parent=${state.parent}${state.disc ? "&variant=discretionary" : ""}`;
    if (location.hash !== h) history.replaceState(null, "", h);
  }

  // ---- the institution picker (a combobox; searches the full name, the short name and the state or province) ----
  function picker() {
    const box = d3.select(root).append("div").attr("class", "picker"), listId = `${root.id}-matches`;
    box.append("label").attr("class", "picker-label").attr("for", `${listId}-input`).text("Institution");
    input = box.append("input").attr("type", "search").attr("id", `${listId}-input`).attr("autocomplete", "off")
      .attr("role", "combobox").attr("aria-autocomplete", "list").attr("aria-expanded", "false").attr("aria-controls", listId)
      .attr("placeholder", "Type to find an institution, by name or state or province");
    results = box.append("ul").attr("role", "listbox").attr("id", listId).attr("aria-label", "matching institutions").style("display", "none");
    const all = Object.entries(data).map(([id, e]) => ({ id, name: e.short, full: e.full, where: e.where }))
      .sort((a, b) => a.name.localeCompare(b.name));
    let active = 0, matches = [];
    const open = on => { results.style("display", on ? null : "none"); input.attr("aria-expanded", String(on)); if (!on) input.attr("aria-activedescendant", null); };
    const mark = () => {
      results.selectAll("li").classed("active", (a, i) => i === active).attr("aria-selected", (a, i) => String(i === active));
      input.attr("aria-activedescendant", matches[active] ? `${listId}-${matches[active].id}` : null);
    };
    function search() {
      const words = input.property("value").toLowerCase().split(/[\s,]+/).filter(Boolean);
      matches = all.filter(a => words.every(w => `${a.name} ${a.full} ${a.where}`.toLowerCase().includes(w)));
      active = 0; open(true);
      results.selectAll("li").data(matches, a => a.id).join("li").attr("role", "option").attr("id", a => `${listId}-${a.id}`)
        .html(a => `<span>${a.name}</span><span class="meta">${a.where}</span>`)
        .on("mousedown", (e, a) => { e.preventDefault(); choose(a); });
      mark();
    }
    function choose(a) { input.property("value", ""); open(false); state.id = a.id; draw(true); PL.announce(`Showing ${data[a.id].full}, ${PL.parentName(state.parent)}.`); }
    input.on("focus input", search).on("blur", () => open(false)).on("keydown", e => {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault(); active = Math.max(0, Math.min(matches.length - 1, active + (e.key === "ArrowDown" ? 1 : -1))); mark();
        const li = results.selectAll("li").nodes()[active]; if (li) li.scrollIntoView({ block: "nearest" });
      } else if (e.key === "Enter" && matches[active]) choose(matches[active]);
      else if (e.key === "Escape") open(false);
    });
  }

  // ---- one view ----
  // the guaranteed view shows guaranteed provisions only; discretionary ones are named in a note
  // (group H) and drawn when the reader switches to "with discretionary"
  function viewRows(e, parent, disc) {
    const v = e.v[`${parent}_${disc ? "discretionary" : "guaranteed"}`];
    const rows = v.rows.map(([id, g, a, b, w, open]) => ({ id, g, a, b, w, open, c: e.c[id] }))
      .map(r => (!disc && g_drawn(r.g) && isDisc(r.c) ? { ...r, g: "H" } : r));
    return { v, rows };
  }
  const g_drawn = g => "POUSA".includes(g);
  function current() {
    const e = data[state.id];
    return { e, ...viewRows(e, state.parent, state.disc) };
  }
  // the two variants draw the same thing: nothing discretionary to add and the same values
  function sameVariants() {
    const e = data[state.id], sig = disc => {
      const { v, rows } = viewRows(e, state.parent, disc);
      return JSON.stringify([v.val, v.cat, v.pv, v.pay, v.rpay, v.gov, rows.filter(r => g_drawn(r.g)).map(r => [r.id, r.g, r.a, r.b])]);
    };
    return sig(false) === sig(true);
  }
  function draw(changed) {
    if (!data) return;
    if (state.id !== listFor) { listFor = state.id; listOpen = false; }  // a new institution starts with the list shut
    const same = sameVariants();
    if (same && state.disc) state.disc = false;
    refreshers.forEach(f => f());
    discButton.property("disabled", same).attr("aria-disabled", same ? "true" : null)
      .attr("title", same ? "Same as guaranteed: no discretionary benefits change this view" : null);
    if (changed) toHash();
    const { e, v, rows } = current();
    head.html("");
    head.append("span").attr("class", "name").attr("title", e.full).text(e.short);
    const [fp, paid, prot] = v.pv;
    head.append("span").attr("class", "vals").html(e.available
      ? `primary value <b>${PL.fmt(v.val)}</b> week${v.val === 1 ? "" : "s"}${v.cat ? ` (${v.cat.toLowerCase()})` : ""} · full-pay-equivalent weeks ${PL.fmt(fp)} · paid weeks in total ${PL.fmt(paid)} · job-protected weeks up to ${PL.fmt(prot)}`
      : "values not available: the governing faculty policy was not publicly accessible");
    timeline(e, v, rows, changed);
    // notes under the chart
    notes.html("");
    if (v.other.length) {
      const o = v.other.map(id => `${label(e.c[id], null)} (${id})`).join(", ");
      notes.append("li").text(`The pay plot follows the option counted in the primary value. The full-pay-equivalent and paid weeks above count the other option: ${o}.`);
    }
    const hidden = rows.filter(r => r.g === "H");
    if (hidden.length) notes.append("li").text(`Shown with discretionary benefits: ${hidden.map(r => `${label(r.c, null)} (${r.id})`).join("; ")}.`);
    if (rows.some(r => r.g === "A")) notes.append("li").text("Provisions available if needed are drawn from the birth; they apply only if their conditions are met (for example a medical need), and they place nothing else.");
    const off = rows.filter(r => r.g === "N");
    others.html(off.length ? `<b>Not on the timeline:</b> ${off.map(r => `${esc(label(r.c, r.w))} (${r.id})`).join("; ")}.` : "");
    components(e, rows);
  }
  const esc = s => String(s).replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));

  // rows in drawing order: groups P (with options and uncounted primary provisions), S, A; options next to their kept one
  function ordered(rows) {
    const byStart = (x, y) => (x.a ?? 0) - (y.a ?? 0) || +x.id.slice(1) - +y.id.slice(1);
    const out = [];
    for (const [g, members] of [["P", ["P", "O", "U"]], ["S", ["S"]], ["A", ["A"]]]) {
      const rs = rows.filter(r => members.includes(r.g) && r.a != null).sort(byStart);
      const done = new Set(), grp = [];
      rs.forEach(r => {
        if (done.has(r.id)) return;
        const cluster = [r], seen = new Set([r.id]);
        for (let i = 0; i < cluster.length; i++) cluster[i].c.o.forEach(o => {
          const m = rs.find(x => x.id === o); if (m && !seen.has(o)) { seen.add(o); cluster.push(m); }
        });
        cluster.sort((x, y) => (x.g === "P" ? 0 : 1) - (y.g === "P" ? 0 : 1) || byStart(x, y));
        cluster.forEach((m, i) => { done.add(m.id); grp.push({ ...m, opt: cluster.length > 1 ? cluster[0].id : null, first: i === 0, last: i === cluster.length - 1 }); });
      });
      if (grp.length) out.push({ g, rows: grp });
    }
    return out;
  }

  function payline(v, rows, xmax, disc = state.disc) {
    // pay received on the typical path: employer pay, relief at its pay, then government pay where neither applies
    const pieces = [...v.pay.map(([a, b, p]) => [a, b, p, "leave"]), ...v.rpay.map(([a, b, p]) => [a, b, p, "relief"])];
    const cuts = [...new Set([...pieces, ...v.gov].flatMap(([a, b]) => [a, b]))].sort((x, y) => x - y);
    const segs = [];
    for (let i = 0; i + 1 < cuts.length; i++) {
      const lo = cuts[i], hi = cuts[i + 1], on = pieces.filter(([a, b]) => a <= lo + 1e-9 && b >= hi - 1e-9);
      let p = null, kind = "leave";
      if (on.length) { const top = on.reduce((m, x) => (x[2] > m[2] ? x : m)); p = top[2]; kind = top[3]; }
      else { const g = v.gov.filter(([a, b]) => a <= lo + 1e-9 && b >= hi - 1e-9); if (g.length) { p = Math.max(...g.map(x => x[2] ?? 0)); kind = "gov"; } }
      if (p != null) segs.push([lo, hi, p, kind]);
    }
    // back at work when the counted provisions, government pay and job-protected leave for this variant end
    const ends = [...segs.map(s => s[1]), ...rows.filter(r => r.g === "P" || (r.g === "S" && (disc || !isDisc(r.c))))
      .map(r => (r.b == null ? null : r.b)).filter(x => x != null)];
    const back = Math.min(xmax, Math.max(0, ...ends));
    return { segs, back };
  }

  // one time axis per institution, the same for both parents and both variants, so the toggles never rescale it
  function axisFor(e) {
    let lo = 0, need = 0;
    for (const [key, v] of Object.entries(e.v)) {
      const rows = v.rows.map(([id, g, a, b, w, open]) => ({ id, g, a, b, w, open, c: e.c[id] }));
      lo = Math.min(lo, ...rows.filter(r => r.a != null && r.g !== "A").map(r => r.a));
      const back = payline(v, rows, 104, key.endsWith("discretionary")).back;
      need = Math.max(need, back + 4, ...rows.filter(r => r.g === "P").map(r => r.b ?? 0));
    }
    return { lo, xmax: Math.max(16, Math.min(104, Math.ceil(need / 4) * 4)) };
  }

  function timeline(e, v, rows, animate) {
    const W = PL.chartWidth(chart.node(), 980), small = PL.narrow(W);
    const groups = ordered(rows);
    // motion between views of the same institution: rows shown in both move from their old place to the new one
    const old = new Map(), same = animate && chart.node().dataset.inst === state.id;
    let prev = null;
    if (same) {
      chart.selectAll("g.pv-row").each(function () {
        const bar = this.querySelector("rect.bar");
        old.set(this.dataset.key, { top: +this.dataset.top, x: +bar.getAttribute("x"), w: +bar.getAttribute("width") });
      });
      const s = chart.select("svg");
      if (!s.empty()) prev = {
        H: +s.attr("viewBox").split(" ")[3], axisY: +s.attr("data-axis"), payTop: +s.attr("data-paytop"),
        line: s.select("path.pv-payline").attr("d"), area: s.select("path.pv-payarea").attr("d"),
        back: s.select("rect.pv-clip-paid").empty() ? null : +s.select("rect.pv-clip-paid").attr("width"),
        bracket: s.select("path.pv-bracket").empty() ? null : s.select("path.pv-bracket").attr("d"),
        heads: new Map(s.selectAll("text.pv-head").nodes().map(n => [n.dataset.key, +n.getAttribute("y")])),
      };
    }
    chart.node().dataset.inst = state.id;
    chart.selectAll("*:not(.tip)").remove();
    if (!groups.length) { chart.append("p").attr("class", "note").text("No leave, pay or relief for this parent is placed in time."); summary.text(""); return; }
    const counted = rows.filter(r => r.g === "P");
    const ends = rows.filter(r => ["P", "O", "U", "S"].includes(r.g) && r.b != null).map(r => r.b);
    const { lo, xmax } = axisFor(e);
    const pay = payline(v, rows, xmax);
    const L = small ? 8 : 330, R = small ? 12 : 130, rowH = small ? 36 : 22, headH = 22, gapH = 10, top = 46;
    const x = d3.scaleLinear().domain([lo, xmax]).range([L, W - R]);
    let y = top; const placed = [], heads = [];
    groups.forEach(({ g, rows: rs }) => { heads.push([NAME[g], y]); y += headH; rs.forEach(r => { placed.push({ ...r, y }); y += rowH; }); y += gapH; });
    const payTop = y + 22, payH = 80, axisY = payTop + payH + 4, H = axisY + 38;
    const svg = chart.append("svg").attr("viewBox", `0 0 ${W} ${H}`).attr("role", "img")
      .attr("aria-label", `${e.full}, ${PL.parentName(state.parent)}: provisions by role on a timeline of weeks after the birth, with the pay received`)
      .attr("aria-describedby", `${root.id}-summary`);
    const defs = svg.append("defs");
    [["full", "var(--p-full)"], ["part", "var(--p-part)"], ["low", "var(--p-low)"]].forEach(([k, col]) => {
      const p = defs.append("pattern").attr("id", `${root.id}-stripe-${k}`).attr("width", 6).attr("height", 6)
        .attr("patternUnits", "userSpaceOnUse").attr("patternTransform", "rotate(45)");
      p.append("rect").attr("width", 6).attr("height", 6).attr("fill", "#fff");
      p.append("rect").attr("width", 3.6).attr("height", 6).attr("fill", col);
    });
    const fade = defs.append("linearGradient").attr("id", `${root.id}-fade`);
    fade.append("stop").attr("offset", "0").attr("stop-color", "#fff").attr("stop-opacity", 0);
    fade.append("stop").attr("offset", "1").attr("stop-color", "#fff").attr("stop-opacity", 1);
    const stripe = p => `url(#${root.id}-stripe-${p >= 90 || p == null ? "full" : p >= 45 ? "part" : "low"})`;
    svg.attr("data-axis", axisY).attr("data-paytop", payTop);
    // grid (the tick labels move with the pay plot, below)
    const step = xmax - lo > 80 ? 16 : xmax - lo > 40 ? 8 : 4, ticks = d3.range(Math.ceil(lo / step) * step, xmax + 1e-9, step);
    ticks.forEach(w => svg.append("line").attr("class", "pv-grid").attr("x1", x(w)).attr("x2", x(w)).attr("y1", top - 6).attr("y2", axisY).attr("stroke", "var(--rule)"));
    // the primary value's bracket, over the counted provisions
    const bracketD = (a, b) => `M${x(a)},${top - 8} v-7 H${x(Math.min(b, xmax))} v7`;
    let merged = [];
    if (e.available && counted.length) {
      const spans = counted.map(r => [r.a, r.b ?? r.a]).sort((p, q) => p[0] - q[0]);
      spans.forEach(([a, b]) => { const m = merged[merged.length - 1]; if (m && a <= m[1] + 1e-9) m[1] = Math.max(m[1], b); else merged.push([a, b]); });
      merged.forEach(([a, b]) => svg.append("path").attr("class", "pv-bracket").attr("d", bracketD(a, b)).attr("fill", "none").attr("stroke", "var(--ink)").attr("stroke-width", 1.5));
      if (merged.length > 1) svg.append("path").attr("class", "pv-late").attr("d", `M${x(merged[0][1])},${top - 15} H${x(merged[merged.length - 1][0])}`)
        .attr("stroke", "var(--ink)").attr("stroke-dasharray", "2 3").attr("fill", "none");
    }
    const bl = svg.append("text").attr("class", "pv-bracket-label").attr("x", merged.length ? x(merged[0][0]) + 2 : L).attr("y", top - 21).attr("font-size", 12.5).attr("font-weight", 600).attr("fill", "var(--ink)")
      .text(e.available ? `primary value ${weeksText(v.val)}${v.cat && merged.length ? `, ${v.cat.toLowerCase()}` : ""}` : "");
    // a bracket that starts late on the axis keeps its label inside the chart
    const blLength = bl.node().getComputedTextLength();
    if (+bl.attr("x") + blLength > W - 2) bl.attr("x", Math.max(0, W - 2 - blLength));
    heads.forEach(([t, hy]) => svg.append("text").attr("class", "pv-head").attr("data-key", t).attr("x", 0).attr("y", hy + 14).attr("font-size", 12).attr("font-weight", 600).attr("fill", "var(--ink)").text(t));
    // rows
    placed.forEach(r => {
      const c = r.c, muted = r.g === "A" || r.g === "U", disc = isDisc(c), lab = label(c, r.w);
      const payer = PAYER[c.p] && c.m !== "unpaid_leave" && !(!c.l && USUAL_PAYER[c.m] !== c.p) ? PAYER[c.p] : "";
      const g = svg.append("g").attr("class", "pv-row").attr("data-key", r.id).attr("data-top", r.y);
      const a = Math.max(lo, r.a), b = r.b == null ? xmax : Math.min(r.b, xmax);
      const bx = x(a), bw = Math.max(x(b) - bx, 3);
      const half = c.m === "modified_duties" && /partial/.test(c.r);
      const bh = small ? (half ? 7 : 12) : (half ? 8 : 15);
      const by = r.y + (small ? 18 : 2) + (half ? (small ? 2.5 : 3.5) : 0);
      const indent = r.opt ? 30 : 10;
      const maxChars = small ? 60 : 42;
      const full = `${r.id}  ${lab}`, text = full.length > maxChars ? full.slice(0, maxChars - 1).trimEnd() + "…" : full;
      const pw = !small && payer ? g.append("text").attr("x", L - 8).attr("y", r.y + 14).attr("font-size", 10.5).attr("text-anchor", "end")
        .attr("fill", "var(--muted)").text(payer).node().getComputedTextLength() + 10 : 0;
      const t = g.append("text").attr("x", small ? L + (r.opt ? 14 : 0) : indent).attr("y", r.y + 14).attr("font-size", small ? 11.5 : 12)
        .attr("fill", muted ? "var(--muted)" : "var(--ink-2)");
      const suffix = small ? [payer, payText(c, r.open)].filter(Boolean).map(x => `  ·  ${x}`).join("") : "";
      t.text(text + suffix);
      // trimmed to the space before the payer column; the full label is in the tooltip and the list below
      const room = small ? W - L - (r.opt ? 14 : 0) - 4 : L - 8 - pw - indent;
      let name = text;
      for (; t.node().getComputedTextLength() > room && name.length > 8;) { name = name.slice(0, -2).trimEnd(); t.text(name + "…" + suffix); }
      // on a phone a long payer and pay note can still overflow: trim them too
      for (let sf = suffix; t.node().getComputedTextLength() > room && sf.length > 6;) { sf = sf.slice(0, -2).trimEnd(); t.text(name + (name === text ? "" : "…") + sf + "…"); }
      t.append("title").text(full);
      const relief = c.m === "modified_duties";
      const f = relief ? stripe(c.pct) : c.m === "tenure_clock" || c.m === "other" ? "#f2f2f2" : fillOf(c.m === "unpaid_leave" ? null : payOf(c));
      g.append("rect").attr("class", "bar").attr("x", bx).attr("y", by).attr("width", bw).attr("height", bh).attr("rx", 2).attr("fill", f)
        .attr("stroke", payOf(c) == null || c.m === "unpaid_leave" ? "var(--pale-edge)" : "var(--accent-edge)")
        .attr("stroke-dasharray", disc ? "4 3" : null).attr("opacity", muted ? 0.6 : 1);
      if (r.b == null) g.append("rect").attr("class", "pv-late").attr("x", Math.max(bx, x(xmax) - 40)).attr("y", by - 1).attr("width", Math.min(40, bw)).attr("height", bh + 2).attr("fill", `url(#${root.id}-fade)`);
      if (r.b != null && r.b > xmax) g.append("text").attr("class", "pv-late").attr("x", x(xmax) + (small ? 0 : 3)).attr("y", by + bh - 2).attr("font-size", 11).attr("fill", "var(--ink-2)").text("→");
      const side = [payText(c, r.open), r.g === "U" ? (disc && !state.disc ? "counted only with discretionary benefits" : "not counted in this value") : "",
        r.g === "O" ? "the other option" : ""].filter(Boolean).join(" · ");
      const sx = r.b == null || r.b > xmax ? null : x(b) + 5;
      if (side && !small && sx != null) {
        const st = g.append("text").attr("class", "pv-late").attr("x", sx).attr("y", r.y + 14).attr("font-size", 10.5).attr("fill", "var(--muted)").text(side);
        for (let s = side; sx + st.node().getComputedTextLength() > W - 2 && s.length > 6;) { s = s.slice(0, -2).trimEnd(); st.text(s + "…"); }
      }
      g.on("mouseenter mousemove", ev => tip.show(ev, `<b>${esc(r.id)} ${esc(lab)}</b><br>${esc(lengthText(r))}${side ? ` · ${esc(side)}` : ""}<br>${esc(c.d || "")}`))
        .on("mouseleave", () => tip.hide());
    });
    // or-brackets
    d3.groups(placed.filter(r => r.opt), r => r.opt).forEach(([, rs]) => {
      if (rs.length < 2) return;
      const y0 = rs[0].y + 3, y1 = rs[rs.length - 1].y + (small ? 31 : 17), bxk = small ? L + 8 : 26;
      svg.append("path").attr("d", `M${bxk},${y0} h-6 V${y1} h6`).attr("fill", "none").attr("stroke", "var(--ink)").attr("stroke-width", 1.3);
      if (!small) svg.append("text").attr("x", 2).attr("y", (y0 + y1) / 2 + 4).attr("font-size", 11.5).attr("font-style", "italic").attr("font-weight", 600).text("or");
    });
    // the pay plot, in its own group so that it can move as a whole. The line is sampled every quarter week over the
    // whole axis (the same points in every view of the institution), so it can change shape smoothly; the part after
    // the return to work is drawn dashed at full salary, the part before solid, split by two clip rectangles.
    const payG = svg.append("g").attr("class", "pv-pay").attr("transform", `translate(0,${payTop})`);
    payG.append("text").attr("x", small ? L : 0).attr("y", small ? -6 : 12).attr("font-size", 12).attr("font-weight", 600).attr("fill", "var(--ink)").text("Pay received, % of salary");
    if (!small) payG.append("text").attr("x", 0).attr("y", 28).attr("font-size", 10.5).attr("fill", "var(--muted)").text("on the typical path; then back at work");
    const py = p => payH - payH * Math.min(p, 100) / 100;
    [0, 50, 100].forEach(p => {
      payG.append("line").attr("x1", x(lo)).attr("x2", x(xmax)).attr("y1", py(p)).attr("y2", py(p)).attr("stroke", p === 0 ? "#bbb" : "var(--rule)");
      // on a phone the labels sit inside the plot (there is no left margin)
      payG.append("text").attr("x", small ? x(lo) + 2 : x(lo) - 4).attr("y", small ? py(p) + 12 : py(p) + 4).attr("font-size", 10.5)
        .attr("text-anchor", small ? "start" : "end").attr("fill", "var(--muted)").text(small && p !== 100 ? "" : `${p}%`);
    });
    ticks.forEach(w => payG.append("text").attr("x", x(w)).attr("y", payH + 20).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", "var(--muted)").text(w));
    payG.append("text").attr("x", W - R).attr("y", payH + 36).attr("text-anchor", "end").attr("font-size", 11).attr("fill", "var(--muted)").text("weeks after the birth");
    const level = w => { if (w >= pay.back) return 100; const s = pay.segs.find(([a, b]) => a <= w && w < b); return s ? s[2] : 0; };
    const pts = d3.range(lo, xmax + 1e-9, 0.25).map(w => [w, level(w + 0.125)]);
    const line = d3.line().x(d => x(d[0])).y(d => py(d[1])).curve(d3.curveStepAfter);
    const area = d3.area().x(d => x(d[0])).y0(py(0)).y1(d => py(d[1])).curve(d3.curveStepAfter);
    const cp = `${root.id}-clip-paid`, ca = `${root.id}-clip-after`;
    defs.append("clipPath").attr("id", cp).append("rect").attr("class", "pv-clip-paid").attr("x", x(lo)).attr("y", -4).attr("width", x(pay.back) - x(lo)).attr("height", payH + 8);
    defs.append("clipPath").attr("id", ca).append("rect").attr("class", "pv-clip-after").attr("x", x(pay.back)).attr("y", -4).attr("width", Math.max(0, x(xmax) - x(pay.back))).attr("height", payH + 8);
    payG.append("path").attr("class", "pv-payarea").attr("d", area(pts)).attr("clip-path", `url(#${cp})`).attr("fill", "var(--p-part)").attr("opacity", 0.35);
    // relief at work and government pay are shaded over the area (they fade in after a change)
    pay.segs.filter(sg => sg[3] !== "leave").forEach(([a, b, p, kind]) => payG.append("rect").attr("class", "pv-late").attr("x", x(a)).attr("y", py(p))
      .attr("width", Math.max(0, x(Math.min(b, xmax)) - x(a))).attr("height", py(0) - py(p)).attr("fill", kind === "relief" ? stripe(p) : "#fff").attr("opacity", kind === "relief" ? 0.55 : 0.35));
    payG.append("path").attr("class", "pv-payline").attr("d", line(pts)).attr("clip-path", `url(#${cp})`).attr("fill", "none").attr("stroke", "var(--accent-edge)").attr("stroke-width", 2);
    payG.append("path").attr("class", "pv-payback").attr("d", line(pts)).attr("clip-path", `url(#${ca})`).attr("fill", "none").attr("stroke", "var(--ink-2)").attr("stroke-width", 1.5).attr("stroke-dasharray", "5 4");
    payG.append("line").attr("class", "pv-backmark").attr("x1", x(pay.back)).attr("x2", x(pay.back)).attr("y1", py(0)).attr("y2", py(100) - 6).attr("stroke", "var(--ink-2)")
      .attr("opacity", pay.back < xmax ? 1 : 0);
    const bt = payG.append("text").attr("class", "pv-late").attr("x", x(pay.back) + 5).attr("y", py(100) - 6).attr("font-size", 10.5).attr("fill", "var(--ink-2)")
      .text(pay.back < xmax ? "back at work, full salary" : "");
    if (x(pay.back) + 5 + bt.node().getComputedTextLength() > W - 2) bt.attr("x", W - 2).attr("text-anchor", "end");
    // motion (none when the reader asks for reduced motion): shared rows, headings, the bracket and the pay line glide
    // to their new places; rows new to this view and the remaining marks fade in
    const T = PL.dur(550);
    if (same && T && prev) {
      const go = sel => sel.transition().duration(T).ease(d3.easeCubicInOut);
      go(svg.attr("viewBox", `0 0 ${W} ${prev.H}`)).attrTween("viewBox", () => t => `0 0 ${W} ${prev.H + (H - prev.H) * t}`);
      svg.selectAll("g.pv-row").each(function () {
        const g = d3.select(this), o = old.get(this.dataset.key), bar = g.select("rect.bar");
        if (o) {
          const nx = +bar.attr("x"), nw = +bar.attr("width");
          go(g.attr("transform", `translate(0,${o.top - +this.dataset.top})`)).attr("transform", "translate(0,0)");
          go(bar.attr("x", o.x).attr("width", o.w)).attr("x", nx).attr("width", nw);
        } else g.style("opacity", 0).transition().delay(T / 3).duration(T * 2 / 3).style("opacity", 1);
      });
      svg.selectAll("text.pv-head").each(function () {
        const y0 = prev.heads.get(this.dataset.key), y1 = +this.getAttribute("y");
        if (y0 == null) d3.select(this).style("opacity", 0).transition().delay(T / 2).duration(T / 2).style("opacity", 1);
        else go(d3.select(this).attr("y", y0)).attr("y", y1);
      });
      go(svg.selectAll("line.pv-grid").attr("y2", prev.axisY)).attr("y2", axisY);
      go(payG.attr("transform", `translate(0,${prev.payTop})`)).attr("transform", `translate(0,${payTop})`);
      if (prev.line) {
        ["pv-payline", "pv-payback"].forEach(k => { const pth = payG.select(`path.${k}`), d1 = pth.attr("d"); go(pth.attr("d", prev.line)).attr("d", d1); });
        const ar = payG.select("path.pv-payarea"), d1 = ar.attr("d"); go(ar.attr("d", prev.area)).attr("d", d1);
      }
      if (prev.back != null) {
        const xb = x(pay.back);
        go(svg.select("rect.pv-clip-paid").attr("width", prev.back)).attr("width", xb - x(lo));
        go(svg.select("rect.pv-clip-after").attr("x", x(lo) + prev.back).attr("width", Math.max(0, x(xmax) - x(lo) - prev.back))).attr("x", xb).attr("width", Math.max(0, x(xmax) - xb));
        go(payG.select("line.pv-backmark").attr("x1", x(lo) + prev.back).attr("x2", x(lo) + prev.back)).attr("x1", xb).attr("x2", xb);
      }
      // the bracket's first piece grows or shrinks from the old bracket; any further piece (a gap in the counted time) fades in
      svg.selectAll("path.pv-bracket").each(function (d, i) {
        const br = d3.select(this), d1 = br.attr("d");
        if (i === 0 && prev.bracket) go(br.attr("d", prev.bracket)).attr("d", d1);
        else br.style("opacity", 0).transition().delay(T / 2).duration(T / 2).style("opacity", 1);
      });
      svg.selectAll(".pv-late").style("opacity", 0).transition().delay(T / 2).duration(T / 2)
        .style("opacity", function () { return this.getAttribute("opacity") || 1; });
    }
    // the text alternative
    const n = g => placed.filter(r => g.includes(r.g)).length;
    summary.text(`${e.full}, ${PL.parentName(state.parent)}${state.disc ? ", with discretionary benefits" : ""}: primary value ${weeksText(v.val)}, ` +
      `from ${n(["P"])} counted provision${n(["P"]) === 1 ? "" : "s"}; ${n(["S"])} supporting and ${n(["A"])} available if needed. ` +
      `Pay received: ${pay.segs.map(([a, b, p]) => `${PL.fmt(p)}% from week ${PL.fmt(a)} to ${PL.fmt(b)}`).join("; ") || "none"}; back at work from week ${PL.fmt(pay.back)}. Each provision is listed below.`);
  }
  const lengthText = r => (r.w != null ? weeksText(r.w) : r.open ? "no stated end" : "no stated length") +
    (r.a != null ? (r.g === "A" ? ", from the birth" : `, weeks ${PL.fmt(r.a)}–${r.b == null ? "…" : PL.fmt(r.b)}`) : "");

  // the list below the chart: every provision, with its description and sources
  function components(e, rows) {
    list.html("");
    listCount = rows.length;
    showList();
    const sections = [["Counted in the primary value", ["P", "O", "U"]], ["Supports or limits it", ["S"]], ["Available if needed", ["A"]],
      ["Shown with discretionary benefits", ["H"]], ["Not on the timeline", ["N"]]];
    sections.forEach(([title, gs]) => {
      const rs = rows.filter(r => gs.includes(r.g));
      if (!rs.length) return;
      list.append("h3").text(title);
      rs.forEach(r => {
        const c = r.c;
        const src = c.docs.map(d => e.docs[d]).filter(Boolean)
          .map(([t, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}<span class="visually-hidden"> (opens in a new tab)</span></a>`).join("; ") || "no linked source";
        const bits = [payText(c, r.open), c.e.replace(/_/g, " "), r.g === "O" ? "the other option" : "", r.g === "U" ? "not counted in this value" : ""].filter(Boolean).join(" · ");
        list.append("details").html(`<summary><b>${esc(r.id)}</b> ${esc(label(c, null))} — ${esc(lengthText(r))}</summary>` +
          `<ul><li>${esc(bits)}</li>${c.d ? `<li>${esc(c.d)}</li>` : ""}<li>sources: ${src}</li></ul>`);
      });
    });
  }
  return {
    ready,
    show(id, parent, opts = {}) {  // opts.scroll: false leaves the page where it is
      return ready.then(() => {
        if (!data[id]) return;
        state.id = id;
        if (parent) state.parent = parent;
        draw(true);
        if (opts.scroll !== false) root.scrollIntoView({ behavior: PL.scrollBehavior(), block: "start" });
      });
    },
  };
}
