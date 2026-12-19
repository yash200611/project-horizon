// All user-editable inputs are illustrative. Only the traffic baseline is from M-1.
const fields = [
  ["base", "Current visit-to-booking rate", 0.5, 10, 0.5, 3, "%"],
  ["lift", "Booking rate improvement", 0, 3, 0.1, 0.5, " pp"],
  ["traffic", "Additional monthly visits", 0, 2000, 50, 500, ""],
  ["paid", "New traffic booking rate", 0.5, 10, 0.5, 3, "%"],
  ["win", "Booked inspections won", 5, 75, 5, 25, "%"],
  ["profit", "Gross profit per won job", 250, 7500, 250, 1500, "$"],
  ["test", "Monthly cost of booking changes", 0, 10000, 250, 1000, "$"],
  ["cpc", "Cost per additional visit", 1, 30, 0.5, 6, "$"],
];
const defaults = Object.fromEntries(
  fields.map(([key, , , , , val]) => [key, val]),
);
let scenario = { ...defaults };
const money = (n) =>
  n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });
const decimal = (n) => Number(n.toFixed(2)).toLocaleString("en-US");
function model(s, visits) {
  const make = (bookings, cost) => ({
    bookings,
    cost,
    wins: (bookings * s.win) / 100,
    net: ((bookings * s.win) / 100) * s.profit - cost,
  });
  const a = make((visits * s.lift) / 100, s.test);
  const b = make((s.traffic * s.paid) / 100, s.traffic * s.cpc);
  return {
    a,
    b,
    original: (visits * s.base) / 100,
    threshold:
      (100 * (Math.max(0, b.net) + s.test)) /
      (((visits * s.win) / 100) * s.profit),
    ceiling: (s.paid * s.win * s.profit) / 10000,
  };
}
function displayInput(v, u) {
  return u === "$" ? "$" + v.toLocaleString("en-US") : decimal(v) + u;
}
function lab() {
  main.innerHTML =
    intro(
      "Decision model · Monthly scenario",
      "Improve booking or buy traffic?",
      "Compare two uses of the next marketing dollar. Only the 2,800 monthly organic visits come from the brief. Every other input is an editable example, and results are illustrative.",
    ) +
    `<section class="lab">
 <aside class="panel controls"><div class="row"><h2>Assumptions</h2><button class="link" id="reset">Reset</button></div>
 ${fields.map(([key, name, min, max, step, val, unit], i) => `${[0, 2, 4, 6].includes(i) ? tag(["Existing traffic", "", "New traffic", "", "Job economics", "", "Monthly costs", ""][i]) : ""}<div class="field"><label for="${key}">${name}</label><output for="${key}" id="${key}Val">${displayInput(scenario[key], unit)}</output><input id="${key}" type="range" min="${min}" max="${max}" step="${step}" value="${scenario[key]}"></div>`).join("")}
 <p class="caption">pp = percentage points. Inputs stay on this page and are not saved to a server.</p></aside>
 <div class="stack live"><div class="verdict" aria-live="polite"></div>
 <div class="panel"><h2>Where the difference comes from</h2><p class="sub">Incremental results per month, after each option’s costs.</p>
 <div class="key"><span>Improve booking</span><span>Buy traffic</span></div>
 <div id="modelbars">${["New inspections", "New jobs", "Added gross profit", "Marketing costs"].map((x, i) => `<div class="barpair"><b>${x}</b>${[0, 1].map((j) => `<div><i><u id="m${i}${j}"></u></i><strong id="v${i}${j}"></strong></div>`).join("")}</div>`).join("")}</div>
 <div class="tint" id="threshold"></div>
 <details><summary>Calculation and limits</summary><div><p>Added bookings equal 2,800 visits times the improvement in booking rate, or new visits times their own booking rate. Multiply by the win rate and gross profit per job, then subtract each option’s monthly spend. Each pair of bars uses its own scale from zero.</p><p>Expected jobs can be fractional. Totals use unrounded values. The model assumes equal job economics, spare crew capacity, no overlap between traffic sources and a full month of effects. Validate these with operating data before committing spend.</p></div></details>
 <div class="row modelactions"><button class="primary" id="print">Print decision brief</button><button class="link" data-action="B">Open the price test</button></div>
 </div></div></section><div class="printonly" id="printdata"></div>`;
  const refresh = () => {
    for (const [key, , , , , , u] of fields) {
      $("#" + key).value = scenario[key];
      $("#" + key + "Val").textContent = displayInput(scenario[key], u);
    }
    const { a, b, original, threshold, ceiling } = model(
      scenario,
      horizon.values[2],
    );
    const winner = Math.max(a.net, b.net);
    const headline =
      winner <= 0
        ? "Hold spend and revisit the assumptions"
        : Math.abs(a.net - b.net) < 0.005
          ? "Both options perform equally"
          : a.net > b.net
            ? "Test the booking experience first"
            : "Test additional traffic first";
    const explanation =
      winner <= 0
        ? "Neither option adds positive monthly contribution."
        : Math.abs(a.net - b.net) < 0.005
          ? "Both options add the same monthly contribution."
          : money(Math.abs(a.net - b.net)) +
            " more monthly contribution than the alternative.";
    $(".verdict").innerHTML =
      tag("Illustrative decision") +
      "<h2>" +
      headline +
      '</h2><div class="totals"><div>Improve booking<strong>' +
      money(a.net) +
      "</strong></div><div>Buy traffic<strong>" +
      money(b.net) +
      "</strong></div></div><p>" +
      explanation +
      "</p>";
    const pairs = [
      [a.bookings, b.bookings],
      [a.wins, b.wins],
      [a.net + a.cost, b.net + b.cost],
      [a.cost, b.cost],
    ];
    pairs.forEach((pair, i) =>
      pair.forEach((v, j) => {
        $("#m" + i + j).style.width =
          (100 * v) / (Math.max(...pair) || 1) + "%";
        $("#v" + i + j).textContent = i < 2 ? decimal(v) : money(v);
      }),
    );
    const tip =
      "At " +
      scenario.base +
      "%, existing traffic yields " +
      decimal(original) +
      " bookings. A " +
      decimal(scenario.lift) +
      " pp lift takes that to " +
      decimal(original + a.bookings) +
      ". To cover costs and match the better of buying traffic or doing nothing, the lift must reach " +
      (Math.ceil(threshold * 100) / 100).toFixed(2) +
      " pp.";
    $("#threshold").innerHTML =
      "<b>What would change the decision?</b><p>" +
      tip +
      "</p><p>New traffic breaks even at " +
      ceiling.toLocaleString("en-US", { style: "currency", currency: "USD" }) +
      " per visit under these assumptions.</p>";
    $("#printdata").innerHTML =
      "<h2>Illustrative inputs</h2>" +
      fields
        .map(
          ([key, x, , , , , unit]) =>
            "<div>" + x + " · " + displayInput(scenario[key], unit) + "</div>",
        )
        .join("") +
      "<p>Source · M-1 and user-selected assumptions. Monthly contribution equals incremental bookings × win rate × gross profit per job less marketing costs. Assumes spare capacity and no traffic overlap.</p>";
  };
  for (const [key] of fields)
    $("#" + key).oninput = (e) => {
      scenario[key] = Number(e.target.value);
      refresh();
    };
  $("#reset").onclick = () => {
    scenario = { ...defaults };
    refresh();
  };
  $("#print").onclick = () => window.print();
  refresh();
}
let opponent = 3;
function duel() {
  const p = peers[opponent];
  $("#duel").innerHTML =
    `<div class="row toolbar"><h2>Horizon vs. <span class="accent">${p.name}</span></h2><select aria-label="Compare Horizon with" id="opponent">${peers.map((x, i) => '<option value="' + i + '" ' + (i === opponent ? "selected" : "") + ">" + x.name + "</option>").join("")}</select></div>
 <div class="duelgrid"><div><div class="key"><span>Horizon</span><span>${p.name}</span></div>
 ${labels
   .map((l, k) => {
     const x = horizon.values[k],
       y = p.values[k],
       max = k === 0 ? 5 : Math.max(x, y),
       diff = Number((x - y).toFixed(1));
     return `<div class="barpair"><b>${k === 2 ? "Visits per month" : l}</b><small>${y == null ? "No comparison" : !diff ? "Even" : decimal(Math.abs(diff)) + (diff > 0 ? " ahead" : " behind")}</small>${[x, y].map((v) => '<div><i><u style="width:' + (100 * v) / max + '%"></u></i><strong>' + fmt(v, k) + "</strong></div>").join("")}</div>`;
   })
   .join("")}</div>
 <div class="takeaway">${tag("What to test")}<h2>${p.acts[0][1]}</h2><p>${p.acts[0][2]}</p><p>${p.insight[1]}</p><div class="tags"><button data-profile="${opponent}">Inspect six channels</button><button data-action="${p.acts[0][0]}">See initiative ${p.acts[0][0]}</button></div></div></div>
 <p class="caption">Historical management data · M-1. Differences are from Horizon’s perspective. Ratings use a five-star scale. Each other pair starts at zero and scales to the higher value.</p>`;
  $("#opponent").onchange = (e) => {
    opponent = +e.target.value;
    duel();
    $("#opponent").focus({ preventScroll: true });
  };
}
