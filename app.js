(function () {
  "use strict";

  const CHAPTER_STOPS = [0.00, 0.30, 0.54, 0.77, 0.96];
  const WINDOWS = {
    t12: [0.09, 0.22],
    t23: [0.38, 0.49],
    t34: [0.62, 0.73],
    t45: [0.835, 0.925]
  };
  const REDUCED_MOTION = new URLSearchParams(window.location.search).get("reducedMotion") === "1";

  const CAPSULES = [
    {
      id: "cap-tirz",
      name: "Tirzepatide cGMP API & Lyophilized Vials",
      cas: "CAS 2023788-19-2",
      trialSku: "HZ04-API-01",
      moqSku: "HZ04-LYO-02",
      moqCtns: 5,
      tabs: [
        { label: "Batch AT002-25001", text: "99.9% HPLC purity (USP <621>), 4810.6 Da LC-MS (USP <736>), 0.04% single impurity, 0.08% total, oligomer ND (<0.04% LOD), 96.3% peptide content." },
        { label: "FDA Green List", text: "Manufactured at FEI 3027905876 (VAI Closed Feb 27, 2025; FDA IA 66-80 Green List Sep 5, 2025). Exempt from IA 66-80 DWPE upon compliant U.S. entry." },
        { label: "Thermal & Pack", text: "Bulk API stored at -25°C to -15°C in amber borosilicate or cryo canisters; sterile 3mL/10R lyophilized vials ship in validated VIP shippers." }
      ]
    },
    {
      id: "cap-sema",
      name: "Semaglutide cGMP API & Lyophilized Vials",
      cas: "CAS 910463-68-2",
      trialSku: "HZ04-API-03",
      moqSku: "HZ04-LYO-05",
      moqCtns: 5,
      tabs: [
        { label: "Release Specs", text: "USP <621> HPLC purity >=99.0%, bacterial endotoxins <10 EU/mg (USP <85>), TAMC/TYMC <10 cfu/g (USP <61>), E. coli absent per gram." },
        { label: "FDA Green List", text: "Covered under contract allocation from FEI 3027905876 with signed PDF VAI closure letter, IA 66-80 Green List notification, and batch COA." },
        { label: "Vial Coding", text: "USP Type I 5.0 clear borosilicate 3mL and 10R vials with gray bromobutyl 2-leg freeze-dry stoppers and blank emerald-teal anodized flip-off caps." }
      ]
    },
    {
      id: "cap-lira",
      name: "Liraglutide cGMP API & Lyophilized Vials",
      cas: "CAS 204656-20-2",
      trialSku: "HZ04-API-05",
      moqSku: "HZ04-LYO-07",
      moqCtns: 5,
      tabs: [
        { label: "Release Specs", text: "cGMP SPPS synthesis and dual-stage preparative RP-HPLC purification with residual acetonitrile <=410 ppm (GC USP <467>) and Karl Fischer water <=10.0%." },
        { label: "FDA Green List", text: "FEI 3027905876 GLP-1 API allocation coordinated through SASUPPLY Qingdao export desk with U.S. Agent Ambersight, LLC continuity." },
        { label: "Format Options", text: "Available in 10g to 500g bulk API cryo bottles or sterile lyophilized 3mL and 10R vials with brushed-silver blank flip-off seals." }
      ]
    },
    {
      id: "cap-bac",
      name: "30mL USP 0.9% Bacteriostatic Water & VIP Kits",
      cas: "USP <788> / 0.9% BA",
      trialSku: "HZ04-BAC-01",
      moqSku: "HZ04-KIT-01",
      moqCtns: 10,
      tabs: [
        { label: "Diluent Spec", text: "Sterile water for injection containing 0.9% (9 mg/mL) benzyl alcohol in 30R Type I clear borosilicate multi-dose vials with self-sealing bromobutyl stoppers." },
        { label: "Cold-Chain VIP", text: "High-density vacuum-insulated shippers with -25°C to -15°C or 2°C to 8°C phase-change gel packs and calibrated USB thermal loggers." },
        { label: "JZ-13 Dispatch", text: "Separately distributed from Qingdao JZ-13 hub with multi-factory container consolidation, AQL 2.5 pre-shipment inspection, and loading video." }
      ]
    }
  ];

  const SKUS = [
    { code: "HZ04-API-01", cat: "Bulk API", name: "Tirzepatide Bulk cGMP API 10g Amber Bottle (CAS 2023788-19-2)", pack: "10 bottles/ctn", units: 10, dim: "34x26x24", cbm: 0.021, gw: 4.8 },
    { code: "HZ04-API-02", cat: "Bulk API", name: "Tirzepatide Bulk cGMP API 100g Cryo Canister (Batch AT002 Spec)", pack: "4 canisters/ctn", units: 4, dim: "42x34x32", cbm: 0.046, gw: 9.2 },
    { code: "HZ04-API-03", cat: "Bulk API", name: "Semaglutide Bulk cGMP API 10g Amber Bottle (CAS 910463-68-2)", pack: "10 bottles/ctn", units: 10, dim: "34x26x24", cbm: 0.021, gw: 4.8 },
    { code: "HZ04-API-04", cat: "Bulk API", name: "Semaglutide Bulk cGMP API 100g Cryo Canister (FEI 3027905876)", pack: "4 canisters/ctn", units: 4, dim: "42x34x32", cbm: 0.046, gw: 9.2 },
    { code: "HZ04-API-05", cat: "Bulk API", name: "Liraglutide Bulk cGMP API 10g Amber Bottle (CAS 204656-20-2)", pack: "10 bottles/ctn", units: 10, dim: "34x26x24", cbm: 0.021, gw: 4.8 },
    { code: "HZ04-API-06", cat: "Bulk API", name: "Liraglutide Bulk cGMP API 250g Stainless Cryo Vessel", pack: "2 vessels/ctn", units: 2, dim: "44x36x34", cbm: 0.054, gw: 11.4 },

    { code: "HZ04-LYO-01", cat: "Lyophilized Vials", name: "Tirzepatide 5mg Sterile Lyophilized 3mL Vial (Sapphire Cap)", pack: "200 vials (20 trays)/ctn", units: 200, dim: "38x28x22", cbm: 0.023, gw: 5.4 },
    { code: "HZ04-LYO-02", cat: "Lyophilized Vials", name: "Tirzepatide 10mg Sterile Lyophilized 3mL Vial (Sapphire Cap)", pack: "200 vials (20 trays)/ctn", units: 200, dim: "38x28x22", cbm: 0.023, gw: 5.5 },
    { code: "HZ04-LYO-03", cat: "Lyophilized Vials", name: "Tirzepatide 15mg Sterile Lyophilized 3mL Vial (Sapphire Cap)", pack: "200 vials (20 trays)/ctn", units: 200, dim: "38x28x22", cbm: 0.023, gw: 5.5 },
    { code: "HZ04-LYO-04", cat: "Lyophilized Vials", name: "Tirzepatide 30mg Sterile Lyophilized 10R Vial (Champagne Cap)", pack: "160 vials (16 trays)/ctn", units: 160, dim: "42x32x24", cbm: 0.032, gw: 7.2 },
    { code: "HZ04-LYO-05", cat: "Lyophilized Vials", name: "Semaglutide 5mg Sterile Lyophilized 3mL Vial (Emerald Cap)", pack: "200 vials (20 trays)/ctn", units: 200, dim: "38x28x22", cbm: 0.023, gw: 5.4 },
    { code: "HZ04-LYO-06", cat: "Lyophilized Vials", name: "Semaglutide 10mg Sterile Lyophilized 3mL Vial (Emerald Cap)", pack: "200 vials (20 trays)/ctn", units: 200, dim: "38x28x22", cbm: 0.023, gw: 5.5 },
    { code: "HZ04-LYO-07", cat: "Lyophilized Vials", name: "Liraglutide 10mg Sterile Lyophilized 3mL Vial (Silver Cap)", pack: "200 vials (20 trays)/ctn", units: 200, dim: "38x28x22", cbm: 0.023, gw: 5.5 },
    { code: "HZ04-LYO-08", cat: "Lyophilized Vials", name: "Liraglutide 30mg Sterile Lyophilized 10R Vial (Silver Cap)", pack: "160 vials (16 trays)/ctn", units: 160, dim: "42x32x24", cbm: 0.032, gw: 7.2 },

    { code: "HZ04-BAC-01", cat: "BAC Water", name: "30mL USP 0.9% Bacteriostatic Water (30R Clear Type I Vial)", pack: "100 vials/ctn", units: 100, dim: "40x32x24", cbm: 0.031, gw: 7.6 },
    { code: "HZ04-BAC-02", cat: "BAC Water", name: "30mL USP 0.9% Bacteriostatic Water (25-Vial Inner Shrink)", pack: "150 vials/ctn", units: 150, dim: "46x34x26", cbm: 0.041, gw: 11.2 },
    { code: "HZ04-BAC-03", cat: "BAC Water", name: "10mL USP 0.9% Bacteriostatic Water (10R Clear Type I Vial)", pack: "240 vials/ctn", units: 240, dim: "38x30x22", cbm: 0.025, gw: 6.4 },
    { code: "HZ04-BAC-04", cat: "BAC Water", name: "30mL Sterile Water for Injection (Preservative-Free Type I)", pack: "100 vials/ctn", units: 100, dim: "40x32x24", cbm: 0.031, gw: 7.6 },
    { code: "HZ04-BAC-05", cat: "BAC Water", name: "30mL BAC Water Export Pallet Pack (5-Ply Kraft Double Wall)", pack: "200 vials/ctn", units: 200, dim: "50x38x28", cbm: 0.053, gw: 14.8 },

    { code: "HZ04-KIT-01", cat: "Cold-Chain Kits", name: "VIP -25°C to -15°C 12L Validated Shipper (96h Hold + Gel Bricks)", pack: "4 shippers/ctn", units: 4, dim: "58x44x42", cbm: 0.107, gw: 13.6 },
    { code: "HZ04-KIT-02", cat: "Cold-Chain Kits", name: "VIP 2°C to 8°C 18L Validated Shipper (120h Hold + PCM Packs)", pack: "2 shippers/ctn", units: 2, dim: "60x46x48", cbm: 0.132, gw: 16.4 },
    { code: "HZ04-KIT-03", cat: "Cold-Chain Kits", name: "Single-Use USB PDF Cold-Chain Thermal Data Logger (NIST Cal.)", pack: "100 loggers/ctn", units: 100, dim: "36x28x20", cbm: 0.020, gw: 4.2 },
    { code: "HZ04-KIT-04", cat: "Cold-Chain Kits", name: "10-Vial EVA Protective Foam Tray + White Rigid Presentation Box", pack: "120 boxes/ctn", units: 120, dim: "48x36x34", cbm: 0.059, gw: 9.8 },
    { code: "HZ04-KIT-05", cat: "Cold-Chain Kits", name: "20mm & 13mm Blank Anodized Flip-Off Cap Color Swatch Kit (4 Colors)", pack: "40 swatch sets/ctn", units: 40, dim: "34x26x22", cbm: 0.019, gw: 3.6 }
  ];

  const PRESETS = {
    trial: {
      "HZ04-API-01": 1,
      "HZ04-LYO-02": 3,
      "HZ04-LYO-05": 2,
      "HZ04-BAC-01": 4,
      "HZ04-KIT-01": 2,
      "HZ04-KIT-03": 1
    },
    "20gp": {
      "HZ04-API-02": 15,
      "HZ04-API-04": 10,
      "HZ04-LYO-02": 120,
      "HZ04-LYO-04": 80,
      "HZ04-LYO-05": 100,
      "HZ04-LYO-07": 60,
      "HZ04-BAC-02": 160,
      "HZ04-KIT-01": 65,
      "HZ04-KIT-04": 80
    },
    "40hq": {
      "HZ04-API-02": 30,
      "HZ04-API-04": 25,
      "HZ04-API-06": 15,
      "HZ04-LYO-01": 140,
      "HZ04-LYO-02": 220,
      "HZ04-LYO-04": 150,
      "HZ04-LYO-05": 180,
      "HZ04-LYO-07": 120,
      "HZ04-BAC-05": 280,
      "HZ04-KIT-01": 130,
      "HZ04-KIT-02": 90,
      "HZ04-KIT-04": 140
    }
  };

  const bom = {};
  let activeFilter = "all";
  let searchQuery = "";

  // DOM REFS
  const track = document.getElementById("scroll-track");
  const scenes = Array.from(document.querySelectorAll(".scene"));
  const frames = Array.from(document.querySelectorAll(".scene-frame"));
  const beats = Array.from(document.querySelectorAll(".beat"));
  const dots = Array.from(document.querySelectorAll(".cdot"));
  const msegs = Array.from(document.querySelectorAll(".mseg"));
  const coverTitle = document.getElementById("cover-title");
  const s1Mid = document.querySelector('[data-layer="s1-mid"]');
  const s1Near = document.querySelector('[data-layer="s1-near"]');
  const t12El = document.getElementById("trans-12");
  const t23El = document.getElementById("trans-23");
  const t34El = document.getElementById("trans-34");
  const t45El = document.getElementById("trans-45");
  const doorLeft = document.getElementById("door-left");
  const doorRight = document.getElementById("door-right");

  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const seg = (p, a, b) => clamp01((p - a) / (b - a));
  const easeTheatrical = (t) => 0.60 * (0.5 - 0.5 * Math.cos(Math.PI * t)) + 0.40 * t;
  const isFinePointer = window.matchMedia && window.matchMedia("(pointer: fine)").matches;
  const isMobilePortrait = () => window.matchMedia("(max-width: 768px) and (orientation: portrait)").matches;

  // STAGED PRELOADING & ANALYTICS ISOLATION
  const loadedPictures = new WeakSet();
  let analyticsTriggered = false;

  function hydratePicture(pic) {
    if (!pic || loadedPictures.has(pic)) return Promise.resolve();
    loadedPictures.add(pic);
    const sources = pic.querySelectorAll("source[data-srcset]");
    sources.forEach((s) => {
      s.setAttribute("srcset", s.getAttribute("data-srcset"));
      s.removeAttribute("data-srcset");
    });
    const img = pic.querySelector("img[data-src]");
    if (!img) return Promise.resolve();
    const srcVal = img.getAttribute("data-src") || "";
    img.setAttribute("src", srcVal);
    img.removeAttribute("data-src");
    if (img.complete || srcVal.startsWith("data:")) return Promise.resolve();
    return new Promise((resolve) => {
      img.addEventListener("load", resolve, { once: true });
      img.addEventListener("error", resolve, { once: true });
      setTimeout(resolve, 260);
    });
  }

  function warmGroup(groupIdx) {
    const pics = Array.from(document.querySelectorAll(`picture[data-group="${groupIdx}"]`));
    return Promise.all(pics.map(hydratePicture));
  }

  function triggerDeferredAnalytics() {
    if (analyticsTriggered) return;
    analyticsTriggered = true;
    window.__sasupplyAnalyticsReady = true;
  }

  function startStagedPreload() {
    const s1Imgs = Array.from(document.querySelectorAll("#scene-1 img"));
    const s1Done = Promise.all(
      s1Imgs.map((img) => (img.complete ? Promise.resolve() : new Promise((r) => { img.addEventListener("load", r, { once: true }); img.addEventListener("error", r, { once: true }); })))
    );
    s1Done.then(async () => {
      await hydratePicture(document.querySelector('[data-prop="t12"]'));
      await warmGroup(0);
      triggerDeferredAnalytics();
      await warmGroup(1);
      await warmGroup(2);
      await warmGroup(3);
    });
    setTimeout(triggerDeferredAnalytics, 4500);
  }

  // MICRO-PARALLAX & DUAL-SYNCED PROGRESS STATE (WORKS IN STANDALONE & CANVAS IFRAME)
  let targetPX = 0;
  let targetPY = 0;
  let currPX = 0;
  let currPY = 0;
  let currentP = 0;
  let lastNativeScrollY = 0;
  let activeStop = 0;
  let isAnimatingChapter = false;
  let cooldownUntil = 0;
  let rafId = 0;
  let touchSnapTimer = 0;

  function anyDialogOpen() {
    return Array.from(document.querySelectorAll("dialog")).some((d) => d.open);
  }

  function getNativeScrollProgress() {
    const scrollEl = document.scrollingElement || document.documentElement;
    const maxScroll = Math.max(1, (track ? track.offsetHeight : scrollEl.scrollHeight) - window.innerHeight);
    const sy = window.scrollY || scrollEl.scrollTop || 0;
    return clamp01(sy / maxScroll);
  }

  function getProgress() {
    return currentP;
  }

  function setScrollProgress(p) {
    currentP = clamp01(p);
    try {
      const scrollEl = document.scrollingElement || document.documentElement;
      const maxScroll = Math.max(1, (track ? track.offsetHeight : scrollEl.scrollHeight) - window.innerHeight);
      const targetY = Math.round(currentP * maxScroll);
      lastNativeScrollY = targetY;
      window.scrollTo(0, targetY);
    } catch (_) {}
  }

  function nearestStopIndex(p) {
    let best = 0;
    let dist = Infinity;
    CHAPTER_STOPS.forEach((s, i) => {
      const d = Math.abs(p - s);
      if (d < dist) {
        dist = d;
        best = i;
      }
    });
    return best;
  }

  function isAtRestStop(p) {
    return CHAPTER_STOPS.some((s) => Math.abs(p - s) < 0.004);
  }

  function renderStage(p) {
    const nearStop = nearestStopIndex(p);
    activeStop = nearStop;

    dots.forEach((d, i) => d.classList.toggle("is-active", i === nearStop));
    msegs.forEach((m, i) => m.classList.toggle("is-active", i <= nearStop));

    // Warm upcoming group on manual scroll
    if (p > 0.04) hydratePicture(document.querySelector('[data-prop="t12"]'));
    if (p > 0.08) warmGroup(0);
    if (p > 0.30) warmGroup(1);
    if (p > 0.54) warmGroup(2);
    if (p > 0.76) warmGroup(3);

    const w12 = seg(p, WINDOWS.t12[0], WINDOWS.t12[1]);
    const w23 = seg(p, WINDOWS.t23[0], WINDOWS.t23[1]);
    const w34 = seg(p, WINDOWS.t34[0], WINDOWS.t34[1]);
    const w45 = seg(p, WINDOWS.t45[0], WINDOWS.t45[1]);

    // Determine scene visibility & clip paths locked to transition prop midlines
    const s1Vis = p < WINDOWS.t12[1];
    const s2Vis = p > WINDOWS.t12[0] && p < WINDOWS.t23[1];
    const s3Vis = p > WINDOWS.t23[0] && p < WINDOWS.t34[1];
    const s4Vis = p > WINDOWS.t34[0] && p < WINDOWS.t45[1];
    const s5Vis = p > WINDOWS.t45[0];

    scenes[0].style.visibility = s1Vis ? "visible" : "hidden";
    scenes[0].style.pointerEvents = nearStop === 0 ? "auto" : "none";

    // Scene 2 revealed left-to-right behind T12 solid vertical spine
    scenes[1].style.visibility = s2Vis ? "visible" : "hidden";
    scenes[1].style.pointerEvents = nearStop === 1 ? "auto" : "none";
    if (p < WINDOWS.t12[1]) {
      const revealPct = (w12 * 100).toFixed(2);
      scenes[1].style.clipPath = `inset(0 ${(100 - w12 * 100).toFixed(2)}% 0 0)`;
    } else {
      scenes[1].style.clipPath = "none";
    }

    // Scene 3 revealed via T23 circular rotary iris
    scenes[2].style.visibility = s3Vis ? "visible" : "hidden";
    scenes[2].style.pointerEvents = nearStop === 2 ? "auto" : "none";
    if (p < WINDOWS.t23[1]) {
      const rad = w23 < 0.38 ? 0 : clamp01((w23 - 0.38) / 0.62) * 115;
      scenes[2].style.clipPath = `circle(${rad.toFixed(2)}% at 50% 50%)`;
    } else {
      scenes[2].style.clipPath = "none";
    }

    // Scene 4 revealed right-to-left behind T34 RP-HPLC column spine
    scenes[3].style.visibility = s4Vis ? "visible" : "hidden";
    scenes[3].style.pointerEvents = nearStop === 3 ? "auto" : "none";
    if (p < WINDOWS.t34[1]) {
      scenes[3].style.clipPath = `inset(0 0 0 ${(100 - w34 * 100).toFixed(2)}%)`;
    } else {
      scenes[3].style.clipPath = "none";
    }

    // Scene 5 revealed behind parting ISO5 stainless double doors
    scenes[4].style.visibility = s5Vis ? "visible" : "hidden";
    scenes[4].style.pointerEvents = nearStop === 4 ? "auto" : "none";
    if (p < WINDOWS.t45[1]) {
      const openPhase = w45 < 0.62 ? 0 : clamp01((w45 - 0.62) / 0.38);
      const insetX = ((1 - openPhase) * 50).toFixed(2);
      scenes[4].style.clipPath = `inset(0 ${insetX}% 0 ${insetX}%)`;
    } else {
      scenes[4].style.clipPath = "none";
    }

    // TRANSITION PROP MOTION PHYSICS
    // T12: Horizontal solid lyophilizer spine sweep left -> right
    if (w12 > 0 && w12 < 1) {
      t12El.style.visibility = "visible";
      const tx = (-72 + w12 * 144).toFixed(2);
      t12El.style.transform = `translate3d(${tx}%, 0, 0)`;
    } else {
      t12El.style.visibility = "hidden";
      t12El.style.transform = "translate3d(-120%, 0, 0)";
    }

    // T23: Circular flip-off seal rotary iris (solid hold 26% in middle)
    if (w23 > 0 && w23 < 1) {
      t23El.style.visibility = "visible";
      let sc = 1;
      let op = 1;
      if (w23 < 0.36) {
        const k = w23 / 0.36;
        sc = 0.28 + k * 1.12;
        op = clamp01(k * 2.2);
      } else if (w23 <= 0.64) {
        sc = 1.40;
        op = 1;
      } else {
        const k = (w23 - 0.64) / 0.36;
        sc = 1.40 + k * 1.35;
        op = clamp01(1 - k * 1.25);
      }
      const rot = (-24 + w23 * 135).toFixed(2);
      t23El.style.opacity = op.toFixed(3);
      t23El.style.transform = `scale(${sc.toFixed(4)}) rotate(${rot}deg)`;
    } else {
      t23El.style.visibility = "hidden";
      t23El.style.opacity = "0";
      t23El.style.transform = "scale(0.28)";
    }

    // T34: Horizontal RP-HPLC chromatography column sweep right -> left
    if (w34 > 0 && w34 < 1) {
      t34El.style.visibility = "visible";
      const tx = (72 - w34 * 144).toFixed(2);
      t34El.style.transform = `translate3d(${tx}%, 0, 0)`;
    } else {
      t34El.style.visibility = "hidden";
      t34El.style.transform = "translate3d(120%, 0, 0)";
    }

    // T45: ISO Class 5 stainless airtight double doors (close -> 26% solid hold -> symmetrical part)
    if (w45 > 0 && w45 < 1) {
      t45El.style.visibility = "visible";
      let offsetPct = 0;
      if (w45 < 0.36) {
        offsetPct = (1 - w45 / 0.36) * 100;
      } else if (w45 <= 0.62) {
        offsetPct = 0;
      } else {
        offsetPct = ((w45 - 0.62) / 0.38) * 102;
      }
      doorLeft.style.transform = `translate3d(${(-offsetPct).toFixed(2)}%, 0, 0)`;
      doorRight.style.transform = `translate3d(${offsetPct.toFixed(2)}%, 0, 0)`;
    } else {
      t45El.style.visibility = "hidden";
      doorLeft.style.transform = "translate3d(-105%, 0, 0)";
      doorRight.style.transform = "translate3d(105%, 0, 0)";
    }

    // BEAT OPACITY (opacity: 1 at rest stops, fades cleanly during transitions)
    const beatOpacity = [
      p < 0.08 ? 1 : clamp01(1 - (p - 0.08) / 0.04),
      p > 0.23 && p < 0.37 ? 1 : p >= 0.20 && p <= 0.23 ? (p - 0.20) / 0.03 : p >= 0.37 && p <= 0.40 ? 1 - (p - 0.37) / 0.03 : 0,
      p > 0.50 && p < 0.61 ? 1 : p >= 0.47 && p <= 0.50 ? (p - 0.47) / 0.03 : p >= 0.61 && p <= 0.64 ? 1 - (p - 0.61) / 0.03 : 0,
      p > 0.74 && p < 0.83 ? 1 : p >= 0.71 && p <= 0.74 ? (p - 0.71) / 0.03 : p >= 0.83 && p <= 0.855 ? 1 - (p - 0.83) / 0.025 : 0,
      p > 0.93 ? 1 : p >= 0.90 && p <= 0.93 ? (p - 0.90) / 0.03 : 0
    ];
    beats.forEach((b, i) => {
      b.style.opacity = beatOpacity[i].toFixed(3);
    });

    // ZERO-BLUR RESTING MATRIX(1, 0, 0, 1, 0, 0) & SUBTLE ACTIVE-SCROLL SCALE (<= 1.024)
    const atRest = isAtRestStop(p);
    const pointerIdle = Math.abs(currPX) < 0.002 && Math.abs(currPY) < 0.002;
    const vwRatio = window.innerWidth / Math.max(1, window.innerHeight);
    const maxScrollScale = vwRatio >= 1.48 ? 1.024 : 1.018;

    frames.forEach((fr, idx) => {
      if (atRest) {
        fr.style.transform = "matrix(1, 0, 0, 1, 0, 0)";
      } else {
        const localDist = Math.abs(p - CHAPTER_STOPS[idx]);
        const sc = 1 + Math.min(1, localDist * 4) * (maxScrollScale - 1);
        fr.style.transform = `scale(${sc.toFixed(4)})`;
      }
    });

    // ULTRA-SUBTLE MOUSE MICRO-PARALLAX (DESKTOP FINE-POINTER ONLY; z-scene LOCKED 0px!)
    if (!isFinePointer || isMobilePortrait() || anyDialogOpen() || (atRest && pointerIdle)) {
      if (coverTitle) coverTitle.style.transform = "matrix(1, 0, 0, 1, 0, 0)";
      if (s1Mid) s1Mid.style.transform = "matrix(1, 0, 0, 1, 0, 0)";
      if (s1Near) s1Near.style.transform = "matrix(1, 0, 0, 1, 0, 0)";
    } else {
      const txTitle = (currPX * 1.8).toFixed(2);
      const tyTitle = (currPY * 0.8).toFixed(2);
      const txMid = (currPX * 2.5).toFixed(2);
      const tyMid = (currPY * 1.0).toFixed(2);
      const txNear = (currPX * 5.0).toFixed(2);
      const tyNear = (currPY * 2.0).toFixed(2);
      if (coverTitle) coverTitle.style.transform = `translate3d(${txTitle}px, ${tyTitle}px, 0)`;
      if (s1Mid) s1Mid.style.transform = `translate3d(${txMid}px, ${tyMid}px, 0)`;
      if (s1Near) s1Near.style.transform = `translate3d(${txNear}px, ${tyNear}px, 0)`;
    }
  }

  function tick() {
    currPX += (targetPX - currPX) * 0.06;
    currPY += (targetPY - currPY) * 0.06;
    if (Math.abs(currPX) < 0.001 && targetPX === 0) currPX = 0;
    if (Math.abs(currPY) < 0.001 && targetPY === 0) currPY = 0;
    renderStage(getProgress());
    if (Math.abs(targetPX - currPX) > 0.001 || Math.abs(targetPY - currPY) > 0.001) {
      rafId = requestAnimationFrame(tick);
    } else {
      rafId = 0;
    }
  }

  function scheduleRender() {
    if (!rafId) rafId = requestAnimationFrame(tick);
  }

  // SMOOTH THEATRICAL CHAPTER GLIDE (~1550ms) WITH <=280ms NON-BLOCKING PROP WAIT
  async function glideToStop(targetIdx) {
    const idx = Math.max(0, Math.min(CHAPTER_STOPS.length - 1, targetIdx));
    const startP = currentP;
    const endP = CHAPTER_STOPS[idx];
    if (Math.abs(endP - startP) < 0.003) {
      setScrollProgress(endP);
      renderStage(endP);
      return;
    }
    if (isAnimatingChapter) return;
    isAnimatingChapter = true;

    try {
      const propMap = ["t12", "t23", "t34", "t45l"];
      const activePropKey = propMap[Math.min(activeStop, idx)];
      const propPic = document.querySelector(`[data-prop="${activePropKey}"]`);
      if (idx > 0) warmGroup(idx - 1);
      if (idx === 4) hydratePicture(document.querySelector('[data-prop="t45r"]'));

      if (propPic) {
        await Promise.race([hydratePicture(propPic), new Promise((r) => setTimeout(r, 280))]);
      }

      if (REDUCED_MOTION) {
        setScrollProgress(endP);
        renderStage(endP);
        return;
      }

      const duration = 1550;
      const t0 = performance.now();
      await new Promise((resolve) => {
        function step(now) {
          const raw = clamp01((now - t0) / duration);
          const eased = easeTheatrical(raw);
          const curP = startP + (endP - startP) * eased;
          setScrollProgress(curP);
          renderStage(curP);
          if (raw < 1) {
            requestAnimationFrame(step);
          } else {
            setScrollProgress(endP);
            renderStage(endP);
            resolve();
          }
        }
        requestAnimationFrame(step);
      });
    } finally {
      isAnimatingChapter = false;
      cooldownUntil = performance.now() + 260;
    }
  }

  // PC AUTO-GLIDE (WHEEL / TRACKPAD / KEYS / DOTS)
  window.addEventListener(
    "wheel",
    (e) => {
      if (anyDialogOpen()) return;
      if (isMobilePortrait()) return;
      e.preventDefault();
      const now = performance.now();
      if (isAnimatingChapter || now < cooldownUntil) return;
      if (Math.abs(e.deltaY) < 2) return;
      const dir = e.deltaY > 0 ? 1 : -1;
      const nextIdx = Math.max(0, Math.min(CHAPTER_STOPS.length - 1, activeStop + dir));
      if (nextIdx !== activeStop) glideToStop(nextIdx);
    },
    { passive: false }
  );

  window.addEventListener("keydown", (e) => {
    if (anyDialogOpen()) return;
    if (e.key === "ArrowDown" || e.key === "PageDown" || e.key === " ") {
      e.preventDefault();
      glideToStop(activeStop + 1);
    } else if (e.key === "ArrowUp" || e.key === "PageUp") {
      e.preventDefault();
      glideToStop(activeStop - 1);
    }
  });

  // MOBILE 140ms SMART MAGNETIC SNAP & NATIVE SCROLLBAR SYNC
  window.addEventListener(
    "scroll",
    () => {
      if (isAnimatingChapter || anyDialogOpen()) return;
      const sy = window.scrollY || (document.scrollingElement ? document.scrollingElement.scrollTop : 0);
      if (Math.abs(sy - lastNativeScrollY) < 2) return;
      lastNativeScrollY = sy;
      currentP = getNativeScrollProgress();
      renderStage(currentP);
      if (isMobilePortrait()) {
        clearTimeout(touchSnapTimer);
        touchSnapTimer = setTimeout(() => {
          if (!isAnimatingChapter && !anyDialogOpen()) {
            const targetIdx = nearestStopIndex(currentP);
            if (Math.abs(currentP - CHAPTER_STOPS[targetIdx]) > 0.01) {
              glideToStop(targetIdx);
            }
          }
        }, 140);
      }
    },
    { passive: true }
  );

  // TOUCH SWIPE FALLBACK FOR EMBEDDED VIEWPORTS
  let touchStartY = 0;
  window.addEventListener("touchstart", (e) => {
    if (anyDialogOpen() || !e.touches.length) return;
    touchStartY = e.touches[0].clientY;
  }, { passive: true });

  window.addEventListener("touchend", (e) => {
    if (anyDialogOpen() || !e.changedTouches.length) return;
    const dy = touchStartY - e.changedTouches[0].clientY;
    const scrollEl = document.scrollingElement || document.documentElement;
    if (Math.abs(dy) > 42 && scrollEl.scrollHeight <= window.innerHeight + 10) {
      glideToStop(activeStop + (dy > 0 ? 1 : -1));
    }
  }, { passive: true });

  const nextChapterBtn = document.getElementById("btn-next-chapter");
  if (nextChapterBtn) {
    nextChapterBtn.addEventListener("click", () => glideToStop(1));
  }

  // MOUSE MICRO-PARALLAX LISTENERS (DESKTOP FINE-POINTER ONLY)
  if (isFinePointer) {
    window.addEventListener(
      "mousemove",
      (e) => {
        if (anyDialogOpen() || isMobilePortrait()) return;
        targetPX = ((e.clientX / Math.max(1, window.innerWidth)) - 0.5) * 2;
        targetPY = ((e.clientY / Math.max(1, window.innerHeight)) - 0.5) * 2;
        scheduleRender();
      },
      { passive: true }
    );
    document.addEventListener("mouseleave", () => {
      targetPX = 0;
      targetPY = 0;
      scheduleRender();
    });
  }

  dots.forEach((d) => {
    d.addEventListener("click", () => glideToStop(Number(d.dataset.stop)));
  });

  document.getElementById("btn-scroll-top").addEventListener("click", () => glideToStop(0));

  // DIALOG LOCKING & OPEN/CLOSE
  function lockPage(lock) {
    document.documentElement.classList.toggle("dialog-locked", lock);
    document.body.classList.toggle("dialog-locked", lock);
    if (lock) {
      targetPX = 0;
      targetPY = 0;
      currPX = 0;
      currPY = 0;
      renderStage(getProgress());
    }
  }

  document.querySelectorAll("[data-open-dialog]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const dlg = document.getElementById(btn.dataset.openDialog);
      if (dlg && !dlg.open) {
        lockPage(true);
        dlg.showModal();
      }
    });
  });

  document.querySelectorAll("dialog.workbench-dialog").forEach((dlg) => {
    dlg.addEventListener("close", () => {
      if (!anyDialogOpen()) lockPage(false);
    });
    dlg.addEventListener("click", (e) => {
      if (e.target === dlg) dlg.close();
    });
    const closeBtn = dlg.querySelector("[data-close-dialog]");
    if (closeBtn) closeBtn.addEventListener("click", () => dlg.close());
  });

  // RENDER 2x2 CAPSULES
  function renderCapsules() {
    const host = document.getElementById("capsule-grid");
    host.innerHTML = "";
    CAPSULES.forEach((cap) => {
      const card = document.createElement("article");
      card.className = "capsule-card";
      card.innerHTML = `
        <div class="capsule-top">
          <h3>${cap.name}</h3>
          <span class="cas-tag">${cap.cas}</span>
        </div>
        <div class="tab-row" role="tablist">
          ${cap.tabs.map((t, i) => `<button type="button" class="spec-tab${i === 0 ? " is-active" : ""}" data-tab="${i}">${t.label}</button>`).join("")}
        </div>
        <div class="tab-body">${cap.tabs[0].text}</div>
        <div class="cap-actions">
          <button type="button" class="cap-btn" data-add-sku="${cap.trialSku}" data-add-qty="1">+1 Trial Carton</button>
          <button type="button" class="cap-btn cap-btn-solid" data-add-sku="${cap.moqSku}" data-add-qty="${cap.moqCtns}">+MOQ (${cap.moqCtns} ctns)</button>
        </div>
      `;
      const tabs = card.querySelectorAll(".spec-tab");
      const body = card.querySelector(".tab-body");
      tabs.forEach((tb) => {
        tb.addEventListener("click", () => {
          tabs.forEach((x) => x.classList.remove("is-active"));
          tb.classList.add("is-active");
          body.textContent = cap.tabs[Number(tb.dataset.tab)].text;
        });
      });
      card.querySelectorAll("[data-add-sku]").forEach((b) => {
        b.addEventListener("click", () => {
          adjustBom(b.dataset.addSku, Number(b.dataset.addQty));
        });
      });
      host.appendChild(card);
    });
  }

  // RENDER 24-SKU TABLE + MOBILE CARDS
  function renderSkus() {
    const tbody = document.getElementById("sku-tbody");
    const mcards = document.getElementById("sku-mobile-cards");
    const q = searchQuery.trim().toLowerCase();
    const list = SKUS.filter((s) => {
      const catOk = activeFilter === "all" || s.cat === activeFilter;
      const textOk = !q || `${s.code} ${s.name} ${s.cat} ${s.pack}`.toLowerCase().includes(q);
      return catOk && textOk;
    });

    tbody.innerHTML = list
      .map((s) => {
        const qty = bom[s.code] || 0;
        return `
          <tr>
            <td class="sku-code">${s.code}</td>
            <td>${s.name}</td>
            <td>${s.pack}</td>
            <td>${s.dim}</td>
            <td>${s.cbm.toFixed(3)}</td>
            <td>${s.gw.toFixed(1)}</td>
            <td>
              <div class="qty-ctrl">
                <button type="button" class="qty-btn" data-sku="${s.code}" data-delta="-1" aria-label="Decrease ${s.code}">-</button>
                <span class="qty-val">${qty}</span>
                <button type="button" class="qty-btn" data-sku="${s.code}" data-delta="1" aria-label="Increase ${s.code}">+</button>
              </div>
            </td>
          </tr>
        `;
      })
      .join("");

    mcards.innerHTML = list
      .map((s) => {
        const qty = bom[s.code] || 0;
        return `
          <div class="sku-mcard">
            <div class="sku-mcard-top">
              <span class="sku-code">${s.code}</span>
              <div class="qty-ctrl">
                <button type="button" class="qty-btn" data-sku="${s.code}" data-delta="-1">-</button>
                <span class="qty-val">${qty}</span>
                <button type="button" class="qty-btn" data-sku="${s.code}" data-delta="1">+</button>
              </div>
            </div>
            <strong>${s.name}</strong>
            <span>${s.pack} · ${s.dim} cm · ${s.cbm.toFixed(3)} CBM · ${s.gw.toFixed(1)} kg</span>
          </div>
        `;
      })
      .join("");

    document.querySelectorAll(".qty-btn[data-sku]").forEach((btn) => {
      btn.addEventListener("click", () => adjustBom(btn.dataset.sku, Number(btn.dataset.delta)));
    });
  }

  function adjustBom(code, delta) {
    const next = Math.max(0, (bom[code] || 0) + delta);
    if (next === 0) delete bom[code];
    else bom[code] = next;
    renderSkus();
    renderBom();
  }

  function renderBom() {
    let totalCtns = 0;
    let totalUnits = 0;
    let totalCbm = 0;
    let totalGw = 0;
    const rows = [];

    SKUS.forEach((s) => {
      const qty = bom[s.code] || 0;
      if (qty > 0) {
        totalCtns += qty;
        totalUnits += qty * s.units;
        totalCbm += qty * s.cbm;
        totalGw += qty * s.gw;
        rows.push({ sku: s, qty });
      }
    });

    const pallets = totalCbm > 0 ? Math.max(1, Math.ceil(totalCbm / 1.45)) : 0;
    const targetCap = totalCbm > 28 ? 68.0 : 28.0;
    const targetName = totalCbm > 28 ? "40HQ 68.0 CBM Reference" : "20GP 28.0 CBM Reference";
    const fillPct = Math.min(100, (totalCbm / targetCap) * 100);

    document.querySelectorAll("[data-bom-count]").forEach((el) => {
      el.textContent = String(totalCtns);
    });
    document.getElementById("kpi-ctns").textContent = String(totalCtns);
    document.getElementById("kpi-units").textContent = totalUnits.toLocaleString("en-US");
    document.getElementById("kpi-cbm").textContent = totalCbm.toFixed(3);
    document.getElementById("kpi-gw").textContent = `${totalGw.toFixed(1)} kg`;
    document.getElementById("kpi-pallets").textContent = String(pallets);
    document.getElementById("fill-target-label").textContent = `Container Utilization (${targetName})`;
    document.getElementById("fill-pct").textContent = `${fillPct.toFixed(1)}%`;
    document.getElementById("fill-bar").style.width = `${fillPct.toFixed(1)}%`;

    const itemsHost = document.getElementById("bom-items");
    if (rows.length === 0) {
      itemsHost.innerHTML = `<div class="bom-row"><span>No cartons selected yet. Choose a preset above or add SKUs from the 24-SKU matrix.</span></div>`;
    } else {
      itemsHost.innerHTML = rows
        .map(
          ({ sku, qty }) => `
          <div class="bom-row">
            <div>
              <strong class="sku-code">${sku.code}</strong>
              <div>${sku.name}</div>
            </div>
            <div class="qty-ctrl">
              <button type="button" class="qty-btn" data-bom-sku="${sku.code}" data-delta="-1">-</button>
              <span class="qty-val">${qty}</span>
              <button type="button" class="qty-btn" data-bom-sku="${sku.code}" data-delta="1">+</button>
            </div>
          </div>
        `
        )
        .join("");
      itemsHost.querySelectorAll("[data-bom-sku]").forEach((b) => {
        b.addEventListener("click", () => adjustBom(b.dataset.bomSku, Number(b.dataset.delta)));
      });
    }

    // ZERO-ASTERISK PURE-ENGLISH RFQ
    const lines = [
      "SASUPPLY HZ-04 B2B EXPORT RFQ (FEI 3027905876 ALLOCATION)",
      "Portal: https://peptides.sasupply.cn/",
      "Recipient: Wade Zuo, Sales Director (wade@sasupply.cn / +86 15376737107)",
      "Dispatch Hub: Qingdao Jiaozhou JZ-13 Consolidation Warehouse",
      "Payment Terms: 30/40/30 Milestone Inspection Settlement",
      ""
    ];
    if (rows.length === 0) {
      lines.push("Requested Dossier: Signed FDA VAI Closure Letter (Feb 27, 2025), FDA IA 66-80 Green List Letter (Sep 5, 2025), and Batch AT002-25001 COA.");
    } else {
      lines.push("Selected Carton Schedule:");
      rows.forEach(({ sku, qty }, i) => {
        lines.push(`${i + 1}. ${sku.code} | ${sku.name} | Qty: ${qty} ctns (${(qty * sku.units).toLocaleString("en-US")} units) | ${(qty * sku.cbm).toFixed(3)} CBM | ${(qty * sku.gw).toFixed(1)} kg`);
      });
      lines.push("");
      lines.push(`Totals: ${totalCtns} cartons | ${totalUnits.toLocaleString("en-US")} units | ${totalCbm.toFixed(3)} CBM | ${totalGw.toFixed(1)} kg G.W. | Est. ${pallets} pallets`);
      lines.push("Please provide FOB Qingdao / DDP validated cold-chain pricing, signed FDA PDF dossier, and Batch AT002-25001 COA.");
    }
    const rfqText = lines.join("\n").replace(/\*/g, "");
    document.getElementById("rfq-output").value = rfqText;
    document.getElementById("btn-rfq-wa").href = `https://wa.me/8615376737107?text=${encodeURIComponent(rfqText)}`;
    document.getElementById("btn-rfq-mail").href = `mailto:wade@sasupply.cn?subject=${encodeURIComponent("SASUPPLY HZ-04 cGMP Peptide API & Sterile Vial RFQ")}&body=${encodeURIComponent(rfqText)}`;
  }

  document.querySelectorAll("[data-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      Object.keys(bom).forEach((k) => delete bom[k]);
      Object.assign(bom, PRESETS[btn.dataset.preset]);
      renderSkus();
      renderBom();
    });
  });

  document.getElementById("btn-bom-clear").addEventListener("click", () => {
    Object.keys(bom).forEach((k) => delete bom[k]);
    renderSkus();
    renderBom();
  });

  document.getElementById("btn-rfq-copy").addEventListener("click", async () => {
    const txt = document.getElementById("rfq-output").value;
    try {
      await navigator.clipboard.writeText(txt);
    } catch (_) {
      document.getElementById("rfq-output").select();
      document.execCommand("copy");
    }
    const btn = document.getElementById("btn-rfq-copy");
    btn.textContent = "Copied RFQ";
    setTimeout(() => { btn.textContent = "Copy RFQ Text"; }, 1600);
  });

  document.querySelectorAll("#sku-filters .pill").forEach((p) => {
    p.addEventListener("click", () => {
      document.querySelectorAll("#sku-filters .pill").forEach((x) => x.classList.remove("is-active"));
      p.classList.add("is-active");
      activeFilter = p.dataset.cat;
      renderSkus();
    });
  });

  document.getElementById("sku-search").addEventListener("input", (e) => {
    searchQuery = e.target.value;
    renderSkus();
  });

  // INIT
  renderCapsules();
  Object.assign(bom, PRESETS.trial);
  renderSkus();
  renderBom();
  renderStage(getProgress());
  startStagedPreload();

  window.addEventListener("resize", () => renderStage(getProgress()), { passive: true });
})();
