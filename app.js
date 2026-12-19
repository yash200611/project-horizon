const $ = (s) => document.querySelector(s),
  main = $("#main"),
  modal = $("#detail");
const { peers, actions, legend } = report;
const horizon = {
  name: "Horizon",
  city: "Charlotte",
  values: [5, 254, 2800, 777],
};
const all = [horizon, ...peers],
  labels = ["Google rating", "Google reviews", "Organic visits", "Keywords"];
const fmt = (v, k) =>
  v == null ? "Untracked" : k === 0 ? v.toFixed(1) : v.toLocaleString("en-US");
const pill = (x, i, active, cmd) =>
  "<button data-" +
  cmd +
  '="' +
  i +
  '" class="' +
  (active ? "on" : "") +
  '" aria-pressed="' +
  active +
  '">' +
  x +
  "</button>";
const tag = (txt) => '<div class="eyebrow">' + txt + "</div>";
const intro = (sub, title, copy) =>
  '<div class="intro">' +
  tag(sub) +
  "<h1>" +
  title +
  "</h1><p>" +
  copy +
  "</p></div>";
const stats = (items) =>
  '<div class="stats">' +
  items
    .map(
      ([x, v, y]) =>
        '<div class="stat"><span>' +
        x +
        "</span><strong>" +
        v +
        "</strong>" +
        (y ? "<small>" + y + "</small>" : "") +
        "</div>",
    )
    .join("") +
  "</div>";
const entries = (items) =>
  items.map(([a, b]) => "<p><b>" + a + ".</b> " + b + "</p>").join("");
const sourceLinks = (refs) =>
  '<div class="sources">' +
  refs
    .map(
      ([id, url]) =>
        '<a target="_blank" rel="noopener noreferrer" href="' +
        url +
        '" title="' +
        new URL(url).hostname +
        '">' +
        id +
        "</a>",
    )
    .join("") +
  "</div>";
const peerBtn = (p) =>
  '<button class="company" data-profile="' +
  peers.indexOf(p) +
  '"><strong>' +
  p.name +
  "</strong><small>" +
  p.city +
  ", NC</small></button>";
const days = (a) => "Days " + a.days.join("–").replace("30–61", "30 and 61");
const group = (a) =>
  "AEI".includes(a.id)
    ? "Trust"
    : "BCDG".includes(a.id)
      ? "Conversion"
      : "Demand";
const what = (a) =>
  "<div><p>" +
  a.task +
  "</p><p><b>Peer examples</b> · " +
  a.peer +
  "</p><p><b>Expected effect</b> · " +
  a.impact +
  "</p><p><b>Effort</b> · " +
  a.effort.join(" · ") +
  "</p><p><b>" +
  a.owner +
  "</b> · " +
  days(a) +
  "</p><p><b>Launch conditions and KPIs</b> · " +
  a.measure +
  "</p></div>";
let metric = 1,
  sort = 1,
  filter = "All";
function brief() {
  main.innerHTML = `<section class="hero">${tag("Hillandale Advisors &nbsp; / &nbsp; Charlotte, NC")}<h1>Turn more visits into <br>booked inspections.</h1><p>Horizon Roofing & Restoration ranks third for organic traffic but last for Google reviews. Build trust and simplify booking before increasing ad spend.</p><div class="launch"><a class="primary" href="#lab">Test a growth scenario</a><a class="link" href="#peers">Compare competitors</a></div></section>
 ${stats([
   ["Monthly organic visits", "2,800", "3rd of 9 tracked firms"],
   ["Google reviews", "254", "11th of 11 firms"],
   ["Reviews to median", "193", "Peer median of 447"],
   ["Organic keywords", "777", "7th of 9 tracked firms"],
 ])}
 <div class="cols"><div><section class="panel"><h2>Competitive benchmark</h2><p class="sub">Select a company to explore its evidence and recommendations.</p><div id="metrics" class="tags"></div><div id="chart" class="graph"></div><div class="caption">Historical management figures · M-1 &nbsp; / &nbsp; <a href="#sources">Methods and limitations</a></div></section>
 <section class="panel calc"><h2>How quickly could Horizon close the gap?</h2><p class="sub">The ten-peer median is 447 reviews. Test a monthly pace against the 254-review baseline.</p><div class="row"><label for="pace">Net new reviews per month</label><output id="speed" for="pace"></output></div><input type="range" id="pace" min="1" max="40" value="16"><div id="result" aria-live="polite"></div><p class="caption">Illustrative scenario with a fixed peer median. Send the same neutral Google invitation to every completed-job customer. No incentives, screening, staff quotas or Yelp requests.</p></section></div>
 <aside class="stack"><section class="panel"><h2>Top priorities</h2><p class="sub">Three tests for the next 90 days.</p>
 ${actions
   .slice(0, 3)
   .map(
     (a, i) =>
       `<button class="priority" data-action="${a.id}"><span class="num">0${i + 1}</span><div><h3>${["Request reviews consistently", "Show pricing before the form", "Respond within 15 minutes"][i]}</h3><p>${["Invite every customer after job completion and respond to reviews within 48 hours.", "Test an upfront estimate range and measure qualified bookings per start.", "Offer photo texts and same-day booking with a business-hours response target."][i]}</p></div></button>`,
   )
   .join("")}
 <a class="link" href="#plan">View all ten initiatives</a></section>
 <section class="panel">${tag("First 14 days")}<h2 style="margin:12px 0">Reconcile public claims</h2><p>Horizon’s homepage showed 4.9 stars. Management reported 5.0. Both showed 254 reviews. Confirm the current rating, warranties and referral terms before launching tests.</p><div class="tint"><b>Decision rule</b><p>Expand only when added gross profit covers marketing and service costs.</p></div></section></aside></div>`;
  draw();
  $("#pace").oninput = calc;
  calc();
}
function calc() {
  const v = +$("#pace").value,
    n = v * 12 + 254,
    g = 447 - n;
  $("#speed").textContent = v;
  $("#result").innerHTML =
    "<strong>" +
    n +
    " reviews after 12 months</strong><p>" +
    (g > 0 ? g + " short of the median." : -g + " above the median.") +
    " At this pace, Horizon would reach the current benchmark in month " +
    Math.ceil(193 / v) +
    ".</p>";
}
function sorted(k) {
  return [...all].sort((a, b) => (b.values[k] ?? -1) - (a.values[k] ?? -1));
}
function draw() {
  $("#metrics").innerHTML = [1, 2, 3]
    .map((k) => pill(labels[k], k, k === metric, "metric"))
    .join("");
  const set = sorted(metric),
    max = set[0].values[metric];
  $("#chart").innerHTML =
    set
      .map((p) => {
        const v = p.values[metric];
        return `<button class="bar ${p === horizon ? "horiz" : ""}" data-profile="${peers.indexOf(p)}"><span>${p.name}</span><i><u style="width:${(v / max) * 100}%"></u></i><b>${v == null ? "—" : fmt(v, metric)}</b></button>`;
      })
      .join("") +
    '<div class="tint"><b>' +
    [
      "",
      "Every peer has more Google reviews.",
      "Six peers draw fewer visits but have more reviews.",
      "Keyword breadth alone cannot explain visits.",
    ][metric] +
    "</b><p>" +
    [
      "",
      "Carolina Roof Consultants leads with 851, despite an estimated 1,100 fewer monthly organic visits than Horizon.",
      "Visits are a monthly estimate. Reviews accumulate over time, so their ratio cannot establish conversion.",
      "TruROOF tracks 833 keywords but receives 145 monthly visits. Horizon tracks 777 and receives 2,800.",
    ][metric] +
    (metric !== 1 ? " Dashes indicate missing Semrush estimates." : "") +
    "</p></div>";
}
function competitors() {
  main.innerHTML =
    intro(
      "10 competitors · 6 channels",
      "Competitor explorer",
      "Select a firm to review the evidence behind its figures, see practices Horizon could test and open the original public sources.",
    ) +
    '<section class="panel" id="duel"></section><section class="panel"><div class="row toolbar"><h2>Market comparison</h2><div class="tags" id="sorts"></div></div><div class="tablewrap"><table><thead><tr><th>Company</th><th>Google rating</th><th>Reviews</th><th>Visits / month</th><th>Keywords</th></tr></thead><tbody id="table"></tbody></table></div><p class="caption">Management snapshot · M-1. Sorted highest first. Missing estimates are excluded from search ranks. Profiles from 21 Roofing Group onward in the original report had lighter coverage.</p></section>';
  duel();
  compare();
}
function compare() {
  $("#sorts").innerHTML =
    '<span class="meta">Sort by</span> ' +
    ["Rating", "Reviews", "Visits", "Keywords"]
      .map((x, k) => pill(x, k, k === sort, "sort"))
      .join("");
  $("#table").innerHTML = sorted(sort)
    .map(
      (p) =>
        '<tr class="' +
        (p === horizon ? "hl" : "") +
        '"><td>' +
        peerBtn(p) +
        "</td>" +
        p.values.map((v, i) => "<td>" + fmt(v, i) + "</td>").join("") +
        "</tr>",
    )
    .join("");
}
function show(title, html) {
  modal.innerHTML =
    '<div class="row dhead"><h2 id="dialogtitle">' +
    title +
    '</h2><button aria-label="Close" data-close>×</button></div><div class="dbody">' +
    html +
    "</div>";
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
  modal.querySelector("button").focus();
}
function profile(index) {
  let p = all[index + 1];
  let html = stats(p.values.map((v, k) => [labels[k], fmt(v, k)]));
  if (index === -1)
    return show(
      "Horizon Roofing & Restoration",
      html +
        "<h3>What to protect</h3>" +
        entries(report.strengths) +
        '<div class="tint"><b>Verify before publishing</b><p>' +
        legend[1][2] +
        "</p></div><h3>Horizon sources</h3>" +
        sourceLinks(report.refs.slice(5)),
    );
  html += `<div class="tint">${tag(p.city + " · " + (index < 5 ? "Core" : "Limited") + " review")}<h3>${p.insight[0].slice(0, 1) + p.insight[0].slice(1).toLowerCase()}</h3><p>${p.insight[1]}</p></div>
 <h3>Channel evidence</h3>${p.channels
   .map(
     ([name, status, copy]) =>
       '<div class="channel"><b>' +
       name +
       "<small>" +
       status
         .split(" · ")
         .map((s) => legend.find((x) => x[0] === s)?.[1] || s)
         .join(" · ") +
       "</small></b><p>" +
       copy +
       "</p></div>",
   )
   .join("")}
 <p class="caption">${p.note}</p><h3>What Horizon should adopt</h3>${p.acts.map(([id, title, text]) => '<div style="margin-bottom:12px"><button class="link" data-action="' + id + '">' + id + " · " + title + "</button><p>" + text + "</p></div>").join("")}
 <h3>Public sources · 18 Dec 2026</h3>${sourceLinks(p.refs)}<div class="row"><button class="outline" data-profile="${(index + 9) % 10}">Previous firm</button><button class="outline" data-profile="${(index + 1) % 10}">Next firm</button></div>`;
  show(p.name, html);
}
function plan() {
  main.innerHTML =
    intro(
      "Implementation · Proposed timing",
      "The first 90 days",
      "Start with public claims, prepare reviews and ads in parallel, then test new offers. The ranked list below shows owners, effort and success measures.",
    ) +
    `
 <div class="stack"><section class="panel"><h2>Launch schedule</h2><p class="sub">Teal marks work starting in the first 14 days. Select a bar for exact dates and dependencies.</p><div class="scroll"><div class="schedule">
 <div class="sched"><b>Initiative</b><div class="axis"><b>Days 0–30</b><b>31–60</b><b>61–90</b></div><b>Proposed owner</b></div>
 ${[..."EDIACBFGHJ"]
   .map((id) => {
     let a = actions.find((b) => b.id === id),
       c = a.days;
     return (
       '<button class="sched" data-action="' +
       id +
       '" title="' +
       days(a) +
       '"><b>' +
       id +
       " · " +
       a.title +
       '</b><div class="track">' +
       [0, 2]
         .filter((k) => c[k] != null)
         .map(
           (k) =>
             '<i class="' +
             (c[k] > 14 ? "later" : "") +
             '" style="left:' +
             c[k] / 0.9 +
             "%;width:" +
             (c[k + 1] - c[k]) / 0.9 +
             '%"></i>',
         )
         .join("") +
       "</div><small>" +
       a.owner +
       "</small></button>"
     );
   })
   .join("")}
 </div></div><div class="tint"><b>First decision · Marketing and legal</b><p>Reconcile the top 20 listings, confirm credentials and write neutral review rules. Capture the current conversion rate before testing. Hold badge changes until the active account is checked.</p></div></section>
 <section class="panel"><div class="row toolbar"><h2>Ranked initiatives</h2><div class="tags" id="filter"></div></div><p class="sub">Rank reflects analyst judgement. Expected effects are hypotheses, and effort is indicative.</p><div id="initiatives"></div></section></div>`;
  initiatives();
}
function initiatives() {
  $("#filter").innerHTML = ["All", "Trust", "Conversion", "Demand"]
    .map((x) => pill(x, x, x === filter, "filter"))
    .join("");
  $("#initiatives").innerHTML = actions
    .filter((a) => filter === "All" || group(a) === filter)
    .map(
      (a) =>
        "<details><summary><span>" +
        a.rank +
        " · " +
        a.id +
        "</span>" +
        a.title +
        "<small>" +
        group(a) +
        " · " +
        a.effort[0] +
        " effort</small></summary>" +
        what(a) +
        "</details>",
    )
    .join("");
}
function sources() {
  main.innerHTML =
    intro(
      "18 December 2026 · Research record",
      "Sources and limitations",
      report.method,
    ) +
    `
 <div class="stack"><section class="box"><h2>Evidence key</h2>${legend.map(([k, title, txt]) => '<div class="channel"><b>' + k + " · " + title + "</b><p>" + txt + "</p></div>").join("")}<h3>Before committing funds</h3>${entries(report.notes)}</section>
 <section class="box"><h2>Public reference register</h2><p class="sub">Open a source ID to visit its original page. Links reflect the research date and may change.</p><h3>Review policies and badge reporting</h3>${sourceLinks(report.refs.slice(0, 5))}<h3>Horizon Roofing & Restoration</h3>${sourceLinks(report.refs.slice(5))}${peers.map((p) => "<details><summary>" + p.name + "<small>" + p.refs.length + " references</small></summary>" + sourceLinks(p.refs) + "</details>").join("")}</section></div>`;
}
function route() {
  modal.close();
  const pages = { brief, peers: competitors, lab, plan, sources },
    id = location.hash.slice(1);
  const key = Object.hasOwn(pages, id) ? id : "brief";
  document.querySelectorAll("nav a").forEach((a) => {
    a.removeAttribute("aria-current");
    if (a.hash === "#" + key) a.setAttribute("aria-current", "page");
  });
  pages[key]();
  window.scrollTo(0, 0);
}
document.addEventListener("click", (e) => {
  if (e.target.closest("[data-dismiss]")) modal.close();
  let b = e.target.closest("button");
  if (!b) return;
  let x = b.dataset;
  if ("close" in x) modal.close();
  if (x.profile != null) profile(+x.profile);
  if (x.action) {
    const a = actions.find((a) => a.id === x.action);
    show(
      a.id + " · " + a.title,
      tag("Priority " + a.rank + " · " + group(a)) +
        '<div style="height:12px"></div>' +
        what(a) +
        '<br><a class="link" href="#plan" data-dismiss="yes">View implementation plan</a>',
    );
  }
  if (x.metric) {
    metric = +x.metric;
    draw();
  }
  if (x.sort != null) {
    sort = +x.sort;
    compare();
  }
  if (x.filter) {
    filter = x.filter;
    initiatives();
  }
});
modal.addEventListener("click", (e) => {
  const r = modal.getBoundingClientRect();
  if (
    e.target === modal &&
    (e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom)
  )
    modal.close();
});
window.addEventListener("hashchange", route);
route();
