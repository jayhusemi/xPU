(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const presets = JSON.parse($("profiles").textContent);
  const models = new Map(presets.map(p => [p.id, p]));
  const form = $("model"), field = form.elements;
  const units = ["B", "KiB", "MiB", "GiB"];
  // Order matches Graph, Op and Metric in model.cpp.
  const graphs = {
    Direct: ["Direct pairs", "A dedicated link in each direction per pair. No shared injection limit."],
    Switch: ["Crossbar", "Shared transmit and receive ports per endpoint, with an ideal switch between them."],
    Shared: ["Shared bus", "All senders and directions contend for one serializer."],
    Split: ["Two groups", "First half vs. remaining endpoints, with one trunk per direction between switches."],
    Ring: ["Directed ring", "Forward to the next rank with wraparound; no reverse links."],
    Mesh: ["2D mesh", "Row-major square with XY routing. Extra grid positions are transit routers only."],
    Torus: ["2D torus", "Square mesh with shortest wraparound on each axis. Extra positions are transit routers."],
    Tree: ["Binary tree", "Endpoints are leaves. Equal-rate parent and child links are shared toward the root."],
    Torus3: ["3D torus", "Cubic XYZ routing with wraparound. Unused cube positions can forward traffic."],
    Dual: ["Dual planes", "Pick the shorter of two opposite directed tori, then route in XY order."],
  };
  const works = {
    Copy: ["Copy", "· first to last"],
    Incast: ["Incast", "· each sender to rank 0"],
    Fanout: ["Fan-out", "· rank 0 to each peer"],
    Broadcast: ["Broadcast", "· one replicated buffer, doubling rounds"],
    Exchange: ["Neighbor exchange", "· each rank to its successor"],
    Reduce: ["Ring all-reduce", "· input per rank, split across shards"],
    Read: ["Remote read", "· reply after a 16 B request"],
    Shuffle: ["All-to-all", "· per peer, cyclic permutation rounds"],
  };
  const metrics = ["messages", "payloadBytes", "byteHops", "rounds", "lowerBoundNs",
    "elapsedNs", "busiestServiceNs", "busiestLink", "maxQueueNs", "events",
    "verified", "maxHops", "activeLinks"];
  const number = n => n.toLocaleString("en-US", {maximumSignificantDigits: 5});
  const time = n => n >= 1e9 ? number(n/1e9)+" s" : n >= 1e6 ? number(n/1e6)+" ms" :
    n >= 1000 ? number(n/1000)+" µs" : number(n)+" ns";
  const size = b => {
    const u = Math.min(3, Math.max(0, Math.floor(Math.log2(b)/10)));
    return `${number(b/1024**u)} ${units[u]}`;
  };
  let engine, current, last, pinned, opener;
  const mobile = () => window.innerWidth <= 790;
  function nav(show) {
    document.body.classList.toggle("open-nav", show);
    $("menu").setAttribute("aria-expanded", String(show));
  }
  function showLab(show) {
    $("lab").hidden = !show;
    document.body.classList.toggle("with-lab", show);
    $("toggle").setAttribute("aria-expanded", String(show));
    $("toggle").textContent = show ? "Hide simulator" : "Simulator";
    if (show) nav(false);
  }
  function follow() {
    const id = decodeURIComponent(location.hash.slice(1));
    const dest = $(id);
    if (!dest) return;
    const section = dest.closest("section");
    for (const link of $("toc").querySelectorAll("a")) {
      const active = link.getAttribute("href") === "#"+id;
      link.classList.toggle("current", active);
      if (active) link.parentNode.open = true;
    }
    if (section && models.has(id) && current?.id !== id) select(id);
  }
  $("menu").onclick = () => nav(!document.body.classList.contains("open-nav"));
  $("toggle").onclick = () => showLab($("lab").hidden);
  $("start").onclick = () => { showLab(true); $("product").focus(); };
  $("close").onclick = () => {
    showLab(false);
    (opener || $("toggle")).focus({preventScroll:true});
  };
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") {
      if (document.body.classList.contains("open-nav")) nav(false);
      else if (!$("lab").hidden) $("close").click();
    }
  });
  const topics = [...document.querySelectorAll("article section")].map(section => {
    const title = section.querySelector("h1,h2,h3").textContent;
    const text = [...section.children].filter(x => !x.matches("section,button"))
      .map(x => x.textContent).join(" ").toLowerCase();
    return {id:section.id,title,text};
  });
  $("search").oninput = () => {
    const q = $("search").value.trim().toLowerCase();
    $("toc").hidden = Boolean(q);
    $("matches").replaceChildren();
    if (!q) return;
    const results = topics.filter(t => q.split(/\s+/).every(word => t.text.includes(word)));
    results.sort((a,b) => Number(b.title.toLowerCase().includes(q))-Number(a.title.toLowerCase().includes(q)));
    $("matches").textContent = `${results.length} matching sections`;
    for (const topic of results) {
      const link = document.createElement("a");
      link.href = "#"+topic.id;
      link.textContent = topic.title;
      $("matches").append(link);
    }
  };
  $("contents").onclick = e => {
    if (e.target.closest("a")) {
      nav(false);
      if (mobile()) showLab(false);
    }
  };
  window.addEventListener("hashchange", follow);
  window.addEventListener("scroll", () => {
    $("progress").style.width = `${100*scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)}%`;
  }, {passive:true});
  for (const link of document.querySelectorAll('article a[href^="http"]')) {
    link.target="_blank"; link.rel="noopener noreferrer";
  }
  for (const [key,[label]] of Object.entries(graphs)) field.graph.add(new Option(label,key));
  for (const [key,[label]] of Object.entries(works)) field.work.add(new Option(label,key));
  for (const domain of new Set(presets.map(p=>p.domain))) {
    const group = document.createElement("optgroup");
    group.label = domain;
    for (const p of presets.filter(p=>p.domain===domain)) group.append(new Option(p.title,p.id));
    $("product").append(group);
  }
  function describe() {
    $("sizeHint").textContent = works[field.work.value][1];
    $("routeHint").textContent = graphs[field.graph.value][1];
    $("timingHint").textContent = `· ${field.efficiency.value}% · ${field.delay.value} ns/hop`;
    $("trunk").hidden = field.trunk.disabled = field.graph.value !== "Split";
  }
  function select(id) {
    current = models.get(id);
    $("product").value = id;
    $("product").title = current.title;
    $("report").href = "#"+id;
    $("basis").textContent = `Preset rate · ${current.basis}.`;
    $("scope").textContent = current.scope;
    for (const key of ["graph","work","n","rate","trunk","km","delay","launch","efficiency","chunks","window"])
      field[key].value = current[key];
    let u=0;
    while (u<3 && current.bytes%1024**(u+1)===0) ++u;
    field.unit.value=units[u];
    field.amount.value=current.bytes/1024**u;
    describe();
    run(true);
    $("lab").scrollTop=0;
  }
  $("product").onchange = () => select($("product").value);
  $("reset").onclick = () => select(current.id);
  $("report").onclick = () => {
    if (mobile()) showLab(false);
    $(current.id).scrollIntoView();
  };
  document.querySelectorAll("[data-model]").forEach(button => {
    button.onclick = () => {
      opener = button;
      showLab(true);
      if (current.id !== button.dataset.model) select(button.dataset.model);
      $("lab").scrollTop=0;
      $(current.id).scrollIntoView();
      $("product").focus({preventScroll:true});
    };
  });
  function settings() {
    const p = {...current, work:field.work.value, graph:field.graph.value};
    for (const k of ["n","rate","km","delay","launch","efficiency","chunks","window"])
      p[k] = field[k].valueAsNumber;
    p.trunk = p.graph==="Split" ? field.trunk.valueAsNumber : p.rate;
    p.bytes = field.amount.valueAsNumber * 1024**units.indexOf(field.unit.value);
    return p;
  }
  function simulate(p, timed) {
    if (!engine) throw Error("WebAssembly is unavailable. Open the downloaded HTML in a browser with scripting enabled.");
    if (!Number.isSafeInteger(p.bytes) || p.bytes<1 || p.bytes>1e12)
      throw Error("Choose a whole number of bytes between 1 and 10¹².");
    if (p.work==="Reduce" && p.bytes<p.n) throw Error("Use at least one byte per rank for all-reduce.");
    if (p.window>p.chunks) throw Error("In-flight chunks cannot exceed chunks per message.");
    const rc=engine.simulate(+timed,Object.keys(graphs).indexOf(p.graph),Object.keys(works).indexOf(p.work),
      p.n,p.chunks,p.window,p.bytes,p.rate,p.trunk,p.delay,p.launch,p.km,p.efficiency);
    if (rc) throw Error(["","Check input ranges.","Event limit reached. Use fewer chunks or endpoints.",
      "Functional validation failed."][rc]);
    const stats=Object.fromEntries(metrics.map((k,i)=>[k,engine.metric(i)]));
    if (!timed) for (const k of ["elapsedNs","events","maxQueueNs","lowerBoundNs","busiestServiceNs","busiestLink"]) delete stats[k];
    const roundNs=timed ? Array.from({length:stats.rounds},(_,i)=>engine.duration(i)) : [];
    const {id,title,domain,basis,scope,...config}=p;
    const edited=Object.keys(config).filter(k=>config[k]!==models.get(id)[k]);
    return {edition:"2026-12-16",id,title,domain,presetRateBasis:basis,presetScope:scope,
      mode:timed?"timed":"functional",config,edited,stats,roundNs};
  }
  function hot(p,id) {
    if (p.graph==="Shared") return "Shared bus";
    if (p.graph==="Direct") return `${Math.floor(id/p.n)} → ${id%p.n}`;
    if (p.graph==="Switch" || p.graph==="Split") {
      if (id>=2*p.n) return id%2 ? "Trunk B → A" : "Trunk A → B";
      return `Rank ${Math.floor(id/2)} ${id%2?"RX":"TX"}`;
    }
    if (p.graph==="Ring") return `${id} → ${(id+1)%p.n}`;
    if (p.graph==="Tree") return `Tree node ${Math.floor(id/2)} ${id%2?"↓":"↑"}`;
    return `Router ${Math.floor(id/6)} · ${["X+","X−","Y+","Y−","Z+","Z−"][id%6]}`;
  }
  function compare() {
    $("compare").hidden=!pinned;
    if (!pinned) return;
    const p=pinned.config, now=last?.config;
    const t=pinned.stats.elapsedNs;
    let text=`${pinned.title} · ${works[p.work][0]}, ${p.n} endpoints, ${size(p.bytes)} · ${t?time(t):"functional"}.`;
    if (t && last?.stats.elapsedNs && ["work","n","bytes"].every(k=>now[k]===p[k])) {
      const delta=100*(last.stats.elapsedNs/t-1);
      text+=` Current time: ${delta>0?"+":""}${number(delta)}% vs. pinned.`;
    } else if (last && pinned!==last) text+=" Match workload, endpoints and size for a timed comparison.";
    $("compare").querySelector("p").textContent=text;
  }
  function render(run) {
    const s=run.stats, p=run.config;
    const rows=[
      ["Logical messages",number(s.messages)],["Total payload",size(s.payloadBytes)],
      ["Payload byte-hops",number(s.byteHops)],["Active resources",number(s.activeLinks)],
      ["Longest path",`${s.maxHops} hops`],["Barrier rounds",number(s.rounds)],
    ];
    if (s.elapsedNs) rows.unshift(
      ["Time lower bound",time(s.lowerBoundNs)],
      ["Aggregate payload",`${number(s.payloadBytes/s.elapsedNs)} GB/s`],
      ["Busiest resource",hot(p,s.busiestLink)],
      ["Busy / elapsed",`${number(100*s.busiestServiceNs/s.elapsedNs)}%`],
      ["Longest FIFO wait",time(s.maxQueueNs)],
      ["Chunk-hop events",number(s.events)]);
    $("headline").textContent=s.elapsedNs?time(s.elapsedNs):size(s.payloadBytes);
    $("jump").textContent=$("headline").textContent+" ↓";
    $("jump").hidden=false;
    const label=document.createElement("small");
    label.textContent=s.elapsedNs?"Simulated completion time":"Scheduled payload · untimed";
    $("headline").append(label);
    $("metrics").replaceChildren();
    for (const [name,value] of rows) {
      const dt=document.createElement("dt"), dd=document.createElement("dd");
      dt.textContent=name; dd.textContent=value;
      $("metrics").append(dt,dd);
    }
    $("results").hidden=false;
    $("status").className="";
    $("status").textContent=`${run.edited.length?"Custom":"Preset"} · functional checks passed · ${s.elapsedNs?"timed estimate":"untimed"}`;
  }
  function invalidate(message,error=false) {
    last=null;
    $("jump").hidden=true;
    $("results").hidden=true;
    $("status").className=error?"error":"";
    $("status").textContent=message;
    compare();
  }
  function run(timed) {
    try {
      last=simulate(settings(),timed);
      render(last);
      compare();
    } catch(e) { invalidate(e.message,true); }
  }
  form.oninput = e => {
    if (e.target===field.chunks && +field.window.value>+field.chunks.value && +field.chunks.value>0)
      field.window.value=field.chunks.value;
    describe();
    invalidate("Inputs changed. Run the model to refresh results.");
  };
  form.addEventListener("invalid", e => {
    if (e.target.closest("#advanced")) $("advanced").open=true;
  },true);
  form.onsubmit = e => {
    e.preventDefault();
    run(e.submitter?.value!=="functional");
    if (last) $("jump").click();
    else $("status").scrollIntoView({block:"nearest"});
  };
  $("jump").onclick = () => {
    const pane=$("lab");
    pane.scrollTop+=$("results").getBoundingClientRect().top-pane.getBoundingClientRect().top-86;
  };
  $("pin").onclick = () => { pinned=last; compare(); };
  $("clear").onclick = () => { pinned=null; compare(); };
  function download(name,data) {
    const a=document.createElement("a");
    a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}));
    a.download=name+".json";
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),10000);
  }
  $("save").onclick = () => download(last.id,{run:last,pinned});
  $("batch").onclick = async () => {
    $("batch").disabled=true;
    const runs=[];
    try {
      for (const p of presets) {
        runs.push(simulate(p,true));
        $("batchStatus").textContent=`${runs.length} / ${presets.length} presets complete`;
        if (runs.length%5===0) await new Promise(resolve=>setTimeout(resolve,0));
      }
      download("xpu-interconnect-presets",runs);
    } catch(e) { $("batchStatus").textContent=`${presets[runs.length]?.title || "Export"}: ${e.message}`; }
    finally { $("batch").disabled=false; }
  };
  try {
    const bytes=Uint8Array.from(atob($("binary").textContent),ch=>ch.charCodeAt(0));
    engine=new WebAssembly.Instance(new WebAssembly.Module(bytes)).exports;
  } catch(e) { console.error(e); }
  select(presets.find(p=>p.id.startsWith("nvidia--hgx"))?.id || presets[0].id);
  showLab(innerWidth>=1250);
  follow();
})();
