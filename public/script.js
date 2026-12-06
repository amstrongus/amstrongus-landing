// Smooth scrolling for in-page links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener("click", function (event) {
    const target = document.querySelector(this.getAttribute("href"));
    if (target) {
      event.preventDefault();
      target.scrollIntoView({ behavior: "smooth" });
      history.replaceState(null, "", this.getAttribute("href"));
    }
  });
});

// Analytics consent: Mixpanel loads only after the visitor accepts.
(function () {
  const KEY = "amstrongus-analytics-consent";
  const MIXPANEL_TOKEN = "9e60b512e92beaa14e3201c2d7c07bcc";
  const banner = document.getElementById("consent");

  function loadMixpanel() {
    if (window.mixpanel && window.mixpanel.__loaded) return;
    (function (f, b) { if (!b.__SV) { var e, g, i, h; window.mixpanel = b; b._i = []; b.init = function (e, f, c) { function g(a, d) { var b = d.split("."); 2 == b.length && ((a = a[b[0]]), (d = b[1])); a[d] = function () { a.push([d].concat(Array.prototype.slice.call(arguments, 0))); }; } var a = b; "undefined" !== typeof c ? (a = b[c] = []) : (c = "mixpanel"); a.people = a.people || []; a.toString = function (a) { var d = "mixpanel"; "mixpanel" !== c && (d += "." + c); a || (d += " (stub)"); return d; }; a.people.toString = function () { return a.toString(1) + ".people (stub)"; }; i = "disable time_event track track_pageview track_links track_forms track_with_groups add_group set_group remove_group register register_once alias unregister identify name_tag set_config reset opt_in_tracking opt_out_tracking has_opted_in_tracking has_opted_out_tracking clear_opt_in_out_tracking start_batch_senders people.set people.set_once people.unset people.increment people.append people.union people.track_charge people.clear_charges people.delete_user people.remove".split(" "); for (h = 0; h < i.length; h++) g(a, i[h]); var j = "set set_once union unset remove delete".split(" "); a.get_group = function () { function b(c) { d[c] = function () { var call2_args = arguments; var call2 = [c].concat(Array.prototype.slice.call(call2_args, 0)); a.push([e, call2]); }; } for (var d = {}, e = ["get_group"].concat(Array.prototype.slice.call(arguments, 0)), c = 0; c < j.length; c++) b(j[c]); return d; }; b._i.push([e, f, c]); }; b.__SV = 1.2; e = f.createElement("script"); e.type = "text/javascript"; e.async = !0; e.src = "https://cdn.mxpnl.com/libs/mixpanel-2-latest.min.js"; g = f.getElementsByTagName("script")[0]; g.parentNode.insertBefore(e, g); } })(document, window.mixpanel || []);

    mixpanel.init(MIXPANEL_TOKEN, {
      autocapture: true,
      track_pageview: true,
      record_sessions_percent: 100,
      record_heatmap_data: true,
    });
  }

  function read() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }
  function save(value) {
    try { localStorage.setItem(KEY, value); } catch (e) { /* storage blocked */ }
  }

  const choice = read();
  if (choice === "granted") {
    loadMixpanel();
  } else if (choice !== "denied") {
    banner.hidden = false;
  }

  banner.addEventListener("click", event => {
    const value = event.target.getAttribute("data-consent");
    if (!value) return;
    const previous = read();
    save(value);
    banner.hidden = true;
    if (value === "granted") {
      loadMixpanel();
    } else if (previous === "granted") {
      // Stop tracking that was already running in this page.
      location.reload();
    }
  });

  document.getElementById("cookie-settings").addEventListener("click", () => {
    banner.hidden = false;
  });
})();

// Career git graph: draw branch lines between commit nodes.
(function () {
  const graph = document.getElementById("gitgraph");
  if (!graph) return;
  const svg = graph.querySelector(".gg-lines");
  const NS = "http://www.w3.org/2000/svg";
  const rows = [...graph.querySelectorAll(".gg-row")];
  const byId = Object.fromEntries(rows.map(r => [r.dataset.id, r]));

  function center(row) {
    const node = row.querySelector(".gg-node").getBoundingClientRect();
    const box = graph.getBoundingClientRect();
    return { x: node.left - box.left + node.width / 2, y: node.top - box.top + node.height / 2 };
  }

  function draw() {
    svg.innerHTML = "";
    const radius = 14;
    rows.forEach(child => {
      const parents = (child.dataset.parents || "").split(" ").filter(Boolean);
      parents.forEach(pid => {
        const parent = byId[pid];
        if (!parent) return;
        const a = center(parent); // older, lower on the page
        const b = center(child);  // newer, higher on the page
        const color = getComputedStyle(Number(child.dataset.lane) < Number(parent.dataset.lane) ? parent : child).getPropertyValue("--c");
        let d;
        if (Math.abs(a.x - b.x) < 1) {
          d = `M${a.x} ${a.y} L${b.x} ${b.y}`;
        } else if (b.x > a.x) {
          // branch out: curve right next to the parent, then up the new lane
          const turn = a.y - 34;
          d = `M${a.x} ${a.y} C${a.x} ${turn + 10} ${b.x} ${a.y - 4} ${b.x} ${turn} L${b.x} ${b.y}`;
        } else {
          // merge: go up the branch lane, then curve into the target near the merge commit
          const turn = b.y + 34;
          d = `M${a.x} ${a.y} L${a.x} ${turn} C${a.x} ${b.y + 4} ${b.x} ${turn - 10} ${b.x} ${b.y}`;
        }
        const path = document.createElementNS(NS, "path");
        path.setAttribute("d", d);
        path.setAttribute("stroke", color.trim());
        svg.appendChild(path);
      });
    });
  }

  draw();
  window.addEventListener("resize", () => requestAnimationFrame(draw));
  if (document.fonts) document.fonts.ready.then(draw);
  window.addEventListener("load", draw);
})();
