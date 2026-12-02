// Pacha Med · lógica de la app (T-44). Orden de carga: datos/banco.js → js/config.js → js/app.js.
// Datos: datos/banco.js (generado). Valores ajustables y reglas: js/config.js (APP_CONFIG, T-46).
// Versión: python tools/version.py X.Y.Z (no la cambies a mano).
    const IA_CONTEXT = "Me estoy preparando para mi examen de medicina en Perú (SERUMS/ENCAPS o ENAM)";

    // ===== Áreas: Salud Ocupacional (SERUMS/ENCAPS) y ENAM (RN-35) =====
    const AREA_KEY = "serums_area";
    // T-42: versión de la app (súbela en cada publicación: MAYOR.MENOR.PARCHE + fecha). Se ve en Ajustes y va en el respaldo.
    const APP_VERSION = APP_CONFIG.version.app;
    const APP_BUILD = APP_CONFIG.version.build;
    const AREAS = {
      salud: {
        label: "Salud Ocupacional",
        sub: "SERUMS / ENCAPS · Evaluaciones oficiales MINSA",
        match: function (e) { return String(e).indexOf("ENAM") !== 0; }
      },
      enam: {
        label: "ENAM",
        sub: "Examen Nacional de Medicina · ASPEFAM · preguntas oficiales, respuestas elaboradas (no oficiales)",
        match: function (e) { return String(e).indexOf("ENAM") === 0; }
      }
    };
    function areaOfExam(e) { return AREAS.enam.match(e) ? "enam" : "salud"; }
    function examsOfArea(a) {
      return Object.keys(EXAMES).filter(function (e) { return AREAS[a].match(e); });
    }
    let activeArea = "salud";
    try { const saved = localStorage.getItem(AREA_KEY); if (saved && AREAS[saved]) activeArea = saved; } catch (e) {}
    // Exámenes elegidos en Simulacro por sección (opción múltiple). Lista vacía = "Todas".
    const areaExamFilter = { salud: [], enam: [] };
    function bankSelectedExams() {
      const sel = areaExamFilter[activeArea];
      const all = examsOfArea(activeArea);
      if (!Array.isArray(sel) || !sel.length) return all;
      return all.filter(function (k) { return sel.indexOf(k) !== -1; });
    }
    function bankSelLabel() {
      const sel = areaExamFilter[activeArea] || [];
      if (!sel.length) return "todas las preguntas de " + AREAS[activeArea].label;
      if (sel.length === 1) return (EXAM_LABELS[sel[0]] && EXAM_LABELS[sel[0]].label) || sel[0];
      return sel.length + " exámenes elegidos";
    }

    // ===== Etiquetado manual por pregunta (RN-34) =====
    const TOPIC_KEY = "serums_topics";
    let TOPIC_CACHE = null;
    function loadTopicOverrides() {
      if (TOPIC_CACHE) return TOPIC_CACHE;
      try {
        const raw = localStorage.getItem(TOPIC_KEY);
        TOPIC_CACHE = raw ? JSON.parse(raw) : {};
        if (!TOPIC_CACHE || typeof TOPIC_CACHE !== "object") TOPIC_CACHE = {};
      } catch (e) { TOPIC_CACHE = {}; }
      return TOPIC_CACHE;
    }
    function saveTopicOverrides(obj) {
      TOPIC_CACHE = obj || {};
      try { localStorage.setItem(TOPIC_KEY, JSON.stringify(TOPIC_CACHE)); } catch (e) {}
      CERT_POOL_CACHE = null;
      SPEC_POOL_CACHE = {};
      if (typeof FREQ_CACHE !== "undefined") FREQ_CACHE = {};
    }
    function topicOverride(exam, n) { return loadTopicOverrides()[exam + ":" + n] || null; }
    function cleanTopic(t) {
      return String(t || "").replace(/\s+/g, " ").trim().slice(0, 40);
    }

    function optText(q, letra) {
      const o = q.opts.find(function (x) { return x.charAt(0) === letra; });
      return o ? o.slice(2).trim() : "";
    }

    function deepUrl(q, picked) {
      let msg = IA_CONTEXT + ". La pregunta es: " + q.stem + ". ";
      if (picked && picked !== q.ans.letra) {
        msg += "Yo marqué la opción " + picked + ": " + optText(q, picked) + ". Pero la respuesta correcta es " + q.ans.letra + ": " + q.ans.texto + ".";
      } else {
        msg += "La respuesta correcta es: " + q.ans.letra + ". " + q.ans.texto + ".";
      }
      return "https://chatgpt.com/?q=" + encodeURIComponent(msg);
    }

    const MARKS_KEY = "serums_marks";

    function getMarks() {
      try {
        const raw = localStorage.getItem(MARKS_KEY);
        return raw ? JSON.parse(raw) : {};
      } catch (e) { return {}; }
    }

    function saveMarks(m) {
      try { localStorage.setItem(MARKS_KEY, JSON.stringify(m)); } catch (e) {}
    }

    function markKey(exam, n) { return exam + ":" + n; }

    function applyMark(card, q) {
      const mk = getMarks()[markKey(card._exam, q.n)];
      if (!mk || !mk.picked) return;
      card._picked = mk.picked;
      card.querySelectorAll(".opt").forEach(function (o) {
        if (o.querySelector(".letra").textContent === mk.picked) o.classList.add("selected");
      });
      const ok = mk.picked === q.ans.letra;
      card.querySelectorAll(".opt").forEach(function (o) {
        const l = o.querySelector(".letra").textContent;
        if (l === q.ans.letra) o.classList.add("correct");
        else if (l === mk.picked) o.classList.add("wrong");
      });
      const res = card.querySelector(".result");
      res.style.display = "block";
      res.className = "result " + (ok ? "ok" : "bad");
      res.innerHTML = "";
      const b = document.createElement("b");
      b.textContent = ok ? "Acertaste" : "Fallaste esta vez";
      res.appendChild(b);
      const rk = document.createElement("span");
      rk.className = "res-key";
      rk.textContent = (ok ? "Respuesta: " : "La correcta es ") + q.ans.letra + ". " + q.ans.texto;
      res.appendChild(rk);
      addResultActions(res);
      const ans = card.querySelector(".ans");
      ans.style.display = "block";
      const link = card.querySelector(".deep-btn");
      link.href = deepUrl(q, mk.picked);
      link.style.display = "block";
    }

    let RENDER_Q = { items: [], pos: 0 };
    const RENDER_CHUNK = APP_CONFIG.ajustes.bancoTanda;
    let SIN_CLAVE_STATE = { items: [], pos: 0 };

    function buildCard(e, q) {
      const card = document.createElement("div");
      card.className = "q-card";
      card._q = q;
      card._exam = e;
      card._sinClave = isSinClave(q);

      const head = document.createElement("div");
      head.className = "q-head";
      const num = document.createElement("span");
      num.className = "q-num";
      num.textContent = "P. " + q.n;
      const tag = document.createElement("span");
      tag.className = "q-exam-tag";
      tag.textContent = EXAM_LABELS[e] ? EXAM_LABELS[e].label : e;
      head.appendChild(num);
      head.appendChild(tag);

      const isManual = !!topicOverride(e, q.n);
      const tema = topicOf(e, q);
      const tbtn = document.createElement("button");
      tbtn.type = "button";
      tbtn.className = "q-topic" + (isManual ? " manual" : "");
      tbtn.dataset.topicFor = e + ":" + q.n;
      tbtn.title = "Cambiar el tema de esta pregunta";
      const tic = document.createElement("span");
      tic.innerHTML = specArt(tema, "sm");
      tic.className = "q-topic-ic";
      const ttxt = document.createElement("span");
      ttxt.className = "q-topic-txt";
      ttxt.textContent = tema;
      const tpen = document.createElement("span");
      tpen.className = "pencil";
      tpen.textContent = "✎";
      tbtn.appendChild(tic);
      tbtn.appendChild(ttxt);
      tbtn.appendChild(tpen);
      head.appendChild(tbtn);
      if (!card._sinClave) {
        const star = document.createElement("button");
        star.type = "button"; star.className = "q-star"; star.title = "Guardar esta pregunta"; star.textContent = "☆";
        head.insertBefore(star, tag);
      }

      card.appendChild(head);

      const qt = document.createElement("div");
      qt.className = "q-text";
      qt.textContent = q.stem;
      card.appendChild(qt);

      const optsDiv = document.createElement("div");
      optsDiv.className = "opts";
      for (const o of q.opts) {
        const ot = document.createElement("div");
        ot.className = "opt";
        const l = document.createElement("span");
        l.className = "letra";
        l.textContent = o.charAt(0);
        const t = document.createElement("span");
        t.textContent = o.slice(2).trim();
        ot.appendChild(l);
        ot.appendChild(t);
        optsDiv.appendChild(ot);
      }
      card.appendChild(optsDiv);

      if (card._sinClave) {
        const link = document.createElement("a");
        link.className = "ia-btn deep-btn";
        link.href = sinClaveDeepUrl(q);
        link.target = "_blank";
        link.rel = "noopener";
        link.textContent = "Adéntrate en esta pregunta con la IA";
        card.appendChild(link);
        return card;
      }

      const ans = document.createElement("div");
      ans.className = "ans";
      ans.style.display = "none";
      const b = document.createElement("b");
      b.textContent = q.ans.letra + ". " + q.ans.texto;
      ans.appendChild(document.createTextNode("Respuesta correcta: "));
      ans.appendChild(b);
      card.appendChild(ans);

      const res = document.createElement("div");
      res.className = "result";
      card.appendChild(res);

      const link = document.createElement("a");
      link.className = "ia-btn deep-btn";
      link.href = deepUrl(q);
      link.target = "_blank";
      link.rel = "noopener";
      link.textContent = "Adéntrate en esta pregunta con la IA";
      link.classList.add("hidden");
      card.appendChild(link);
      buildCardTools(card);

      applyMark(card, q);
      paintCardTools(card);
      return card;
    }

    // ===== T-40: banco "una pregunta por pantalla" (pager) o lista =====
    function bankLayout() { return loadProfile().bankLayout === "list" ? "list" : "pager"; }
    function setBankLayout(l) {
      const p = loadProfile(); p.bankLayout = (l === "list") ? "list" : "pager"; saveProfile(p);
      paintLayoutBtn(); render();
    }
    function paintLayoutBtn() {
      const b = document.getElementById("bankLayoutBtn");
      if (b) b.textContent = bankLayout() === "pager" ? "☰ Ver como lista" : "▭ Una por pantalla";
    }
    function bankIsAnswered(it) { return !!getMarks()[markKey(it[0], it[1].n)]; }
    function bankFirstPending(from) {
      const its = RENDER_Q.items;
      for (let i = Math.max(0, from || 0); i < its.length; i++) if (!bankIsAnswered(its[i])) return i;
      return -1;
    }
    function pagerShow(i, dir) {
      const content = document.getElementById("bankContent");
      const n = RENDER_Q.items.length;
      if (!content || !n) return;
      i = Math.max(0, Math.min(n - 1, i | 0));
      RENDER_Q.idx = i;
      try { sessionStorage.setItem("serums_bank_pos", RENDER_Q.sig + "|" + i); } catch (e) {}
      content.innerHTML = "";
      const it = RENDER_Q.items[i];
      const c = buildCard(it[0], it[1]);
      c.classList.add("fx-in");
      content.appendChild(c);
      const bar = document.createElement("div");
      bar.className = "bank-pager"; bar.id = "bankPager";
      bar.innerHTML = '<button type="button" class="pg-btn pg-prev" aria-label="Pregunta anterior"' + (i === 0 ? " disabled" : "") + '>←</button>' +
        '<button type="button" class="pg-pos" title="Ver el mapa de preguntas"><b>' + (i + 1) + '</b> / ' + n + ' <span aria-hidden="true">· 🗺 Mapa</span></button>' +
        '<button type="button" class="pg-btn pg-next"' + (i >= n - 1 ? " disabled" : "") + '>Siguiente →</button>';
      content.appendChild(bar);
      updateSourceInfo(n);
      const top = content.getBoundingClientRect().top;
      if (dir && (top < 0 || top > window.innerHeight * 0.5)) window.scrollTo({ top: Math.max(0, window.scrollY + top - 70), behavior: "auto" });
    }
    function pagerStep(d) {
      if (bankLayout() !== "pager" || !RENDER_Q.items.length) return;
      const j = (RENDER_Q.idx || 0) + d;
      if (j < 0 || j >= RENDER_Q.items.length) return;
      pagerShow(j, d);
    }
    function openBankMap() {
      const marks = getMarks();
      let html = '<div class="sheet-grab"></div><div class="sheet-head"><b>Mapa de preguntas</b><button type="button" class="q-tool" data-close>Cerrar ✕</button></div>' +
        '<p class="muted sheet-legend"><span class="mp ok"></span> bien <span class="mp bad"></span> mal <span class="mp"></span> sin responder</p><div class="bank-map">';
      RENDER_Q.items.forEach(function (it, i) {
        const m = marks[markKey(it[0], it[1].n)];
        const cls = !m ? "" : (m.picked === it[1].ans.letra ? " ok" : " bad");
        html += '<button type="button" class="mp' + cls + (i === RENDER_Q.idx ? " cur" : "") + '" data-i="' + i + '">' + (i + 1) + '</button>';
      });
      html += "</div>";
      openSheet(html, function (ev, close) {
        const b = ev.target.closest(".mp[data-i]");
        if (b) { close(); pagerShow(parseInt(b.dataset.i, 10), 1); }
      });
      const cur = document.querySelector(".sheet .mp.cur");
      if (cur) cur.scrollIntoView({ block: "center" });
    }
    // Hoja inferior reutilizable (mapa del banco, etc.)
    function openSheet(html, onClick) {
      closeSheet();
      const bd = document.createElement("div"); bd.className = "sheet-backdrop"; bd.id = "sheetBackdrop";
      const sh = document.createElement("div"); sh.className = "sheet"; sh.id = "sheet"; sh.setAttribute("role", "dialog"); sh.setAttribute("aria-modal", "true");
      sh.innerHTML = html;
      document.body.appendChild(bd); document.body.appendChild(sh);
      document.body.classList.add("sheet-open");
      bd.addEventListener("click", closeSheet);
      sh.addEventListener("click", function (ev) {
        if (ev.target.closest("[data-close]")) { closeSheet(); return; }
        if (onClick) onClick(ev, closeSheet);
      });
    }
    function closeSheet() {
      ["sheet", "sheetBackdrop"].forEach(function (id) { const e = document.getElementById(id); if (e) e.remove(); });
      document.body.classList.remove("sheet-open");
    }

    function appendChunk() {
      const content = document.getElementById("bankContent");
      if (!content) return;
      if (bankLayout() === "pager") { pagerShow(RENDER_Q.idx || 0); return; }
      const old = document.getElementById("bankMore");
      if (old) old.remove();
      const end = Math.min(RENDER_Q.pos + RENDER_CHUNK, RENDER_Q.items.length);
      const frag = document.createDocumentFragment();
      for (let i = RENDER_Q.pos; i < end; i++) {
        const c = buildCard(RENDER_Q.items[i][0], RENDER_Q.items[i][1]);
        const k = i - RENDER_Q.pos;
        if (k < 6) { c.classList.add("fx-in"); c.style.setProperty("--fx-i", k); }
        frag.appendChild(c);
      }
      content.appendChild(frag);
      RENDER_Q.pos = end;
      updateSourceInfo(RENDER_Q.items.length);
      if (RENDER_Q.pos < RENDER_Q.items.length) {
        const b = document.createElement("button");
        b.type = "button";
        b.id = "bankMore";
        b.className = "btn-primary bank-more";
        b.textContent = "Mostrar más (" + (RENDER_Q.items.length - RENDER_Q.pos) + " restantes)";
        b.addEventListener("click", appendChunk);
        content.appendChild(b);
      } else {
        const fin = document.createElement("div");
        fin.className = "bank-end";
        fin.textContent = "Fin · " + RENDER_Q.items.length + " preguntas";
        content.appendChild(fin);
      }
    }

    function render() {
      const content = document.getElementById("bankContent");
      if (!content) return;
      content.innerHTML = "";
      const exams = bankSelectedExams();
      const base = [];
      exams.forEach(function (e) {
        (EXAMES[e] || []).forEach(function (q) { base.push([e, q]); });
      });
      // Filtro (sin responder, falladas, dudadas, guardadas, repaso) + buscador (T-27)
      const ff = bankFilterFn(BANK_VIEW.f);
      const sf = bankSearchFn(BANK_VIEW.q);
      const items = base.filter(function (it) { return ff(it[0], it[1]) && (!sf || sf(it[0], it[1])); });
      RENDER_Q = { items: items, pos: 0, base: base, idx: 0, sig: exams.join(",") + "|" + BANK_VIEW.f + "|" + (BANK_VIEW.q || "") };
      // En el pager se retoma donde quedaste (misma vista) o en la primera sin responder
      try {
        const sp = (sessionStorage.getItem("serums_bank_pos") || "").split("|");
        const si = parseInt(sp.pop(), 10);
        if (sp.join("|") === RENDER_Q.sig && si < items.length) RENDER_Q.idx = si;
        else { const fp = bankFirstPending(0); RENDER_Q.idx = fp < 0 ? 0 : fp; }
      } catch (e) {}
      renderBankViews(base);
      const rvBtn = document.getElementById("bankReviewFlash");
      if (rvBtn) rvBtn.hidden = !(BANK_VIEW.f !== "all" && BANK_VIEW.f !== "pend" && items.length);
      if (!RENDER_Q.items.length) {
        const empty = document.createElement("div");
        empty.className = "area-empty";
        empty.innerHTML = base.length ? bankEmptyText() : (activeArea === "enam"
          ? "Todavía no hay exámenes ENAM cargados en este banco."
          : "No hay exámenes en esta sección todavía.");
        content.appendChild(empty);
        updateSourceInfo(0);
        return;
      }
      appendChunk();
    }

    function areaExamCount(area) {
      return examsOfArea(area).reduce(function (a, e) { return a + ((EXAMES[e] || []).length); }, 0);
    }

    function updateSourceInfo(total) {
      const source = document.getElementById("sourceInfo");
      if (!source) return;
      const n = (typeof total === "number") ? total : areaExamCount(activeArea);
      const label = AREAS[activeArea].label;
      const nEx = bankSelectedExams().length;
      if (activeArea === "enam") {
        source.textContent = n + " preguntas · " + nEx + (nEx === 1 ? " examen" : " exámenes") + " · ASPEFAM";
      } else {
        source.textContent = n + " preguntas oficiales · MINSA";
      }
    }

    function renderAreaPanel() {
      const panel = document.getElementById("areaPanel");
      if (!panel) return;
      const a = AREAS[activeArea];
      const exams = examsOfArea(activeArea);
      panel.innerHTML = "";
      panel.classList.toggle("is-enam", activeArea === "enam");
      if (activeArea === "enam") {
        // T-40: aviso compacto pero siempre visible (invariante 9); al tocarlo explica el porqué
        panel.innerHTML = '<button type="button" class="nooficial-badge" id="noOficialBadge" aria-expanded="false">⚠️ ENAM · clave elaborada, <b>no oficial</b> <span aria-hidden="true">ⓘ</span></button>' +
          '<p class="area-sub nooficial-more" hidden>' + escapeHtml(a.sub) + '. ASPEFAM no publica clave: úsala para practicar y contrástala si dudas.</p>';
        const nb = panel.querySelector("#noOficialBadge");
        nb.addEventListener("click", function () { const m = panel.querySelector(".nooficial-more"); m.hidden = !m.hidden; nb.setAttribute("aria-expanded", m.hidden ? "false" : "true"); });
        return;
      }
      const h = document.createElement("h2");
      h.textContent = a.label;
      const p = document.createElement("p");
      p.className = "area-sub";
      p.textContent = a.sub;
      const counts = document.createElement("div");
      counts.className = "area-counts";
      const c1 = document.createElement("span");
      c1.className = "area-count";
      c1.textContent = exams.length + (exams.length === 1 ? " examen" : " exámenes");
      const c2 = document.createElement("span");
      c2.className = "area-count";
      c2.textContent = areaExamCount(activeArea) + " preguntas";
      counts.appendChild(c1);
      counts.appendChild(c2);
      panel.appendChild(h);
      panel.appendChild(p);
      panel.appendChild(counts);
    }

    function renderExamChips() {
      const filter = document.getElementById("examFilter");
      if (!filter) return;
      filter.innerHTML = "";
      const sel = areaExamFilter[activeArea] || [];
      const keys = ["todas"].concat(examsOfArea(activeArea));
      keys.forEach(function (k) {
        const b = document.createElement("button");
        b.type = "button";
        const on = k === "todas" ? sel.length === 0 : sel.indexOf(k) !== -1;
        b.className = "chip" + (on ? " active" : "");
        b.setAttribute("aria-pressed", on ? "true" : "false");
        b.dataset.exam = k;
        b.textContent = (k === "todas" ? "Todas" : ((EXAM_LABELS[k] && EXAM_LABELS[k].label) || k)) + (on && k !== "todas" ? " ✓" : "");
        filter.appendChild(b);
      });
      const reset = document.createElement("button");
      reset.type = "button";
      reset.className = "chip reset-btn";
      reset.textContent = "↺ Desmarcar";
      reset.title = "Borra tus respuestas marcadas de esta pestaña (puedes deshacer)";
      filter.appendChild(reset);
    }

    function isSinClave(q) {
      const m = q && q.meta;
      if (!m) return false;
      if (m.status === "sin_clave" || m.sin_clave === true) return true;
      if (m.clave && m.clave.disponible === false) return true;
      return m.respuesta_en_pdf === false;
    }

    function sinClaveDeepUrl(q) {
      let msg = IA_CONTEXT + ". No tengo la clave oficial cargada para esta evaluación. La pregunta es: " + q.stem + ". Las opciones son: " + q.opts.map(function (o) { return o.charAt(0) + ". " + o.slice(2).trim(); }).join(" / ") + ". Dame la respuesta correcta y el porqué, con la explicación clínica. Después, dame los conceptos previos que debería revisar para entender el razonamiento.";
      const m = q && q.meta;
      if (m && m.clave && m.clave.entregada_por) msg += " La clave fue entregada por: " + m.clave.entregada_por + ".";
      else if (m && m.fuente) msg += " Fuente: " + m.fuente + ".";
      return "https://chatgpt.com/?q=" + encodeURIComponent(msg);
    }

    function updateSinClaveSourceInfo(total) {
      const el = document.getElementById("sinClaveSource");
      if (!el) return;
      el.textContent = total + (total === 1 ? " pregunta sin clave" : " preguntas sin clave") + " · clave pendiente de resolver";
    }

    function sinClaveAppendChunk() {
      const content = document.getElementById("sinClaveContent");
      if (!content) return;
      const old = document.getElementById("sinClaveMore");
      if (old) old.remove();
      const end = Math.min(SIN_CLAVE_STATE.pos + RENDER_CHUNK, SIN_CLAVE_STATE.items.length);
      const frag = document.createDocumentFragment();
      for (let i = SIN_CLAVE_STATE.pos; i < end; i++) {
        frag.appendChild(buildCard(SIN_CLAVE_STATE.items[i][0], SIN_CLAVE_STATE.items[i][1]));
      }
      content.appendChild(frag);
      SIN_CLAVE_STATE.pos = end;
      updateSinClaveSourceInfo(SIN_CLAVE_STATE.items.length);
      if (SIN_CLAVE_STATE.pos < SIN_CLAVE_STATE.items.length) {
        const b = document.createElement("button");
        b.type = "button";
        b.id = "sinClaveMore";
        b.className = "btn-primary bank-more";
        b.textContent = "Mostrar más (" + (SIN_CLAVE_STATE.items.length - SIN_CLAVE_STATE.pos) + " restantes)";
        b.addEventListener("click", sinClaveAppendChunk);
        content.appendChild(b);
      } else {
        const fin = document.createElement("div");
        fin.className = "bank-end";
        fin.textContent = "Fin · " + SIN_CLAVE_STATE.items.length + " preguntas sin clave";
        content.appendChild(fin);
      }
    }

    function sinClaveRender() {
      const content = document.getElementById("sinClaveContent");
      if (!content) return;
      content.innerHTML = "";
      const items = [];
      examsOfArea(activeArea).forEach(function (e) {
        (EXAMES[e] || []).forEach(function (q) {
          if (isSinClave(q)) items.push([e, q]);
        });
      });
      SIN_CLAVE_STATE = { items: items, pos: 0 };
      if (!items.length) {
        const empty = document.createElement("div");
        empty.className = "empty";
        empty.innerHTML = "Todavía no hay preguntas sin clave cargadas en esta sección.";
        content.appendChild(empty);
        updateSinClaveSourceInfo(0);
        return;
      }
      sinClaveAppendChunk();
    }

    function applyArea(area, opts) {
      if (!AREAS[area]) area = "salud";
      activeArea = area;
      try { localStorage.setItem(AREA_KEY, area); } catch (e) {}
      const title = document.getElementById("appTitle");
      const sub = document.getElementById("appSubtitle");
      if (title) title.textContent = AREAS[area].label;
      if (sub) sub.textContent = AREAS[area].sub;
      document.querySelectorAll("#areaSwitch .area-btn").forEach(function (b) {
        const on = b.getAttribute("data-area") === area;
        b.classList.toggle("active", on);
        b.setAttribute("aria-selected", on ? "true" : "false");
      });
      renderAreaPanel();
      renderExamChips();
      if (!document.getElementById("viewSinClave").hidden) { sinClaveRender(); }
      else { render(); }
      const vp = document.getElementById("viewProgreso");
      if (vp && !vp.hidden && typeof renderProgress === "function") renderProgress();
      if (typeof renderTodayStrip === "function" && document.getElementById("todayStrip")) renderTodayStrip(); // sesión y cuenta regresiva de la sección activa
      if (!opts || !opts.keepFlash) {
        if (flash.phase === "done") flashExit();
        flash.exams = [];
        flash.topic = null; flash.topics = [];
        if (typeof flashRenderExamChips === "function") flashRenderExamChips();
        if (typeof flashRenderTopics === "function") flashRenderTopics();
      }
    }

    function desmarcarBank() {
      const marks = getMarks();
      const scope = bankSelectedExams();
      const affected = Object.keys(marks).filter(function (k) {
        return scope.some(function (e) { return k.indexOf(e + ":") === 0; });
      });
      if (!affected.length) { showToast("No hay marcas que borrar aquí."); return; }
      const where = bankSelLabel();
      if (!confirm("¿Desmarcar " + affected.length + " respuestas de " + where + "? Tus medallas y tu progreso no se tocan.")) return;
      const backup = JSON.stringify(marks);
      affected.forEach(function (k) { delete marks[k]; });
      saveMarks(marks);
      render();
      showToast("Desmarcaste " + affected.length + " respuestas.", null, { undo: function () {
        try { localStorage.setItem(MARKS_KEY, backup); } catch (e) {}
        render();
        showToast("Listo, tus marcas volvieron.", "ok");
      } });
    }

    // ===== UI del etiquetado manual (RN-34) =====
    function ensureTopicDatalist() {
      let dl = document.getElementById("topicOptions");
      if (!dl) {
        dl = document.createElement("datalist");
        dl.id = "topicOptions";
        document.body.appendChild(dl);
      }
      dl.innerHTML = "";
      const set = { "General": 1 };
      TOPIC_KEYWORDS.forEach(function (k) { set[k.tema] = 1; });
      const ov = loadTopicOverrides();
      Object.keys(ov).forEach(function (k) { if (ov[k]) set[ov[k]] = 1; });
      Object.keys(set).sort(function (a, b) { return a.localeCompare(b, "es"); }).forEach(function (t) {
        const o = document.createElement("option");
        o.value = t;
        dl.appendChild(o);
      });
      return dl;
    }

    function refreshTopicChip(card, exam, q) {
      const chip = card.querySelector(".q-topic");
      if (!chip) return;
      const manual = !!topicOverride(exam, q.n);
      const tema = topicOf(exam, q);
      chip.classList.toggle("manual", manual);
      const ic = chip.querySelector(".q-topic-ic");
      if (ic) ic.innerHTML = specArt(tema, "sm");
      const txt = chip.querySelector(".q-topic-txt");
      if (txt) txt.textContent = tema;
      chip.title = manual ? ("Tema puesto a mano: " + tema) : "Cambiar el tema de esta pregunta";
    }

    function openTopicEditor(card, btn) {
      const existing = card.querySelector(".topic-editor");
      if (existing) { existing.remove(); return; }
      const key = btn.dataset.topicFor || "";
      const cut = key.lastIndexOf(":");
      const exam = key.slice(0, cut);
      const n = parseInt(key.slice(cut + 1), 10);
      const q = card._q;
      if (!q || !exam || !isFinite(n)) return;
      ensureTopicDatalist();
      const cur = topicOf(exam, q);
      const auto = autoTopicOf(exam, q);

      const ed = document.createElement("div");
      ed.className = "topic-editor";
      ed.dataset.exam = exam;
      ed.dataset.n = String(n);

      const lab = document.createElement("label");
      lab.textContent = "Tema de la pregunta P. " + n;
      const inp = document.createElement("input");
      inp.type = "text";
      inp.setAttribute("list", "topicOptions");
      inp.maxLength = 40;
      inp.value = cur;
      inp.placeholder = "Escribe el tema (ej. Nefrología)";

      const actions = document.createElement("div");
      actions.className = "te-actions";
      const bSave = document.createElement("button");
      bSave.type = "button"; bSave.className = "te-save"; bSave.textContent = "Guardar";
      const bAuto = document.createElement("button");
      bAuto.type = "button"; bAuto.className = "te-auto"; bAuto.textContent = "Usar automático (" + auto + ")";
      const bCancel = document.createElement("button");
      bCancel.type = "button"; bCancel.className = "te-cancel"; bCancel.textContent = "Cancelar";
      actions.appendChild(bSave); actions.appendChild(bAuto); actions.appendChild(bCancel);

      ed.appendChild(lab); ed.appendChild(inp); ed.appendChild(actions);
      card.querySelector(".q-head").insertAdjacentElement("afterend", ed);
      inp.focus();
      try { inp.select(); } catch (e) {}
    }

    function handleTopicEditorClick(ev, ed, card) {
      ev.preventDefault();
      const exam = ed.dataset.exam;
      const n = parseInt(ed.dataset.n, 10);
      const q = card._q;
      if (!q) return;
      const key = exam + ":" + n;
      if (ev.target.closest(".te-cancel")) { ed.remove(); return; }
      if (ev.target.closest(".te-auto")) {
        const ov = loadTopicOverrides();
        delete ov[key];
        saveTopicOverrides(ov);
        ed.remove();
        refreshTopicChip(card, exam, q);
        updateTopicsStats();
        showToast("Tema automático restaurado.");
        return;
      }
      if (ev.target.closest(".te-save")) {
        const val = cleanTopic((ed.querySelector("input") || {}).value);
        if (!val) { showToast("Escribe un tema antes de guardar."); return; }
        const ov = loadTopicOverrides();
        if (val === autoTopicOf(exam, q)) delete ov[key]; else ov[key] = val;
        saveTopicOverrides(ov);
        ed.remove();
        refreshTopicChip(card, exam, q);
        updateTopicsStats();
        showToast("Tema guardado: " + val, "gold");
      }
    }

    function updateTopicsStats() {
      const el = document.getElementById("topicsStats");
      if (!el) return;
      const ov = loadTopicOverrides();
      const keys = Object.keys(ov).filter(function (k) { return !!ov[k]; });
      el.textContent = keys.length + " preguntas con tema puesto a mano · " + areaExamCount(activeArea) + " preguntas en esta sección.";
    }

    function exportTopics() {
      const data = {
        app: "SERUMS/ENAM banco",
        version: 1,
        exportedAt: new Date().toISOString(),
        topics: loadTopicOverrides()
      };
      const blob = new Blob([JSON.stringify(data, null, 1)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "etiquetas_" + new Date().toISOString().slice(0, 10) + ".json";
      document.body.appendChild(a);
      a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1200);
      showToast("Etiquetas exportadas.");
    }

    function importTopicsText(txt) {
      let parsed;
      try { parsed = JSON.parse(txt); } catch (e) { showToast("El archivo no es un JSON válido."); return; }
      const topics = parsed && parsed.topics ? parsed.topics : parsed;
      if (!topics || typeof topics !== "object") { showToast("El archivo no tiene etiquetas."); return; }
      const incoming = Object.keys(topics).filter(function (k) { return cleanTopic(topics[k]); });
      if (!incoming.length) { showToast("El archivo no tiene etiquetas."); return; }
      if (!confirm("Se importarán " + incoming.length + " etiquetas y se mezclarán con las de este dispositivo. ¿Continuar?")) return;
      const ov = loadTopicOverrides();
      let n = 0;
      incoming.forEach(function (k) {
        const v = cleanTopic(topics[k]);
        if (ov[k] !== v) { ov[k] = v; n++; }
      });
      saveTopicOverrides(ov);
      render();
      updateTopicsStats();
      showToast(n + " etiquetas importadas.");
    }

    function bindLabelTools() {
      const ex = document.getElementById("topicsExport");
      if (ex) ex.addEventListener("click", exportTopics);
      const ib = document.getElementById("topicsImportBtn");
      const fi = document.getElementById("topicsImport");
      if (ib && fi) ib.addEventListener("click", function () { fi.click(); });
      if (fi) fi.addEventListener("change", function () {
        const f = fi.files && fi.files[0];
        if (!f) return;
        const reader = new FileReader();
        reader.onload = function () { importTopicsText(String(reader.result || "")); fi.value = ""; };
        reader.readAsText(f);
      });
      updateTopicsStats();
    }

    function bindAreaSwitch() {
      const sw = document.getElementById("areaSwitch");
      if (!sw) return;
      sw.addEventListener("click", function (ev) {
        const b = ev.target.closest(".area-btn");
        if (!b) return;
        const area = b.getAttribute("data-area");
        if (area === activeArea) return;
        applyArea(area);
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }

    document.getElementById("examFilter").addEventListener("click", function (ev) {
      if (ev.target.closest(".reset-btn")) { desmarcarBank(); return; }
      const chip = ev.target.closest(".chip");
      if (!chip) return;
      const k = chip.dataset.exam || "todas";
      let sel = (areaExamFilter[activeArea] || []).slice();
      if (k === "todas") sel = [];
      else {
        const i = sel.indexOf(k);
        if (i >= 0) sel.splice(i, 1); else sel.push(k);
        if (sel.length === examsOfArea(activeArea).length) sel = []; // todos elegidos = "Todas"
      }
      areaExamFilter[activeArea] = sel;
      const strip = document.getElementById("examFilter");
      const sl = strip ? strip.scrollLeft : 0;
      renderExamChips();
      if (strip) strip.scrollLeft = sl; // el carrusel no vuelve al inicio al marcar otro examen
      render();
    });

    document.getElementById("bankContent").addEventListener("click", function (ev) {
      const resetB = ev.target.closest(".reset-btn");
      const optEl = ev.target.closest(".opt");
      const cardEl = ev.target.closest(".q-card");
      if (resetB) { desmarcarBank(); return; }
      const tbtn = ev.target.closest(".q-topic");
      if (tbtn && cardEl) { openTopicEditor(cardEl, tbtn); return; }
      const te = ev.target.closest(".topic-editor");
      if (te && cardEl) { handleTopicEditorClick(ev, te, cardEl); return; }
      if (ev.target.closest(".pg-prev")) { pagerStep(-1); return; }
      if (ev.target.closest(".pg-next")) { pagerStep(1); return; }
      if (ev.target.closest(".pg-pos")) { openBankMap(); return; }
      if (cardEl && ev.target.closest(".q-next")) { goToNextCard(cardEl); return; }
      const unmarkB = ev.target.closest(".q-unmark");
      if (cardEl && ev.target.closest(".q-report")) { openReportSheet(cardEl._exam, cardEl._q, function () { paintCardTools(cardEl); }); return; } // T-48
      if (cardEl && !cardEl._sinClave && handleCardTool(ev, cardEl)) return;
      if ((!optEl && !unmarkB) || !cardEl) return;
      const q = cardEl._q;
      const marks = getMarks();
      // T-39: la marca queda fija (correcta o incorrecta) hasta que se toque "Desmarcar"
      if (optEl && cardEl._picked) { lockedHint(optEl); return; }
      const wasSel = !!unmarkB;
      cardEl.querySelectorAll(".opt").forEach(function (o) { o.classList.remove("selected", "correct", "wrong"); });
      if (wasSel) {
        cardEl._picked = null;
        delete marks[markKey(cardEl._exam, q.n)];
        saveMarks(marks);
        const res = cardEl.querySelector(".result"); res.style.display = "none";
        const link = cardEl.querySelector(".deep-btn"); link.style.display = "none";
        const ansEl = cardEl.querySelector(".ans"); ansEl.style.display = "none";
        fxAnswer(cardEl, null);
        srsUndo(markKey(cardEl._exam, q.n));
        paintCardTools(cardEl);
        refreshBankViewCounts();
        return;
      }
      optEl.classList.add("selected");
      cardEl._picked = optEl.querySelector(".letra").textContent;
      const res = cardEl.querySelector(".result");
      const link = cardEl.querySelector(".deep-btn");
      const ansEl = cardEl.querySelector(".ans");
      const ok = cardEl._picked === q.ans.letra;
      cardEl.querySelectorAll(".opt").forEach(function (o) { if (o.querySelector(".letra").textContent === q.ans.letra) o.classList.add("correct"); });
      if (!ok) optEl.classList.add("wrong");
      res.style.display = "block";
      res.className = "result " + (ok ? "ok" : "bad");
      fillResult(res, ok, q);
      ansEl.style.display = "block";
      link.href = deepUrl(q, cardEl._picked);
      link.style.display = "block";
      const temaQ = topicOf(cardEl._exam, q);
      const lvBefore = (temaQ !== "General") ? specLevelOf(activeArea, temaQ) : 0;
      marks[markKey(cardEl._exam, q.n)] = { picked: cardEl._picked };
      saveMarks(marks);
      trackAnswer(cardEl._exam, q.n, ok);
      srsAnswer(markKey(cardEl._exam, q.n), ok, !!(rvGet(markKey(cardEl._exam, q.n)) || {}).doubt);
      paintCardTools(cardEl);
      refreshBankViewCounts();
      if (temaQ !== "General") {
        const lvAfter = specLevelOf(activeArea, temaQ);
        if (lvAfter > lvBefore && lvAfter >= 2) {
          const ti = certInfo(temaQ);
          showToast((ti ? ti.icon + " " : "") + temaQ + ": subiste a «" + SPEC_LEVELS[lvAfter].name + "». ¡Se nota el estudio!", "gold");
          if (lvAfter >= 3) fxCelebrate();
        }
      }
      fxAnswer(cardEl, optEl, ok, q.ans.letra);
      fxPacha(ok);
      fxSession(ok);
    });

    document.getElementById("sinClaveContent").addEventListener("click", function (ev) {
      const tbtn = ev.target.closest(".q-topic");
      const te = ev.target.closest(".topic-editor");
      const cardEl = ev.target.closest(".q-card");
      if (tbtn && cardEl) { openTopicEditor(cardEl, tbtn); return; }
      if (te && cardEl) { handleTopicEditorClick(ev, te, cardEl); return; }
    });

    document.getElementById("modeSwitch").addEventListener("click", function (ev) {
      const b = ev.target.closest(".mode-btn");
      if (!b) return;
      const mode = b.dataset.mode;
      document.querySelectorAll(".mode-btn").forEach(function (x) {
        x.classList.toggle("active", x === b);
      });
      document.getElementById("viewSimulacro").hidden = (mode !== "simulacro");
      document.getElementById("viewFlash").hidden = (mode !== "flash");
      document.getElementById("viewSinClave").hidden = (mode !== "sinclave");
      if (mode === "simulacro") { render(); }
      else if (mode === "sinclave") { sinClaveRender(); }
      else { flashResetAll(); }
    });

    // ============ FLASH MODE (T-03: config) ============
    const SEG_Q = APP_CONFIG.reglas.segundosPorPregunta;  // RN-08 (T-47: 50 s = 180 preguntas en 2 h 30 min)
    const FLASH_TIME_PER_Q_MS = SEG_Q * 1000;
    const PACE_OK = Math.round(SEG_Q * 5 / 6);    // ritmo cómodo (verde)
    const PACE_FAST = Math.round(SEG_Q * 5 / 8);  // "vas sobrada"
    const PACE_SCALE = SEG_Q * 1.25;              // largo de la barra de ritmo

    let flash = {
      phase: "config",
      n: 20,
      exams: [],
      items: [],
      idx: 0,
      picked: null,
      marks: {},
      status: "running",
      startedAt: 0,
      remainingMs: 0,
      totalMs: 0,
      finished: false,
      cert: null,
    };

    // cert = nombre de la medalla de certificación (RN-30); icon = ícono de la medalla.
    const TOPIC_KEYWORDS = [
      { tema: "Pediatría y Neonatología", icon: "👶", cert: "Médico Pediatra", kw: ["pediatr", "neonat", "recien nacido", "rn de", "prematuro", "pretermino", "pretérmino", "lactante", "preescolar", "escolar", "niño", "niña", "apgar", "desarrollo psicomotor", "desnutricion infantil", "kwashiorkor", "marasmo", "ictericia neonatal", "sindrome de down"] },
      { tema: "Ginecología", icon: "🤰", cert: "Médico Ginecoobstetra", kw: ["ginec", "obstetr", "embaraz", "gestante", "gestacion", "parto", "cesarea", "puerperio", "aborto", "preeclampsia", "eclampsia", "placenta", "hemorragia postparto", "anticoncep", "planificacion familiar", "menopausia", "amenorrea", "dismenorrea", "mioma", "endometriosis", "cuello uterino", "papanicolaou", "vph", "vaginosis", "flujo vaginal", "masa anexial", "quiste ovarico", "torsion ovarica"] },
      { tema: "Cardiología", icon: "❤️", cert: "Médico Cardiólogo", kw: ["cardi", "coronari", "angina", "infarto", "supra desnivel", "supradesnivel", "arritmi", "fibrilacion auricular", "taquicardia", "bradicardia", "hipertension arterial", "presion arterial", "soplo", "valvul", "insuficiencia cardiaca", "miocard", "pericard", "electrocardiograma", "ecg", "estenosis aortica", "diseccion aortica", "sincope"] },
      { tema: "Neumología", icon: "🫁", cert: "Médico Neumólogo", kw: ["neumon", "pulmon", "disnea", "asma", "epoc", "bronqu", "tuberculosis", "derrame pleural", "neumotorax", "hemoptisis", "tos ferina", "expectoracion", "sibilancia", "insuficiencia respiratoria", "gasometr", "ventilacion mecanica", "sdra", "fibrosis quistica", "apnea del sueño"] },
      { tema: "Gastroenterología", icon: "🫃", cert: "Médico Gastroenterólogo", kw: ["gastro", "hepato", "hepatitis", "cirrosis", "ascitis", "ictericia", "diarrea", "vomito", "ulcera", "gastritis", "reflujo", "colon", "colitis", "apendic", "colecist", "pancreatitis", "hernia", "hemorragia digestiva", "melena", "hematemesis", "parasit", "helmint", "ameb", "giardia", "estreñimiento", "abdomen agudo", "peritonitis", "obstruccion intestinal", "diverticul", "crohn", "celiaquia"] },
      { tema: "Nefrología", icon: "🫘", cert: "Médico Nefrólogo", kw: ["nefro", "renal", "rinon", "riñon", "creatinina", "electrolit", "hiperkalemia", "hipokalemia", "hiponatremia", "hipernatremia", "acidosis", "alcalosis", "hemodialisis", "dialisis", "glomerul", "nefrotico", "proteinuria", "hematuria", "infeccion urinaria", "pielonefritis", "cistitis", "litiasis", "colico renal", "uremia"] },
      { tema: "Endocrinología", icon: "🔬", cert: "Médico Endocrinólogo", kw: ["endocrin", "tiroides", "tiroidea", "hipotiroid", "hipertiroid", "bocio", "diabetes", "diabet", "glucemia", "insulina", "metformina", "obesidad", "dislipidemia", "colesterol", "triglicerid", "cushing", "addison", "suprarrenal", "prolactina", "hipofisis", "acromegalia", "osteoporosis", "hiperparatiroid", "hipocalcemia", "hipercalcemia", "sindrome metabolico"] },
      { tema: "Hematología", icon: "🩸", cert: "Médico Hematólogo", kw: ["hemato", "anemia", "hemoglobina", "hematocrito", "ferropenia", "talasemia", "drepanocit", "coagulacion", "plaqueta", "trombocitopenia", "trombosis", "heparina", "warfarina", "hemofilia", "leucemia", "linfoma", "mieloma", "policitemia", "transfusion", "petequia", "equimosis", "esplenomegalia", "neutropenia", "pancitopenia"] },
      { tema: "Inmunología", icon: "🛡️", cert: "Médico Inmunólogo", kw: ["inmun", "alerg", "anafilax", "urticaria", "angioedema", "lupus", "autoinmun", "anticuerpo"] },
      { tema: "Reumatología", icon: "🦴", cert: "Médico Reumatólogo", kw: ["artritis", "artrosis", "gota", "hiperuricemia", "espondilitis", "fibromialgia", "polimialgia", "vasculitis", "sjogren", "esclerodermia", "dermatomiositis"] },
      { tema: "Neurología", icon: "🧠", cert: "Médico Neurólogo", kw: ["neurolog", "cefalea", "migraña", "convulsion", "epilepsia", "status epileptico", "accidente cerebrovascular", "acv", "ictus", "hemiparesia", "afasia", "demencia", "alzheimer", "parkinson", "neuropatia", "miastenia", "esclerosis multiple", "meningitis", "encefalitis", "glasgow", "paralisis facial", "ataxia", "temblor", "guillain"] },
      { tema: "Salud Mental", icon: "💬", cert: "Médico Psiquiatra", kw: ["psiquiatr", "depresion", "ansiedad", "psicosis", "esquizofrenia", "bipolar", "alcohol", "tabaquismo", "drogadiccion", "suicid", "insomnio", "panico", "estres postraumatico", "delirium"] },
      { tema: "Dermatología", icon: "🧴", cert: "Médico Dermatólogo", kw: ["dermat", "erupcion", "exantema", "psoriasis", "eccema", "acne", "impetigo", "celulitis", "herpes", "micosis", "tiña", "escabiosis", "sarna", "melanoma", "ulcera cutanea", "lesion cutanea"] },
      { tema: "Cirugía", icon: "🔪", cert: "Médico Cirujano", kw: ["cirugia", "quirurgic", "postoperatorio", "laparotom", "laparoscop", "apendicectomia", "colecistectomia", "sutura", "absceso", "drenaje", "quemadura", "injerto", "ulcera perforada", "eventracion", "incision", "preoperatorio", "anestesia", "herida"] },
      { tema: "Traumatología", icon: "🦵", cert: "Médico Traumatólogo", kw: ["fractura", "luxacion", "esguince", "traumatismo", "trauma", "contusion", "fractura expuesta", "sindrome compartimental", "raquis", "columna", "cadera", "femur", "tibia", "humero", "rodilla", "hombro", "herida por arma"] },
      { tema: "Urología", icon: "🚻", cert: "Médico Urólogo", kw: ["urolog", "prostata", "prostatico", "psa", "testiculo", "escroto", "torsion testicular", "fimosis", "hidrocele", "varicocele", "incontinencia urinaria", "cateter vesical", "vejiga", "disfuncion erectil"] },
      { tema: "Oftalmología", icon: "👁️", cert: "Médico Oftalmólogo", kw: ["oftalm", "ocular", "agudeza visual", "conjuntivitis", "glaucoma", "catarata", "retinopatia", "macula", "ojo rojo", "queratitis", "uveitis", "estrabismo", "ceguera", "fondo de ojo", "papiledema"] },
      { tema: "Otorrinolaringología", icon: "👂", cert: "Médico Otorrino", kw: ["otorrino", "oido", "otitis", "sordera", "hipoacusia", "tinnitus", "faringe", "amigdal", "sinusitis", "rinitis", "epistaxis", "laringe", "disfonia", "adenoides"] },
      { tema: "Oncología", icon: "🎗️", cert: "Médico Oncólogo", kw: ["cancer", "neoplasia", "carcinoma", "metastasis", "quimioterapia", "radioterapia", "cuidados paliativos", "paliativo", "tumor"] },
      { tema: "Emergencias", icon: "🚑", cert: "Médico Emergenciólogo", kw: ["urgenc", "emergenc", "shock", "sepsis", "septic", "paro cardiaco", "reanimacion", "rcp", "politraumat", "triaje", "intoxicacion", "envenenamiento", "mordedura", "ahogamiento", "desfibrilacion"] },
      { tema: "Epidemiología", icon: "📊", cert: "Médico Epidemiólogo", kw: ["epidemi", "vigilancia", "brote", "epidemia", "pandemia", "prevalencia", "incidencia", "mortalidad", "morbilidad", "tamizaje", "sensibilidad", "especificidad", "valor predictivo", "factor de riesgo", "cuarentena", "aislamiento"] },
      { tema: "Bioestadística", icon: "📈", cert: "Médico Bioestadístico", kw: ["estadistic", "desviacion estandar", "varianza", "intervalo de confianza", "p valor", "chi cuadrado", "t de student", "anova", "regresion", "odds ratio", "riesgo relativo", "muestreo", "sesgo", "aleatorio"] },
      { tema: "Ética y Legal", icon: "⚖️", cert: "Médico Legista", kw: ["etica", "bioetica", "consentimiento informado", "confidencialidad", "secreto medico", "mala praxis", "negligencia", "iatrogenia", "certificado de defuncion", "medicina legal", "autopsia", "responsabilidad medica", "derechos del paciente", "objecion de conciencia"] },
      { tema: "Gestión", icon: "🏥", cert: "Médico Gestor", kw: ["gestion", "administrativ", "presupuesto", "tarifario", "referencia", "contrareferencia", "nivel de atencion", "establecimiento de salud", "recurso humano", "calidad de atencion", "acreditacion", "planeamiento", "historia clinica"] },
      { tema: "Medicina Interna", icon: "🩺", cert: "Médico Internista", kw: ["medicina interna", "clinica medica"] },
      // Temas del temario oficial ASPEFAM/MINSA que faltaban (T-21)
      { tema: "Infectología", icon: "🦠", cert: "Médico Infectólogo", kw: ["vih", "sida", "malaria", "paludismo", "dengue", "leptospir", "bartonel", "leishmani", "rabia", "brucel", "salmonel", "fiebre tifoidea", "fiebre amarilla", "ofidi", "zika", "chikungu", "sifilis", "gonorrea", "infeccion de transmision sexual"] },
      { tema: "Salud Pública", icon: "🌎", cert: "Médico Salubrista", kw: ["salud publica", "promocion de la salud", "atencion primaria", "participacion comunitaria", "agente comunitario", "determinantes", "salud ambiental", "salud ocupacional", "estrategia sanitaria", "inmunizacion", "esquema de vacunacion", "curso de vida", "intercultural"] },
      { tema: "Ciencias Básicas", icon: "🧬", cert: "Médico Fisiólogo", kw: ["anatomi", "histolog", "embriolog", "fisiolog", "bioquimic", "biologia molecular", "farmacocinetica", "farmacodinamia", "mecanismo de accion"] },
      { tema: "Investigación", icon: "🔬", cert: "Médico Investigador", kw: ["investigacion", "diseño de estudio", "ensayo clinico", "estudio de cohorte", "casos y controles", "estudio transversal", "hipotesis", "variable", "protocolo de investigacion", "comite de etica en investigacion"] }
    ];
    // Prefijo de palabra: "pediatr" casa con "pediatría". (Antes el \b solo aplicaba al primer y último término.)
    TOPIC_KEYWORDS.forEach(function (k) { k.re = new RegExp("\\b(?:" + k.kw.join("|") + ")", "i"); });
    function autoTopicOf(exam, q) {
      const metaTopic = q && q.meta && q.meta.tema ? cleanTopic(q.meta.tema) : "";
      if (metaTopic) return metaTopic;
      const stem = String((q && q.stem) || "");
      for (let i = 0; i < TOPIC_KEYWORDS.length; i++) {
        if (TOPIC_KEYWORDS[i].re.test(stem)) return TOPIC_KEYWORDS[i].tema;
      }
      return "General";
    }
    const AUTO_TOPIC_MEMO = {};
    function topicOf(exam, q) {
      const manual = topicOverride(exam, q && q.n);
      if (manual) return manual;
      const k = exam + ":" + (q && q.n);
      if (!(k in AUTO_TOPIC_MEMO)) AUTO_TOPIC_MEMO[k] = autoTopicOf(exam, q);
      return AUTO_TOPIC_MEMO[k];
    }

    // ===== Certificación por tema (RN-30, RN-31) =====
    const CERT_MIN_POOL = APP_CONFIG.reglas.certMinPreguntasTema;  // RN-30
    const CERT_MAX_Q = APP_CONFIG.reglas.certMaxPreguntas;          // RN-31
    const CERT_PASS_RATIO = APP_CONFIG.reglas.certAprobacion;       // RN-31
    let CERT_POOL_CACHE = null;
    function certPools() {
      if (!CERT_POOL_CACHE) {
        CERT_POOL_CACHE = {};
        Object.keys(EXAMES).forEach(function (e) {
          (EXAMES[e] || []).forEach(function (q) {
            const t = topicOf(e, q);
            CERT_POOL_CACHE[t] = (CERT_POOL_CACHE[t] || 0) + 1;
          });
        });
      }
      return CERT_POOL_CACHE;
    }
    function certTopics() {
      const pools = certPools();
      return TOPIC_KEYWORDS.filter(function (k) { return (pools[k.tema] || 0) >= CERT_MIN_POOL; });
    }
    function certInfo(tema) { return TOPIC_KEYWORDS.filter(function (k) { return k.tema === tema; })[0] || null; }
    // El miniquiz sale de la sección activa (Salud Ocupacional o ENAM): su tamaño se mide ahí, no en todo el banco
    function certSize(tema) { return Math.min(CERT_MAX_Q, specPools(activeArea)[tema] || 0); }
    function certPassMark(n) { return Math.ceil(n * CERT_PASS_RATIO); }
    function certTopicFor(text) {
      const s = String(text || "");
      if (s.trim().length < 3) return null;
      const list = certTopics();
      for (let i = 0; i < list.length; i++) {
        if (list[i].re.test(s) || s.toLowerCase().indexOf(list[i].tema.toLowerCase()) !== -1) return list[i].tema;
      }
      return null;
    }
    function certEarned(p, tema) { return !!(p.certs && p.certs[tema] && p.certs[tema].earnedAt); }

    let certPending = null;
    function offerCert(tema) {
      const info = certInfo(tema);
      const modal = document.getElementById("certModal");
      if (!info || !modal) return;
      const n = certSize(tema);
      certPending = tema;
      const ci = document.getElementById("certIcon"); if (ci) ci.innerHTML = specArt(tema, "xl");
      setText("certTitle", "¿Certificas " + tema + "?");
      const txt = document.getElementById("certText");
      if (txt) txt.innerHTML = "El banco tiene preguntas de <b>" + escapeHtml(tema) + "</b>. Rinde un miniquiz de <b>" + n +
        " preguntas</b> (≈ " + SEG_Q + " s c/u) y, si aciertas al menos <b>" + certPassMark(n) + " de " + n + "</b>, ganas la medalla <b>" +
        escapeHtml(certName(info)) + "</b>.";
      modal.hidden = false;
      const yes = document.getElementById("certYes");
      if (yes) yes.focus();
    }
    function closeCertModal() {
      const modal = document.getElementById("certModal");
      if (modal) modal.hidden = true;
      certPending = null;
    }
    function startCertQuiz(tema) {
      const n = certSize(tema);
      if (n < 1) { showToast("No hay preguntas de este tema en el banco."); return; }
      if (flash.phase === "exam" && !flash.finished && !confirm("Hay un Flash en curso. ¿Salir y empezar el miniquiz de " + tema + "?")) return;
      switchView("practicar");
      const btn = document.querySelector('.mode-btn[data-mode="flash"]');
      if (btn) btn.click();
      flash.exams = [];
      flash.topic = tema;
      flash.n = n;
      flash.cert = { tema: tema };
      flashSetPhase("config");
      flashRenderExamChips();
      flashRenderTopics();
      flashRenderConfig();
      flashStart();
      window.scrollTo({ top: 0, behavior: "smooth" });
      showToast("Miniquiz de " + tema + ": " + n + " preguntas. ¡Tú puedes!", "gold");
    }
    function recordCertAttempt(tema, ok, n) {
      const p = loadProgress();
      const rec = p.certs[tema] || { attempts: 0, bestOk: 0, bestN: 0, earnedAt: null };
      rec.attempts = (rec.attempts || 0) + 1;
      if (!rec.bestN || ok / n > rec.bestOk / rec.bestN) { rec.bestOk = ok; rec.bestN = n; }
      const passed = n > 0 && ok >= certPassMark(n);
      if (passed && !rec.earnedAt) rec.earnedAt = new Date().toISOString();
      p.certs[tema] = rec;
      saveProgress(p);
      evaluateBadges();
      renderTasks();
      renderPlan();
      return passed;
    }
    function topicGroups() {
      const res = {};
      Object.keys(EXAMES).forEach(function (e) {
        const map = {};
        (EXAMES[e] || []).forEach(function (q) {
          const t = topicOf(e, q);
          if (!map[t]) map[t] = { tema: t, exam: e, keys: [] };
          map[t].keys.push(e + ":" + q.n);
        });
        res[e] = Object.keys(map).map(function (t) { return map[t]; });
      });
      return res;
    }
    function flashKeys() {
      if (flash.keysOverride && flash.keysOverride.length) {
        const idxK = qIndex();
        return flash.keysOverride.filter(function (k) { return idxK[k]; }).map(function (k) {
          const ex = examOfKey(k); return { exam: ex, q: idxK[k], tema: topicOf(ex, idxK[k]) };
        });
      }
      const all = examsOfArea(activeArea);
      const keys = (flash.exams && flash.exams.length) ? flash.exams : all;
      const examList = keys;
      const sel = flashSelectedTopics();
      const items = [];
      examList.forEach(function (k) {
        const qs = EXAMES[k] || [];
        let pool = sel.length ? qs.filter(function (q) { return sel.indexOf(topicOf(k, q)) !== -1; }) : qs;
        if (flash.offArea) pool = pool.filter(function (q) { return ((q.meta || {}).area) === flash.offArea; });
        for (let i = 0; i < pool.length; i++) items.push({ exam: k, q: pool[i], tema: topicOf(k, pool[i]) });
      });
      return items;
    }

    function flashShuffle(arr) {
      const a = arr.slice();
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const t = a[i]; a[i] = a[j]; a[j] = t;
      }
      return a;
    }

    function flashFmt(ms) {
      let s = Math.max(0, Math.ceil(ms / 1000));
      const m = Math.floor(s / 60);
      const sec = s % 60;
      return (m < 10 ? "0" : "") + m + ":" + (sec < 10 ? "0" : "") + sec;
    }

    function flashSetPhase(ph) {
      const map = { config: "flashPhaseConfig", exam: "flashPhaseExam", done: "flashPhaseDone" };
      Object.keys(map).forEach(function (k) {
        const el = document.getElementById(map[k]);
        if (el) el.hidden = (k !== ph);
      });
      flash.phase = ph;
      document.body.classList.toggle("in-exam", ph === "exam");
      if (ph === "exam") closeCoach();
    }

    function flashExamKeysAll() { return examsOfArea(activeArea); }
    function flashExamKeys() {
      if (flash.exams && flash.exams.length) return flash.exams.slice();
      return examsOfArea(activeArea);
    }

    function flashRenderExamChips() {
      const list = document.getElementById("flashExamList");
      if (!list) return;
      list.innerHTML = "";
      const allBtn = document.getElementById("flashExamAll");
      if (allBtn) allBtn.classList.toggle("selected", !flash.exams || flash.exams.length === 0);
      // Siempre se listan TODOS los exámenes de la sección (antes solo los ya elegidos y no se podía sumar otro)
      flashExamKeysAll().forEach(function (k) {
        const b = document.createElement("button");
        b.type = "button";
        // Opción múltiple: sin ninguno marcado = "Todos" (el botón de abajo queda resaltado)
        const selected = !!flash.exams && flash.exams.indexOf(k) !== -1;
        b.className = "chip" + (selected ? " selected" : "");
        b.setAttribute("aria-pressed", selected ? "true" : "false");
        b.textContent = ((EXAM_LABELS[k] && EXAM_LABELS[k].label) || k) + (selected ? " ✓" : "");
        b.dataset.exam = k;
        b.addEventListener("click", function () {
          flash.exams = (flash.exams || []).slice();
          const i = flash.exams.indexOf(k);
          if (i >= 0) flash.exams.splice(i, 1); else flash.exams.push(k);
          if (flash.exams.length === flashExamKeysAll().length) flash.exams = [];
          flashRenderExamChips();
          flashRenderTopics();
          flashRenderConfig();
        });
        list.appendChild(b);
      });
    }

    function flashRenderTopics() {
      const list = document.getElementById("flashTopicList");
      if (!list) return;
      list.innerHTML = "";
      const groups = topicGroups();
      const groupKeys = (flash.exams && flash.exams.length) ? flash.exams : examsOfArea(activeArea);
      const temas = {};
      groupKeys.forEach(function (e) {
        (groups[e] || []).forEach(function (g) { temas[g.tema] = (temas[g.tema] || 0) + g.keys.length; });
      });
      // Selección múltiple de temas: flash.topics; flash.topic queda solo si hay exactamente uno.
      // T-38: selector agrupado (4 bloques), buscador y tarjetas con el color de cada especialidad.
      const sel = flashSelectedTopics();
      const q = plainText((document.getElementById("flashTopicSearch") || {}).value || "").trim();
      const used = {};
      let html = "";
      TOPIC_BLOCKS.forEach(function (B) {
        const ts = B.temas.filter(function (t) { return temas[t]; });
        used[B.id] = 1; ts.forEach(function (t) { used["t:" + t] = 1; });
        html += topicBlockHTML(B, ts, temas, sel, q);
      });
      const others = Object.keys(temas).filter(function (t) { return !used["t:" + t]; }).sort(function (a, b) { return a.localeCompare(b, "es"); });
      if (others.length) html += topicBlockHTML({ id: "otros", name: "Otros temas", icon: "✨" }, others, temas, sel, q);
      list.innerHTML = html || '<p class="muted">No hay temas con ese nombre.</p>';
      const totalSel = sel.reduce(function (s, t) { return s + (temas[t] || 0); }, 0);
      const sum = document.getElementById("flashTopicSummary");
      if (sum) sum.innerHTML = sel.length
        ? "<b>" + sel.length + (sel.length === 1 ? " tema" : " temas") + "</b> · " + totalSel + ' preguntas <button type="button" class="tp-clear" id="flashTopicClear">Limpiar ✕</button>'
        : "Todos los temas · toca para elegir uno o varios";
      const fi = document.getElementById("flashTopicsFoldInfo");
      if (fi) fi.textContent = sel.length ? "· " + sel.length + (sel.length === 1 ? " tema elegido" : " temas elegidos") : "· todos · toca para elegir";
      const fold = document.getElementById("flashTopicsFold");
      if (fold && sel.length && !fold.dataset.touched) { fold.open = true; fold.dataset.touched = "1"; }
      const all = document.getElementById("flashTopicAll");
      if (all) {
        all.classList.toggle("selected", sel.length === 0);
        all.onclick = function () { flash.topic = null; flash.topics = []; flashRenderTopics(); flashRenderConfig(); };
      }
    }
    const TOPIC_BLOCKS = [
      { id: "grandes", name: "Grandes áreas", icon: "⭐", temas: ["Pediatría y Neonatología", "Ginecología", "Cirugía", "Emergencias", "Medicina Interna"] },
      { id: "clinicas", name: "Especialidades clínicas", icon: "🩺", temas: ["Infectología", "Cardiología", "Neumología", "Gastroenterología", "Neurología", "Endocrinología", "Nefrología", "Hematología", "Reumatología", "Salud Mental", "Dermatología", "Inmunología", "Oncología"] },
      { id: "quirurgicas", name: "Especialidades quirúrgicas", icon: "🔪", temas: ["Traumatología", "Urología", "Oftalmología", "Otorrinolaringología"] },
      { id: "publica", name: "Salud pública y transversales", icon: "🌎", temas: ["Salud Pública", "Epidemiología", "Bioestadística", "Gestión", "Ética y Legal", "Investigación", "Ciencias Básicas"] }
    ];
    function topicBlockHTML(B, ts, temas, sel, q) {
      const vis = q ? ts.filter(function (t) { return plainText(t).indexOf(q) !== -1; }) : ts;
      if (!vis.length) return "";
      const allOn = ts.length && ts.every(function (t) { return sel.indexOf(t) !== -1; });
      const n = ts.reduce(function (s, t) { return s + temas[t]; }, 0);
      return '<section class="tp-block"><div class="tp-head"><span>' + B.icon + " <b>" + escapeHtml(B.name) + "</b> <small>" + n + "</small></span>" +
        (ts.length > 1 ? '<button type="button" class="tp-all" data-block="' + B.id + '" data-temas="' + escapeHtml(ts.join("|")) + '">' + (allOn ? "Quitar todos" : "Elegir todos") + "</button>" : "") + "</div>" +
        '<div class="tp-grid">' + vis.map(function (t) {
          const on = sel.indexOf(t) !== -1;
          return '<button type="button" class="topic-tile' + (on ? " selected" : "") + '" data-topic="' + escapeHtml(t) + '" aria-pressed="' + on + '" style="--sc:' + (SPEC_ART[t] || SPEC_ART.General).c + '">' +
            specArt(t, "sm") + '<span class="tt-name">' + escapeHtml(t) + '</span><span class="tt-n">' + temas[t] + "</span>" + (on ? '<span class="tt-check">✓</span>' : "") + "</button>";
        }).join("") + "</div></section>";
    }
    function setFlashTopics(cur) {
      flash.topics = cur;
      flash.topic = cur.length === 1 ? cur[0] : null;
      flashRenderTopics();
      flashRenderConfig();
    }
    function bindTopicPicker() {
      const list = document.getElementById("flashTopicList");
      if (list) list.addEventListener("click", function (ev) {
        const tile = ev.target.closest(".topic-tile");
        if (tile) {
          const t = tile.dataset.topic, cur = flashSelectedTopics().slice(), i = cur.indexOf(t);
          if (i >= 0) cur.splice(i, 1); else cur.push(t);
          setFlashTopics(cur); return;
        }
        const ab = ev.target.closest(".tp-all");
        if (ab) {
          const ts = ab.dataset.temas.split("|"), cur = flashSelectedTopics().slice();
          const allOn = ts.every(function (t) { return cur.indexOf(t) !== -1; });
          setFlashTopics(allOn ? cur.filter(function (t) { return ts.indexOf(t) === -1; }) : cur.concat(ts.filter(function (t) { return cur.indexOf(t) === -1; })));
        }
      });
      const sum = document.getElementById("flashTopicSummary");
      if (sum) sum.addEventListener("click", function (ev) { if (ev.target.closest("#flashTopicClear")) setFlashTopics([]); });
      const s = document.getElementById("flashTopicSearch");
      if (s) s.addEventListener("input", flashRenderTopics);
    }
    function flashSelectedTopics() {
      if (flash.topics && flash.topics.length) return flash.topics;
      return flash.topic ? [flash.topic] : [];
    }

    function flashRenderConfig() {
      const nVal = document.getElementById("flashCustomN");
      const timeEl = document.getElementById("flashTime");
      const timeREl = document.getElementById("flashTimeR");
      document.querySelectorAll("#flashPhaseConfig .q-chip").forEach(function (b) {
        b.classList.toggle("selected", String(flash.n) === b.getAttribute("data-n"));
      });
      if (nVal) nVal.value = String(flash.n);
      const ms = (flash.n || 0) * FLASH_TIME_PER_Q_MS;
      const s = Math.ceil(ms / 1000);
      const m = Math.floor(s / 60);
      const sec = s % 60;
      const tstr = (m < 10 ? "0" : "") + m + ":" + (sec < 10 ? "0" : "") + sec;
      if (timeEl) timeEl.textContent = tstr;
      if (timeREl) timeREl.textContent = SEG_Q + " s por pregunta";
      renderMusic();
      const poolEl = document.getElementById("flashPoolInfo");
      if (poolEl) {
        const sel = flashSelectedTopics();
        const avail = flashKeys().length;
        poolEl.innerHTML = (sel.length ? "<b>" + sel.length + (sel.length === 1 ? " tema" : " temas") + "</b> elegidos · " : "Todos los temas · ") +
          "<b>" + avail + "</b> preguntas disponibles" + (avail && flash.n > avail ? ' · <span class="warn-txt">tu Flash será de ' + avail + "</span>" : "");
      }
    }

    function flashStart() {
      let n = parseInt(String(flash.n || 0), 10);
      if (isNaN(n) || n < 1) {
        showToast("Elige cuántas preguntas quieres (mínimo 1).", "bad");
        const inp = document.getElementById("flashCustomN"); if (inp) inp.focus();
        return;
      }
      const pool = flashKeys();
      if (!pool.length) { showToast("No hay preguntas con ese filtro. Prueba con otro examen o tema.", "bad"); return; }
      if (n > pool.length) showToast("Solo hay " + pool.length + " preguntas disponibles: tu Flash será de " + pool.length + ".", "bad");
      const count = Math.min(n, pool.length);
      let chosen;
      if (flash.keysOverride && flash.keepOrder) chosen = pool.slice(0, count); // T-50: las preguntas del día ya vienen ordenadas
      else {
        chosen = flashShuffle(pool).slice(0, count);
        if (!flash.real) chosen = interleaveBy(chosen, function (it) { return it.tema; }); // T-50 intercalado (RN-46)
      }
      flash.n = count;
      flash.items = chosen;
      flash.idx = 0;
      flash.picked = null;
      flash.marks = {};
      flash.status = "running";
      flash.startedAt = Date.now();
      flash.totalMs = flash.n * FLASH_TIME_PER_Q_MS;
      flash.remainingMs = flash.totalMs;
      flash.finished = false;
      flash.recorded = false;
      flash.certRecorded = false;
      flashSetPhase("exam");
      flashRenderExam();
      flashStartTimer();
    }

    function flashRenderExam() {
      const host = document.getElementById("flashCardHost");
      const counter = document.getElementById("flashCounter");
      const bar = document.getElementById("flashProgressBar");
      if (!host) return;
      if (flash.idx >= flash.items.length) { flashFinish(); return; }
      const item = flash.items[flash.idx];
      const q = item.q;
      host.innerHTML = "";
      const card = document.createElement("div");
      card.className = "flash-q";
      const head = document.createElement("div");
      head.className = "q-head";
      const num = document.createElement("span");
      num.className = "q-num";
      num.textContent = "P. " + q.n;
      const tag = document.createElement("span");
      tag.className = "q-exam-tag";
      tag.textContent = EXAM_LABELS[item.exam] ? EXAM_LABELS[item.exam].label : item.exam;
      head.appendChild(num);
      head.appendChild(tag);
      const rep = document.createElement("button");
      rep.type = "button"; rep.className = "q-tool q-report fl-report"; rep.title = "Reportar un error en esta pregunta"; rep.setAttribute("aria-label", "Reportar pregunta");
      head.appendChild(rep);
      paintReportBtn(rep, item.exam, q.n);
      card.appendChild(head);
      const qt = document.createElement("div");
      qt.className = "q-text";
      qt.textContent = q.stem;
      card.appendChild(qt);
      const optsDiv = document.createElement("div");
      optsDiv.className = "opts";
      for (const o of q.opts) {
        const ot = document.createElement("div");
        ot.className = "opt flash-opt";
        ot.dataset.l = o.charAt(0);
        const l = document.createElement("span");
        l.className = "letra";
        l.textContent = o.charAt(0);
        const sp = document.createElement("span");
        sp.textContent = o.slice(2).trim();
        ot.appendChild(l);
        ot.appendChild(sp);
        optsDiv.appendChild(ot);
      }
      card.appendChild(optsDiv);
      host.appendChild(card);
      flash.qStart = Date.now(); // T-34: tiempo por pregunta
      const fb = document.getElementById("flashFeedback");
      if (fb) { fb.innerHTML = ""; fb.className = "flash-feedback"; }
      const next = document.getElementById("flashNext");
      if (next) { next.hidden = true; next.disabled = true; }
      if (counter) counter.textContent = (flash.real ? "🎓 " : "") + "Pregunta " + (flash.idx + 1) + " / " + flash.n;
      if (bar) bar.style.width = String(((flash.idx + 1) / flash.n) * 100) + "%";
      // Al volver a una pregunta ya respondida (simulacro oficial), se restaura la selección
      const prevM = flash.marks[flash.idx];
      if (prevM && prevM.answered) {
        const el = host.querySelector('.flash-opt[data-l="' + prevM.picked + '"]');
        if (el) { el.classList.add("selected"); flashEvaluateMark(true); }
      }
      if (flash.real && next) {
        next.hidden = false; next.disabled = false;
        next.textContent = (flash.idx + 1 >= flash.items.length) ? "📨 Entregar simulacro" : "Siguiente →";
      }
      renderFlashNav();
      if (TTS_AUTO) flashSpeakCurrent();
    }

    function flashEvaluateMark(restoring) {
      const host = document.getElementById("flashCardHost");
      if (!host) return;
      const pickedEl = host.querySelector(".opt.flash-opt.selected");
      const picked = pickedEl ? pickedEl.dataset.l : null;
      if (!picked) { return; }
      flash.picked = picked;
      const item = flash.items[flash.idx];
      const ok = picked === item.q.ans.letra;
      const prevDoubt = !!(flash.marks[flash.idx] && flash.marks[flash.idx].doubt);
      const prevMs = flash.marks[flash.idx] && flash.marks[flash.idx].ms;
      flash.marks[flash.idx] = { picked: picked, correct: ok, answered: true, doubt: prevDoubt, ms: prevMs || Math.max(0, Date.now() - (flash.qStart || Date.now())) };
      // Las respuestas del Flash también cuentan para "preguntas de hoy" y la meta diaria (no tocan serums_marks)
      if (!restoring) trackAnswer(item.exam, item.q.n, ok);
      const fb = document.getElementById("flashFeedback");
      if (flash.real) {
        // Simulacro oficial: como el examen real, no se dice si acertó hasta entregar
        if (fb) { fb.className = "flash-feedback saved"; fb.textContent = "✔ Respuesta guardada (" + picked + "), es definitiva. Puedes revisar las anteriores o seguir."; }
        host.querySelectorAll(".opt.flash-opt").forEach(function (o) { o.classList.remove("correct", "wrong"); });
        const nx = document.getElementById("flashNext");
        if (nx) { nx.hidden = false; nx.disabled = false; }
        renderFlashNav();
        return;
      }
      if (!restoring) fxSession(ok);
      if (!restoring && TTS_AUTO) ttsSpeak(ok ? "Correcto." : "Incorrecto.", true);
      if (fb) {
        fb.innerHTML = "";
        fb.className = "flash-feedback " + (ok ? "ok" : "bad");
        const b = document.createElement("b");
        b.textContent = ok ? "¡Correcto! " : "Incorrecto. ";
        fb.appendChild(b);
        fb.appendChild(document.createTextNode(ok ? pickLine(PRAISE) : "Respuesta definitiva; al final verás la clave y la tendrás en tu repaso."));
        const dz = document.createElement("button");
        dz.type = "button"; dz.className = "q-tool flash-doubt" + (flash.marks[flash.idx].doubt ? " on" : "");
        dz.textContent = "🤔 La dudé";
        dz.title = "Si la respondiste con duda, volverá en tu repaso";
        fb.appendChild(dz);
      }
      host.querySelectorAll(".opt.flash-opt").forEach(function (o) { o.classList.remove("correct", "wrong"); });
      if (pickedEl) pickedEl.classList.add(ok ? "correct" : "wrong");
      if (!restoring) fxAnswer(host, pickedEl, ok, null);
      const next = document.getElementById("flashNext");
      if (next) {
        next.hidden = false; next.disabled = false;
        next.textContent = (flash.idx + 1 >= flash.items.length) ? "Ver mi resultado" : "Siguiente →";
      }
      renderFlashNav();
    }

    function flashMark() {
      const host = document.getElementById("flashCardHost");
      if (!host) return false;
      const pickedEl = host.querySelector(".opt.flash-opt.selected");
      const picked = pickedEl ? pickedEl.dataset.l : null;
      if (!picked) return false;
      flashEvaluateMark();
      return true;
    }

    function flashNext() {
      if (flash.idx + 1 >= flash.items.length) { if (flash.real) flashSubmit(); else flashFinish(); return; }
      flash.idx = flash.idx + 1;
      flash.picked = null;
      flashRenderExam();
    }

    let flashTimerInt = null;
    function flashStartTimer() {
      flashStopTimer();
      flashTimerInt = setInterval(function () {
        flash.remainingMs = Math.max(0, flash.remainingMs - 1000);
        const t = document.getElementById("flashTimer");
        if (t) t.textContent = flashFmt(flash.remainingMs);
        const tl = document.getElementById("flashTimer");
        if (tl) {
          tl.classList.toggle("low", flash.remainingMs <= 10000 && flash.remainingMs > 0);
          tl.classList.toggle("warn", flash.remainingMs <= 60000 && flash.remainingMs > 10000);
        }
        if (flash.remainingMs <= 0) { clearInterval(flashTimerInt); flashTimerInt = null; flashFinish(); }
      }, 1000);
    }
    function flashStopTimer() { if (flashTimerInt) { clearInterval(flashTimerInt); flashTimerInt = null; } }

    function flashFinish() {
      if (flash.finished) return;
      flash.status = "done";
      flash.finished = true;
      flashStopTimer();
      const total = flash.items.length;
      let okCount = 0;
      for (let i = 0; i < flash.items.length; i++) {
        const m = flash.marks[i];
        if (m && m.answered && m.correct) okCount++;
      }
      if (!flash.recorded) {
        // Repaso espaciado: cada respuesta del Flash entra al sistema (falladas y dudadas vuelven mañana)
        flash.items.forEach(function (it, i) {
          const m = flash.marks[i];
          if (m && m.answered) srsAnswer(it.exam + ":" + it.q.n, !!m.correct, !!m.doubt);
        });
        flash.recorded = true;
        const badKeys = flash.items.filter(function (it, i) { const m = flash.marks[i]; return !(m && m.answered && m.correct); }).map(function (it) { return it.exam + ":" + it.q.n; });
        const kind = flash.real ? "oficial" : flash.session ? "sesion" : flash.cert ? "cert" : flash.keysOverride ? "repaso" : (flashSelectedTopics().length ? "tema" : "flash");
        const times = {};
        flash.items.forEach(function (it, i) {
          const m = flash.marks[i];
          if (!m || !m.ms) return;
          const g = ((it.q.meta || {}).area) || "Otras";
          const t = times[g] || (times[g] = [0, 0]); t[0] += Math.min(m.ms, 600000); t[1]++;
        });
        recordFlashSession(okCount, total, flash.exams, Math.max(0, (flash.totalMs || 0) - (flash.remainingMs || 0)), { kind: kind, bad: badKeys, times: times });
      }
      const scoreEl = document.getElementById("flashScore");
      const pctScore = total ? Math.round((okCount / total) * 100) : 0;
      if (scoreEl) {
        const C = 2 * Math.PI * 52;
        const line = pctScore >= 90 ? "Rendiste a ritmo de examen real. ¡Vas volando!"
          : pctScore >= 75 ? "¡Aprobado con todo! Así se prepara un examen."
          : pctScore >= 50 ? "Buen avance. Repasa las falladas y sube de nivel."
          : "Hoy descubriste " + (total - okCount) + " preguntas para reforzar. Eso también es avanzar.";
        scoreEl.innerHTML =
          '<div class="score-ring"><svg viewBox="0 0 120 120" aria-hidden="true">' +
          '<defs><linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8b7cf6"/><stop offset="1" stop-color="#2bb3a3"/></linearGradient></defs>' +
          '<circle class="ring-bg" cx="60" cy="60" r="52" fill="none" stroke-width="12"/>' +
          '<circle class="ring-fg" cx="60" cy="60" r="52" fill="none" stroke-width="12" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="' + C.toFixed(1) + '" data-to="' + (C * (1 - pctScore / 100)).toFixed(1) + '"/></svg>' +
          '<div class="ring-txt"><div><div class="ring-pct">' + pctScore + '%</div><div class="ring-sub">' + okCount + ' de ' + total + ' correctas</div></div></div></div>' +
          '<p class="done-line">' + escapeHtml(line) + '</p>' + flashPaceLine();
        const fg = scoreEl.querySelector(".ring-fg");
        requestAnimationFrame(function () { requestAnimationFrame(function () { if (fg) fg.style.strokeDashoffset = fg.dataset.to; }); });
        if (!flash.cert && total >= 5 && pctScore >= 75) setTimeout(fxCelebrate, 350);
      }
      const listEl = document.getElementById("flashDoneList");
      if (listEl) {
        listEl.innerHTML = "";
        const itemsHtml = [];
        flash.items.forEach(function (it, i) {
          const m = flash.marks[i];
          const ok = m && m.answered && m.correct;
          const tu = m && m.answered ? m.picked : null;
          const row = document.createElement("div");
          row.className = "flash-list-item " + (ok ? "ok" : "bad");
          const head = document.createElement("div");
          head.className = "q-head";
          const num = document.createElement("span");
          num.className = "q-num";
          num.textContent = "P. " + it.q.n;
          const tag = document.createElement("span");
          tag.className = "q-exam-tag";
          tag.textContent = EXAM_LABELS[it.exam] ? EXAM_LABELS[it.exam].label : it.exam;
          head.appendChild(num);
          head.appendChild(tag);
          row.appendChild(head);
          const qt = document.createElement("div");
          qt.className = "q-text";
          qt.textContent = it.q.stem;
          row.appendChild(qt);
          const tuTxt = tu ? (tu + ". " + it.q.opts.filter(function (o) { return o.charAt(0) === tu; })[0].slice(2).trim()) : "Sin responder";
          const acTxt = it.q.ans.letra + ". " + it.q.ans.texto;
          const ansDiv = document.createElement("div");
          ansDiv.className = "ans";
          ansDiv.innerHTML = "<b>Tu respuesta:</b> " + escapeHtml(tuTxt) + " &nbsp;·&nbsp; <b>Clave:</b> " + escapeHtml(acTxt);
          row.appendChild(ansDiv);
          // Adéntrate con la IA también en el resultado del Flash (acertadas, falladas y sin responder)
          const ia = document.createElement("a");
          ia.className = "ia-btn deep-btn flash-ia";
          ia.href = deepUrl(it.q, tu || null);
          ia.target = "_blank";
          ia.rel = "noopener";
          ia.textContent = "Adéntrate en esta pregunta con la IA";
          row.appendChild(ia);
          const kk = it.exam + ":" + it.q.n;
          const starred = !!(rvGet(kk) || {}).star;
          const sb = document.createElement("button");
          sb.type = "button"; sb.className = "q-tool flash-star" + (starred ? " on" : ""); sb.dataset.key = kk;
          sb.textContent = starred ? "★ Guardada" : "☆ Guardar";
          row.appendChild(sb);
          itemsHtml.push(row);
        });
        const bads = itemsHtml.filter(function (r) { return r.classList.contains("bad"); });
        const oks = itemsHtml.filter(function (r) { return r.classList.contains("ok"); });
        if (bads.length) {
          const d1 = document.createElement("details");
          d1.className = "done-review";
          d1.open = bads.length <= 5;
          d1.innerHTML = "<summary>Repasar " + bads.length + (bads.length === 1 ? " pregunta a reforzar" : " preguntas a reforzar") + " ▾</summary>";
          const l1 = document.createElement("div"); l1.className = "flash-list";
          bads.forEach(function (r) { l1.appendChild(r); });
          d1.appendChild(l1); listEl.appendChild(d1);
        }
        if (oks.length) {
          const d2 = document.createElement("details");
          d2.className = "done-review";
          d2.innerHTML = "<summary>Ver " + oks.length + (oks.length === 1 ? " acertada" : " acertadas") + " ▾</summary>";
          const l2 = document.createElement("div"); l2.className = "flash-list";
          oks.forEach(function (r) { l2.appendChild(r); });
          d2.appendChild(l2); listEl.appendChild(d2);
        }
      }
      const topicEl = document.getElementById("flashTopicNote");
      if (flash.topic && topicEl) {
        const okP = okCount;
        const nP = flash.items ? flash.items.length : 0;
        topicEl.style.display = "block";
        topicEl.textContent = "Tema: " + flash.topic + " · " + okP + "/" + nP + " correctas (" + (nP ? Math.round((okP / nP) * 100) : 0) + "%). " + (okP === nP ? "Aprobaste el tema. 🎉" : "No lo lograste: repasa el tema y vuelve a intentarlo cuando quieras.");
        if (flash.cert && !flash.certRecorded) {
          flash.certRecorded = true;
          const tema = flash.cert.tema;
          const info = certInfo(tema);
          const pass = certPassMark(nP);
          const hadIt = certEarned(loadProgress(), tema);
          const passed = recordCertAttempt(tema, okP, nP);
          if (passed) {
            if (!hadIt) setTimeout(fxCelebrate, 350);
            topicEl.textContent = "Certificación " + tema + ": " + okP + "/" + nP + ". " + (hadIt ? "Ya tenías la medalla " : "¡Ganaste la medalla ") + (info ? certName(info) + " " + info.icon : "") + (hadIt ? ". Sigues en forma." : "! 🎉");
          } else {
            topicEl.textContent = "Certificación " + tema + ": " + okP + "/" + nP + ". Necesitas " + pass + " de " + nP + " para la medalla. El intento cuenta como avance: repasa y vuelve a intentarlo.";
          }
        }
      } else if (topicEl) {
        // Varios temas: desglose por tema, el más flojo primero
        const selT = flashSelectedTopics();
        if (flash.real || selT.length > 1) {
          const per = {};
          const offTema = {};
          (OFFICIAL_AREAS[activeArea] || { areas: [] }).areas.forEach(function (a) { offTema[a.area] = a.tema; });
          flash.items.forEach(function (it, i) {
            const g = flash.real ? (((it.q.meta || {}).area) || "Otras") : it.tema;
            const r = per[g] || (per[g] = { ok: 0, n: 0 });
            r.n++;
            const m = flash.marks[i];
            if (m && m.answered && m.correct) r.ok++;
          });
          const rows = Object.keys(per).sort(function (a, b) { return per[a].ok / per[a].n - per[b].ok / per[b].n; });
          topicEl.innerHTML = "<b>" + (flash.real ? "Por área del temario oficial" : "Por tema") + "</b><br>" + rows.map(function (t) {
            const r = per[t], pc = Math.round(r.ok / r.n * 100);
            return '<span class="topic-res">' + specArt(flash.real ? (offTema[t] || "General") : t, "sm") + " " + escapeHtml(t) + ': <b class="pct ' + pctLevel(pc) + '">' + r.ok + "/" + r.n + "</b></span>";
          }).join("") + (rows.length ? '<span class="topic-tip">Refuerza primero: <b>' + escapeHtml(rows[0]) + "</b></span>" : "");
          topicEl.style.display = "block";
        } else topicEl.style.display = "none";
      }
      flashSetPhase("done");
      checkNewGear();
      if (TTS_AUTO) ttsSpeak("Terminaste. " + okCount + " de " + total + " correctas.", true); else ttsStop();
      window.scrollTo({ top: 0, behavior: fxReduced() ? "auto" : "smooth" });
      flushToastQueue();
      if (flash.session) {
        flash.session = false;
        const ps = loadProfile(); ps.sessionDone = todayISO() + ":" + activeArea;
        if (flash.sessionQod) ps.qod = todayISO() + ":" + activeArea; // la pregunta del día iba primera
        flash.sessionQod = null;
        saveProfile(ps);
        showToast("🎯 ¡Preguntas del día completas! " + okCount + " de " + total + ". Pacha está orgullosa.", "gold");
        setTimeout(fxCelebrate, 500);
        renderTodayStrip();
      }
      if (flash.qod) {
        flash.qod = false;
        const pr = loadProfile(); pr.qod = todayISO() + ":" + activeArea; saveProfile(pr);
        showToast(okCount ? "🌟 ¡Pregunta del día resuelta! Mañana te espera otra." : "🌟 Pregunta del día hecha. Mírala con la IA y mañana vamos por otra.", "gold");
        renderTodayStrip();
      }
    }

    function flashExit() {
      flashStopTimer();
      ttsStop();
      flashSetPhase("config");
      flash.picked = null;
      flash.marks = {};
      flash.status = "running";
      flash.finished = false;
      flash.topic = null; flash.topics = [];
      flash.cert = null;
      flash.offArea = null;
      flash.keysOverride = null; flash.keepOrder = false; flash.sessionQod = null;
      flash.real = false; flash.flags = {}; flash.qod = false; flash.session = false;
      flashRenderConfig();
      flashRenderTopics();
    }

    function flashResetAll() {
      flash.phase = "config";
      flash.offArea = null;
      flash.keysOverride = null; flash.keepOrder = false; flash.sessionQod = null;
      flash.real = false; flash.flags = {}; flash.qod = false; flash.session = false;
      flash.n = 20;
      flash.exams = [];
      flash.topic = null; flash.topics = [];
      flash.cert = null;
      flash.items = [];
      flash.idx = 0;
      flash.picked = null;
      flash.marks = {};
      flash.status = "running";
      flash.startedAt = 0;
      flash.remainingMs = 0;
      flash.totalMs = 0;
      flash.finished = false;
      flashSetPhase("config");
      flashRenderExamChips();
      flashRenderTopics();
      flashRenderConfig();
    }

    document.getElementById("flashStart").addEventListener("click", function () { flash.cert = null; flashStart(); });
    document.getElementById("flashExit").addEventListener("click", function () { flashExit(); });
    document.getElementById("flashAgain").addEventListener("click", function () { flashResetAll(); });
    document.getElementById("flashToSimulacro").addEventListener("click", function () {
      const msb = document.getElementById("modeSwitch").querySelector(".mode-btn[data-mode='simulacro']");
      if (msb) msb.classList.add("active");
      document.getElementById("modeSwitch").querySelectorAll(".mode-btn").forEach(function (x) { x.classList.toggle("active", x === msb); });
      document.getElementById("viewFlash").hidden = true;
      document.getElementById("viewSimulacro").hidden = false;
      render();
    });
    // Recap (T-30): tarjeta para compartir con diseño propio, formato historia y paletas a elegir
    document.getElementById("flashSaveImg").addEventListener("click", function () { openRecap("flash"); });
    document.getElementById("flashExamAll").addEventListener("click", function () { flash.exams = []; flashRenderExamChips(); flashRenderTopics(); flashRenderConfig(); });
    document.getElementById("flashCustomN").addEventListener("input", function () { flash.n = parseInt(String(this.value || 20), 10) || 20; flashRenderConfig(); });
    document.querySelectorAll("#flashPhaseConfig .q-chip").forEach(function (b) {
      b.addEventListener("click", function () { flash.n = parseInt(b.getAttribute("data-n"), 10) || 20; flashRenderConfig(); });
    });
    document.getElementById("flashCardHost").addEventListener("click", function (ev) {
      const repB = ev.target.closest(".q-report");
      if (repB) { const it = flash.items[flash.idx]; if (it) openReportSheet(it.exam, it.q, function () { paintReportBtn(repB, it.exam, it.q.n); }); return; } // T-48
      const optEl = ev.target.closest(".opt.flash-opt");
      if (!optEl) return;
      const host = document.getElementById("flashCardHost");
      // T-39: en cualquier modo la marca queda fija hasta tocar "↺ Desmarcar"
      const cur = flash.marks[flash.idx];
      if (cur && cur.answered) {
        fxReplay(optEl, "fx-locked", 420); fxHaptic(8);
        showToast("🔒 En " + (flash.real ? "el simulacro oficial" : "el Flash") + " la respuesta es definitiva. Lo que falles irá a tu repaso.", "info", { tag: "locked", force: true });
        return;
      }
      host.querySelectorAll(".opt.flash-opt").forEach(function (o) { o.classList.remove("selected", "correct", "wrong"); });
      optEl.classList.add("selected");
      flashMark();
    });
    document.getElementById("flashPhaseExam").addEventListener("click", function (ev) {
      const nextEl = ev.target.closest("#flashNext");
      if (nextEl) { flashNext(); }
    });

    // ============ PROGRESO, PLAN, RACHAS Y MEDALLAS ============
    const PROGRESS_KEY = "serums_progress";

    function pad2(n) { return n < 10 ? "0" + n : "" + n; }
    function isoDate(d) { d = d ? new Date(d) : new Date(); return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate()); }
    function todayISO() { return isoDate(); }
    function parseISO(s) { return new Date(s + "T12:00:00"); }
    function addDaysISO(s, n) { const d = parseISO(s); d.setDate(d.getDate() + n); return isoDate(d); }
    function fmtDuration(sec) {
      sec = Math.max(0, Math.floor(sec || 0));
      if (sec < 60) return sec + "s";
      const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60);
      if (h > 0) return h + "h " + m + "m";
      return m + "m";
    }
    function fmtShortDate(s) { return parseISO(s).toLocaleDateString("es-PE", { day: "2-digit", month: "short" }); }
    function fmtLongDate(s) { return parseISO(s).toLocaleDateString("es-PE", { weekday: "long", day: "2-digit", month: "long" }); }

    function defaultProgress() {
      return {
        version: 1,
        createdAt: new Date().toISOString(),
        plan: null,
        tasks: [],
        daily: {},
        sessions: [],
        badges: {},
        certs: {},
        totals: { sec: 0 },
        best: { activity: 0, plan: 0, tasks: 0 }
      };
    }

    function loadProgress() {
      try {
        const raw = localStorage.getItem(PROGRESS_KEY);
        if (!raw) return defaultProgress();
        const p = JSON.parse(raw);
        if (!p || typeof p !== "object") return defaultProgress();
        p.daily = p.daily || {};
        p.tasks = p.tasks || [];
        p.sessions = p.sessions || [];
        p.badges = p.badges || {};
        p.certs = p.certs || {};
        p.totals = p.totals || { sec: 0 };
        p.best = p.best || { activity: 0, plan: 0, tasks: 0 };
        if (p.best.tasks === undefined) p.best.tasks = 0;
        return p;
      } catch (e) { return defaultProgress(); }
    }

    function saveProgress(p) {
      try { localStorage.setItem(PROGRESS_KEY, JSON.stringify(p)); } catch (e) {}
    }

    function dayRec(p, date) {
      if (!p.daily[date]) p.daily[date] = { q: 0, ok: 0, sec: 0, keys: {} };
      const d = p.daily[date];
      d.keys = d.keys || {};
      return d;
    }

    let Q_INDEX = null;
    function qIndex() {
      if (!Q_INDEX) {
        Q_INDEX = {};
        Object.keys(EXAMES).forEach(function (e) {
          (EXAMES[e] || []).forEach(function (q) { Q_INDEX[e + ":" + q.n] = q; });
        });
      }
      return Q_INDEX;
    }

    function marksStats() {
      const marks = getMarks();
      const idx = qIndex();
      const per = {};
      Object.keys(EXAMES).forEach(function (e) { per[e] = { answered: 0, correct: 0, total: (EXAMES[e] || []).length }; });
      let total = 0, correct = 0;
      Object.keys(marks).forEach(function (k) {
        const m = marks[k];
        if (!m || !m.picked) return;
        const q = idx[k];
        const e = k.split(":")[0];
        if (!q || !per[e]) return;
        total++;
        per[e].answered++;
        if (m.picked === q.ans.letra) { correct++; per[e].correct++; }
      });
      return { total: total, correct: correct, per: per };
    }

    function totalsFromDaily(p) {
      let q = 0, ok = 0, sec = 0;
      Object.keys(p.daily).forEach(function (d) {
        const r = p.daily[d];
        q += r.q || 0;
        ok += r.ok || 0;
        sec += r.sec || 0;
      });
      return { q: q, ok: ok, sec: sec };
    }

    function planHorizon(scope) { return scope === "semanal" ? 7 : scope === "mensual" ? 30 : 365; }
    function planAllowed(daysPerWeek) {
      if (daysPerWeek >= 7) return [1, 2, 3, 4, 5, 6, 7];
      if (daysPerWeek === 6) return [1, 2, 3, 4, 5, 6];
      return [1, 2, 3, 4, 5];
    }
    function buildPlanDays(startISO, scope, daysPerWeek, daily, focus) {
      const days = [];
      const allowed = planAllowed(daysPerWeek);
      const horizon = planHorizon(scope);
      const d = parseISO(startISO);
      for (let i = 0; i < horizon; i++) {
        const dow = d.getDay() === 0 ? 7 : d.getDay();
        if (allowed.indexOf(dow) !== -1) days.push({ date: isoDate(d), target: daily, focus: focus });
        d.setDate(d.getDate() + 1);
      }
      return days;
    }

    // ===== Metas y tareas personalizadas =====
    function taskId() { return "t" + Date.now().toString(36) + Math.floor(Math.random() * 1000).toString(36); }
    function tasksFor(p, date) { return (p.tasks || []).filter(function (t) { return t.date === date; }); }
    function tasksDoneCount(p) { return (p.tasks || []).filter(function (t) { return t.done; }).length; }
    function taskDayDone(p, date) {
      const ts = tasksFor(p, date);
      if (!ts.length) return null;
      return ts.every(function (t) { return t.done; });
    }
    function taskStreak(p) {
      const tasks = p.tasks || [];
      if (!tasks.length) return 0;
      const dates = {};
      let minDate = null;
      tasks.forEach(function (t) {
        dates[t.date] = dates[t.date] || [];
        dates[t.date].push(t);
        if (!minDate || t.date < minDate) minDate = t.date;
      });
      const t = todayISO();
      let cur = 0;
      const d = parseISO(t);
      while (isoDate(d) >= minDate) {
        const iso = isoDate(d);
        const ts = dates[iso];
        if (ts && !ts.every(function (x) { return x.done; })) {
          if (iso === t) { d.setDate(d.getDate() - 1); continue; }
          break;
        }
        if (ts) cur++;
        d.setDate(d.getDate() - 1);
      }
      return cur;
    }
    function dayComplete(p, date) {
      const day = planDay(p, date);
      const ts = tasksFor(p, date);
      if (!day && !ts.length) return null;
      const rec = p.daily[date];
      const qOk = !day || ((rec && (rec.q || 0)) >= day.target);
      const tOk = !ts.length || ts.every(function (t) { return t.done; });
      return qOk && tOk;
    }
    function dayProgress(p, date) {
      const day = planDay(p, date);
      const ts = tasksFor(p, date);
      const parts = [];
      if (day && day.target > 0) {
        const rec = p.daily[date];
        parts.push(Math.min(1, ((rec && (rec.q || 0)) || 0) / day.target));
      }
      if (ts.length) {
        const done = ts.filter(function (t) { return t.done; }).length;
        parts.push(done / ts.length);
      }
      if (!parts.length) return null;
      return parts.reduce(function (a, b) { return a + b; }, 0) / parts.length;
    }
    function overallProgress(p) {
      const qTotal = (p.plan && p.plan.days) ? p.plan.days.reduce(function (a, d) { return a + (d.target || 0); }, 0) : 0;
      let qDone = 0;
      if (p.plan && p.plan.days) p.plan.days.forEach(function (d) {
        const rec = p.daily[d.date];
        qDone += Math.min(d.target || 0, (rec && (rec.q || 0)) || 0);
      });
      const tTotal = (p.tasks || []).length;
      const tDone = tasksDoneCount(p);
      const total = qTotal + tTotal;
      const done = qDone + tDone;
      return { qTotal: qTotal, qDone: qDone, tTotal: tTotal, tDone: tDone, pct: total ? Math.round(done / total * 100) : 0 };
    }
    function examCountdown(p) {
      if (!p.plan || !p.plan.examDate) return null;
      const diff = Math.round((parseISO(p.plan.examDate) - parseISO(todayISO())) / 86400000);
      return { days: diff, date: p.plan.examDate };
    }

    function planDay(p, date) {
      if (!p.plan || !p.plan.days) return null;
      for (let i = 0; i < p.plan.days.length; i++) if (p.plan.days[i].date === date) return p.plan.days[i];
      return null;
    }
    function planDayDone(p, day) {
      const r = p.daily[day.date];
      return !!r && (r.q || 0) >= day.target;
    }
    function planDaysDone(p) {
      if (!p.plan || !p.plan.days) return 0;
      let n = 0;
      p.plan.days.forEach(function (d) { if (dayComplete(p, d.date) === true) n++; });
      return n;
    }
    function planMissed(p) {
      if (!p.plan || !p.plan.days) return 0;
      const t = todayISO();
      let n = 0;
      p.plan.days.forEach(function (d) { if (d.date < t && dayComplete(p, d.date) === false) n++; });
      return n;
    }
    // Racha de estudio con COMODÍN (T-29): 1 día libre cada 7 no rompe la racha (no suma, pero tampoco la corta).
    function activityStreak(p) {
      const has = function (iso) { return !!(p.daily[iso] && (p.daily[iso].q || 0) > 0); };
      let cur = 0;
      const d = new Date();
      let iso = isoDate(d);
      if (!has(iso)) { d.setDate(d.getDate() - 1); iso = isoDate(d); }
      let sinceGap = 99;
      while (true) {
        if (has(iso)) { cur++; sinceGap++; }
        else {
          const prev = new Date(d); prev.setDate(prev.getDate() - 1);
          if (cur > 0 && sinceGap >= 6 && has(isoDate(prev))) { sinceGap = 0; }
          else break;
        }
        d.setDate(d.getDate() - 1); iso = isoDate(d);
      }
      return cur;
    }
    function planStreak(p) {
      if (!p.plan || !p.plan.days) return 0;
      const t = todayISO();
      const days = p.plan.days.filter(function (d) { return d.date <= t; }).slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; });
      if (!days.length) return 0;
      let i = days.length - 1;
      if (days[i].date === t && dayComplete(p, days[i].date) !== true) i--;
      let cur = 0;
      while (i >= 0 && dayComplete(p, days[i].date) === true) { cur++; i--; }
      return cur;
    }
    function updateBest(p) {
      const a = activityStreak(p), pl = planStreak(p), tk = taskStreak(p);
      if (a > p.best.activity) p.best.activity = a;
      if (pl > p.best.plan) p.best.plan = pl;
      if (tk > (p.best.tasks || 0)) p.best.tasks = tk;
      return p;
    }

    function baseBadges() {
      return [
        { id: "primer-paso", icon: "🌱", name: "Primer paso", desc: "Responde tu primera pregunta.", test: function (c) { return c.totalMarks >= 1 || c.totalQ >= 1; } },
        { id: "racha-3", icon: "🔥", name: "Racha de 3", desc: "Estudia 3 días seguidos.", test: function (c) { return c.bestActivity >= 3; } },
        { id: "racha-7", icon: "🔥", name: "Semana perfecta", desc: "Estudia 7 días seguidos.", test: function (c) { return c.bestActivity >= 7; } },
        { id: "racha-30", icon: "🌋", name: "Mes de hierro", desc: "Estudia 30 días seguidos.", test: function (c) { return c.bestActivity >= 30; } },
        { id: "plan-1", icon: "✅", name: "Plan: día 1", desc: "Cumple tu primer día de plan.", test: function (c) { return c.planDone >= 1; } },
        { id: "plan-7", icon: "📅", name: "Plan: 7 días", desc: "Cumple 7 días de tu plan.", test: function (c) { return c.planDone >= 7; } },
        { id: "plan-30", icon: "🏅", name: "Plan: 30 días", desc: "Cumple 30 días de tu plan.", test: function (c) { return c.planDone >= 30; } },
        { id: "simulacro-1", icon: "⏱️", name: "Primer Flash", desc: "Termina tu primer simulacro Flash.", test: function (c) { return c.sessions >= 1; } },
        { id: "simulacro-10", icon: "⚡", name: "Ritmo de examen", desc: "Termina 10 simulacros Flash.", test: function (c) { return c.sessions >= 10; } },
        { id: "perfecto", icon: "💯", name: "Perfecto", desc: "Acierta todas en un Flash de 10 o más.", test: function (c) { return c.perfect; } },
        { id: "precision-80", icon: "🎯", name: "Puntería", desc: "80% de acierto con 50+ preguntas.", test: function (c) { return c.totalQ >= 50 && c.accuracy >= 0.8; } },
        { id: "tiempo-1h", icon: "⏳", name: "Una hora", desc: "Acumula 1 hora en la app.", test: function (c) { return c.sec >= 3600; } },
        { id: "tiempo-10h", icon: "🕰️", name: "Diez horas", desc: "Acumula 10 horas en la app.", test: function (c) { return c.sec >= 36000; } },
        { id: "meta-1", icon: "📌", name: "Primera meta", desc: "Cumple tu primera meta o tarea.", test: function (c) { return c.tasksDone >= 1; } },
        { id: "meta-10", icon: "📚", name: "Diez metas", desc: "Cumple 10 metas o tareas.", test: function (c) { return c.tasksDone >= 10; } },
        { id: "tareas-3", icon: "🧗", name: "Constancia de 3", desc: "3 días seguidos cumpliendo tus metas.", test: function (c) { return c.bestTasks >= 3; } },
        { id: "tareas-7", icon: "🏔️", name: "Constancia de 7", desc: "7 días seguidos cumpliendo tus metas.", test: function (c) { return c.bestTasks >= 7; } },
        { id: "coleccionista", icon: "🏆", name: "Coleccionista", desc: "Marca las 500 preguntas del banco.", test: function (c) { return c.totalMarks >= 500; } }
      ];
    }

    function examBadges() {
      return Object.keys(EXAMES).map(function (e) {
        const label = EXAM_LABELS[e] ? EXAM_LABELS[e].label : e;
        return {
          id: "examen-" + e,
          icon: "🗂️",
          name: label + " completo",
          desc: "Marca las " + (EXAMES[e] || []).length + " preguntas de " + label + ".",
          test: function (c) { const x = c.per[e]; return !!x && x.answered >= x.total; }
        };
      });
    }

    function certBadges() {
      return certTopics().map(function (k) {
        const n = certSize(k.tema);
        return {
          id: "cert-" + k.tema.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-"),
          icon: k.icon,
          art: specArt(k.tema, "badge"),
          name: certName(k),
          desc: "Certifica " + k.tema + ": acierta " + certPassMark(n) + " de " + n + " en el miniquiz del tema.",
          test: function (c) { return !!(c.certs[k.tema] && c.certs[k.tema].earnedAt); }
        };
      });
    }

    function allBadges() { return examBadges().concat(baseBadges(), certBadges()); }

    function progressContext(p) {
      const t = totalsFromDaily(p);
      const ms = marksStats();
      return {
        totalMarks: ms.total,
        per: ms.per,
        totalQ: t.q,
        ok: t.ok,
        accuracy: t.q ? t.ok / t.q : 0,
        sec: t.sec,
        sessions: p.sessions.length,
        perfect: p.sessions.some(function (s) { return s.n >= 10 && s.ok === s.n; }),
        bestActivity: p.best.activity || 0,
        bestTasks: p.best.tasks || 0,
        tasksDone: tasksDoneCount(p),
        certs: p.certs || {},
        taskStreak: taskStreak(p),
        planDone: planDaysDone(p),
        activity: activityStreak(p),
        planStreak: planStreak(p)
      };
    }

    function evaluateBadges(silent) {
      const p = loadProgress();
      p.best = p.best || { activity: 0, plan: 0 };
      updateBest(p);
      const ctx = progressContext(p);
      const newly = [];
      allBadges().forEach(function (b) {
        if (p.badges[b.id]) return;
        let earned = false;
        try { earned = !!b.test(ctx); } catch (e) { earned = false; }
        if (earned) { p.badges[b.id] = new Date().toISOString(); newly.push(b); }
      });
      saveProgress(p);
      if (!silent) {
        newly.forEach(function (b) { showToast("🏅 ¡Nueva medalla! " + b.icon + " " + b.name, "gold"); });
        if (newly.length && flash.phase !== "exam") fxCelebrate();
      }
      return newly;
    }

    // Durante un Flash no interrumpimos: las medallas esperan a la pantalla de resultados
    let TOAST_QUEUE = [];
    function flushToastQueue() {
      const q = TOAST_QUEUE; TOAST_QUEUE = [];
      q.forEach(function (t, i) { setTimeout(function () { showToast(t[0], t[1], t[2]); }, 600 + i * 450); });
      if (q.some(function (t) { return t[1] === "gold"; })) setTimeout(fxCelebrate, 600);
    }
    function showToast(msg, kind, opts) {
      if (typeof flash !== "undefined" && flash.phase === "exam" && kind !== "bad" && !(opts && opts.force)) {
        if (kind === "gold") TOAST_QUEUE.push([msg, kind, opts]);
        return;
      }
      const host = document.getElementById("toastHost");
      if (!host) return;
      if (opts && opts.tag) host.querySelectorAll('[data-tag="' + opts.tag + '"]').forEach(function (x) { x.remove(); });
      while (host.children.length >= 3) host.removeChild(host.firstChild);
      const el = document.createElement("div");
      el.className = "toast" + (kind ? " " + kind : "");
      el.setAttribute("role", "status");
      if (opts && opts.tag) el.dataset.tag = opts.tag;
      const sp = document.createElement("span");
      sp.textContent = msg;
      el.appendChild(sp);
      const life = (opts && opts.undo) ? 6000 : 3400;
      if (opts && opts.undo) {
        const u = document.createElement("button");
        u.type = "button"; u.className = "toast-undo"; u.textContent = "Deshacer";
        u.addEventListener("click", function () { opts.undo(); if (el.parentNode) el.parentNode.removeChild(el); });
        el.appendChild(u);
      }
      host.appendChild(el);
      setTimeout(function () { el.classList.add("out"); }, life);
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, life + 400);
    }

    function trackAnswer(exam, n, ok) {
      const p = loadProgress();
      const d = todayISO();
      const day = dayRec(p, d);
      const k = exam + ":" + n;
      const prev = day.keys[k];
      if (prev === undefined) {
        day.q = (day.q || 0) + 1;
        day.ok = (day.ok || 0) + (ok ? 1 : 0);
        day.keys[k] = ok ? 1 : 0;
      } else {
        const was = !!prev;
        if (was !== !!ok) day.ok = (day.ok || 0) + (ok ? 1 : -1);
        day.keys[k] = ok ? 1 : 0;
      }
      updateBest(p);
      saveProgress(p);
      renderTodayStrip();
      evaluateBadges();
      checkNewGear();
      const pd = planDay(p, d);
      if (pd && (day.q || 0) === pd.target) {
        showToast("🎉 ¡Meta de hoy cumplida! Lo demás es extra. Descansar también es estudiar.", "gold");
        if (flash.phase !== "exam") fxCelebrate();
      }
    }

    function recordFlashSession(ok, n, exams, ms, extra) {
      const p = loadProgress();
      const s = { t: Date.now(), n: n, ok: ok, exams: exams || [], ms: ms || 0 };
      if (extra) { s.kind = extra.kind; s.bad = (extra.bad || []).slice(0, 200); if (extra.times) s.times = extra.times; }
      p.sessions.push(s);
      if (p.sessions.length > 300) p.sessions = p.sessions.slice(-300);
      // Solo las 15 últimas guardan sus falladas (para no llenar el almacenamiento)
      p.sessions.forEach(function (x, i) { if (i < p.sessions.length - 15) delete x.bad; });
      saveProgress(p);
      evaluateBadges();
    }

    let timePending = 0, timeTimer = null;
    function flushTime() {
      if (timePending <= 0) return;
      const p = loadProgress();
      const day = dayRec(p, todayISO());
      const added = timePending;
      timePending = 0;
      day.sec = (day.sec || 0) + added;
      p.totals.sec = (p.totals.sec || 0) + added;
      saveProgress(p);
      if (added >= 30) evaluateBadges();
    }
    function startTimeTracker() {
      if (timeTimer) return;
      timeTimer = setInterval(function () {
        if (document.visibilityState !== "visible") return;
        timePending += 10;
        if (timePending >= 30) flushTime();
      }, 10000);
      document.addEventListener("visibilitychange", function () {
        if (document.visibilityState === "hidden") flushTime();
      });
      window.addEventListener("beforeunload", function () { flushTime(); });
    }

    function initPlanForm() {
      const focus = document.getElementById("planFocus");
      if (focus && focus.options.length === 0) {
        const opt = document.createElement("option");
        opt.value = "todas";
        opt.textContent = "Todos los exámenes";
        focus.appendChild(opt);
        Object.keys(EXAMES).forEach(function (e) {
          const o = document.createElement("option");
          o.value = e;
          o.textContent = EXAM_LABELS[e] ? EXAM_LABELS[e].label : e;
          focus.appendChild(o);
        });
      }
      const start = document.getElementById("planStart");
      if (start && !start.value) start.value = todayISO();
      const taskDate = document.getElementById("taskDate");
      if (taskDate && !taskDate.value) taskDate.value = todayISO();
      const goalExam = document.getElementById("planGoalExam");
      if (goalExam && goalExam.options.length <= 1) {
        Object.keys(EXAMES).forEach(function (e) {
          const o = document.createElement("option");
          o.value = e;
          o.textContent = EXAM_LABELS[e] ? EXAM_LABELS[e].label : e;
          goalExam.appendChild(o);
        });
      }
      ["planScope", "planDays", "planDaily", "planFocus", "planStart", "planExamDate", "planGoalExam", "planGoal"].forEach(function (id) {
        const el = document.getElementById(id);
        if (el) { el.addEventListener("input", planPreview); el.addEventListener("change", planPreview); }
      });
      planPreview();
    }

    function planPreview() {
      const scope = (document.getElementById("planScope") || {}).value || "mensual";
      const dpw = parseInt((document.getElementById("planDays") || {}).value || "6", 10);
      const daily = Math.max(0, parseInt((document.getElementById("planDaily") || {}).value || "0", 10) || 0);
      const start = (document.getElementById("planStart") || {}).value || todayISO();
      const examDate = (document.getElementById("planExamDate") || {}).value || "";
      const goalPct = Math.max(0, Math.min(100, parseFloat((document.getElementById("planGoal") || {}).value) || 0));
      const goalExam = (document.getElementById("planGoalExam") || {}).value || "";
      const derivedDaily = (goalPct > 0 && goalExam) ? Math.max(0, Math.round(((goalPct / 100) * ((EXAMES[goalExam] || []).length || 0)) / Math.max(1, buildPlanDays(start, scope, dpw, 0, "todas").length))) : null;
      const effDaily = derivedDaily === null ? daily : derivedDaily;
      const days = buildPlanDays(start, scope, dpw, effDaily, "todas");
      const total = days.reduce(function (a, b) { return a + b.target; }, 0);
      let txt = "<b>" + days.length + " días de estudio</b> · " + total + " preguntas en total · " + effDaily + " por día.";
      if (effDaily === 0) txt = "<b>" + days.length + " días de estudio</b> · solo metas personales (0 preguntas).";
      if (goalPct > 0 && goalExam) txt += " · meta: <b>" + goalPct + "%</b> de " + escapeHtml(EXAM_LABELS[goalExam] ? EXAM_LABELS[goalExam].label : goalExam) + " → <b>" + effDaily + " por día</b>.";
      if (examDate) {
        const diff = Math.round((parseISO(examDate) - parseISO(todayISO())) / 86400000);
        txt += diff >= 0 ? " · examen en " + diff + " días." : " · la fecha del examen ya pasó.";
      }
      const el = document.getElementById("planPreview");
      if (el) el.innerHTML = txt;
    }

    function fillPlanForm(plan) {
      if (!plan) return;
      const set = function (id, v) { const el = document.getElementById(id); if (el) el.value = v; };
      set("planScope", plan.scope);
      set("planDays", String(plan.daysPerWeek));
      set("planDaily", String(plan.daily));
      set("planFocus", plan.focus);
      set("planStart", plan.start);
      set("planExamDate", plan.examDate || "");
      set("planGoalExam", (plan.goal && plan.goal.exam) || Object.keys(EXAMES)[0]);
      set("planGoal", String((plan.goal && plan.goal.pct) || 0));
      planPreview();
    }

    function createPlan() {
      const scope = document.getElementById("planScope").value;
      const dpw = parseInt(document.getElementById("planDays").value, 10);
      const dailyInput = Math.max(0, parseInt(document.getElementById("planDaily").value, 10) || 0);
      const focus = document.getElementById("planFocus").value;
      const start = document.getElementById("planStart").value || todayISO();
      const examDate = (document.getElementById("planExamDate") || {}).value || "";
      const goalPct = Math.max(0, Math.min(100, parseFloat(document.getElementById("planGoal").value) || 0));
      const goalExam = (document.getElementById("planGoalExam") || {}).value || "";
      const p = loadProgress();
      if (p.plan && !confirm("Ya tienes un plan. ¿Reemplazarlo?")) return;
      const daily = (goalPct > 0 && goalExam) ? Math.max(0, Math.round(((goalPct / 100) * ((EXAMES[goalExam] || []).length || 0)) / Math.max(1, buildPlanDays(start, scope, dpw, 0, "todas").length))) : dailyInput;
      const days = buildPlanDays(start, scope, dpw, daily, focus);
      p.plan = { scope: scope, start: start, horizon: planHorizon(scope), daysPerWeek: dpw, daily: daily, focus: focus, examDate: examDate, goal: (goalPct > 0 && goalExam) ? { exam: goalExam, pct: goalPct } : null, days: days, createdAt: Date.now() };
      saveProgress(p);
      renderPlan();
      renderTasks();
      renderTodayStrip();
      evaluateBadges();
      showToast("Plan creado: " + days.length + " días de estudio.", "gold");
    }

    function taskRowHTML(t) {
      const type = t.type || "teoria";
      const doneCls = t.done ? " done" : "";
      const checkMark = t.done ? "OK" : "";
      const sep = t.amount ? " - " + escapeHtml(t.amount) : "";
      const certTema = certTopicFor(t.title);
      let certBtn = "";
      if (certTema) {
        const got = certEarned(loadProgress(), certTema);
        const info = certInfo(certTema);
        certBtn = got
          ? '<span class="task-cert got" title="' + escapeHtml(certName(info)) + '">' + specArt(certTema, "sm") + " " + certifiedWord() + '</span>'
          : '<button type="button" class="task-cert" data-cert="' + escapeHtml(certTema) + '">🏅 Certificar</button>';
      }
      return '<div class="task-row' + doneCls + '" data-task="' + t.id + '">' +
        '<button type="button" class="chk" data-check="' + t.id + '" aria-label="Marcar">' + checkMark + '</button>' +
        '<div class="task-body">' +
          '<div class="task-title">' + escapeHtml(t.title) + '</div>' +
          '<div class="task-meta"><span class="tag type-' + type + '">' + typeLabel(type) + '</span>' +
          '<span>' + fmtShortDate(t.date) + '</span>' +
          (t.amount ? '<span>' + sep + '</span>' : '') +
          certBtn +
          '</div>' +
        '</div>' +
        '<button type="button" class="task-del" data-del="' + t.id + '" aria-label="Borrar">x</button>' +
      '</div>';
    }
    function typeLabel(type) {
      return { teoria: "Teoria", practica: "Practica", preguntas: "Preguntas", repaso: "Repaso" }[type] || "Meta";
    }
    function escapeHtml(s) {
      return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
    }
    function bindTaskCheckboxes(scope) {
      if (!scope) return;
      scope.querySelectorAll("[data-check]").forEach(function (b) {
        b.addEventListener("click", function () { toggleTask(b.getAttribute("data-check")); });
      });
      scope.querySelectorAll("[data-del]").forEach(function (b) {
        b.addEventListener("click", function () { deleteTask(b.getAttribute("data-del")); });
      });
    }

    function addTask() {
      const titleEl = document.getElementById("taskTitle");
      const title = (titleEl ? titleEl.value : "") || "";
      const t = title.trim();
      if (!t) { showToast("Escribe el tema o la meta."); if (titleEl) titleEl.focus(); return; }
      const type = document.getElementById("taskType").value;
      const date = document.getElementById("taskDate").value || todayISO();
      const amount = (document.getElementById("taskAmount") || { value: "" }).value || "";
      const p = loadProgress();
      p.tasks.push({ id: taskId(), title: t, type: type, date: date, amount: amount, done: false, createdAt: Date.now() });
      updateBest(p);
      saveProgress(p);
      const titleEl2 = document.getElementById("taskTitle");
      const amountEl = document.getElementById("taskAmount");
      if (titleEl2) titleEl2.value = "";
      if (amountEl) amountEl.value = "";
      renderTasks();
      renderPlan();
      renderTodayStrip();
      evaluateBadges();
      showToast("Meta agregada para " + fmtShortDate(date) + ".", "gold");
      const certTema = certTopicFor(t);
      if (certTema && !certEarned(loadProgress(), certTema)) offerCert(certTema);
    }
    function toggleTask(id) {
      const p = loadProgress();
      const t = (p.tasks || []).filter(function (x) { return x.id === id; })[0];
      if (!t) return;
      t.done = !t.done;
      t.doneAt = t.done ? new Date().toISOString() : null;
      updateBest(p);
      saveProgress(p);
      renderTasks();
      renderPlan();
      renderTodayStrip();
      evaluateBadges();
      const dc = dayComplete(p, t.date);
      if (t.done) { if (dc === true) showToast("OK: dia completo por tus metas. Bien ahi.", "gold"); else showToast("Meta cumplida: " + escapeHtml(t.title), "gold"); }
    }
    function deleteTask(id) {
      const p = loadProgress();
      p.tasks = (p.tasks || []).filter(function (x) { return x.id !== id; });
      updateBest(p);
      saveProgress(p);
      renderTasks();
      renderPlan();
      renderTodayStrip();
      showToast("Meta borrada.");
    }
    function renderTasks() {
      const p = loadProgress();
      const list = document.getElementById("taskList");
      const sum = document.getElementById("tasksSummary");
      if (!list) return;
      list.innerHTML = "";
      const tasks = (p.tasks || []).slice().sort(function (a, b) {
        if (a.date !== b.date) return a.date < b.date ? -1 : 1;
        return (a.done ? 1 : 0) - (b.done ? 1 : 0);
      });
      if (!tasks.length) {
        list.innerHTML = '<div class="muted">Todavia no tienes metas. Agrega la primera arriba.</div>';
      } else {
        tasks.forEach(function (t) { list.insertAdjacentHTML("beforeend", taskRowHTML(t)); });
      }
      bindTaskCheckboxes(list);
      if (sum) {
        const doneCnt = tasksDoneCount(p);
        const total = tasks.length;
        const pct = total ? Math.round(doneCnt / total * 100) : 0;
        let txt = "Metas cumplidas: <b>" + doneCnt + "</b> / " + total + " · " + pct + "%";
        const st = taskStreak(p);
        if (st > 0) txt += " · racha de metas: <b>" + st + "</b> OK";
        sum.innerHTML = txt;
      }
    }

    function renderPlan() {
      const p = loadProgress();
      const empty = document.getElementById("planEmpty");
      const active = document.getElementById("planActive");
      if (!empty || !active) return;
      if (!p.plan || !p.plan.days) {
        empty.hidden = false;
        active.hidden = true;
        planPreview();
        return;
      }
      empty.hidden = true;
      active.hidden = false;
      const plan = p.plan;
      const done = planDaysDone(p), total = plan.days.length, missed = planMissed(p);
      const t = todayISO();
      const todayDay = planDay(p, t);
      const todayQ = ((p.daily[t] || {}).q) || 0;
      const todayTasks = tasksFor(p, t);
      const focusLabel = plan.focus === "todas" ? "Todos los exámenes" : (EXAM_LABELS[plan.focus] ? EXAM_LABELS[plan.focus].label : plan.focus);
      const ov = overallProgress(p);
      const cd = examCountdown(p);

      const cdEl = document.getElementById("planExamCountdown");
      if (cdEl) {
        if (cd) {
          cdEl.hidden = false;
          if (cd.days < 0) { cdEl.className = "countdown bad"; cdEl.textContent = "El examen fue el " + fmtShortDate(cd.date) + " (" + Math.abs(cd.days) + " días atrás)."; }
          else if (cd.days === 0) { cdEl.className = "countdown warn"; cdEl.textContent = "¡Hoy es el examen! Confía en lo que estudiaste."; }
          else { cdEl.className = "countdown" + (cd.days <= 7 ? " warn" : ""); cdEl.textContent = "Examen el " + fmtShortDate(cd.date) + " · faltan " + cd.days + " días."; }
        } else { cdEl.hidden = true; }
      }

      const summary = document.getElementById("planSummary");
      if (summary) {
        const goal = plan.goal || null;
        const goalLine = (goal && goal.pct) ? ' · meta: <b>' + goal.pct + '%</b> de ' + (EXAM_LABELS[goal.exam] ? EXAM_LABELS[goal.exam].label : goal.exam) + ' → <b>' + plan.daily + ' preguntas/día</b>' : "";
        summary.innerHTML =
          '<div class="muted">Plan ' + plan.scope + ' · ' + focusLabel + '</div>' +
          progressBarHTML(ov.pct) +
          '<div class="muted">Avance general: <span class="pct ' + pctLevel(ov.pct) + '">' + ov.pct + '%</span> · ' + ov.qDone + '/' + ov.qTotal + ' preguntas · ' + ov.tDone + '/' + ov.tTotal + ' metas</div>' +
          '<div class="muted">' + done + ' de ' + total + ' días cumplidos · ' + plan.daily + ' preguntas/día' + goalLine + '</div>';
      }

      const todayHost = document.getElementById("planToday");
      if (todayHost) {
        if (todayDay || todayTasks.length) {
          const pctDay = dayProgress(p, t);
          const pct = pctDay === null ? 0 : Math.round(pctDay * 100);
          let html = '<div class="card" style="margin:12px 0;background:var(--bg)">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b>' + mascotHTML(p, "sm") + ' Hoy · ' + fmtLongDate(t) + '</b><span class="pct ' + pctLevel(pct) + '">' + pct + '%</span></div>' +
            progressBarHTML(pct);
          if (todayDay && todayDay.target > 0) {
            html += '<div class="muted">Preguntas: ' + todayQ + ' / ' + todayDay.target + (todayQ >= todayDay.target ? " OK" : "") + '</div>';
          }
          if (todayTasks.length) {
            const tdone = todayTasks.filter(function (x) { return x.done; }).length;
            html += '<div class="muted">Metas: ' + tdone + ' / ' + todayTasks.length + '</div>';
            html += '<div class="plan-list" style="margin-top:8px">' + todayTasks.map(taskRowHTML).join("") + '</div>';
          }
          html += '<div class="muted" style="margin-top:6px">' + (dayComplete(p, t) === true ? "Dia completo. Bien ahi." : "Aun falta. Tu puedes.") + '</div></div>';
          todayHost.innerHTML = html;
        } else {
          const nextDay = plan.days.filter(function (d) { return d.date > t; })[0];
          const nextTask = (p.tasks || []).filter(function (x) { return x.date > t; }).sort(function(a,b){return a.date<b.date?-1:1;})[0];
          todayHost.innerHTML =
            '<div class="card" style="margin:12px 0;background:var(--bg)"><b>Hoy descansas</b>' +
            '<div class="muted">' + (nextDay ? "Tu proximo dia de plan es " + fmtShortDate(nextDay.date) + "." : "") +
            (nextTask ? " Proxima meta: " + fmtShortDate(nextTask.date) + " · " + escapeHtml(nextTask.title) + "." : "") +
            (!nextDay && !nextTask ? "No quedan dias ni metas." : "") + '</div></div>';
        }
      }
      const week = document.getElementById("planWeek");
      if (week) {
        week.innerHTML = "";
        const base = parseISO(t);
        for (let i = 0; i < 7; i++) {
          const iso = isoDate(base);
          const dc = dayComplete(p, iso);
          const pctDay = dayProgress(p, iso);
          const el = document.createElement("div");
          el.className = "week-day" + (iso === t ? " today" : "");
          if (dc === null) el.className += " rest";
          else if (dc === true) el.className += " done";
          else if (iso < t) el.className += " miss";
          el.innerHTML = '<span class="d">' + base.getDate() + '</span>' +
            base.toLocaleDateString("es-PE", { weekday: "short" }) + '<br>' +
            (pctDay === null ? "-" : '<span class="pct ' + pctLevel(Math.round(pctDay * 100)) + '">' + Math.round(pctDay * 100) + "%</span>");
          week.appendChild(el);
          base.setDate(base.getDate() + 1);
        }
      }
      const list = document.getElementById("planList");
      if (list) {
        list.innerHTML = "";
        const upcoming = plan.days.filter(function (d) { return d.date >= t; }).slice(0, 10);
        if (!upcoming.length) list.innerHTML = '<div class="muted">No quedan dias en el plan.</div>';
        upcoming.forEach(function (d) {
          const rec = p.daily[d.date] || { q: 0 };
          const dc = dayComplete(p, d.date);
          const st = dc === true ? "done" : "pending";
          const pctDay = dayProgress(p, d.date);
          const row = document.createElement("div");
          row.className = "plan-row";
          row.innerHTML = '<span>' + fmtShortDate(d.date) + ' · ' + (+d.target || 0) + ' preguntas' + (pctDay !== null ? ' · ' + Math.round(pctDay * 100) + "%" : '') + '</span>' +
            '<span class="tag ' + st + '">' + (st === "done" ? "Cumplido" : ((+rec.q || 0) + "/" + (+d.target || 0))) + '</span>';
          list.appendChild(row);
        });
      }
      const stats = document.getElementById("planStats");
      if (stats) stats.innerHTML = "Días cumplidos: <b>" + done + "</b> · Perdidos: <b>" + missed + "</b> · Racha de plan: <b>" + planStreak(p) + "</b> · Racha de metas: <b>" + taskStreak(p) + "</b>";
    }

    function companionMessage(p) {
      const t = todayISO();
      const day = planDay(p, t);
      const q = ((p.daily[t] || {}).q) || 0;
      const aStreak = activityStreak(p);
      const ts = tasksFor(p, t);
      const tdone = ts.filter(function (x) { return x.done; }).length;
      const tStreak = taskStreak(p);
      const hasPlan = !!p.plan;
      const hasTasks = (p.tasks || []).length > 0;
      if (!hasPlan && !hasTasks) return q > 0
        ? "Hoy ya llevas " + q + (q === 1 ? " pregunta" : " preguntas") + ". Si armas tu plan, te aviso cuánto te falta cada día."
        : "Agrega tus metas o crea un plan y yo te sigo día a día. Tú tienes el control.";
      const missed = planMissed(p);
      let msg = "";
      const dc = dayComplete(p, t);
      if (dc === true) msg = "¡Día completo! Cumpliste todo lo que tenías para hoy. Así se construye.";
      else if (!day && !ts.length) {
        const nextTask = (p.tasks || []).filter(function (x) { return x.date > t; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; })[0];
        msg = "Hoy es descanso." + (nextTask ? " Tu próxima meta es el " + fmtShortDate(nextTask.date) + ": " + nextTask.title + "." : " Repasa tus fallos o adelanta un poco.");
      }
      else {
        const pendQ = (day && day.target > 0) ? Math.max(0, day.target - q) : 0;
        const pendT = ts.length ? (ts.length - tdone) : 0;
        if (pendQ === 0 && pendT === 0) msg = "Todo listo para hoy. Sin presión.";
        else if (pendQ > 0 && pendT === 0) msg = "Te faltan " + pendQ + " preguntas para cumplir hoy. Vas bien, no aflojes.";
        else if (pendQ === 0 && pendT > 0) msg = "Tus preguntas están listas y te faltan " + pendT + " metas. Haz las del día.";
        else msg = "Hoy te faltan " + pendQ + " preguntas y " + pendT + " metas. Paso a paso, tú puedes.";
      }
      if (missed > 0) msg += " Tienes " + missed + (missed === 1 ? " día pendiente" : " días pendientes") + " del plan; hoy puedes empezar a recuperar, sin culpa.";
      if (aStreak >= 3) msg += " Racha de estudio: " + aStreak + " días 🔥.";
      if (tStreak >= 3) msg += " Racha de metas: " + tStreak + " días 🧗.";
      return msg;
    }

    function setText(id, v) { const el = document.getElementById(id); if (el) el.textContent = String(v); }

    // RN-33 · nivel de color según % (0–100)
    function pctLevel(pct) {
      const U = APP_CONFIG.ajustes.colorPct;
      if (pct >= U.max) return "lvl-max";
      if (pct >= U.alto) return "lvl-high";
      if (pct >= U.medio) return "lvl-mid";
      return "lvl-low";
    }
    function progressBarHTML(pct, style) {
      const v = Math.max(0, Math.min(100, Math.round(pct)));
      return '<div class="progress ' + pctLevel(v) + '"' + (style ? ' style="' + style + '"' : '') + '><i style="width:' + v + '%"></i></div>';
    }

    // RN-32 · mascota "Pacha" (alpaca doctora en SVG propio) según el avance del día
    const MASCOT_NAME = "Pacha";
    const MOODS = {
      triste: { label: "Pacha está preocupada", line: "Arranquemos con una pregunta. Yo te acompaño." },
      neutral: { label: "Pacha está concentrada", line: "Vas a la mitad del día. Sigue así." },
      feliz: { label: "Pacha está feliz", line: "¡Vas muy bien hoy! Ya casi lo tienes." },
      super: { label: "Pacha está celebrando", line: "¡Día completo! Lo lograste." },
      descanso: { label: "Pacha está descansando", line: "Hoy toca descanso. Recarga energía." }
    };
    function svgStar(cx, cy, r, fill, cls) {
      let pts = "";
      for (let i = 0; i < 10; i++) {
        const rr = i % 2 ? r * 0.45 : r;
        const a = -Math.PI / 2 + i * Math.PI / 5;
        pts += (cx + rr * Math.cos(a)).toFixed(1) + "," + (cy + rr * Math.sin(a)).toFixed(1) + " ";
      }
      return '<polygon' + (cls ? ' class="' + cls + '"' : '') + ' points="' + pts.trim() + '" fill="' + fill + '"/>';
    }
    function mascotSVG(mood, gear) {
      const INK = "#2d2a3e", WOOL = "#fff1de", TUFT = "#fbe0bd", LINE = "#ead6b8", VIOLET = "#8b7cf6", TEAL = "#2bb3a3";
      gear = gear || {}; // T-36: accesorios que Pacha gana con tus logros
      const STETH = gear.esteto ? "#c9a227" : "#3e3a5a";
      const ink = 'stroke="' + INK + '" stroke-linecap="round" stroke-linejoin="round" fill="none"';
      const blush = '<ellipse cx="43.5" cy="55.5" rx="4.2" ry="2.5" fill="#ffb39a" opacity=".55"/><ellipse cx="76.5" cy="55.5" rx="4.2" ry="2.5" fill="#ffb39a" opacity=".55"/>';
      const openEyes = '<g class="mc-eyes">' +
        '<ellipse cx="49" cy="47" rx="3.9" ry="4.9" fill="' + INK + '"/><ellipse cx="71" cy="47" rx="3.9" ry="4.9" fill="' + INK + '"/>' +
        '<circle cx="50.5" cy="45" r="1.5" fill="#fff"/><circle cx="72.5" cy="45" r="1.5" fill="#fff"/>' +
        '<circle cx="47.8" cy="49.2" r=".7" fill="#fff"/><circle cx="69.8" cy="49.2" r=".7" fill="#fff"/></g>';
      const lashes = '<path d="M45.3 44.4 L42.4 42.8 M46.2 42.5 L44.3 40.1 M74.7 44.4 L77.6 42.8 M73.8 42.5 L75.7 40.1" ' + ink + ' stroke-width="1.6"/>';
      let face = "", back = "", front = "";
      if (mood === "feliz") {
        face = '<path d="M45 48.5 Q49 43.2 53 48.5 M67 48.5 Q71 43.2 75 48.5" ' + ink + ' stroke-width="2.4"/>' +
          '<path d="M45.6 46 L43 44.6 M74.4 46 L77 44.6" ' + ink + ' stroke-width="1.6"/>' +
          '<path d="M54.5 62.5 Q60 71.5 65.5 62.5 Z" fill="#3b2436"/><path d="M57.4 67 Q60 69.4 62.6 67 Q60 65.6 57.4 67 Z" fill="#ff8f7a"/>' + blush;
      } else if (mood === "super") {
        face = openEyes + lashes +
          svgStar(50.2, 45.4, 2.3, "#fff") + svgStar(72.2, 45.4, 2.3, "#fff") +
          '<path d="M53 61.8 Q60 74 67 61.8 Z" fill="#3b2436"/><path d="M56.8 68 Q60 71 63.2 68 Q60 66.2 56.8 68 Z" fill="#ff8f7a"/>' + blush;
        const conf = [[14, 34, VIOLET, 20], [101, 26, TEAL, -15], [18, 74, "#f1c40f", 35], [103, 70, VIOLET, -30], [8, 54, TEAL, 10], [110, 48, "#f1c40f", 25]];
        conf.forEach(function (c, i) {
          front += '<rect class="mc-conf" style="animation-delay:' + (i * 0.18).toFixed(2) + 's" x="' + c[0] + '" y="' + c[1] + '" width="6" height="3.4" rx="1.2" fill="' + c[2] + '" transform="rotate(' + c[3] + ' ' + c[0] + ' ' + c[1] + ')"/>';
        });
        front += svgStar(22, 16, 5, "#f1c40f", "mc-spark") + svgStar(98, 10, 4, VIOLET, "mc-spark") + svgStar(104, 92, 3.6, TEAL, "mc-spark");
      } else if (mood === "triste") {
        face = openEyes +
          '<path d="M44.2 44 Q49 40.6 53.8 44 L53.8 46.6 Q49 44.6 44.2 46.6 Z M66.2 44 Q71 40.6 75.8 44 L75.8 46.6 Q71 44.6 66.2 46.6 Z" fill="' + WOOL + '"/>' +
          '<path d="M44 41.5 L52.5 38.6 M76 41.5 L67.5 38.6" ' + ink + ' stroke-width="1.9"/>' +
          '<path d="M55.5 66 Q60 61.8 64.5 66" ' + ink + ' stroke-width="1.9"/>';
        front = '<path class="mc-tear" d="M77 50 Q79.6 54.2 77 56.4 Q74.4 54.2 77 50 Z" fill="#7cc7ff"/>';
      } else if (mood === "descanso") {
        face = '<path d="M45 46.5 Q49 50.5 53 46.5 M67 46.5 Q71 50.5 75 46.5" ' + ink + ' stroke-width="2.2"/>' +
          '<path d="M45.4 47.6 L43 49 M74.6 47.6 L77 49" ' + ink + ' stroke-width="1.5"/>' +
          '<path d="M57.5 63.6 Q60 65.4 62.5 63.6" ' + ink + ' stroke-width="1.8"/>' + blush;
        front = '<text class="mc-z" x="88" y="26" font-size="13" font-weight="800" fill="' + VIOLET + '" font-family="sans-serif">Z</text>' +
          '<text class="mc-z mc-z2" x="98" y="14" font-size="9" font-weight="800" fill="' + VIOLET + '" font-family="sans-serif">z</text>';
      } else {
        face = openEyes + lashes +
          '<path d="M56 63.6 Q58 65.6 60 63.6 Q62 65.6 64 63.6" ' + ink + ' stroke-width="1.8"/>';
      }
      return '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<ellipse class="mc-shadow" cx="60" cy="115" rx="30" ry="4" fill="' + INK + '" opacity=".12"/>' +
        back +
        '<g class="mc-char">' +
          // orejas
          '<g class="mc-ear mc-ear-l"><path d="M40 37 C32.5 22 33 9.5 38.5 7.5 C44.5 8 47.5 22 47.5 34 Z" fill="' + WOOL + '" stroke="' + LINE + '" stroke-width="1.2"/>' +
            '<path d="M41.2 31 C37.4 21.5 37.6 14.5 39.6 12.8 C42.4 13.4 44.2 21.2 44.4 29 Z" fill="#cfc6ff"/></g>' +
          '<g class="mc-ear mc-ear-r"><path d="M80 37 C87.5 22 87 9.5 81.5 7.5 C75.5 8 72.5 22 72.5 34 Z" fill="' + WOOL + '" stroke="' + LINE + '" stroke-width="1.2"/>' +
            '<path d="M78.8 31 C82.6 21.5 82.4 14.5 80.4 12.8 C77.6 13.4 75.8 21.2 75.6 29 Z" fill="#cfc6ff"/></g>' +
          // bata blanca, ambo violeta, credencial
          '<path d="M27 118 C27 93 41 83.5 60 83.5 C79 83.5 93 93 93 118 Z" fill="#fff" stroke="#e3dcf2" stroke-width="1.4"/>' +
          '<path d="M48 61 C48 75 50.5 88 60 90 C69.5 88 72 75 72 61 Z" fill="' + WOOL + '"/>' +
          '<path d="M52 88.5 L60 103 L68 88.5 Q60 92 52 88.5 Z" fill="' + VIOLET + '"/>' +
          '<path d="M52 88.5 L56.5 116 M68 88.5 L63.5 116" stroke="#e3dcf2" stroke-width="1.6" fill="none"/>' +
          '<rect x="73" y="100" width="13" height="8" rx="2" fill="' + TEAL + '"/><rect x="75.5" y="103.2" width="8" height="1.6" rx=".8" fill="#fff"/>' +
          (gear.estrella ? svgStar(79.5, 94, 3.6, "#f1c40f") : "") +
          (gear.pin ? '<circle cx="40.5" cy="99" r="4.6" fill="' + gear.pin + '" stroke="#fff" stroke-width="1.2"/>' + svgStar(40.5, 99, 2.2, "#fff") : "") +
          // cabeza y copete de lana
          '<ellipse cx="60" cy="50" rx="24.5" ry="22.5" fill="' + WOOL + '" stroke="' + LINE + '" stroke-width="1.2"/>' +
          '<g fill="' + TUFT + '" stroke="' + LINE + '" stroke-width="1"><circle cx="49.5" cy="31" r="7.5"/><circle cx="71" cy="31" r="7.5"/><circle cx="56.5" cy="25.5" r="8.5"/><circle cx="64.5" cy="25.5" r="8.5"/><circle cx="60.5" cy="31.5" r="8"/></g>' +
          svgStar(73.5, 23.5, 4.2, VIOLET) +
          (gear.gorro ? '<path d="M37 35 C37 21 47 14.5 60 14.5 C73 14.5 83 21 83 35 C75.5 31 68 29.6 60 29.6 C52 29.6 44.5 31 37 35 Z" fill="' + TEAL + '" stroke="#1f8f83" stroke-width="1"/>' +
            '<path d="M37.5 34 C45 30.4 52 29.3 60 29.3 C68 29.3 75 30.4 82.5 34" stroke="#fff" stroke-width="1.6" fill="none" opacity=".75"/>' +
            '<g fill="#fff" opacity=".8"><circle cx="49" cy="22" r="1.1"/><circle cx="58" cy="19" r="1.1"/><circle cx="67" cy="20.5" r="1.1"/><circle cx="74" cy="25" r="1.1"/><circle cx="44" cy="27" r="1.1"/></g>' : "") +
          '<ellipse cx="60" cy="61" rx="12.5" ry="9.5" fill="#fffaf3"/>' +
          face +
          '<ellipse cx="57.6" cy="57.4" rx="1.3" ry=".95" fill="' + INK + '"/><ellipse cx="62.4" cy="57.4" rx="1.3" ry=".95" fill="' + INK + '"/>' +
          (gear.lentes ? '<g fill="#ffffff" fill-opacity=".18" stroke="' + INK + '" stroke-width="1.7"><circle cx="49" cy="47" r="6.9"/><circle cx="71" cy="47" r="6.9"/></g>' +
            '<path d="M55.9 46.4 Q60 44.6 64.1 46.4 M42.1 45.8 L37.2 43.8 M77.9 45.8 L82.8 43.8" stroke="' + INK + '" stroke-width="1.6" fill="none" stroke-linecap="round"/>' : "") +
          // estetoscopio
          '<g class="mc-steth"><path d="M47.5 84 Q43.5 101 56 103 Q66.5 104.5 68 95.5" stroke="' + STETH + '" stroke-width="3" stroke-linecap="round" fill="none"/>' +
            '<circle cx="68.2" cy="93.6" r="4.6" fill="' + (gear.esteto ? "#ffe08a" : "#d9d4f0") + '" stroke="' + STETH + '" stroke-width="1.8"/><circle cx="68.2" cy="93.6" r="1.6" fill="' + STETH + '"/></g>' +
        '</g>' +
        front +
        '</svg>';
    }
    function moodFor(p) {
      const t = todayISO();
      if (dayComplete(p, t) === true) return "super";
      const pct = dayProgress(p, t);
      if (pct === null) return "descanso";
      if (pct >= 0.67) return "feliz";
      if (pct >= 0.34) return "neutral";
      return "triste";
    }
    function moodLine(p) {
      const t = todayISO();
      const todayQ = ((p.daily[t] || {}).q) || 0;
      const gap = daysSinceActive(p);
      if (todayQ === 0 && gap !== null && gap >= 7) return "No importa cuánto pasó. Hoy cuenta, y una pregunta ya es avance.";
      if (todayQ === 0 && gap !== null && gap >= 2) return "¡Qué bueno verte de nuevo! Empecemos con 5 suavecitas.";
      if (!p.plan && !(p.tasks || []).length) {
        if (todayQ >= 10) return "¡" + todayQ + " preguntas hoy! Arma tu plan en Mi plan y lo convertimos en hábito.";
        if (todayQ > 0) return "¡Buen arranque! Llevas " + todayQ + (todayQ === 1 ? " pregunta" : " preguntas") + " hoy. Vamos por más.";
        return "Hola, soy " + MASCOT_NAME + ". Hoy una pregunta ya es avance. ¿Empezamos?";
      }
      return MOODS[moodFor(p)].line;
    }
    function mascotHTML(p, size) {
      const m = moodFor(p);
      return '<span class="mascot m-' + m + (size ? " " + size : "") + '" role="img" aria-label="' + MOODS[m].label + '" title="' + MASCOT_NAME + '">' + mascotSVG(m, pachaGear(p)) + '</span>';
    }

    function renderTodayStrip() {
      const host = document.getElementById("todayStrip");
      if (!host) return;
      const p = loadProgress();
      const t = todayISO();
      const q = ((p.daily[t] || {}).q) || 0;
      const day = planDay(p, t);
      const a = activityStreak(p);
      const ts = tasksFor(p, t);
      const tdone = ts.filter(function (x) { return x.done; }).length;
      const pct = dayProgress(p, t);
      let left = "";
      if (day && day.target > 0) left += '<span>Hoy: <b>' + q + '/' + day.target + '</b></span>';
      if (ts.length) left += '<span style="margin-left:8px">Metas: <b>' + tdone + '/' + ts.length + '</b></span>';
      if (!left) left = '<span>' + (p.plan ? "Hoy descansas" : "Sin plan todavía") + '</span>';
      const pctVal = (pct === null) ? 0 : Math.round(pct * 100);
      const fav = loadProfile().fav;
      let favPill = "";
      if (fav) {
        const fs = specStats(activeArea)[fav];
        favPill = '<button type="button" class="fav-pill" id="favPill" style="--sc:' + (SPEC_ART[fav] || SPEC_ART.General).c + '">' + specArt(fav, "sm") +
          '<span>Camino a ' + escapeHtml(fav) + (fs ? ' · <b>' + SPEC_LEVELS[fs.level].name + '</b>' : '') + '</span></button>';
      }
      const qodK = qodPick(activeArea);
      let qodPill = !qodK ? "" : (qodDone()
        ? '<div class="qod-pill done">🌟 Pregunta del día: ¡hecha! Vuelve mañana.</div>'
        : '<button type="button" class="qod-pill" id="qodPill">🌟 <b>Pregunta del día</b> · 1 minuto <span class="arrow">→</span></button>');
      const dueN = reviewDueKeys(activeArea).length;
      const duePill = dueN ? '<button type="button" class="due-pill" id="duePill">🔁 <b>' + dueN + '</b> ' + (dueN === 1 ? "pregunta" : "preguntas") + ' para repasar hoy <span class="arrow">→</span></button>' : "";
      const ctaTxt = (day && day.target > 0 && q < day.target) ? "Hacer mis " + (day.target - q) + " de hoy" : (q > 0 ? "Seguir donde quedé" : "Empezar a practicar");
      // T-31/T-50: cuenta regresiva + "Tus preguntas del día" como acción principal
      const exName = activeArea === "enam" ? "ENAM" : "SERUMS";
      const dLeft = daysLeft(activeArea);
      const countdown = dLeft === null
        ? '<button type="button" class="count-pill set" id="countPill">📅 ¿Cuándo es tu ' + exName + '? Ponle fecha</button>'
        : (dLeft >= 0 ? '<div class="count-pill' + (dLeft <= 14 ? " hot" : "") + '">⏳ Faltan <b>' + dLeft + "</b> " + (dLeft === 1 ? "día" : "días") + " para tu " + exName + (dLeft <= 21 ? " · haz un simulacro oficial esta semana" : "") + "</div>" : "");
      let sessHTML = "";
      if (!sessionDone()) {
        const ss = todaySession();
        const pp = ss.parts;
        const bits = [];
        const qodIn = pp.qod && !qodDone();
        if (qodIn) bits.push("🌟 la pregunta del día");
        if (pp.due) bits.push(pp.due + " de repaso" + (pp.leech ? " (" + pp.leech + " que te cuestan)" : ""));
        if (pp.weak) bits.push(pp.weak + " de lo que fallas y más toman" + (pp.weakLabels.length ? " (" + pp.weakLabels.slice(0, 2).join(", ") + (pp.weakLabels.length > 2 ? "…" : "") + ")" : ""));
        if (pp.fresh) bits.push(pp.fresh + " nuevas");
        if (qodIn) qodPill = ""; // T-50: la pregunta del día va dentro de tus preguntas del día
        sessHTML = '<button type="button" class="session-cta" id="sessionCta"><span class="sc-k">🎯 Tus preguntas del día · ' + ss.keys.length + '</span><span class="sc-t">' + escapeHtml(bits.join(" · ")) + '</span><span class="arrow">→</span></button>' +
          '<div class="session-alt"><button type="button" id="sessionSize">Cambiar a ' + nextSessionSize(ss.size) + '</button> · <button type="button" id="heroCta">o ' + escapeHtml(ctaTxt.toLowerCase()) + '</button></div>';
      } else {
        sessHTML = '<div class="session-done">✅ Preguntas del día completas. ¡Bien!</div>' +
          '<button type="button" class="hero-cta" id="heroCta">' + escapeHtml(ctaTxt) + ' <span class="arrow">→</span></button>';
      }
      host.innerHTML = '<div class="hero-row">' + mascotHTML(p) +
        '<div class="hero-body">' +
          '<div class="bubble">' + escapeHtml(moodLine(p)) + '</div>' +
          '<div class="hero-stats">' +
            (pct === null ? '' : fxRingSVG(pctVal) + '<span class="pct ' + pctLevel(pctVal) + '">' + pctVal + '%</span>') +
            '<span class="hero-left">' + left + '</span>' +
            '<span class="streak" title="Días seguidos estudiando · 1 día libre por semana no corta tu racha">🔥 ' + a + '</span>' +
            '<span class="session-chip" id="sessionChip"' + (sessionStreak < 2 ? " hidden" : "") + '>🔥 ' + sessionStreak + ' seguidas</span>' +
          '</div>' +
        '</div></div>' + ((favPill + qodPill + duePill + countdown) ? '<div class="hero-pills">' + favPill + qodPill + duePill + countdown + '</div>' : '') +
        sessHTML;
      fxRingRun(host);
      const scta = document.getElementById("sessionCta");
      if (scta) scta.addEventListener("click", startTodaySession);
      const ssz = document.getElementById("sessionSize");
      if (ssz) ssz.addEventListener("click", cycleSessionSize);
      const cpl = document.getElementById("countPill");
      if (cpl) cpl.addEventListener("click", function () {
        switchView("progreso"); setProgTab("temario");
        setTimeout(function () { const i = document.getElementById("examDateInput"); if (i) { i.scrollIntoView({ block: "center" }); i.focus(); try { i.showPicker && i.showPicker(); } catch (e) {} } }, 150);
      });
      const cta = document.getElementById("heroCta");
      if (cta) cta.addEventListener("click", goToNextPending);
      const qp = document.getElementById("qodPill");
      if (qp) qp.addEventListener("click", startQod);
      const dp = document.getElementById("duePill");
      if (dp) dp.addEventListener("click", goToReview);
      const fp = document.getElementById("favPill");
      if (fp) fp.addEventListener("click", function () { startTopicFlash(fav); });
    }

    function renderProgress() {
      const p = loadProgress();
      const t = totalsFromDaily(p);
      const ms = marksStats();
      const comp = document.getElementById("companionText");
      if (comp) comp.textContent = companionMessage(p);
      const av = document.getElementById("companionAvatar");
      if (av) av.innerHTML = mascotHTML(p);
      renderOfficial();
      renderFreq();
      const edi = document.getElementById("examDateInput");
      if (edi) { edi.value = examDateOf(activeArea) || ""; setText("examDateLabel", "Fecha de tu " + (activeArea === "enam" ? "ENAM" : "SERUMS")); }
      renderProjection();
      renderReadiness(); // T-51
      renderHistory();
      renderPace();
      renderCloset();
      renderSpecialties();
      renderBackupInfo();
      renderTtsInfo();
      fxCountUp(document.getElementById("statQuestions"), t.q);
      if (t.q) fxCountUp(document.getElementById("statAccuracy"), Math.round(t.ok / t.q * 100), "%");
      else setText("statAccuracy", "—");
      setText("statTime", fmtDuration(t.sec));
      fxCountUp(document.getElementById("statStreak"), activityStreak(p));
      setText("statPlan", p.plan ? planDaysDone(p) : "—");
      setText("statTasks", (p.tasks || []).length ? (tasksDoneCount(p) + "/" + p.tasks.length) : "0");
      fxCountUp(document.getElementById("statSim"), p.sessions.length);
      const grid = document.getElementById("badgeGrid");
      if (grid) {
        grid.innerHTML = "";
        // Orden que motiva: ganadas → próximas (hábito y certificación) → resto plegado
        const list = baseBadges().concat(certBadges(), examBadges());
        const got = list.filter(function (b) { return !!p.badges[b.id]; });
        const locked = list.filter(function (b) { return !p.badges[b.id]; });
        const mk = function (b, cls, i) {
          const el = document.createElement("div");
          el.className = "badge " + cls;
          el.title = b.desc;
          if (cls === "earned") el.style.setProperty("--fx-i", i);
          el.innerHTML = '<span class="ic">' + (b.art || b.icon) + '</span><span class="nm">' + escapeHtml(b.name) + '</span>' +
            (cls !== "earned" ? '<span class="bd">' + escapeHtml(b.desc || "") + '</span>' : "");
          return el;
        };
        if (got.length) {
          got.forEach(function (b, i) { grid.appendChild(mk(b, "earned", i)); });
        } else {
          const e = document.createElement("p");
          e.className = "muted badge-empty";
          e.textContent = "Tu primera medalla está a una pregunta de distancia.";
          grid.appendChild(e);
        }
        const nextList = locked.slice(0, 3);
        if (nextList.length) {
          const h = document.createElement("div"); h.className = "badge-section"; h.textContent = "Las próximas";
          grid.appendChild(h);
          nextList.forEach(function (b) { grid.appendChild(mk(b, "locked next")); });
        }
        const rest = locked.slice(3);
        if (rest.length) {
          const d = document.createElement("details"); d.className = "badge-more";
          d.innerHTML = "<summary>Ver las " + rest.length + " por desbloquear ▾</summary>";
          const g2 = document.createElement("div"); g2.className = "badge-grid";
          rest.forEach(function (b) { g2.appendChild(mk(b, "locked")); });
          d.appendChild(g2); grid.appendChild(d);
        }
        setText("badgeCount", got.length + " de " + list.length + " medallas · ¡cada una cuenta!");
      }
      const host = document.getElementById("examProgress");
      if (host) {
        host.innerHTML = "";
        examsOfArea(activeArea).forEach(function (e) {
          const x = ms.per[e] || { answered: 0, correct: 0, total: (EXAMES[e] || []).length };
          const pct = x.total ? Math.round(x.answered / x.total * 100) : 0;
          const acc = x.answered ? Math.round(x.correct / x.answered * 100) : 0;
          const row = document.createElement("div");
          row.className = "exam-row";
          row.innerHTML = '<div class="top"><span>' + (EXAM_LABELS[e] ? EXAM_LABELS[e].label : e) + '</span>' +
            '<span class="mini">' + x.answered + '/' + x.total + ' · ' + acc + '% acierto</span></div>' +
            '<div class="progress"><i style="width:' + pct + '%"></i></div>' +
            '<button type="button" data-sim="' + e + '">⚡ Simulacro de ' + Math.min(100, x.total) + ' preguntas</button>';
          host.appendChild(row);
        });
        host.querySelectorAll("button[data-sim]").forEach(function (b) {
          b.addEventListener("click", function () { startSimulacroExam(b.getAttribute("data-sim")); });
        });
      }
    }

    function switchView(view) {
      ttsStop();
      ["practicar", "plan", "progreso"].forEach(function (v) {
        const el = document.getElementById("view" + v.charAt(0).toUpperCase() + v.slice(1));
        if (el) el.hidden = (v !== view);
      });
      document.querySelectorAll("#appNav .app-nav-btn").forEach(function (b) {
        b.classList.toggle("active", b.getAttribute("data-view") === view);
      });
      if (view === "plan") renderPlan();
      if (view === "progreso") renderProgress();
      if (view === "practicar") renderTodayStrip();
      fxEnter(document.getElementById("view" + view.charAt(0).toUpperCase() + view.slice(1)));
      if (window.scrollY > 120) window.scrollTo({ top: 0, behavior: "auto" });
    }

    function bindNav() {
      const nav = document.getElementById("appNav");
      if (!nav) return;
      nav.addEventListener("click", function (ev) {
        const b = ev.target.closest(".app-nav-btn");
        if (!b) return;
        switchView(b.getAttribute("data-view"));
      });
    }

    function startSimulacroExam(exam) {
      if (!EXAMES[exam]) return;
      if (flash.phase === "exam" && !confirm("Hay un Flash en curso. ¿Salir y empezar este simulacro de 100?")) return;
      switchView("practicar");
      const btn = document.querySelector('.mode-btn[data-mode="flash"]');
      if (btn) btn.click();
      flash.n = Math.min(100, (EXAMES[exam] || []).length);
      flash.exams = [exam];
      flash.topic = null; flash.topics = [];
      flashSetPhase("config");
      flashRenderExamChips();
      flashRenderTopics();
      flashRenderConfig();
      flashStart();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function bindPlan() {
      const c = document.getElementById("planCreate");
      if (c) c.addEventListener("click", createPlan);
      const e = document.getElementById("planEdit");
      if (e) e.addEventListener("click", function () {
        fillPlanForm(loadProgress().plan);
        document.getElementById("planEmpty").hidden = false;
        document.getElementById("planActive").hidden = true;
      });
      const d = document.getElementById("planDelete");
      if (d) d.addEventListener("click", function () {
        if (!confirm("¿Borrar el plan? Se mantienen tu progreso y tus marcas.")) return;
        const p = loadProgress();
        p.plan = null;
        saveProgress(p);
        renderPlan();
        renderTodayStrip();
        showToast("Plan borrado.");
      });
      const ta = document.getElementById("taskAdd");
      if (ta) ta.addEventListener("click", addTask);
      const tlist = document.getElementById("taskList");
      if (tlist) {
        tlist.addEventListener("click", function (ev) {
          const chk = ev.target.closest("[data-check]");
          const del = ev.target.closest("[data-del]");
          if (chk) { toggleTask(chk.getAttribute("data-check")); return; }
          if (del) { deleteTask(del.getAttribute("data-del")); return; }
        });
      }
      // Certificación por tema (RN-30): botón en cualquier fila de meta + modal
      document.addEventListener("click", function (ev) {
        const c = ev.target.closest("[data-cert]");
        if (c) { ev.stopPropagation(); offerCert(c.getAttribute("data-cert")); }
      }, true);
      const cy = document.getElementById("certYes");
      if (cy) cy.addEventListener("click", function () { const tema = certPending; closeCertModal(); if (tema) startCertQuiz(tema); });
      const cn = document.getElementById("certNo");
      if (cn) cn.addEventListener("click", closeCertModal);
      const cm = document.getElementById("certModal");
      if (cm) cm.addEventListener("click", function (ev) { if (ev.target === cm) closeCertModal(); });
      document.addEventListener("keydown", function (ev) { if (ev.key === "Escape" && cm && !cm.hidden) closeCertModal(); });
    }

    function bindProgress() {
      const r = document.getElementById("progressReset");
      if (r) r.addEventListener("click", function () {
        if (!confirm("¿Reiniciar progreso? Se borran tiempo, rachas, medallas, metas y plan. Tus marcas de preguntas NO se tocan.")) return;
        try { localStorage.removeItem(PROGRESS_KEY); } catch (e) {}
        renderProgress();
        renderPlan();
        renderTodayStrip();
        showToast("Progreso reiniciado.");
      });
    }

    // ===================== Estudio inteligente (T-27): repaso espaciado, dudas, guardadas, notas, filtros, respaldo =====================
    // serums_review = { "EXAM:N": { box, due, lapses, mastered, doubt, star, note, last, snap } }
    // box = nº de repasos seguidos (0 = fuera del repaso); s = días hasta el próximo; d = dificultad 1–10 (T-49, RN-39).
    const REVIEW_KEY = "serums_review";
    // T-49 (RN-39): repaso ADAPTATIVO. Cada pregunta guarda su estabilidad s (días) y su dificultad d (1–10).
    // Fallar: s = 1 y d sube. Dudar: intervalo ×1,2 y d sube un poco. Acertar: el intervalo crece ×(1,4 … 3,0) según lo fácil que te resulte.
    const SRS = APP_CONFIG.reglas.repaso;
    const SRS_LEGACY_DAYS = [1, 3, 7, 21, 60]; // para migrar lo guardado con cajas fijas (≤ v0.17)
    function srsClampD(d) { return Math.max(1, Math.min(10, Math.round(d * 10) / 10)); }
    function srsInit(r) {
      if (r.d == null) r.d = srsClampD(SRS.dificultadInicial + 1.5 * (r.lapses || 0));
      if (r.s == null && r.box) r.s = SRS_LEGACY_DAYS[Math.min(r.box, SRS_LEGACY_DAYS.length) - 1];
      return r;
    }
    function isLeech(r) { return !!(r && (r.lapses || 0) >= SRS.meCuesta && !(r.mastered && !r.box)); }
    let REVIEW_CACHE = null;
    function loadReview() {
      if (REVIEW_CACHE) return REVIEW_CACHE;
      try { REVIEW_CACHE = JSON.parse(localStorage.getItem(REVIEW_KEY) || "{}") || {}; } catch (e) { REVIEW_CACHE = {}; }
      return REVIEW_CACHE;
    }
    function saveReview(rv) { REVIEW_CACHE = rv; try { localStorage.setItem(REVIEW_KEY, JSON.stringify(rv)); } catch (e) {} }
    function srsDueIn(n) { const d = new Date(); d.setDate(d.getDate() + n); return isoDate(d); } // (antes "addDaysISO": chocaba con la del plan)
    function rvGet(key) { return loadReview()[key] || null; }
    function rvKeep(r) { return !!(r && (r.box || r.star || r.note || r.doubt || r.mastered)); }
    function rvPatch(key, patch) {
      const rv = loadReview();
      const r = Object.assign({}, rv[key] || {}, patch);
      if (rvKeep(r)) rv[key] = r; else delete rv[key];
      saveReview(rv);
      return rv[key] || null;
    }
    // Registra una respuesta en el repaso. Re-responder el mismo día parte del estado previo (no avanza dos cajas).
    function srsAnswer(key, ok, doubt) {
      const rv = loadReview();
      const t = todayISO();
      let r = Object.assign({}, rv[key] || {});
      if (r.last === t && r.snap) r = Object.assign(r, r.snap);
      srsInit(r);
      const snap = { box: r.box || 0, due: r.due || null, lapses: r.lapses || 0, mastered: r.mastered || null, s: r.s == null ? null : r.s, d: r.d };
      const wasLeech = isLeech(r);
      if (!ok) { r.box = 1; r.s = 1; r.d = srsClampD(r.d + 1.5); r.due = srsDueIn(1); r.lapses = (r.lapses || 0) + 1; r.mastered = null; }
      else if (doubt) {
        const ns = Math.max(1, Math.round((r.s || 0) * 1.2));
        r.box = Math.max(1, Math.min(r.box || 1, 2)); r.s = ns; r.d = srsClampD(r.d + 0.6); r.due = srsDueIn(ns); r.mastered = null;
      } else if (r.box) {
        r.d = srsClampD(r.d - 0.4);
        const f = 1.4 + 1.6 * (10 - r.d) / 9;
        const ns = Math.max((r.s || 1) + 1, Math.round((r.s || 1) * f));
        r.s = ns;
        if (ns >= SRS.dominadaDias) { r.box = 0; r.due = null; r.mastered = t; }
        else { r.due = srsDueIn(ns); r.box = r.box + 1; }
      }
      r.last = t; r.snap = snap;
      if (rvKeep(r)) rv[key] = r; else delete rv[key];
      saveReview(rv);
      // En el Flash no se revela nada hasta el final: el aviso solo sale fuera del examen.
      if (!wasLeech && isLeech(r) && flash.phase !== "exam")
        showToast("🧱 Esta ya se te resistió " + r.lapses + " veces. Escribe la clave con tus palabras en 📝 Nota: así se fija. La verás en «Me cuestan».", "info", { tag: "leech", force: true });
      return r;
    }
    function srsUndo(key) {
      const rv = loadReview();
      const r = rv[key];
      if (!r || r.last !== todayISO() || !r.snap) return;
      Object.assign(r, r.snap); delete r.snap; delete r.last;
      if (rvKeep(r)) rv[key] = r; else delete rv[key];
      saveReview(rv);
    }
    function examOfKey(k) { return k.slice(0, k.lastIndexOf(":")); }
    function reviewDueKeys(area) {
      const t = todayISO(), rv = loadReview(), idx = qIndex();
      return Object.keys(rv).filter(function (k) {
        const r = rv[k];
        return r.box && r.due && r.due <= t && idx[k] && AREAS[area].match(examOfKey(k));
      });
    }
    function plainText(s) { return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }

    // ---- Filtros y buscador del banco (Simulacro) ----
    let BANK_VIEW = { f: "all", q: "" };
    const BANK_FILTERS = [
      { id: "all", label: "Todas" },
      { id: "pend", label: "Sin responder" },
      { id: "bad", label: "❌ Falladas" },
      { id: "doubt", label: "🤔 Dudadas" },
      { id: "leech", label: "🧱 Me cuestan" },
      { id: "star", label: "⭐ Guardadas" },
      { id: "due", label: "🔁 Para repasar hoy" }
    ];
    function bankFilterFn(f) {
      const marks = getMarks(), rv = loadReview(), t = todayISO();
      return function (e, q) {
        const k = e + ":" + q.n, m = marks[k], r = rv[k];
        if (f === "pend") return !(m && m.picked);
        if (f === "bad") return !!(m && m.picked && m.picked !== q.ans.letra);
        if (f === "doubt") return !!(r && r.doubt);
        if (f === "leech") return isLeech(r);
        if (f === "star") return !!(r && r.star);
        if (f === "due") return !!(r && r.box && r.due && r.due <= t);
        return true;
      };
    }
    function bankSearchFn(text) {
      const words = plainText(text).split(/\s+/).filter(function (w) { return w.length > 1; });
      if (!words.length) return null;
      return function (e, q) {
        const hay = plainText(q.stem + " " + q.opts.join(" ") + " " + topicOf(e, q));
        return words.every(function (w) { return hay.indexOf(w) !== -1; });
      };
    }
    function renderBankViews(base) {
      const host = document.getElementById("bankViews");
      if (!host) return;
      host.innerHTML = "";
      BANK_FILTERS.forEach(function (f) {
        const n = f.id === "all" ? base.length : base.filter(function (it) { return bankFilterFn(f.id)(it[0], it[1]); }).length;
        if (f.id !== "all" && f.id !== "pend" && n === 0 && BANK_VIEW.f !== f.id) return; // sin ruido: solo filtros con algo
        const b = document.createElement("button");
        b.type = "button";
        b.className = "chip view-chip" + (BANK_VIEW.f === f.id ? " active" : "");
        b.dataset.view = f.id;
        b.innerHTML = escapeHtml(f.label) + ' <small>' + n + "</small>";
        host.appendChild(b);
      });
    }
    function bankEmptyText() {
      const map = {
        pend: "¡Respondiste todas las de esta selección! 🎉",
        bad: "No tienes falladas aquí. Así se hace.",
        doubt: "Ninguna marcada como dudada. Cuando dudes, toca 🤔 en la pregunta.",
        star: "Aún no guardas preguntas. Toca ☆ en una pregunta para tenerla a mano.",
        due: "Nada pendiente de repaso hoy. Vuelve mañana: las falladas reaparecen solas."
      };
      if (BANK_VIEW.q) return "Sin resultados para «" + escapeHtml(BANK_VIEW.q) + "». Prueba con otra palabra.";
      return map[BANK_VIEW.f] || "No hay preguntas en esta selección.";
    }
    function goToReview() {
      switchView("practicar");
      const simBtn = document.querySelector('.mode-btn[data-mode="simulacro"]');
      if (document.getElementById("viewSimulacro").hidden && simBtn) simBtn.click();
      BANK_VIEW.f = "due";
      render();
      const t = document.getElementById("bankTools");
      if (t) t.scrollIntoView({ behavior: fxReduced() ? "auto" : "smooth", block: "start" });
    }
    // Flash con una lista fija de preguntas (repaso)
    // T-50 (RN-46): intercalado. Ordena para que no salgan dos seguidas del mismo tema cuando se puede
    // (mezclar temas obliga a reconocer qué te están preguntando, como en el examen real).
    function interleaveBy(arr, keyFn) {
      const groups = {}, order = [];
      arr.forEach(function (x) { const g = keyFn(x) || "?"; if (!groups[g]) { groups[g] = []; order.push(g); } groups[g].push(x); });
      const out = [];
      let last = null;
      while (out.length < arr.length) {
        let best = null;
        order.forEach(function (g) { if (groups[g].length && g !== last && (best === null || groups[g].length > groups[best].length)) best = g; });
        if (best === null) best = last;
        out.push(groups[best].shift()); last = best;
      }
      return out;
    }
    function startKeysFlash(keys, label, nWanted, opts) {
      const idx = qIndex();
      const items = keys.filter(function (k) { return idx[k]; });
      if (!items.length) { showToast("No hay preguntas para repasar."); return; }
      if (flash.phase === "exam" && !flash.finished && !confirm("Hay un Flash en curso. ¿Salir y repasar?")) return;
      switchView("practicar");
      const btn = document.querySelector('.mode-btn[data-mode="flash"]');
      if (btn) btn.click();
      flash.keysOverride = items;
      flash.keepOrder = !!(opts && opts.keepOrder);
      flash.n = Math.min(items.length, nWanted || 30);
      flashSetPhase("config"); flashRenderConfig();
      flashStart();
      window.scrollTo({ top: 0, behavior: "smooth" });
      showToast((label || "Repaso") + ": " + flash.n + " preguntas.", "ok");
    }

    // ---- Estrella, duda y nota en la tarjeta ----
    function cardKey(card) { return card._exam + ":" + card._q.n; }
    function paintCardTools(card) {
      const r = rvGet(cardKey(card)) || {};
      const st = card.querySelector(".q-star");
      if (st) { st.textContent = r.star ? "★" : "☆"; st.classList.toggle("on", !!r.star); st.setAttribute("aria-pressed", r.star ? "true" : "false"); }
      const db = card.querySelector(".q-doubt");
      if (db) { db.classList.toggle("on", !!r.doubt); db.setAttribute("aria-pressed", r.doubt ? "true" : "false"); }
      const nb = card.querySelector(".q-note-btn");
      if (nb) nb.classList.toggle("on", !!r.note);
      paintReportBtn(card.querySelector(".q-report"), card._exam, card._q.n);
      const box = card.querySelector(".q-note");
      if (box) { box.hidden = !r.note; box.textContent = r.note ? "📝 " + r.note : ""; }
      const lv = card.querySelector(".q-srs");
      if (lv) {
        let txt = "";
        if (r.mastered && !r.box) txt = "✅ Dominada";
        else if (r.box) txt = (isLeech(r) ? "🧱 Te cuesta · " : "") + "🔁 Repaso " + (r.due <= todayISO() ? "hoy" : "el " + fmtShortDate(r.due));
        lv.textContent = txt; lv.hidden = !txt;
      }
    }
    function buildCardTools(card) {
      const row = document.createElement("div");
      row.className = "q-tools";
      row.innerHTML = '<button type="button" class="q-tool q-listen" title="Escuchar la pregunta (voz del celular, sin internet)">🔊</button>' +
        '<button type="button" class="q-tool q-doubt" title="Marca si respondiste con duda: volverá en el repaso">🤔 La dudé</button>' +
        '<button type="button" class="q-tool q-note-btn" title="Escribe una nota tuya para esta pregunta">📝 Nota</button>' +
        '<button type="button" class="q-tool q-report" title="¿Viste un error? Repórtalo en un toque">⚠️ Reportar</button>' +
        '<span class="q-srs" hidden></span>';
      card.appendChild(row);
      const note = document.createElement("div");
      note.className = "q-note"; note.hidden = true;
      card.appendChild(note);
    }
    function handleCardTool(ev, card) {
      const key = cardKey(card);
      if (ev.target.closest(".q-listen")) {
        const q = card._q;
        let t = questionSpeech(q);
        if (card._picked) t += " Marcaste la " + card._picked + ". La respuesta correcta es la " + q.ans.letra + ": " + q.ans.texto + ".";
        ttsSpeak(t);
        return true;
      }
      if (ev.target.closest(".q-star")) {
        const r = rvGet(key) || {};
        rvPatch(key, { star: !r.star });
        if (!r.star) fxHaptic(10);
        showToast(!r.star ? "⭐ Guardada. La encuentras en el filtro «Guardadas»." : "Quitada de guardadas.", "ok", { tag: "star" });
      } else if (ev.target.closest(".q-doubt")) {
        const r = rvGet(key) || {};
        const doubt = !r.doubt;
        rvPatch(key, { doubt: doubt });
        if (card._picked) srsAnswer(key, card._picked === card._q.ans.letra, doubt);
      } else if (ev.target.closest(".q-note-btn")) {
        openNoteEditor(card); return true;
      } else if (ev.target.closest(".ne-save")) {
        const ta = card.querySelector(".note-editor textarea");
        rvPatch(key, { note: String(ta.value || "").trim().slice(0, 500) });
        card.querySelector(".note-editor").remove();
      } else if (ev.target.closest(".ne-cancel")) {
        card.querySelector(".note-editor").remove(); return true;
      } else return false;
      paintCardTools(card);
      refreshBankViewCounts();
      return true;
    }
    function openNoteEditor(card) {
      const old = card.querySelector(".note-editor");
      if (old) { old.remove(); return; }
      const r = rvGet(cardKey(card)) || {};
      const ed = document.createElement("div");
      ed.className = "note-editor";
      ed.innerHTML = '<textarea maxlength="500" rows="3" placeholder="Ej: ojo, la dosis preventiva es 2 mg/kg/día"></textarea>' +
        '<div class="te-actions"><button type="button" class="ne-save">Guardar nota</button><button type="button" class="ne-cancel">Cancelar</button></div>';
      ed.querySelector("textarea").value = r.note || "";
      const tools = card.querySelector(".q-tools");
      tools.insertAdjacentElement("afterend", ed);
      ed.querySelector("textarea").focus();
    }
    function refreshBankViewCounts() {
      if (typeof RENDER_Q !== "undefined" && RENDER_Q.base) renderBankViews(RENDER_Q.base);
      renderTodayStrip();
    }

    // ===================== T-51: ¿Qué tan lista estás? (RN-47) =====================
    // Por tema: acierto (con prior) × cuánto lo has practicado (lleno con ≈ 2 exámenes de ese tema, mín. 10), ponderado por cuánto sale en los oficiales.
    function readiness(area) {
      const F = officialFreq(area);
      let num = 0, den = 0;
      F.list.forEach(function (G) { if (!G.keys.length) return; num += G.perExam * G.ready; den += G.perExam; });
      const top = F.list.filter(function (G) { return G.keys.length; }).sort(function (a, b) { return b.perExam - a.perExam; }).slice(0, 12);
      const covTop = top.filter(function (G) { return G.answered >= G.target; }).length;
      const gaps = F.list.filter(function (G) { return G.keys.length >= 3; })
        .sort(function (a, b) { return b.perExam * (1 - b.ready) - a.perExam * (1 - a.ready); }).slice(0, 3);
      return { pct: den ? num / den : 0, covTop: covTop, nTop: top.length, gaps: gaps };
    }
    function readyLabel(pc) { return pc >= 75 ? "Lista para el examen" : pc >= 60 ? "Casi lista" : pc >= 40 ? "En camino" : pc >= 15 ? "Calentando motores" : "Recién empezando"; }
    function leechKeys(area) {
      const rv = loadReview(), idx = qIndex();
      return Object.keys(rv).filter(function (k) { return isLeech(rv[k]) && idx[k] && AREAS[area].match(examOfKey(k)); });
    }
    function renderReadiness() {
      const host = document.getElementById("readyBody");
      if (!host) return;
      const R = readiness(activeArea);
      const pc = Math.round(R.pct * 100);
      const prof = loadProfile();
      const H = prof.readyHist || (prof.readyHist = {});
      const h = H[activeArea] || (H[activeArea] = {});
      const t = todayISO();
      if (h[t] !== pc) { h[t] = pc; const ks = Object.keys(h).sort(); while (ks.length > 120) delete h[ks.shift()]; saveProfile(prof); }
      const past = Object.keys(h).sort().filter(function (d) { return d <= srsDueIn(-7); }).pop();
      const delta = past ? pc - h[past] : null;
      const lk = leechKeys(activeArea).length;
      host.innerHTML =
        '<div class="ready-top"><b class="ready-pct pct ' + pctLevel(pc) + '">' + pc + '%</b><span class="ready-lab"><b>' + readyLabel(pc) + "</b><small>" +
        (delta === null ? "Tu tendencia aparece en una semana." : (delta >= 0 ? "▲ +" + delta : "▼ " + delta) + " puntos vs. hace 7 días") + "</small></span></div>" +
        progressBarHTML(pc) +
        '<p class="ready-cov">Has practicado a fondo <b>' + R.covTop + " de " + R.nTop + "</b> temas que más toman.</p>" +
        (R.gaps.length ? '<p class="ready-k">Te falta reforzar</p>' + R.gaps.map(function (G) {
          return '<button type="button" class="ready-gap" data-group="' + escapeHtml(G.group) + '" style="--sc:' + (SPEC_ART[G.tema] || SPEC_ART.General).c + '">' + specArt(G.tema, "sm") +
            '<span class="rg-t"><b>' + escapeHtml(G.group) + "</b><small>Sale ≈ " + G.perExam.toFixed(1) + " por examen · " +
            (G.answered ? "aciertas " + Math.round(G.correct / G.answered * 100) + "% de " + G.answered : "aún no la practicas") + '</small></span><span class="arrow">→</span></button>';
        }).join("") : "") +
        (lk ? '<button type="button" class="ready-leech" id="readyLeech">🧱 <b>' + lk + "</b> " + (lk === 1 ? "pregunta se te resiste" : "preguntas se te resisten") + ' · practícalas <span class="arrow">→</span></button>' : "") +
        '<p class="muted ready-note">Combina cuánto aciertas y cuánto has practicado de cada tema con su peso real en los exámenes oficiales. Es una guía para estudiar, no una nota oficial.</p>';
    }
    function bindReadiness() {
      const card = document.getElementById("readyCard");
      if (!card) return;
      card.addEventListener("click", function (ev) {
        const g = ev.target.closest(".ready-gap");
        if (g) { startGroupFlash(g.dataset.group); return; }
        if (ev.target.closest("#readyLeech")) startKeysFlash(flashShuffle(leechKeys(activeArea)), "🧱 Me cuestan");
      });
    }

    // ===================== T-48: Reportar pregunta (local: nada sale de la app) =====================
    const REPORTS_KEY = "serums_reports";
    const REPORT_TYPES = [
      ["clave", "❌", "La clave está mal"],
      ["redaccion", "✏️", "Error de redacción o tipeo"],
      ["faltan", "🧩", "Faltan datos o una imagen"],
      ["opciones", "🔀", "Opciones repetidas o cortadas"],
      ["desactualizada", "📅", "Desactualizada (norma nueva)"],
      ["otra", "💬", "Otra cosa"]
    ];
    function loadReports() {
      try { const r = JSON.parse(localStorage.getItem(REPORTS_KEY) || "{}"); return r && typeof r === "object" && !Array.isArray(r) ? r : {}; } catch (e) { return {}; }
    }
    function saveReports(r) { try { localStorage.setItem(REPORTS_KEY, JSON.stringify(r)); } catch (e) {} }
    function isReported(exam, n) { return !!loadReports()[exam + ":" + n]; }
    function reportTypeInfo(id) { for (let i = 0; i < REPORT_TYPES.length; i++) if (REPORT_TYPES[i][0] === id) return REPORT_TYPES[i]; return null; }
    function openReportSheet(exam, q, onDone) {
      const key = exam + ":" + q.n;
      const prev = loadReports()[key] || null;
      const chosen = {};
      ((prev && prev.tipos) || []).forEach(function (t) { chosen[t] = true; });
      const lab = EXAM_LABELS[exam] ? EXAM_LABELS[exam].label : exam;
      const html = '<div class="sheet-grab"></div><div class="sheet-head"><b>⚠️ Reportar pregunta</b><button type="button" class="q-tool" data-close>Cerrar ✕</button></div>' +
        '<p class="rp-sub">' + escapeHtml(lab) + " · P. " + q.n + "<br><span class=\"muted\">¿Qué viste? Toca una o varias.</span></p>" +
        '<div class="rp-chips">' + REPORT_TYPES.map(function (t) {
          return '<button type="button" class="rp-chip' + (chosen[t[0]] ? " on" : "") + '" data-rt="' + t[0] + '" aria-pressed="' + (chosen[t[0]] ? "true" : "false") + '"><span class="rp-ic">' + t[1] + "</span>" + t[2] + "</button>";
        }).join("") + "</div>" +
        '<textarea class="rp-note" maxlength="300" rows="2" placeholder="Cuéntanos más (opcional). Ej: según la NTS 213 la correcta es la C"></textarea>' +
        '<button type="button" class="rp-send"' + (prev ? "" : " disabled") + ">" + (prev ? "Actualizar reporte" : "Guardar reporte") + "</button>" +
        (prev ? '<button type="button" class="btn-ghost rp-del">Quitar mi reporte</button>' : "") +
        '<p class="muted rp-foot">🔒 Se guarda solo en tu celular. En <b>Progreso › Ajustes › Mis reportes</b> nos los pasas con un toque.</p>';
      openSheet(html, function (ev, close) {
        const sh = document.getElementById("sheet");
        const chip = ev.target.closest(".rp-chip");
        if (chip) {
          const on = !chip.classList.contains("on");
          chip.classList.toggle("on", on); chip.setAttribute("aria-pressed", on ? "true" : "false");
          fxHaptic(6);
          sh.querySelector(".rp-send").disabled = !sh.querySelector(".rp-chip.on");
          return;
        }
        if (ev.target.closest(".rp-send")) {
          const tipos = Array.from(sh.querySelectorAll(".rp-chip.on")).map(function (b) { return b.dataset.rt; });
          if (!tipos.length) return;
          const all = loadReports();
          all[key] = { tipos: tipos, nota: String(sh.querySelector(".rp-note").value || "").trim().slice(0, 300), fecha: todayISO(), app: APP_VERSION, banco: (typeof BANK_VERSION === "string" ? BANK_VERSION : null) };
          saveReports(all);
          close(); fxHaptic(14);
          showToast("🙌 ¡Gracias! Pacha lo anotó. Así el banco queda impecable para todas.", "ok", { tag: "report", force: true });
          renderReports(); if (onDone) onDone();
          return;
        }
        if (ev.target.closest(".rp-del")) {
          const all = loadReports(); delete all[key]; saveReports(all);
          close(); showToast("Reporte quitado.", "info", { tag: "report" });
          renderReports(); if (onDone) onDone();
        }
      });
      const ta = document.querySelector("#sheet .rp-note");
      if (ta && prev && prev.nota) ta.value = prev.nota;
    }
    function reportsRows() {
      const all = loadReports(), idx = qIndex();
      return Object.keys(all).map(function (k) {
        const r = all[k], exam = examOfKey(k), n = k.slice(k.lastIndexOf(":") + 1), q = idx[k];
        return { key: k, exam: exam, n: n, r: r, q: q, lab: EXAM_LABELS[exam] ? EXAM_LABELS[exam].label : exam };
      }).sort(function (a, b) { return String(b.r.fecha || "").localeCompare(String(a.r.fecha || "")); });
    }
    function reportsText() {
      const rows = reportsRows();
      let t = "⚠️ Reportes de preguntas · Pacha Med " + APP_VERSION + " · banco " + (typeof BANK_VERSION === "string" ? BANK_VERSION : "—") + " · " + todayISO() + "\n";
      rows.forEach(function (x, i) {
        const tipos = (x.r.tipos || []).map(function (id) { const ti = reportTypeInfo(id); return ti ? ti[2] : id; }).join(", ");
        t += "\n" + (i + 1) + ". " + x.lab + " · P. " + x.n + " [" + x.key + "] — " + tipos + (x.r.nota ? "\n   Nota: " + x.r.nota : "") +
          (x.q ? "\n   «" + String(x.q.stem).slice(0, 90) + (String(x.q.stem).length > 90 ? "…" : "") + "» · clave en la app: " + x.q.ans.letra : "") + "\n";
      });
      return t;
    }
    function renderReports() {
      const info = document.getElementById("reportsInfo"), list = document.getElementById("reportsList"), acts = document.getElementById("reportsActions");
      if (!info || !list) return;
      const rows = reportsRows();
      if (acts) acts.hidden = !rows.length;
      const C = reportsContact();
      const bm = document.getElementById("reportsMail"), bw = document.getElementById("reportsWa");
      if (bm) bm.hidden = !C.mail;
      if (bw) bw.hidden = !C.wa;
      if (!rows.length) { info.innerHTML = "Aún no reportas ninguna pregunta. Si ves un error, toca <b>⚠️ Reportar</b> en la pregunta: eliges qué pasa en un toque."; list.innerHTML = ""; return; }
      info.innerHTML = "Tienes <b>" + rows.length + (rows.length === 1 ? " reporte" : " reportes") + "</b>. " + ((C.mail || C.wa) ? "Tócale <b>Enviar</b> y nos llegan directo: así corregimos el banco." : "Cópialos o descarga el archivo y envíalo por WhatsApp o correo: así corregimos el banco.");
      list.innerHTML = rows.slice(0, 30).map(function (x) {
        const ics = (x.r.tipos || []).map(function (id) { const ti = reportTypeInfo(id); return ti ? '<span title="' + ti[2] + '">' + ti[1] + "</span>" : ""; }).join("");
        return '<div class="rp-row"><span class="rp-ics">' + ics + '</span><span class="rp-what">' + escapeHtml(x.lab) + " · P. " + escapeHtml(x.n) +
          (x.r.nota ? "<small>" + escapeHtml(x.r.nota) + "</small>" : "") + '</span><button type="button" class="q-tool rp-x" data-k="' + escapeHtml(x.key) + '" title="Quitar">✕</button></div>';
      }).join("") + (rows.length > 30 ? '<p class="muted">… y ' + (rows.length - 30) + " más (van completos al copiar o descargar).</p>" : "");
    }
    // T-48b: a quién le llegan los reportes (js/config.js → contacto). Vacío = no hay botón "Enviar".
    function reportsContact() {
      const c = (APP_CONFIG.contacto || {});
      const mail = /^[^\s@<>"']+@[^\s@<>"']+\.[a-z]{2,}$/i.test(c.reportesCorreo || "") ? c.reportesCorreo : "";
      const wa = /^\d{8,15}$/.test(c.reportesWhatsApp || "") ? c.reportesWhatsApp : "";
      return { mail: mail, wa: wa };
    }
    function copyText(t) {
      if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(t).then(function () { return true; }, function () { return copyTextFallback(t); });
      return Promise.resolve(copyTextFallback(t));
    }
    function copyTextFallback(t) {
      const ta = document.createElement("textarea"); ta.value = t; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select(); let ok = false; try { ok = document.execCommand("copy"); } catch (e) {} ta.remove(); return ok;
    }
    function bindReports() {
      const card = document.getElementById("reportsCard");
      if (!card) return;
      card.addEventListener("click", function (ev) {
        const x = ev.target.closest(".rp-x");
        if (x) { const all = loadReports(); delete all[x.dataset.k]; saveReports(all); renderReports(); return; }
        if (ev.target.closest("#reportsCopy")) {
          copyText(reportsText()).then(function (ok) { showToast(ok ? "📋 Copiado. Pégalo en WhatsApp o en un correo." : "No se pudo copiar: usa «Descargar archivo».", ok ? "ok" : "info", { tag: "report", force: true }); });
        } else if (ev.target.closest("#reportsDownload")) {
          const payload = { tipo: "pacha-med-reportes", app: APP_VERSION, banco: (typeof BANK_VERSION === "string" ? BANK_VERSION : null), fecha: todayISO(),
            reportes: reportsRows().map(function (x) { return { examen: x.exam, n: parseInt(x.n, 10), tipos: x.r.tipos, nota: x.r.nota || "", fecha: x.r.fecha, app: x.r.app, banco: x.r.banco, clave_app: x.q ? x.q.ans.letra : null }; }) };
          const a = document.createElement("a");
          a.href = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 1)], { type: "application/json" }));
          a.download = "pacha-med-reportes-" + todayISO() + ".json";
          document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
        } else if (ev.target.closest("#reportsMail") || ev.target.closest("#reportsWa")) {
          const C = reportsContact();
          const full = reportsText();
          const body = full.length > 1800 ? full.slice(0, 1800) + "\n… (lista completa: descarga el archivo y adjúntalo)" : full;
          const url = ev.target.closest("#reportsMail")
            ? "mailto:" + C.mail + "?subject=" + encodeURIComponent("Reporte de preguntas · Pacha Med " + APP_VERSION) + "&body=" + encodeURIComponent(body)
            : "https://wa.me/" + C.wa + "?text=" + encodeURIComponent(body);
          const a = document.createElement("a"); a.href = url; a.target = "_blank"; a.rel = "noopener";
          document.body.appendChild(a); a.click(); a.remove();
        } else if (ev.target.closest("#reportsClear")) {
          if (!confirm("¿Ya enviaste tus reportes? Se borran de esta lista (tus marcas y tu avance no se tocan).")) return;
          saveReports({}); renderReports();
          document.querySelectorAll(".q-report.on").forEach(function (b) { b.classList.remove("on"); b.textContent = b.classList.contains("fl-report") ? "⚠️" : "⚠️ Reportar"; });
          showToast("Listo, lista limpia. ¡Gracias por ayudar!", "ok", { tag: "report" });
        }
      });
      renderReports();
    }
    function paintReportBtn(btn, exam, n) {
      if (!btn) return;
      const on = isReported(exam, n);
      btn.classList.toggle("on", on);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
      btn.textContent = btn.classList.contains("fl-report") ? "⚠️" : (on ? "⚠️ Reportada" : "⚠️ Reportar");
    }

    // ---- Respaldo de todo el avance (T-27) ----
    function backupKeys() {
      const out = [];
      for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.indexOf("serums_") === 0) out.push(k); }
      return out;
    }
    function downloadBackup() {
      const data = {};
      const prof = loadProfile(); prof.lastBackup = todayISO(); saveProfile(prof);
      backupKeys().forEach(function (k) { data[k] = localStorage.getItem(k); });
      const payload = { app: "pacha-med", version: 1, appVersion: APP_VERSION, bankVersion: (typeof BANK_VERSION === "string" ? BANK_VERSION : null), fecha: new Date().toISOString(), data: data };
      const blob = new Blob([JSON.stringify(payload)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "pacha-med-respaldo-" + todayISO() + ".json";
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
      showToast("✅ Respaldo descargado. Guárdalo en tu Drive o mándatelo por WhatsApp.", "ok");
      renderBackupInfo();
      renderTtsInfo();
    }
    // T-41 (seguridad): un respaldo es un archivo de afuera. Solo se acepta JSON válido y se neutralizan
    // los caracteres de HTML en todos los textos, para que nada pueda inyectar código al pintarse.
    function sanitizeBackupValue(raw) {
      let v;
      try { v = JSON.parse(raw); } catch (e) { return null; }
      function clean(x, depth) {
        if (depth > 12) return null;
        if (typeof x === "string") return x.replace(/</g, "‹").replace(/>/g, "›").replace(/^\s*javascript:/i, "");
        if (Array.isArray(x)) return x.map(function (y) { return clean(y, depth + 1); });
        if (x && typeof x === "object") {
          const o = {};
          Object.keys(x).forEach(function (k) { if (k === "__proto__" || k === "constructor" || k === "prototype") return; o[clean(k, depth + 1)] = clean(x[k], depth + 1); });
          return o;
        }
        return x;
      }
      v = clean(v, 0);
      if (v && typeof v === "object" && v.playlists && typeof v.playlists === "object") {
        Object.keys(v.playlists).forEach(function (t) { if (!isSpotifyUrl(v.playlists[t])) delete v.playlists[t]; });
      }
      return JSON.stringify(v);
    }
    function restoreBackup(file) {
      const fr = new FileReader();
      fr.onload = function () {
        let p;
        try { p = JSON.parse(fr.result); } catch (e) { p = null; }
        if (!p || p.app !== "pacha-med" || !p.data) { showToast("Ese archivo no es un respaldo de la app.", "bad"); return; }
        const when = (p.fecha || "").slice(0, 10);
        if (!confirm("Esto reemplaza tu avance en este dispositivo por el del respaldo del " + when + ". ¿Continuar?")) return;
        backupKeys().forEach(function (k) { localStorage.removeItem(k); });
        Object.keys(p.data).forEach(function (k) {
          if (k.indexOf("serums_") !== 0 || typeof p.data[k] !== "string") return;
          const v = sanitizeBackupValue(p.data[k]);
          if (v !== null) localStorage.setItem(k, v);
        });
        location.reload();
      };
      fr.readAsText(file);
    }
    function renderBackupInfo() {
      const el = document.getElementById("backupInfo");
      if (!el) return;
      const last = loadProfile().lastBackup;
      const hasData = Object.keys(getMarks()).length > 0 || Object.keys(loadProgress().daily || {}).length > 0;
      let days = null;
      if (last) days = Math.round((new Date(todayISO() + "T00:00:00") - new Date(last + "T00:00:00")) / 86400000);
      el.classList.toggle("warn", hasData && (days === null || days >= 7));
      el.textContent = !last ? (hasData ? "Aún no tienes respaldo. Tu avance vive solo en este navegador: si se borra, se pierde. Descárgalo y guárdalo en tu Drive o WhatsApp." : "Cuando empieces a avanzar, descarga un respaldo de vez en cuando.")
        : (days === 0 ? "Último respaldo: hoy. ¡Bien!" : "Último respaldo: hace " + days + (days === 1 ? " día." : " días.") + (days >= 7 ? " Te conviene uno nuevo." : ""));
    }

    // ===================== Bloque 2 (T-28): simulacro oficial, nota proyectada, historial =====================
    // Última respuesta conocida por pregunta (Simulacro + Flash): días del progreso (lo más reciente manda) + marcas antiguas.
    function answerMap() {
      const p = loadProgress(), m = {};
      Object.keys(p.daily || {}).sort().forEach(function (d) {
        const ks = (p.daily[d] || {}).keys || {};
        Object.keys(ks).forEach(function (k) { m[k] = ks[k] ? 1 : 0; });
      });
      const marks = getMarks(), idx = qIndex();
      Object.keys(marks).forEach(function (k) {
        const q = idx[k];
        if (q && marks[k] && marks[k].picked && !(k in m)) m[k] = marks[k].picked === q.ans.letra ? 1 : 0;
      });
      return m;
    }
    function officialExamsOf(area) {
      return examsOfArea(area).filter(function (e) { return e !== "ENAM-BANCO-SELECTO" && e.indexOf("GEN-") !== 0; });
    }
    // Arma el simulacro con el peso oficial (ENAM: tabla ASPEFAM; SERUMS: 100 repartidas según los bloques del banco), primero lo no visto.
    function buildOfficialMock(area) {
      const seen = answerMap();
      const pools = {};
      officialExamsOf(area).forEach(function (e) {
        (EXAMES[e] || []).forEach(function (q) {
          const a = (q.meta || {}).area;
          if (!a || (q.meta || {}).repetida_de) return;
          (pools[a] = pools[a] || []).push(e + ":" + q.n);
        });
      });
      let plan;
      if (area === "enam") plan = OFFICIAL_AREAS.enam.areas.map(function (a) { return [a.area, a.n]; });
      else {
        const blocks = OFFICIAL_AREAS.salud.areas.map(function (a) { return a.area; });
        const tot = blocks.reduce(function (s, b) { return s + ((pools[b] || []).length); }, 0) || 1;
        plan = blocks.map(function (b) { return [b, Math.round(100 * ((pools[b] || []).length) / tot)]; });
        const diff = 100 - plan.reduce(function (s, x) { return s + x[1]; }, 0);
        plan.sort(function (a, b) { return b[1] - a[1]; }); plan[0][1] += diff;
      }
      const keys = [];
      plan.forEach(function (pl) {
        const pool = flashShuffle(pools[pl[0]] || []);
        pool.sort(function (a, b) { return (a in seen ? 1 : 0) - (b in seen ? 1 : 0); });
        Array.prototype.push.apply(keys, pool.slice(0, pl[1]));
      });
      return flashShuffle(keys);
    }
    function startOfficialMock() {
      const keys = buildOfficialMock(activeArea);
      if (!keys.length) { showToast("Aún no hay preguntas etiquetadas para armar el simulacro.", "bad"); return; }
      const mins = Math.round(keys.length * SEG_Q / 60);
      const name = activeArea === "enam" ? "ENAM" : "SERUMS";
      if (!confirm("Simulacro oficial " + name + ": " + keys.length + " preguntas con el peso del temario, " + Math.floor(mins / 60) + " h " + (mins % 60) + " min (≈ " + SEG_Q + " s por pregunta).\n\nComo el examen real: no verás si acertaste hasta entregar. Puedes ir y volver entre preguntas y marcar 🚩 para revisar. ¿Empezamos?")) return;
      if (flash.phase === "exam" && !flash.finished && !confirm("Hay un Flash en curso. ¿Salir y empezar el simulacro?")) return;
      switchView("practicar");
      const btn = document.querySelector('.mode-btn[data-mode="flash"]');
      if (btn) btn.click();
      flash.keysOverride = keys;
      flash.real = true;
      flash.flags = {};
      flash.n = keys.length;
      flashSetPhase("config"); flashRenderConfig();
      flashStart();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    function renderFlashNav() {
      const nav = document.getElementById("flashNav");
      const map = document.getElementById("flashMap");
      const ph = document.getElementById("flashPhaseExam");
      if (ph) ph.classList.toggle("real", !!flash.real);
      if (!nav) return;
      nav.hidden = !flash.real;
      if (!flash.real) { if (map) map.hidden = true; return; }
      const prev = document.getElementById("flashPrev");
      if (prev) prev.disabled = flash.idx === 0;
      const fl = document.getElementById("flashFlag");
      const flagged = !!(flash.flags && flash.flags[flash.idx]);
      if (fl) { fl.classList.toggle("on", flagged); fl.textContent = flagged ? "🚩 Marcada para revisar" : "🚩 Revisar después"; }
      const answered = Object.keys(flash.marks).filter(function (i) { return flash.marks[i] && flash.marks[i].answered; }).length;
      const mb = document.getElementById("flashMapBtn");
      if (mb) mb.textContent = "🗺 Mapa · " + answered + "/" + flash.items.length;
      if (map && !map.hidden) {
        map.innerHTML = "";
        flash.items.forEach(function (it, i) {
          const b = document.createElement("button");
          b.type = "button";
          const m = flash.marks[i];
          b.className = "map-q" + (m && m.answered ? " done" : "") + (flash.flags && flash.flags[i] ? " flag" : "") + (i === flash.idx ? " cur" : "");
          b.textContent = String(i + 1);
          b.dataset.i = i;
          map.appendChild(b);
        });
      }
    }
    function flashSubmit() {
      const left = flash.items.length - Object.keys(flash.marks).filter(function (i) { return flash.marks[i] && flash.marks[i].answered; }).length;
      const flags = Object.keys(flash.flags || {}).filter(function (i) { return flash.flags[i]; }).length;
      let msg = "¿Entregar el simulacro?";
      if (left) msg += "\n\nTe faltan " + left + (left === 1 ? " pregunta" : " preguntas") + " sin responder (cuentan como incorrectas).";
      if (flags) msg += "\nTienes " + flags + " marcada(s) 🚩 para revisar.";
      if (!confirm(msg)) return;
      flashFinish();
    }
    function projectedScore(area) {
      const def = OFFICIAL_AREAS[area], st = officialStats(area);
      let ans = 0, ok = 0, pool = 0;
      def.areas.forEach(function (a) { const s = st[a.area]; if (s) { ans += s.answered; ok += s.correct; pool += s.pool; } });
      if (ans < 20) return { ready: false, ans: ans };
      const overall = ok / ans;
      let est = 0;
      def.areas.forEach(function (a) {
        const s = st[a.area] || { answered: 0, correct: 0, pool: 0 };
        const w = a.n ? a.n / 180 : (pool ? s.pool / pool : 0);
        const acc = s.answered >= 5 ? s.correct / s.answered : overall;
        est += w * acc;
      });
      return { ready: true, pct: est, ans: ans, total: area === "enam" ? 180 : 100 };
    }
    function renderProjection() {
      const el = document.getElementById("officialProj");
      if (!el) return;
      const r = projectedScore(activeArea);
      const name = activeArea === "enam" ? "el ENAM" : "el SERUMS";
      if (!r.ready) {
        el.innerHTML = "🎯 <b>Nota proyectada</b><br>Responde al menos 20 preguntas (llevas " + r.ans + ") y te digo cuánto sacarías si " + name + " fuera hoy.";
        return;
      }
      const pc = Math.round(r.pct * 100);
      el.innerHTML = '<span class="proj-k">Si ' + name + " fuera hoy</span>" +
        '<span class="proj-v"><b class="pct ' + pctLevel(pc) + '">≈ ' + Math.round(r.pct * r.total) + "/" + r.total + "</b> · " + pc + "% · ≈ " + (r.pct * 20).toFixed(1) + "/20</span>" +
        '<span class="proj-n">Estimación con tus ' + r.ans + " respuestas y el peso oficial de cada área. No es una nota oficial: mientras más practiques, más exacta.</span>";
    }
    const SESSION_KIND = { sesion: "🎯 Preguntas del día", flash: "⚡ Flash", oficial: "🎓 Simulacro oficial", repaso: "🔁 Repaso", cert: "🏅 Certificación", tema: "🎯 Por tema" };
    function renderHistory() {
      const host = document.getElementById("historyList");
      const chart = document.getElementById("historyChart");
      if (!host) return;
      const ss = (loadProgress().sessions || []).slice().reverse();
      const card = document.getElementById("historyCard");
      if (card) card.hidden = !ss.length;
      if (!ss.length) return;
      const last = ss.slice(0, 15).reverse();
      if (chart) {
        const W = 300, H = 70, n = last.length;
        const pts = last.map(function (s, i) { const x = n === 1 ? W / 2 : 8 + i * (W - 16) / (n - 1); const y = H - 8 - ((+s.n) ? Math.min(1, (+s.ok || 0) / (+s.n)) : 0) * (H - 16); return [x, y]; });
        chart.innerHTML = '<svg viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="none" aria-hidden="true">' +
          '<line x1="0" x2="' + W + '" y1="' + (H - 8 - .75 * (H - 16)) + '" y2="' + (H - 8 - .75 * (H - 16)) + '" class="h-goal"/>' +
          '<polyline points="' + pts.map(function (p) { return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" ") + '" class="h-line"/>' +
          pts.map(function (p) { return '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="3.2" class="h-dot"/>'; }).join("") + "</svg>" +
          '<span class="h-legend">Tus últimos ' + n + " · la línea punteada es 75 %</span>";
      }
      host.innerHTML = "";
      ss.slice(0, 8).forEach(function (s, i) {
        const pc = (+s.n) ? Math.round((+s.ok || 0) / (+s.n) * 100) : 0;
        const d = new Date(s.t);
        const row = document.createElement("div");
        row.className = "hist-row";
        row.innerHTML = '<span class="hist-k">' + (SESSION_KIND[s.kind] || SESSION_KIND.flash) + '<small>' + d.toLocaleDateString("es-PE", { day: "numeric", month: "short" }) + " · " + (+s.n || 0) + " preg. · " + Math.max(1, Math.round((s.ms || 0) / 60000)) + " min</small></span>" +
          '<b class="pct ' + pctLevel(pc) + '">' + pc + "%</b>" +
          (s.bad && s.bad.length ? '<button type="button" class="q-tool" data-hist="' + i + '">🔁 Repasar ' + s.bad.length + "</button>" : "");
        host.appendChild(row);
      });
    }

    // ===================== Bloque 3 (T-29): apariencia, pregunta del día, atajos de teclado =====================
    const FONT_STEPS = APP_CONFIG.ajustes.letraEscalas;
    function applyAppearance() {
      const prof = loadProfile();
      const pref = prof.theme || "auto";
      const dark = pref === "dark" || (pref === "auto" && !!(window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches));
      document.documentElement.dataset.theme = dark ? "dark" : "light";
      const fs = prof.font == null ? 1 : prof.font;
      document.documentElement.style.setProperty("--fs-scale", String(FONT_STEPS[fs] || 1));
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute("content", dark ? "#17151f" : "#5b46d6");
      document.querySelectorAll("#themeSwitch [data-theme-opt]").forEach(function (b) { b.classList.toggle("active", b.dataset.themeOpt === pref); });
      document.querySelectorAll("#fontSwitch [data-font]").forEach(function (b) { b.classList.toggle("active", b.dataset.font === String(fs)); });
      const tb = document.getElementById("themeToggle");
      if (tb) { tb.textContent = dark ? "☀️" : "🌙"; tb.setAttribute("aria-label", dark ? "Cambiar a modo claro" : "Cambiar a modo oscuro"); }
    }
    function bindAppearance() {
      const set = function (patch) { const p = loadProfile(); Object.assign(p, patch); saveProfile(p); applyAppearance(); };
      const ts = document.getElementById("themeSwitch");
      if (ts) ts.addEventListener("click", function (ev) { const b = ev.target.closest("[data-theme-opt]"); if (b) set({ theme: b.dataset.themeOpt }); });
      const fsw = document.getElementById("fontSwitch");
      if (fsw) fsw.addEventListener("click", function (ev) { const b = ev.target.closest("[data-font]"); if (b) set({ font: parseInt(b.dataset.font, 10) }); });
      const tt = document.getElementById("themeToggle");
      if (tt) tt.addEventListener("click", function () { set({ theme: document.documentElement.dataset.theme === "dark" ? "light" : "dark" }); });
      if (window.matchMedia) {
        const mq = matchMedia("(prefers-color-scheme: dark)");
        const fn = function () { if ((loadProfile().theme || "auto") === "auto") applyAppearance(); };
        if (mq.addEventListener) mq.addEventListener("change", fn); else if (mq.addListener) mq.addListener(fn);
      }
      // Atajos de teclado en el Flash (laptop): A–D o 1–4 eligen, Enter/→ siguiente, ← anterior (simulacro oficial)
      document.addEventListener("keydown", function (ev) {
        if (flash.phase !== "exam" || ev.ctrlKey || ev.metaKey || ev.altKey) return;
        if (document.getElementById("sheet")) return; // T-48: con una hoja abierta (p. ej. Reportar) el teclado no responde la pregunta
        const tag = (ev.target && ev.target.tagName) || "";
        if (/INPUT|TEXTAREA|SELECT/.test(tag)) return;
        const k = ev.key.toLowerCase();
        const map = { a: "A", b: "B", c: "C", d: "D", "1": "A", "2": "B", "3": "C", "4": "D" };
        if (map[k]) {
          const o = document.querySelector('#flashCardHost .flash-opt[data-l="' + map[k] + '"]');
          if (o && !o.classList.contains("selected")) { o.click(); ev.preventDefault(); }
        } else if (k === "enter" || k === "arrowright") {
          const nx = document.getElementById("flashNext");
          if (nx && !nx.hidden && !nx.disabled) { nx.click(); ev.preventDefault(); }
        } else if (k === "arrowleft" && flash.real) {
          const pv = document.getElementById("flashPrev");
          if (pv && !pv.disabled) { pv.click(); ev.preventDefault(); }
        }
      });
    }
    // Pregunta del día: una oficial no vista, elegida por fecha (la misma todo el día), del área con más peso pendiente
    function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
    function qodPick(area) {
      const seen = answerMap();
      let pool = [];
      officialExamsOf(area).forEach(function (e) {
        (EXAMES[e] || []).forEach(function (q) { if (!(q.meta || {}).repetida_de) pool.push(e + ":" + q.n); });
      });
      const fresh = pool.filter(function (k) { return !(k in seen); });
      if (fresh.length) pool = fresh;
      if (!pool.length) return null;
      return pool[hashStr(todayISO() + "|" + area) % pool.length];
    }
    function qodDone() { return loadProfile().qod === todayISO() + ":" + activeArea; }
    function startQod() {
      const k = qodPick(activeArea);
      if (!k) return;
      startKeysFlash([k], "🌟 Pregunta del día");
      flash.qod = true;
    }

    // ===================== Recap (T-30): tarjetas para compartir estilo "resumen del año", diseño propio =====================
    // Formato historia 1080×1920. Colores intensos, números gigantes, formas grandes y Pacha. Sin rosado.
    const RECAP_THEMES = {
      electrico: { name: "Eléctrico", bg: "#2a0f5c", a: "#c7f464", b: "#4cc9f0", c: "#8b5cf6", ink: "#ffffff", sub: "#d9d2ff", band: "#c7f464", bandInk: "#2a0f5c", row: "rgba(0,0,0,.32)", rowLabel: "#d9d2ff" },
      atardecer: { name: "Atardecer", bg: "#ff6a13", a: "#ffd23f", b: "#2b1d52", c: "#ff9f1c", ink: "#1d1236", sub: "#3d1a05", band: "#2b1d52", bandInk: "#ffd23f", row: "rgba(255,255,255,.42)", rowLabel: "#5a2a08" },
      menta: { name: "Menta", bg: "#0b3b31", a: "#6ee7b7", b: "#fde047", c: "#14b8a6", ink: "#ffffff", sub: "#c8f2e2", band: "#fde047", bandInk: "#0b3b31", row: "rgba(0,0,0,.30)", rowLabel: "#c8f2e2" },
      noche: { name: "Noche", bg: "#0f0f17", a: "#a99cff", b: "#2bb3a3", c: "#5b46d6", ink: "#ffffff", sub: "#bdb7d6", band: "#a99cff", bandInk: "#0f0f17", row: "rgba(255,255,255,.09)", rowLabel: "#bdb7d6" }
    };
    const RECAP_FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
    function recapTheme() { const t = loadProfile().recapTheme; return RECAP_THEMES[t] ? t : "electrico"; }
    function svgImage(svg) {
      return new Promise(function (res) {
        const img = new Image();
        img.onload = function () { res(img); };
        img.onerror = function () { res(null); };
        img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
      });
    }
    function fitFont(ctx, text, weight, maxSize, maxW) {
      let s = maxSize;
      do { ctx.font = weight + " " + s + "px " + RECAP_FONT; s -= 4; } while (ctx.measureText(text).width > maxW && s > 20);
      return s + 4;
    }
    function wrapLines(ctx, text, maxW) {
      const words = String(text).split(" "), lines = [];
      let cur = "";
      words.forEach(function (w) { const t = cur ? cur + " " + w : w; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; });
      if (cur) lines.push(cur);
      return lines;
    }
    // slide = { kicker, big, bigSub, lines:[[label, value]], quote, mood, seed }
    async function drawRecap(slide, themeId) {
      const T = RECAP_THEMES[themeId] || RECAP_THEMES.electrico;
      const W = 1080, H = 1920;
      const c = document.createElement("canvas"); c.width = W; c.height = H;
      const x = c.getContext("2d");
      x.fillStyle = T.bg; x.fillRect(0, 0, W, H);
      // Formas grandes (cambian por diapositiva)
      const s = slide.seed || 0;
      x.save();
      x.globalAlpha = .95; x.fillStyle = T.c;
      x.beginPath(); x.arc(s % 2 ? 980 : 120, 260 + (s % 3) * 60, 380, 0, Math.PI * 2); x.fill();
      // círculo abajo a la derecha: queda detrás de Pacha (no tapa textos)
      x.fillStyle = T.b; x.globalAlpha = .95;
      x.beginPath(); x.arc(W - 150, H - 220 - (s % 2) * 30, 260, 0, Math.PI * 2); x.fill();
      x.fillStyle = T.a; x.globalAlpha = 1;
      x.translate(W / 2, 1460); x.rotate((s % 2 ? -1 : 1) * 0.08);
      x.fillRect(-700, -22, 1400, 44);
      x.restore();
      // Banda con texto repetido (arriba)
      x.save();
      x.translate(0, 120); x.rotate(-0.06);
      x.fillStyle = T.band; x.fillRect(-40, -50, W + 80, 100);
      x.fillStyle = T.bandInk; x.font = "900 46px " + RECAP_FONT; x.textBaseline = "middle";
      let bx = -20; const bt = "PACHA MED  ✦  RECAP  ✦  ";
      while (bx < W + 40) { x.fillText(bt, bx, 2); bx += x.measureText(bt).width; }
      x.restore();
      // Textos
      x.textBaseline = "alphabetic";
      x.fillStyle = T.ink;
      x.font = "800 50px " + RECAP_FONT;
      let ky = 340;
      if (slide.kicker) wrapLines(x, slide.kicker, W - 160).forEach(function (l, i) { x.fillText(l, 80, ky + i * 62); ky = 340 + i * 62; });
      let yb = ky + 40;
      if (slide.big) {
        let fs = fitFont(x, slide.big, "900", 300, W - 160);
        x.fillStyle = T.ink;
        if (fs < 150 && slide.big.indexOf(" ") > 0) {
          // palabra larga (p. ej. "Pediatría y Neonatología"): dos o tres líneas grandes en vez de una chica
          fs = 140; x.font = "900 " + fs + "px " + RECAP_FONT;
          const bl = wrapLines(x, slide.big, W - 160).slice(0, 3);
          bl.forEach(function (l, i) { x.fillText(l, 76, ky + 30 + fs * .92 + i * fs * 1.02); });
          yb = ky + 30 + fs * .92 + (bl.length - 1) * fs * 1.02;
        } else {
          yb = ky + 30 + fs * .92;
          x.fillText(slide.big, 76, yb);
        }
        if (slide.bigSub) {
          x.font = "800 62px " + RECAP_FONT; x.fillStyle = T.a;
          wrapLines(x, slide.bigSub, W - 160).slice(0, 2).forEach(function (l, i) { x.fillText(l, 80, yb + 96 + i * 74); yb = yb + (i ? 74 : 0); });
          yb += 96;
        }
      }
      // Filas de datos (máx. 4) en tarjetas con contraste propio de cada paleta
      let y = Math.max(yb + 150, 1000);
      (slide.lines || []).slice(0, 4).forEach(function (ln) {
        x.fillStyle = T.row;
        roundRect(x, 70, y - 80, W - 140, 112, 28); x.fill();
        x.font = "700 40px " + RECAP_FONT; x.fillStyle = T.rowLabel;
        const lw = x.measureText(ln[0]).width;
        x.fillText(ln[0], 104, y - 10);
        const maxV = W - 140 - 68 - lw - 40;
        fitFont(x, ln[1], "900", 46, maxV);
        x.fillStyle = T.ink;
        x.fillText(ln[1], W - 104 - Math.min(x.measureText(ln[1]).width, maxV), y - 10);
        y += 132;
      });
      if (slide.quote) {
        x.font = "800 48px " + RECAP_FONT; x.fillStyle = T.ink;
        wrapLines(x, slide.quote, W - 480).slice(0, 4).forEach(function (l, i) { x.fillText(l, 80, H - 360 + i * 60); });
      }
      // Pacha abajo a la derecha, sobre su círculo
      const img = await svgImage(mascotSVG(slide.mood || "super", pachaGear()));
      if (img) x.drawImage(img, W - 400, H - 470, 360, 360);
      x.font = "700 34px " + RECAP_FONT; x.fillStyle = T.sub;
      x.fillText(new Date().toLocaleDateString("es-PE", { day: "numeric", month: "long", year: "numeric" }), 80, H - 80);
      return c;
    }
    function roundRect(x, l, t, w, h, r) {
      x.beginPath(); x.moveTo(l + r, t); x.arcTo(l + w, t, l + w, t + h, r); x.arcTo(l + w, t + h, l, t + h, r);
      x.arcTo(l, t + h, l, t, r); x.arcTo(l, t, l + w, t, r); x.closePath();
    }
    // Diapositiva del resultado de un Flash / simulacro
    function flashRecapSlides() {
      const total = flash.items.length;
      let ok = 0; const per = {};
      flash.items.forEach(function (it, i) {
        const m = flash.marks[i], good = !!(m && m.answered && m.correct);
        if (good) ok++;
        const g = flash.real ? (((it.q.meta || {}).area) || "Otras") : it.tema;
        const r = per[g] || (per[g] = { ok: 0, n: 0 }); r.n++; if (good) r.ok++;
      });
      const pc = total ? Math.round(ok / total * 100) : 0;
      const rows = Object.keys(per).filter(function (k) { return per[k].n >= 2; }).sort(function (a, b) { return per[b].ok / per[b].n - per[a].ok / per[a].n; });
      const mins = Math.max(1, Math.round(Math.max(0, (flash.totalMs || 0) - (flash.remainingMs || 0)) / 60000));
      const kind = flash.real ? "Simulacro oficial " + (activeArea === "enam" ? "ENAM" : "SERUMS") : "Flash";
      const lines = [["Correctas", ok + " de " + total]];
      if (rows.length) lines.push(["Mi mejor tema", rows[0] + " " + per[rows[0]].ok + "/" + per[rows[0]].n]);
      if (rows.length > 1) lines.push(["A reforzar", rows[rows.length - 1]]);
      lines.push(["Racha", "🔥 " + activityStreak(loadProgress()) + (activityStreak(loadProgress()) === 1 ? " día" : " días")]);
      const quote = pc >= 90 ? "Nivel examen real. Pacha no lo puede creer." : pc >= 75 ? "Aprobado y con estilo. Vamos por más." : pc >= 50 ? "Cada pregunta suma. La próxima es mía." : "Hoy encontré qué reforzar. Eso también es avanzar.";
      return [{ kicker: "Mi " + kind + " de hoy · " + total + " preg. · " + mins + " min", big: pc + "%", bigSub: pc >= 75 ? "¡Aprobado! 🎉" : "y subiendo 📈", lines: lines.slice(0, 5), quote: quote, mood: pc >= 75 ? "super" : pc >= 50 ? "feliz" : "neutral", seed: 1 }];
    }
    // "Mi Recap": historias con el resumen de todo el estudio
    function studyRecapSlides() {
      const p = loadProgress();
      const t = totalsFromDaily(p);
      const days = Object.keys(p.daily || {}).filter(function (d) { return (p.daily[d].q || 0) > 0; }).sort();
      const since = days.length ? new Date(days[0] + "T12:00:00").toLocaleDateString("es-PE", { day: "numeric", month: "long" }) : "hoy";
      const prof = loadProfile();
      const st = specStats(activeArea);
      const top = Object.keys(st).filter(function (k) { return k !== "General" && st[k].answered >= 3; })
        .sort(function (a, b) { return st[b].correct - st[a].correct; })[0];
      const acc = t.q ? Math.round(t.ok / t.q * 100) : 0;
      const hours = Math.floor((t.sec || 0) / 3600), mins = Math.round(((t.sec || 0) % 3600) / 60);
      const earned = Object.keys(p.badges || {}).length;
      const proj = projectedScore(activeArea);
      const exName = activeArea === "enam" ? "ENAM" : "SERUMS";
      const slides = [
        { kicker: "Mi Recap de estudio", big: "Recap", bigSub: "desde el " + since, quote: "Todo lo que hice para llegar lista al " + exName + ".", mood: "super", seed: 0 },
        { kicker: "Respondí", big: String(t.q), bigSub: t.q === 1 ? "pregunta" : "preguntas", lines: [["Acierto", acc + "%"], ["Exámenes " + exName + " completos", "≈ " + (t.q / (activeArea === "enam" ? 180 : 100)).toFixed(1)], ["Días estudiando", String(days.length)]], quote: "Una pregunta a la vez.", mood: "feliz", seed: 1 },
        { kicker: "Le dediqué", big: hours ? hours + " h" : mins + " min", bigSub: hours ? "y " + mins + " min de estudio" : "de estudio", lines: [["Simulacros y Flash", String((p.sessions || []).length)], ["≈ episodios de serie", String(Math.max(0, Math.round((t.sec || 0) / 2700)))]], quote: "Tiempo invertido en mí.", mood: "neutral", seed: 2 },
        top ? { kicker: "Mi especialidad top", big: top, bigSub: Math.round(st[top].correct / Math.max(1, st[top].answered) * 100) + "% de acierto", lines: [["Preguntas dominadas", st[top].correct + " de " + st[top].pool], ["Nivel", SPEC_LEVELS[st[top].level].name]], quote: "Mi zona fuerte. Ya la tengo.", mood: "feliz", seed: 3 } : null,
        { kicker: "Mi racha más larga", big: "🔥 " + Math.max((p.best || {}).activity || 0, activityStreak(p)), bigSub: "días seguidos", lines: [["Medallas ganadas", String(earned)], ["Racha actual", activityStreak(p) + " días"]], quote: "La constancia le gana al talento.", mood: "super", seed: 4 },
        proj.ready ? { kicker: "Si el " + exName + " fuera hoy", big: "≈" + Math.round(proj.pct * proj.total), bigSub: "de " + proj.total + " · " + Math.round(proj.pct * 100) + "% · ≈ " + (proj.pct * 20).toFixed(1) + "/20", lines: [["Basado en", proj.ans + " respuestas"]], quote: "Estimación, no nota oficial. Pero voy en camino.", mood: "feliz", seed: 5 } : null,
        { kicker: prof.fav ? "Camino a" : "Lo que viene", big: prof.fav ? (prof.fav.length > 12 ? prof.fav.split(" ")[0] : prof.fav) : "El " + exName, bigSub: prof.fav ? (certInfo(prof.fav) ? certName(certInfo(prof.fav)) : prof.fav) : "y lo voy a lograr", quote: "Pacha y yo seguimos. ¿Te unes?", mood: "super", seed: 6 }
      ];
      return slides.filter(Boolean);
    }
    let RECAP = { slides: [], i: 0, canvas: null, kind: "flash" };
    async function renderRecap() {
      const img = document.getElementById("recapImg");
      const bars = document.getElementById("recapBars");
      if (bars) {
        bars.innerHTML = RECAP.slides.map(function (_, i) { return '<span class="' + (i < RECAP.i ? "done" : i === RECAP.i ? "cur" : "") + '"></span>'; }).join("");
        bars.hidden = RECAP.slides.length < 2;
      }
      document.querySelectorAll("#recapThemes [data-rt]").forEach(function (b) { b.classList.toggle("active", b.dataset.rt === recapTheme()); });
      const c = await drawRecap(RECAP.slides[RECAP.i], recapTheme());
      RECAP.canvas = c;
      if (img) img.src = c.toDataURL("image/png");
      const pv = document.getElementById("recapPrev"), nx = document.getElementById("recapNext");
      if (pv) pv.hidden = RECAP.i === 0;
      if (nx) nx.hidden = RECAP.i >= RECAP.slides.length - 1;
    }
    function openRecap(kind) {
      const slides = kind === "estudio" ? studyRecapSlides() : flashRecapSlides();
      if (!slides.length) return;
      RECAP = { slides: slides, i: 0, canvas: null, kind: kind };
      const m = document.getElementById("recapModal");
      if (m) m.hidden = false;
      document.body.classList.add("recap-open");
      renderRecap();
    }
    function closeRecap() { const m = document.getElementById("recapModal"); if (m) m.hidden = true; document.body.classList.remove("recap-open"); }
    function recapFileName() { return "pacha-med-recap-" + todayISO() + (RECAP.slides.length > 1 ? "-" + (RECAP.i + 1) : "") + ".png"; }
    function recapBlob() { return new Promise(function (res) { RECAP.canvas.toBlob(function (b) { res(b); }, "image/png"); }); }
    async function recapSave() {
      if (!RECAP.canvas) return;
      const a = document.createElement("a");
      a.download = recapFileName(); a.href = RECAP.canvas.toDataURL("image/png");
      document.body.appendChild(a); a.click(); a.remove();
      showToast("⬇️ Imagen guardada. ¡Lista para tus estados!", "ok");
    }
    async function recapShare() {
      if (!RECAP.canvas) return;
      try {
        const blob = await recapBlob();
        const file = new File([blob], recapFileName(), { type: "image/png" });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title: "Mi Recap · Pacha Med", text: "Así voy con mi preparación 💪" });
          return;
        }
      } catch (e) { if (e && e.name === "AbortError") return; }
      recapSave(); // sin "compartir" del sistema (p. ej. en PC): se descarga
    }
    function bindRecap() {
      const m = document.getElementById("recapModal");
      if (!m) return;
      const th = document.getElementById("recapThemes");
      if (th) {
        th.innerHTML = Object.keys(RECAP_THEMES).map(function (k) {
          const T = RECAP_THEMES[k];
          return '<button type="button" data-rt="' + k + '" title="' + T.name + '"><i style="background:linear-gradient(135deg,' + T.bg + ' 50%,' + T.a + ' 50%)"></i>' + T.name + "</button>";
        }).join("");
        th.addEventListener("click", function (ev) {
          const b = ev.target.closest("[data-rt]");
          if (!b) return;
          const pr = loadProfile(); pr.recapTheme = b.dataset.rt; saveProfile(pr);
          renderRecap();
        });
      }
      document.getElementById("recapClose").addEventListener("click", closeRecap);
      m.addEventListener("click", function (ev) { if (ev.target === m) closeRecap(); });
      document.getElementById("recapPrev").addEventListener("click", function () { if (RECAP.i > 0) { RECAP.i--; renderRecap(); } });
      document.getElementById("recapNext").addEventListener("click", function () { if (RECAP.i < RECAP.slides.length - 1) { RECAP.i++; renderRecap(); } });
      document.getElementById("recapShare").addEventListener("click", recapShare);
      document.getElementById("recapSave").addEventListener("click", recapSave);
      document.addEventListener("keydown", function (ev) {
        if (m.hidden) return;
        if (ev.key === "Escape") closeRecap();
        if (ev.key === "ArrowRight") document.getElementById("recapNext").click();
        if (ev.key === "ArrowLeft") document.getElementById("recapPrev").click();
      });
      const sr = document.getElementById("studyRecapBtn");
      if (sr) sr.addEventListener("click", function () { openRecap("estudio"); });
    }

    // ===================== T-31: "Lo que más toman" (frecuencia real en exámenes oficiales) + "Tus preguntas del día" (T-50) =====================
    function examYear(e) { const m = String(e).match(/(20\d\d)/); return m ? parseInt(m[1], 10) : 0; }
    // Agrupa por subárea oficial (ENAM) o por tema (SERUMS): en cuántos exámenes sale, cuántas preguntas por examen y tu dominio.
    let FREQ_CACHE = {};
    function officialFreq(area) {
      if (!FREQ_CACHE[area]) {
        const exams = officialExamsOf(area);
        const groups = {};
        exams.forEach(function (e) {
          (EXAMES[e] || []).forEach(function (q) {
            const m = q.meta || {};
            const g = area === "enam" ? (m.subarea || m.area) : topicOf(e, q);
            if (!g) return;
            const G = groups[g] || (groups[g] = { group: g, area: m.area, exams: {}, total: 0, keys: [], temas: {} });
            G.exams[e] = (G.exams[e] || 0) + 1; G.total++;
            if (!m.repetida_de) G.keys.push(e + ":" + q.n);
            const tm = topicOf(e, q); G.temas[tm] = (G.temas[tm] || 0) + 1;
          });
        });
        FREQ_CACHE[area] = { nExams: exams.length, list: Object.keys(groups).map(function (k) {
          const G = groups[k];
          const yrs = Object.keys(G.exams).map(examYear);
          G.nIn = Object.keys(G.exams).length;
          G.perExam = G.total / exams.length;
          G.lastYear = Math.max.apply(null, yrs);
          G.tema = Object.keys(G.temas).sort(function (a, b) { return G.temas[b] - G.temas[a]; })[0];
          return G;
        }) };
      }
      const amap = answerMap();
      const out = FREQ_CACHE[area];
      out.list.forEach(function (G) {
        let ok = 0, ans = 0;
        G.keys.forEach(function (k) { if (k in amap) { ans++; if (amap[k]) ok++; } });
        G.answered = ans; G.correct = ok; G.mastery = G.keys.length ? ok / G.keys.length : 0;
        G.priority = G.perExam * (1 - G.mastery);
        // T-50/T-51: acierto con prior (no castiga ni premia con 1–2 respuestas), cobertura y "lista" por tema
        G.acc = (ok + 1) / (ans + 2);
        G.cov = G.keys.length ? ans / G.keys.length : 0;
        G.failPriority = G.perExam * (1 - G.acc);
        // "practicado a fondo" = el equivalente a 2 exámenes de ese tema (mínimo 10, máximo lo que hay en el banco)
        G.target = Math.min(G.keys.length, Math.max(10, Math.round(2 * G.perExam)));
        G.ready = G.keys.length ? G.acc * Math.min(1, ans / G.target) : 0;
      });
      return out;
    }
    function renderFreq() {
      const host = document.getElementById("freqList");
      if (!host) return;
      const F = officialFreq(activeArea);
      const name = activeArea === "enam" ? "ENAM" : "SERUMS";
      setText("freqSrc", "Analicé los " + F.nExams + " exámenes oficiales de " + name + (activeArea === "enam" ? " por subárea de la tabla ASPEFAM." : " por tema."));
      const list = F.list.slice().sort(function (a, b) { return b.nIn - a.nIn || b.perExam - a.perExam; }).slice(0, 12);
      host.innerHTML = "";
      list.forEach(function (G, i) {
        const pc = Math.round(G.mastery * 100);
        const always = G.nIn === F.nExams;
        const row = document.createElement("button");
        row.type = "button"; row.className = "freq-row"; row.dataset.group = G.group;
        row.style.setProperty("--sc", (SPEC_ART[G.tema] || SPEC_ART.General).c);
        row.style.setProperty("--fx-i", i);
        row.innerHTML = '<span class="freq-rank">' + (i + 1) + "</span>" + specArt(G.tema, "sm") +
          '<span class="freq-body"><span class="freq-top"><b>' + escapeHtml(G.group) + "</b>" + (always ? '<span class="freq-tag">🔥 Siempre sale</span>' : "") + "</span>" +
          '<span class="freq-sub">Salió en <b>' + G.nIn + " de " + F.nExams + "</b> exámenes · ≈ " + G.perExam.toFixed(1) + " por examen · último " + G.lastYear + "</span>" +
          progressBarHTML(pc) + '<span class="freq-sub">Dominas ' + pc + "% (" + G.correct + " de " + G.keys.length + ")</span></span>";
        host.appendChild(row);
      });
    }
    function startGroupFlash(group) {
      const G = officialFreq(activeArea).list.filter(function (x) { return x.group === group; })[0];
      if (!G) return;
      const seen = answerMap();
      const keys = flashShuffle(G.keys).sort(function (a, b) { return (a in seen ? (seen[a] ? 2 : 1) : 0) - (b in seen ? (seen[b] ? 2 : 1) : 0); });
      startKeysFlash(keys.slice(0, 10), group);
    }
    // ---- Tus preguntas del día (antes "Mi sesión de hoy") ----
    function examDateOf(area) {
      const prof = loadProfile();
      const d = (prof.examDates || {})[area];
      if (d) return d;
      const p = loadProgress();
      return p.plan && p.plan.examDate ? p.plan.examDate : null;
    }
    function daysLeft(area) {
      const d = examDateOf(area);
      if (!d) return null;
      return Math.round((new Date(d + "T00:00:00") - new Date(todayISO() + "T00:00:00")) / 86400000);
    }
    function sessionSize() {
      const prof = loadProfile();
      if (prof.sessionSize) return prof.sessionSize;
      const p = loadProgress(), day = planDay(p, todayISO());
      return day && day.target > 0 ? Math.min(40, day.target) : 20;
    }
    // T-50: "Tus preguntas del día" = la pregunta del día + repaso (primero las que te cuestan) + lo que FALLAS × lo que más toman
    // + nuevas con más peso en los temas que más toman y menos has visto. Todo intercalado por tema (RN-46).
    function buildTodaySession(area, size) {
      const seen = answerMap(), rvAll = loadReview(), idx = qIndex();
      const used = {};
      const take = function (arr, n) { const o = []; for (let i = 0; i < arr.length && o.length < n; i++) { if (!used[arr[i]]) { used[arr[i]] = 1; o.push(arr[i]); } } return o; };
      const parts = { qod: 0, due: 0, leech: 0, weak: 0, fresh: 0, weakLabels: [] };
      const lead = [];
      const qk = qodDone() ? null : qodPick(area);
      if (qk) { used[qk] = 1; lead.push(qk); parts.qod = 1; }
      const dueAll = flashShuffle(reviewDueKeys(area)).sort(function (a, b) { return (isLeech(rvAll[b]) ? 1 : 0) - (isLeech(rvAll[a]) ? 1 : 0); });
      const due = take(dueAll, Math.round(size * 0.4));
      parts.due = due.length;
      parts.leech = due.filter(function (k) { return isLeech(rvAll[k]); }).length;
      const F = officialFreq(area);
      const dl = daysLeft(area);
      const nWeak = Math.round(size * (dl !== null && dl <= 30 ? 0.5 : 0.4)) + Math.max(0, Math.round(size * 0.4) - due.length);
      const weakG = F.list.filter(function (G) { return G.answered >= 3 && G.keys.length >= 3; })
        .sort(function (a, b) { return b.failPriority - a.failPriority; }).slice(0, 3);
      // de cada tema flojo: primero las que fallaste, luego las no vistas; repartidas en ronda entre los 3 temas
      const lists = weakG.map(function (G) {
        const ks = flashShuffle(G.keys).filter(function (k) { return !(k in seen) || seen[k] === 0; });
        return ks.filter(function (k) { return k in seen; }).concat(ks.filter(function (k) { return !(k in seen); }));
      });
      const weakPool = [];
      for (let i = 0; lists.some(function (l) { return i < l.length; }); i++) lists.forEach(function (l) { if (i < l.length) weakPool.push(l[i]); });
      const weak = take(weakPool, nWeak);
      parts.weak = weak.length; parts.weakLabels = weakG.map(function (G) { return G.group; });
      // nuevas: sorteo con más peso donde más toman y menos has visto
      const nFresh = Math.max(0, size - lead.length - due.length - weak.length);
      const pools = F.list.map(function (G) {
        return { w: G.perExam * (1 - G.cov) + 0.02, ks: flashShuffle(G.keys.filter(function (k) { return !(k in seen) && !used[k]; })) };
      }).filter(function (x) { return x.ks.length; });
      const fresh = [];
      while (fresh.length < nFresh && pools.length) {
        let tot = 0; pools.forEach(function (x) { tot += x.w; });
        let r = Math.random() * tot, i = 0;
        for (; i < pools.length - 1; i++) { r -= pools[i].w; if (r <= 0) break; }
        const k = pools[i].ks.pop();
        if (!used[k]) { used[k] = 1; fresh.push(k); }
        if (!pools[i].ks.length) pools.splice(i, 1);
      }
      if (fresh.length < nFresh) {
        const allNew = [];
        officialExamsOf(area).forEach(function (e) { (EXAMES[e] || []).forEach(function (q) { const k = e + ":" + q.n; if (!(k in seen) && !(q.meta || {}).repetida_de) allNew.push(k); }); });
        take(flashShuffle(allNew), nFresh - fresh.length).forEach(function (k) { fresh.push(k); });
      }
      parts.fresh = fresh.length;
      const topicKey = function (k) { const q = idx[k]; return q ? topicOf(examOfKey(k), q) : k; };
      const rest = interleaveBy(flashShuffle(due.concat(weak, fresh)), topicKey);
      return { v: 2, date: todayISO(), area: area, size: size, keys: lead.concat(rest), parts: parts };
    }
    function todaySession() {
      const prof = loadProfile();
      const s = prof.session;
      const size = sessionSize();
      if (s && s.v === 2 && s.date === todayISO() && s.area === activeArea && s.size === size && s.keys && s.keys.length) return s;
      const ns = buildTodaySession(activeArea, size);
      prof.session = ns; saveProfile(prof);
      return ns;
    }
    function sessionDone() { return loadProfile().sessionDone === todayISO() + ":" + activeArea; }
    function startTodaySession() {
      const s = todaySession();
      if (!s.keys.length) { showToast("¡Respondiste todo el banco oficial! Prueba un simulacro oficial.", "ok"); return; }
      startKeysFlash(s.keys, "🎯 Tus preguntas del día", s.keys.length, { keepOrder: true });
      flash.session = true;
      flash.sessionQod = s.parts && s.parts.qod ? s.keys[0] : null;
    }
    function nextSessionSize(cur) {
      const steps = APP_CONFIG.ajustes.sesionTamanos;
      const i = steps.indexOf(cur);
      return i === -1 ? steps[0] : steps[(i + 1) % steps.length];
    }
    function cycleSessionSize() {
      const steps = APP_CONFIG.ajustes.sesionTamanos;
      const cur = sessionSize();
      const nx = steps[(steps.indexOf(cur) + 1) % steps.length] || 20;
      const prof = loadProfile(); prof.sessionSize = nx; delete prof.session; saveProfile(prof);
      renderTodayStrip();
    }

    // ===================== T-37: Estudia con música (enlace a Spotify según la duración de la ronda) =====================
    // La app no reproduce ni se conecta a nada: solo calcula la duración y abre Spotify (o tu playlist guardada) si tocas el botón.
    const SONG_MIN = APP_CONFIG.ajustes.minutosPorCancion;
    const MUSIC_TIERS = [
      { id: "sencillo", max: 10, q: 5, icon: "🎵", name: "Sencillo", tag: "una ronda exprés", query: "lofi focus" },
      { id: "ep", max: 25, q: 15, icon: "💿", name: "EP de estudio", tag: "calentando motores", query: "lofi para estudiar" },
      { id: "album", max: 55, q: 30, icon: "📀", name: "Álbum completo", tag: "modo concentración", query: "música para estudiar concentración" },
      { id: "concierto", max: 110, q: 60, icon: "🎤", name: "Concierto en vivo", tag: "nivel residente", query: "deep focus estudio" },
      { id: "festival", max: 1e9, q: 100, icon: "🎪", name: "Festival", tag: "maratón de examen real", query: "música para estudiar 3 horas" }
    ];
    function musicTier(min) { for (let i = 0; i < MUSIC_TIERS.length; i++) if (min < MUSIC_TIERS[i].max) return i; return MUSIC_TIERS.length - 1; }
    function isSpotifyUrl(u) { return /^https:\/\/open\.spotify\.com\/[A-Za-z0-9/_\-?=&%.]+$/.test(String(u || "").trim()) || /^spotify:[A-Za-z0-9:]+$/.test(String(u || "").trim()); }
    function renderMusic() {
      const host = document.getElementById("flashMusic");
      if (!host) return;
      const n = parseInt(String(flash.n || 0), 10) || 0;
      if (!n) { host.innerHTML = ""; return; }
      const min = n * SEG_Q / 60;
      const ti = musicTier(min), T = MUSIC_TIERS[ti];
      const songs = Math.max(1, Math.round(min / SONG_MIN));
      let mine = (loadProfile().playlists || {})[T.id];
      if (mine && !isSpotifyUrl(mine)) mine = null; // T-41: nunca pintar un enlace que no sea de Spotify (respaldo manipulado)
      let next = "";
      if (ti < MUSIC_TIERS.length - 1) {
        const N = MUSIC_TIERS[ti + 1];
        const needQ = Math.max(N.q, Math.ceil(T.max * 60 / SEG_Q));
        next = '<p class="mu-next">Sube a <b>' + needQ + " preguntas</b> y armas un " + N.icon + " <b>" + N.name + "</b> (≈ " + Math.round(needQ * SEG_Q / 60 / SONG_MIN) + " canciones) 🚀</p>";
      } else next = '<p class="mu-next">Nivel máximo: esto ya es un examen real. ¡Eres una leyenda! 👑</p>';
      host.innerHTML =
        '<div class="mu-top"><span class="mu-ic">🎧</span><span><b>¿Estudias con música?</b><small>Esta ronda dura ≈ ' + Math.round(min) + " min ≈ " + songs + (songs === 1 ? " canción" : " canciones") + "</small></span></div>" +
        '<div class="mu-tier"><span class="mu-big">' + T.icon + "</span><span>Te toca un <b>" + T.name + "</b><small>" + T.tag + "</small></span></div>" + next +
        '<div class="mu-actions"><a class="mu-play" id="musicPlay" target="_blank" rel="noopener" href="' + escapeHtml(mine || ("https://open.spotify.com/search/" + encodeURIComponent(T.query))) + '">▶️ ' + (mine ? "Abrir mi playlist" : "Abrir en Spotify") + "</a>" +
        '<button type="button" class="q-tool" id="musicEdit">' + (mine ? "✏️ Cambiar" : "➕ Usar mi playlist") + "</button></div>" +
        '<div class="mu-edit" id="musicEditBox" hidden><label for="musicUrl">Enlace de tu playlist de Spotify para el ' + T.name + "</label>" +
        '<input type="url" id="musicUrl" inputmode="url" placeholder="https://open.spotify.com/playlist/…" value="' + escapeHtml(mine || "") + '">' +
        '<div class="te-actions"><button type="button" id="musicSave" class="te-save">Guardar</button>' + (mine ? '<button type="button" id="musicDel">Quitar</button>' : "") + "</div></div>" +
        '<p class="mu-note">La música suena en tu Spotify, fuera de la app. En Spotify: playlist › ⋯ › Compartir › Copiar enlace.</p>';
      host.dataset.tier = T.id;
    }
    function bindMusic() {
      const host = document.getElementById("flashMusic");
      if (!host) return;
      host.addEventListener("click", function (ev) {
        if (ev.target.closest("#musicEdit")) { const bx = document.getElementById("musicEditBox"); if (bx) { bx.hidden = !bx.hidden; if (!bx.hidden) document.getElementById("musicUrl").focus(); } return; }
        const tier = host.dataset.tier;
        if (ev.target.closest("#musicSave")) {
          const u = String(document.getElementById("musicUrl").value || "").trim();
          if (!isSpotifyUrl(u)) { showToast("Pega un enlace de Spotify (empieza con https://open.spotify.com/).", "bad"); return; }
          const pr = loadProfile(); pr.playlists = pr.playlists || {}; pr.playlists[tier] = u; saveProfile(pr);
          showToast("🎧 Listo: tu playlist quedó guardada para este tamaño de ronda.", "ok");
          renderMusic(); return;
        }
        if (ev.target.closest("#musicDel")) {
          const pr = loadProfile(); if (pr.playlists) delete pr.playlists[tier]; saveProfile(pr); renderMusic();
        }
      });
    }

    // ===================== T-36: Pacha evoluciona (accesorios por logros) =====================
    const PACHA_GEAR = [
      { id: "lentes", icon: "👓", name: "Lentes de estudio", req: "Responde 50 preguntas" },
      { id: "gorro", icon: "🧢", name: "Gorro quirúrgico", req: "Llega a una racha de 7 días" },
      { id: "estrella", icon: "⭐", name: "Estrella dorada en la bata", req: "Gana 5 medallas" },
      { id: "pin", icon: "📍", name: "Pin de tu especialidad soñada", req: "Elige tu especialidad soñada y llega a «En práctica» en ella" },
      { id: "esteto", icon: "🩺", name: "Estetoscopio dorado", req: "Saca 75 % o más en un simulacro oficial" }
    ];
    function gearUnlocked(p) {
      p = p || loadProgress();
      const prof = loadProfile();
      const t = totalsFromDaily(p);
      const best = Math.max((p.best || {}).activity || 0, activityStreak(p));
      const nBadges = Object.keys(p.badges || {}).length;
      let favLv = 0;
      if (prof.fav) ["salud", "enam"].forEach(function (a) { const s = specStats(a)[prof.fav]; if (s && s.level > favLv) favLv = s.level; });
      const mock75 = (p.sessions || []).some(function (s) { return s.kind === "oficial" && s.n && s.ok / s.n >= 0.75; });
      return { lentes: t.q >= 50, gorro: best >= 7, estrella: nBadges >= 5, pin: !!prof.fav && favLv >= 2, esteto: mock75 };
    }
    function pachaGear(p) {
      const un = gearUnlocked(p), off = loadProfile().gearOff || {}, prof = loadProfile();
      const g = {};
      PACHA_GEAR.forEach(function (it) { if (un[it.id] && !off[it.id]) g[it.id] = true; });
      if (g.pin) g.pin = (SPEC_ART[prof.fav] || SPEC_ART.General).c;
      return g;
    }
    // Avisa cuando Pacha estrena algo (una sola vez por accesorio)
    function checkNewGear() {
      const un = gearUnlocked();
      const prof = loadProfile(); prof.gearSeen = prof.gearSeen || {};
      const nuevos = PACHA_GEAR.filter(function (it) { return un[it.id] && !prof.gearSeen[it.id]; });
      if (!nuevos.length) return;
      nuevos.forEach(function (it) { prof.gearSeen[it.id] = new Date().toISOString(); });
      saveProfile(prof);
      nuevos.forEach(function (it) { showToast("🦙 ¡Pacha estrenó " + it.icon + " " + it.name + "! Míralo en Progreso › El clóset de Pacha.", "gold"); });
      if (flash.phase !== "exam") fxCelebrate();
    }
    function renderCloset() {
      const host = document.getElementById("closetList");
      if (!host) return;
      const un = gearUnlocked(), off = loadProfile().gearOff || {};
      const pv = document.getElementById("closetPreview");
      if (pv) pv.innerHTML = '<span class="mascot m-feliz">' + mascotSVG("feliz", pachaGear()) + "</span>";
      const got = PACHA_GEAR.filter(function (it) { return un[it.id]; }).length;
      setText("closetCount", got + " de " + PACHA_GEAR.length + " accesorios");
      host.innerHTML = PACHA_GEAR.map(function (it) {
        const has = un[it.id], wearing = has && !off[it.id];
        return '<div class="closet-row' + (has ? " got" : "") + '"><span class="cl-ic">' + (has ? it.icon : "🔒") + "</span>" +
          '<span class="cl-body"><b>' + escapeHtml(it.name) + "</b><small>" + (has ? (wearing ? "Lo lleva puesto" : "Guardado en el clóset") : escapeHtml(it.req)) + "</small></span>" +
          (has ? '<button type="button" class="q-tool' + (wearing ? " on" : "") + '" data-gear="' + it.id + '">' + (wearing ? "Quitar" : "Ponérselo") + "</button>" : "") + "</div>";
      }).join("");
    }

    // ===================== T-35: Recordatorio diario en el calendario del celular (.ics generado en la app) =====================
    function icsEscape(s) { return String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n"); }
    function buildReminderIcs(time, mins) {
      const pad = function (n) { return (n < 10 ? "0" : "") + n; };
      const hm = String(time || "20:00").split(":");
      const d = new Date(); d.setHours(parseInt(hm[0], 10) || 20, parseInt(hm[1], 10) || 0, 0, 0);
      if (d < new Date()) d.setDate(d.getDate() + 1); // empieza hoy si aún no pasó la hora; si no, mañana
      const start = d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + "T" + pad(d.getHours()) + pad(d.getMinutes()) + "00";
      const now = new Date();
      const stamp = now.getUTCFullYear() + pad(now.getUTCMonth() + 1) + pad(now.getUTCDate()) + "T" + pad(now.getUTCHours()) + pad(now.getUTCMinutes()) + pad(now.getUTCSeconds()) + "Z";
      const exName = activeArea === "enam" ? "ENAM" : "SERUMS";
      return [
        "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Pacha Med//Recordatorio//ES", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
        "BEGIN:VEVENT",
        "UID:pacha-med-" + now.getTime() + "@pacha-med.local",
        "DTSTAMP:" + stamp,
        "DTSTART:" + start,
        "DURATION:PT" + (parseInt(mins, 10) || 30) + "M",
        "RRULE:FREQ=DAILY",
        "SUMMARY:" + icsEscape("📚 Estudiar con Pacha · " + exName),
        "DESCRIPTION:" + icsEscape("Tus preguntas del día te esperan en Pacha Med. Una pregunta ya es avance. 💪"),
        "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + icsEscape("Hora de estudiar con Pacha"), "TRIGGER:-PT0M", "END:VALARM",
        "END:VEVENT", "END:VCALENDAR", ""
      ].join("\r\n");
    }
    function downloadReminder() {
      const t = (document.getElementById("remTime") || {}).value || "20:00";
      const m = (document.getElementById("remMin") || {}).value || "30";
      const pr = loadProfile(); pr.remTime = t; pr.remMin = m; saveProfile(pr);
      const blob = new Blob([buildReminderIcs(t, m)], { type: "text/calendar;charset=utf-8" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob); a.download = "pacha-med-recordatorio.ics";
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
      showToast("📅 Abre el archivo descargado y tu calendario creará el recordatorio diario de las " + t + ".", "ok");
    }

    // ===================== T-34: Dónde te demoras (ritmo por pregunta, meta SEG_Q) =====================
    function flashPaceLine() {
      let sum = 0, n = 0;
      Object.keys(flash.marks || {}).forEach(function (i) { const m = flash.marks[i]; if (m && m.ms) { sum += Math.min(m.ms, 600000); n++; } });
      if (!n) return "";
      const avg = Math.round(sum / n / 1000);
      const cls = avg <= PACE_OK ? "ok" : avg <= SEG_Q ? "warn" : "bad";
      return '<p class="pace-line ' + cls + '">⏱️ Promedio <b>' + avg + " s</b> por pregunta · tiempo estimado " + SEG_Q + " s" + (avg > SEG_Q ? " · ¡apura un poquito!" : avg <= PACE_FAST ? " · ¡vas sobrada!" : "") + "</p>";
    }
    function renderPace() {
      const host = document.getElementById("paceList");
      const card = document.getElementById("paceCard");
      if (!host) return;
      const agg = {};
      let sum = 0, n = 0;
      (loadProgress().sessions || []).slice(-30).forEach(function (s) {
        Object.keys(s.times || {}).forEach(function (g) {
          const t = s.times[g]; const a = agg[g] || (agg[g] = [0, 0]); a[0] += t[0]; a[1] += t[1]; sum += t[0]; n += t[1];
        });
      });
      const validAreas = {}; (OFFICIAL_AREAS[activeArea] || { areas: [] }).areas.forEach(function (a) { validAreas[a.area] = a.tema; });
      const rows = Object.keys(agg).filter(function (g) { return validAreas[g] && agg[g][1] >= 3; })
        .map(function (g) { return { g: g, avg: agg[g][0] / agg[g][1] / 1000, n: agg[g][1], tema: validAreas[g] }; })
        .sort(function (a, b) { return b.avg - a.avg; });
      if (card) card.hidden = n < 5;
      if (n < 5) return;
      const avg = Math.round(sum / n / 1000);
      setText("paceAvg", avg + " s");
      setText("paceMsg", rows.length && rows[0].avg > PACE_OK ? "Donde más te demoras: " + rows[0].g + " (≈ " + Math.round(rows[0].avg) + " s). Practícala en Flash para ganar soltura." : "Vas a buen ritmo para el examen (tiempo estimado " + SEG_Q + " s por pregunta).");
      host.innerHTML = rows.map(function (r) {
        const s = Math.round(r.avg), w = Math.min(100, Math.round(r.avg / PACE_SCALE * 100));
        const cls = s <= PACE_OK ? "ok" : s <= SEG_Q ? "warn" : "bad";
        return '<div class="pace-row" style="--sc:' + (SPEC_ART[r.tema] || SPEC_ART.General).c + '">' + specArt(r.tema, "sm") +
          '<span class="pace-name">' + escapeHtml(r.g) + "<small>" + r.n + " respondidas</small></span>" +
          '<span class="pace-bar"><i class="' + cls + '" style="width:' + w + '%"></i><em style="left:' + Math.round(SEG_Q / PACE_SCALE * 100) + '%"></em></span>' +
          '<b class="pace-s ' + cls + '">' + s + " s</b></div>";
      }).join("");
    }

    // ===================== T-33: Cuaderno de errores (imprimible / PDF con la impresión del propio celular) =====================
    let NB = { sets: { bad: true, doubt: true, star: true, note: true } };
    function notebookItems() {
      const amap = answerMap(), marks = getMarks(), rv = loadReview(), idx = qIndex();
      const keys = {};
      Object.keys(amap).forEach(function (k) { if (amap[k] === 0) keys[k] = 1; });
      Object.keys(rv).forEach(function (k) { keys[k] = 1; });
      const items = [];
      Object.keys(keys).forEach(function (k) {
        const q = idx[k]; if (!q) return;
        const e = examOfKey(k);
        if (!AREAS[activeArea].match(e)) return;
        const r = rv[k] || {}, m = marks[k];
        const bad = amap[k] === 0, why = [];
        if (bad && NB.sets.bad) why.push("bad");
        if (r.doubt && NB.sets.doubt) why.push("doubt");
        if (r.star && NB.sets.star) why.push("star");
        if (r.note && NB.sets.note) why.push("note");
        if (!why.length) return;
        items.push({ k: k, e: e, q: q, why: why, picked: m && m.picked, note: r.note, area: (q.meta || {}).area || "Otras", tema: topicOf(e, q), mastered: !!(r.mastered && !r.box) });
      });
      items.sort(function (a, b) { return a.area.localeCompare(b.area, "es") || a.tema.localeCompare(b.tema, "es") || a.k.localeCompare(b.k); });
      return items;
    }
    function renderNotebook() {
      const host = document.getElementById("nbList");
      if (!host) return;
      const items = notebookItems();
      const temas = {}; items.forEach(function (it) { temas[it.tema] = 1; });
      setText("nbSummary", items.length + (items.length === 1 ? " pregunta" : " preguntas") + " · " + Object.keys(temas).length + " temas · " + (activeArea === "enam" ? "ENAM" : "Salud Ocupacional") + " · " + new Date().toLocaleDateString("es-PE", { day: "numeric", month: "long", year: "numeric" }));
      document.querySelectorAll("#nbSets [data-set]").forEach(function (b) { b.classList.toggle("active", !!NB.sets[b.dataset.set]); });
      if (!items.length) {
        host.innerHTML = '<p class="nb-empty">Tu cuaderno está vacío con estos filtros. Cuando falles, dudes, guardes ⭐ o escribas una nota 📝, la pregunta aparecerá aquí.</p>';
        return;
      }
      const WHY = { bad: "❌ Fallada", doubt: "🤔 Dudada", star: "⭐ Guardada", note: "📝 Con nota" };
      let html = "", lastArea = "", lastTema = "";
      items.forEach(function (it, i) {
        if (it.area !== lastArea) { html += '<h3 class="nb-area">' + escapeHtml(it.area) + "</h3>"; lastArea = it.area; lastTema = ""; }
        if (it.tema !== lastTema) { html += '<h4 class="nb-tema">' + specArt(it.tema, "sm") + " " + escapeHtml(it.tema) + "</h4>"; lastTema = it.tema; }
        html += '<article class="nb-item">' +
          '<div class="nb-meta"><b>' + (i + 1) + ".</b> " + escapeHtml((EXAM_LABELS[it.e] && EXAM_LABELS[it.e].label) || it.e) + " · P. " + it.q.n +
          it.why.map(function (w) { return ' <span class="nb-tag nb-' + w + '">' + WHY[w] + "</span>"; }).join("") + (it.mastered ? ' <span class="nb-tag nb-ok">✅ Ya dominada</span>' : "") + "</div>" +
          '<p class="nb-stem">' + escapeHtml(it.q.stem) + "</p><ul class=\"nb-opts\">" +
          it.q.opts.map(function (o) {
            const l = o.charAt(0), ok = l === it.q.ans.letra, mine = l === it.picked && !ok;
            return '<li class="' + (ok ? "ok" : mine ? "mine" : "") + '"><b>' + l + ".</b> " + escapeHtml(o.slice(2).trim()) + (ok ? " ✓" : mine ? " ✗ (tu respuesta)" : "") + "</li>";
          }).join("") + "</ul>" +
          (it.note ? '<p class="nb-note">📝 ' + escapeHtml(it.note) + "</p>" : "") +
          "</article>";
      });
      host.innerHTML = html;
    }
    function openNotebook() {
      const m = document.getElementById("notebook");
      if (!m) return;
      m.hidden = false; document.body.classList.add("nb-open");
      renderNotebook();
      m.scrollTop = 0;
    }
    function closeNotebook() { const m = document.getElementById("notebook"); if (m) m.hidden = true; document.body.classList.remove("nb-open"); }
    function bindNotebook() {
      const ob = document.getElementById("notebookBtn");
      if (ob) ob.addEventListener("click", openNotebook);
      const cl = document.getElementById("nbClose");
      if (cl) cl.addEventListener("click", closeNotebook);
      const ps = document.getElementById("nbPrint");
      if (ps) ps.addEventListener("click", function () {
        if (!notebookItems().length) { showToast("Tu cuaderno está vacío con estos filtros.", "bad"); return; }
        window.print(); // imprime o "Guardar como PDF" desde el menú del propio celular
      });
      const st = document.getElementById("nbSets");
      if (st) st.addEventListener("click", function (ev) {
        const b = ev.target.closest("[data-set]"); if (!b) return;
        NB.sets[b.dataset.set] = !NB.sets[b.dataset.set];
        renderNotebook();
      });
      document.addEventListener("keydown", function (ev) { const m = document.getElementById("notebook"); if (ev.key === "Escape" && m && !m.hidden) closeNotebook(); });
    }

    // ===================== T-32: Modo escucha =====================
    // Usa la voz del propio dispositivo (speechSynthesis del navegador). SIN IA y SIN internet:
    // solo voces con localService = true (instaladas en el celular). No se usa reconocimiento de voz (enviaría audio a servidores).
    const TTS_RATES = APP_CONFIG.ajustes.vozVelocidades;
    let TTS_AUTO = false;
    function ttsSupported() { return typeof window !== "undefined" && "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined"; }
    function ttsVoice() {
      if (!ttsSupported()) return null;
      const vs = (speechSynthesis.getVoices() || []).filter(function (v) { return /^es/i.test(v.lang) && v.localService; });
      const pref = ["es-PE", "es-419", "es-US", "es-MX", "es-CO", "es-AR", "es-CL", "es-ES"];
      vs.sort(function (a, b) {
        const ia = pref.indexOf(a.lang.replace("_", "-")), ib = pref.indexOf(b.lang.replace("_", "-"));
        return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
      });
      return vs[0] || null;
    }
    function ttsSpeak(text, quiet) {
      if (!ttsSupported()) { if (!quiet) showToast("Este navegador no puede leer en voz alta.", "bad"); return false; }
      const v = ttsVoice();
      if (!v) { if (!quiet) showToast("Tu celular no tiene una voz en español instalada (sin internet). Actívala en Ajustes › Accesibilidad › Texto a voz.", "bad"); return false; }
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(String(text).replace(/X'/g, " por minuto").replace(/\s+/g, " "));
      u.voice = v; u.lang = v.lang;
      u.rate = TTS_RATES[loadProfile().ttsRate == null ? 1 : loadProfile().ttsRate] || 1;
      speechSynthesis.speak(u);
      return true;
    }
    function ttsStop() { if (ttsSupported()) speechSynthesis.cancel(); }
    function questionSpeech(q) {
      return q.stem + ". " + q.opts.map(function (o) { return "Opción " + o.charAt(0) + ": " + o.slice(2).trim(); }).join(". ") + ".";
    }
    function flashSpeakCurrent() {
      const it = flash.items && flash.items[flash.idx];
      if (it) ttsSpeak("Pregunta " + (flash.idx + 1) + ". " + questionSpeech(it.q), true);
    }
    function setTtsAuto(on) {
      TTS_AUTO = !!on;
      const b = document.getElementById("flashListen");
      if (b) { b.classList.toggle("on", TTS_AUTO); b.textContent = TTS_AUTO ? "🎧 Leyendo" : "🎧 Escuchar"; b.setAttribute("aria-pressed", TTS_AUTO ? "true" : "false"); }
      if (!TTS_AUTO) ttsStop();
    }
    function renderTtsInfo() {
      const el = document.getElementById("ttsInfo");
      if (!el) return;
      const v = ttsVoice();
      el.textContent = !ttsSupported() ? "Este navegador no tiene voz." : v ? "Voz del celular: " + v.name + " (" + v.lang + ") · funciona sin internet." : "No encontré una voz en español instalada en el celular. Actívala en Ajustes › Accesibilidad › Texto a voz (descarga la voz para usarla sin internet).";
      const r = loadProfile().ttsRate == null ? 1 : loadProfile().ttsRate;
      document.querySelectorAll("#ttsRate [data-rate]").forEach(function (b) { b.classList.toggle("active", b.dataset.rate === String(r)); });
    }
    function bindTts() {
      if (ttsSupported() && speechSynthesis.addEventListener) speechSynthesis.addEventListener("voiceschanged", renderTtsInfo);
      const fl = document.getElementById("flashListen");
      if (fl) fl.addEventListener("click", function () {
        setTtsAuto(!TTS_AUTO);
        if (TTS_AUTO && !ttsVoice()) { ttsSpeak("", false); setTtsAuto(false); return; }
        if (TTS_AUTO) flashSpeakCurrent();
      });
      const rr = document.getElementById("ttsRate");
      if (rr) rr.addEventListener("click", function (ev) {
        const b = ev.target.closest("[data-rate]"); if (!b) return;
        const p = loadProfile(); p.ttsRate = parseInt(b.dataset.rate, 10); saveProfile(p); renderTtsInfo();
        ttsSpeak("Así sonará la lectura de tus preguntas.");
      });
      const tp = document.getElementById("ttsTest");
      if (tp) tp.addEventListener("click", function () { ttsSpeak("Hola, soy Pacha. Te leo las preguntas para que repases donde estés."); });
    }

    function bindStudyTools() {
      const cll = document.getElementById("closetList");
      if (cll) cll.addEventListener("click", function (ev) {
        const b = ev.target.closest("[data-gear]"); if (!b) return;
        const pr = loadProfile(); pr.gearOff = pr.gearOff || {}; pr.gearOff[b.dataset.gear] = !pr.gearOff[b.dataset.gear]; saveProfile(pr);
        renderCloset(); renderTodayStrip();
        const av = document.getElementById("companionAvatar"); if (av) av.innerHTML = mascotHTML(loadProgress());
      });
      const ri = document.getElementById("remIcs");
      if (ri) ri.addEventListener("click", downloadReminder);
      const prR = loadProfile();
      if (prR.remTime && document.getElementById("remTime")) document.getElementById("remTime").value = prR.remTime;
      if (prR.remMin && document.getElementById("remMin")) document.getElementById("remMin").value = prR.remMin;
      const fl = document.getElementById("freqList");
      if (fl) fl.addEventListener("click", function (ev) { const r = ev.target.closest(".freq-row"); if (r) startGroupFlash(r.dataset.group); });
      const ed = document.getElementById("examDateInput");
      if (ed) ed.addEventListener("change", function () {
        const prof = loadProfile(); prof.examDates = prof.examDates || {}; prof.examDates[activeArea] = ed.value || null; delete prof.session; saveProfile(prof);
        renderTodayStrip();
        if (ed.value) showToast("📅 Listo. Pacha te hará la cuenta regresiva.", "ok");
      });
      const hl = document.getElementById("historyList");
      if (hl) hl.addEventListener("click", function (ev) {
        const b = ev.target.closest("[data-hist]");
        if (!b) return;
        const s = (loadProgress().sessions || []).slice().reverse()[parseInt(b.dataset.hist, 10)];
        if (s && s.bad) startKeysFlash(flashShuffle(s.bad), "Falladas de ese simulacro");
      });
      const om = document.getElementById("officialMockBtn");
      if (om) om.addEventListener("click", startOfficialMock);
      const om2 = document.getElementById("flashOfficialBtn");
      if (om2) om2.addEventListener("click", startOfficialMock);
      const fp = document.getElementById("flashPrev");
      if (fp) fp.addEventListener("click", function () { if (flash.idx > 0) { flash.idx--; flashRenderExam(); } });
      const ff = document.getElementById("flashFlag");
      if (ff) ff.addEventListener("click", function () { flash.flags = flash.flags || {}; flash.flags[flash.idx] = !flash.flags[flash.idx]; renderFlashNav(); });
      const fmb = document.getElementById("flashMapBtn");
      const fmap = document.getElementById("flashMap");
      if (fmb && fmap) fmb.addEventListener("click", function () { fmap.hidden = !fmap.hidden; renderFlashNav(); });
      if (fmap) fmap.addEventListener("click", function (ev) {
        const b = ev.target.closest(".map-q");
        if (!b) return;
        flash.idx = parseInt(b.dataset.i, 10);
        flashRenderExam();
      });
      const s = document.getElementById("bankSearch");
      let tmr = null;
      if (s) s.addEventListener("input", function () {
        clearTimeout(tmr);
        tmr = setTimeout(function () { BANK_VIEW.q = s.value.trim(); render(); }, 220);
      });
      const v = document.getElementById("bankViews");
      if (v) v.addEventListener("click", function (ev) {
        const c = ev.target.closest(".view-chip");
        if (!c) return;
        BANK_VIEW.f = c.dataset.view === BANK_VIEW.f ? "all" : c.dataset.view;
        render();
      });
      const rf = document.getElementById("bankReviewFlash");
      if (rf) rf.addEventListener("click", function () {
        const keys = RENDER_Q.items.map(function (it) { return it[0] + ":" + it[1].n; });
        const lab = (BANK_FILTERS.filter(function (f) { return f.id === BANK_VIEW.f; })[0] || {}).label || "Repaso";
        startKeysFlash(flashShuffle(keys), lab);
      });
      const fe = document.getElementById("flashPhaseExam");
      if (fe) fe.addEventListener("click", function (ev) {
        const d = ev.target.closest(".flash-doubt");
        if (!d || !flash.marks[flash.idx]) return;
        flash.marks[flash.idx].doubt = !flash.marks[flash.idx].doubt;
        d.classList.toggle("on", flash.marks[flash.idx].doubt);
      });
      const dl = document.getElementById("flashDoneList");
      if (dl) dl.addEventListener("click", function (ev) {
        const b = ev.target.closest(".flash-star");
        if (!b) return;
        const r = rvGet(b.dataset.key) || {};
        rvPatch(b.dataset.key, { star: !r.star });
        b.classList.toggle("on", !r.star);
        b.textContent = !r.star ? "★ Guardada" : "☆ Guardar";
      });
      const bd = document.getElementById("backupDown");
      if (bd) bd.addEventListener("click", downloadBackup);
      const bu = document.getElementById("backupUp");
      const bub = document.getElementById("backupUpBtn");
      if (bub && bu) bub.addEventListener("click", function () { bu.click(); });
      if (bu) bu.addEventListener("change", function () { if (bu.files && bu.files[0]) restoreBackup(bu.files[0]); bu.value = ""; });
      // "Sin clave" solo aparece si hay preguntas sin clave cargadas
      const sc = document.querySelector('.mode-btn[data-mode="sinclave"]');
      if (sc) {
        let any = false;
        Object.keys(EXAMES).some(function (e) { return (any = EXAMES[e].some(isSinClave)); });
        sc.hidden = !any;
      }
    }

    // ===================== Personalización · especialidades (T-20) =====================
    // Íconos de línea propios (24×24, trazo redondeado), un color por especialidad. Sin rosado.
    const SPEC_ART = {
      "Pediatría y Neonatología": { c: "#b7791f", d: '<path d="M9 8h6v11a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2z"/><path d="M10 8V6.5a2 2 0 0 1 4 0V8"/><path d="M9 12h2M9 15h2"/>' },
      "Ginecología": { c: "#6d5ae6", d: '<circle cx="12" cy="9" r="5"/><path d="M12 14v7M9 18h6"/>' },
      "Cardiología": { c: "#c53030", d: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/><path d="M7.5 11.5h2.2l1.1-2 1.8 4 1.1-2h2.8"/>' },
      "Neumología": { c: "#2f6fd6", d: '<path d="M12 4v7M12 9.5c-1 .9-2 1.3-3 1.3M12 9.5c1 .9 2 1.3 3 1.3"/><path d="M9.5 7.5C6.5 8 4.5 13 4.5 17c0 2 1 3 2.8 3 1.8 0 2.7-1.4 2.7-3V9"/><path d="M14.5 7.5c3 .5 5 5.5 5 9.5 0 2-1 3-2.8 3-1.8 0-2.7-1.4-2.7-3V9"/>' },
      "Gastroenterología": { c: "#b45309", d: '<path d="M9 3v4c0 2-3 3-3 7a6 6 0 0 0 6 6c4 0 7-2 7-5 0-2-1.5-3-3-3-1.5 0-2 1-3.5 1S11 10 11 8V3"/>' },
      "Nefrología": { c: "#0f8a7e", d: '<path d="M15 4c-3 0-5 2.5-5 6 0 1.2.7 1.6.7 2s-.7.8-.7 2c0 3.5 2 6 5 6s5-3 5-8-2-8-5-8z"/><path d="M10.7 12H7.5c-1.5 0-2.5 1.2-2.5 3v5"/>' },
      "Endocrinología": { c: "#4a3fb8", d: '<path d="M12 6v12"/><path d="M12 9c-2-3-7-3-7 2 0 4 3 6 5 5 1.2-.6 2-2 2-3"/><path d="M12 9c2-3 7-3 7 2 0 4-3 6-5 5-1.2-.6-2-2-2-3"/>' },
      "Hematología": { c: "#b91c1c", d: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/><path d="M9.5 14.5A2.5 2.5 0 0 0 12 17"/>' },
      "Inmunología": { c: "#2f855a", d: '<path d="M12 3l7 3v5c0 5-3 8.5-7 10-4-1.5-7-5-7-10V6z"/><path d="M12 9v6M9 12h6"/>' },
      "Reumatología": { c: "#0e7490", d: '<path d="M8 3c0 2 1 3.5 2.5 4.5V10M16 3c0 2-1 3.5-2.5 4.5V10"/><path d="M10 10.5a2 2 0 0 0 4 0M10 13.5a2 2 0 0 1 4 0"/><path d="M10.5 14v2.5C9 17.5 8 19 8 21M13.5 14v2.5c1.5 1 2.5 2.5 2.5 4.5"/>' },
      "Neurología": { c: "#7c3aed", d: '<path d="M12 5c-1-1.5-4-1.6-5 .5-2 .2-3 2.5-2 4.3-1.4 1.4-1 4 .8 4.8 0 2.3 2.4 3.9 4.6 3.2.6.8 1 1.2 1.6 1.2z"/><path d="M12 5c1-1.5 4-1.6 5 .5 2 .2 3 2.5 2 4.3 1.4 1.4 1 4-.8 4.8 0 2.3-2.4 3.9-4.6 3.2-.6.8-1 1.2-1.6 1.2"/><path d="M8.5 10.5h1.5M14 13.5h1.5"/>' },
      "Salud Mental": { c: "#0d9488", d: '<path d="M14 20v-3h2a2 2 0 0 0 2-2v-2l1.5-.6L18 10a6 6 0 1 0-9 5.2V20"/><path d="M10 11.5c0-2 1.5-3.5 3.5-3.5 0 2-1.5 3.5-3.5 3.5z"/>' },
      "Dermatología": { c: "#a16207", d: '<path d="M4 8c2.5-2 5.5-2 8 0s5.5 2 8 0M4 13c2.5-2 5.5-2 8 0s5.5 2 8 0M4 18c2.5-2 5.5-2 8 0s5.5 2 8 0"/>' },
      "Cirugía": { c: "#475569", d: '<path d="M4 20l9-9"/><path d="M13 11l6-6c1.2 1.2 1 3-.8 4.8L15 13z"/><path d="M4 20l3-.8"/>' },
      "Traumatología": { c: "#4a5a8a", d: '<path d="M7.5 4.5a2 2 0 0 0-2.8 2.8 2 2 0 0 0 1.4 3.4L13.3 18a2 2 0 0 0 3.4 1.4 2 2 0 0 0 2.8-2.8 2 2 0 0 0-1.4-3.4L10.9 6a2 2 0 0 0-3.4-1.5z"/>' },
      "Urología": { c: "#1d4ed8", d: '<path d="M12 4s5 5 5 9a5 5 0 0 1-10 0c0-4 5-9 5-9z"/><path d="M12 11v4M10 13h4"/>' },
      "Oftalmología": { c: "#0e7490", d: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>' },
      "Otorrinolaringología": { c: "#a16207", d: '<path d="M7.5 9a4.5 4.5 0 0 1 9 0c0 3-3 3.5-3 6.5a3 3 0 0 1-5.5 1.7"/><path d="M10.5 9.5a1.5 1.5 0 0 1 3 0c0 1.2-1.5 1.5-1.5 3"/>' },
      "Oncología": { c: "#6d28d9", d: '<path d="M12 4a3 3 0 0 0-3 3c0 2 1.5 3.5 3 5.5 1.5-2 3-3.5 3-5.5a3 3 0 0 0-3-3z"/><path d="M10.5 10.5L6 20l3-1 1.5 2.5 3-7M13.5 10.5L18 20l-3-1-1.5 2.5"/>' },
      "Emergencias": { c: "#c2410c", d: '<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>' },
      "Epidemiología": { c: "#0e7490", d: '<circle cx="11" cy="11" r="6.5"/><path d="M20.5 20.5l-4.7-4.7"/><path d="M7.5 11.5h1.6l1-2 1.6 4 1-2h1.8"/>' },
      "Infectología": { c: "#15803d", d: '<circle cx="12" cy="12" r="4.5"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>' },
      "Salud Pública": { c: "#2f855a", d: '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.4"/><path d="M15.6 14.2c3 .3 5.4 2.6 5.4 5.8"/>' },
      "Ciencias Básicas": { c: "#4338ca", d: '<path d="M8 3c0 5 8 5 8 9s-8 4-8 9M16 3c0 5-8 5-8 9s8 4 8 9"/><path d="M9.2 6h5.6M9.2 18h5.6M10.5 12h3"/>' },
      "Investigación": { c: "#0369a1", d: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-9V3"/><path d="M7.5 15h9"/>' },
      "Bioestadística": { c: "#3730a3", d: '<path d="M4 20h16M7 20v-6M11 20V8M15 20v-9M19 20V5"/>' },
      "Ética y Legal": { c: "#57534e", d: '<path d="M12 4v16M8 20h8M5 7h14"/><path d="M7 7l-3 6a3 3 0 0 0 6 0zM17 7l-3 6a3 3 0 0 0 6 0z"/>' },
      "Gestión": { c: "#0f766e", d: '<path d="M9 3.5h6v3H9z"/><path d="M7 5H6a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1h-1"/><path d="M9 12l2 2 4-4M9 17h6"/>' },
      "Medicina Interna": { c: "#5b46d6", d: '<path d="M6 3v5a4 4 0 0 0 8 0V3"/><path d="M10 12v3a5 5 0 0 0 10 0v-2"/><circle cx="20" cy="11" r="2"/>' },
      "General": { c: "#64748b", d: '<path d="M12 3l1.8 4.7 4.7 1.8-4.7 1.8L12 16l-1.8-4.7-4.7-1.8 4.7-1.8z"/><path d="M18 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>' }
    };
    function specArt(tema, cls) {
      const a = SPEC_ART[tema] || SPEC_ART["General"];
      return '<span class="spec-ic' + (cls ? " " + cls : "") + '" style="--sc:' + a.c + '" aria-hidden="true">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + a.d + '</svg></span>';
    }
    // Preferencias propias (no son datos personales): forma de los títulos y especialidad soñada.
    // Van en su propia clave para que "Reiniciar progreso" no las borre.
    const PROFILE_KEY = "serums_profile";
    function loadProfile() {
      try { const p = JSON.parse(localStorage.getItem(PROFILE_KEY) || "{}"); return (p && typeof p === "object") ? p : {}; } catch (e) { return {}; }
    }
    function saveProfile(p) { try { localStorage.setItem(PROFILE_KEY, JSON.stringify(p || {})); } catch (e) {} }
    function femTitle(word) {
      if (/otorrino$/i.test(word)) return word;
      if (/or$/.test(word)) return word + "a";
      if (/o$/.test(word)) return word.slice(0, -1) + "a";
      return word;
    }
    // "Médico Cardiólogo" → según preferencia: "Médica Cardióloga" · "Médico Cardiólogo" · "Especialista en Cardiología"
    function certName(info) {
      if (!info) return "";
      const trato = loadProfile().trato || "neutral";
      const spec = String(info.cert || "").replace(/^Médico\s+/, "");
      if (trato === "medica") return "Médica " + femTitle(spec);
      if (trato === "medico") return info.cert;
      return "Especialista en " + info.tema;
    }
    function certifiedWord() {
      const t = loadProfile().trato;
      return t === "medica" ? "Certificada" : t === "medico" ? "Certificado" : "Certificación";
    }
    const SPEC_LEVELS = [
      { min: 0, name: "Por explorar" },
      { min: 0.0001, name: "Explorando" },
      { min: 0.2, name: "En práctica" },
      { min: 0.5, name: "Dominando" },
      { min: 0.8, name: "Maestría" }
    ];
    let SPEC_POOL_CACHE = {};
    function specPools(area) {
      if (!SPEC_POOL_CACHE[area]) {
        const pools = {};
        examsOfArea(area).forEach(function (e) {
          (EXAMES[e] || []).forEach(function (q) { const t = topicOf(e, q); pools[t] = (pools[t] || 0) + 1; });
        });
        SPEC_POOL_CACHE[area] = pools;
      }
      return SPEC_POOL_CACHE[area];
    }
    function specStats(area) {
      const pools = specPools(area);
      const res = {};
      Object.keys(pools).forEach(function (t) { res[t] = { tema: t, pool: pools[t], answered: 0, correct: 0 }; });
      const amap = answerMap(); // Simulacro + Flash
      const idx = qIndex();
      Object.keys(amap).forEach(function (k) {
        const cut = k.lastIndexOf(":");
        const e = k.slice(0, cut);
        if (!AREAS[area].match(e)) return;
        const q = idx[k];
        if (!q) return;
        const t = topicOf(e, q);
        if (!res[t]) return;
        res[t].answered++;
        if (amap[k]) res[t].correct++;
      });
      Object.keys(res).forEach(function (t) {
        const r = res[t];
        r.mastery = r.pool ? r.correct / r.pool : 0;
        let lv = 0;
        SPEC_LEVELS.forEach(function (L, i) { if ((i === 0 || r.answered > 0) && r.mastery >= L.min) lv = i; });
        if (r.answered > 0 && lv === 0) lv = 1;
        r.level = lv;
      });
      return res;
    }
    function specLevelOf(area, tema) { const s = specStats(area)[tema]; return s ? s.level : 0; }
    function startTopicFlash(tema) {
      const pool = specPools(activeArea)[tema] || 0;
      if (!pool) { showToast("No hay preguntas de " + tema + " en esta sección."); return; }
      if (flash.phase === "exam" && !flash.finished && !confirm("Hay un Flash en curso. ¿Salir y practicar " + tema + "?")) return;
      switchView("practicar");
      const btn = document.querySelector('.mode-btn[data-mode="flash"]');
      if (btn) btn.click();
      flash.exams = [];
      flash.topic = tema;
      flash.n = Math.min(10, pool);
      flash.cert = null;
      flashSetPhase("config");
      flashRenderExamChips();
      flashRenderTopics();
      flashRenderConfig();
      flashStart();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    function renderSpecialties() {
      const host = document.getElementById("specGrid");
      if (!host) return;
      const prof = loadProfile();
      const p = loadProgress();
      const stats = specStats(activeArea);
      const list = Object.keys(stats).filter(function (t) { return t !== "General" && stats[t].pool >= 3; }).map(function (t) { return stats[t]; });
      list.sort(function (a, b) {
        if (a.tema === prof.fav) return -1;
        if (b.tema === prof.fav) return 1;
        if (b.level !== a.level) return b.level - a.level;
        return b.pool - a.pool;
      });
      const explored = list.filter(function (s) { return s.answered > 0; }).length;
      setText("specCount", explored + " de " + list.length + " especialidades exploradas");
      host.innerHTML = "";
      const C = 2 * Math.PI * 21;
      list.forEach(function (s, i) {
        const art = SPEC_ART[s.tema] || SPEC_ART["General"];
        const certed = certEarned(p, s.tema);
        const pct = Math.round(s.mastery * 100);
        const b = document.createElement("button");
        b.type = "button";
        b.className = "spec-tile lv-" + s.level + (s.tema === prof.fav ? " fav" : "") + (certed ? " certed" : "");
        b.style.setProperty("--sc", art.c);
        b.style.setProperty("--fx-i", Math.min(i, 12));
        b.dataset.tema = s.tema;
        b.title = "Practicar " + s.tema + " (" + Math.min(10, s.pool) + " preguntas)";
        b.innerHTML =
          '<span class="spec-ring"><svg viewBox="0 0 48 48" aria-hidden="true"><circle class="r-bg" cx="24" cy="24" r="21"/>' +
          '<circle class="r-fg" cx="24" cy="24" r="21" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="' + (C * (1 - Math.min(1, s.mastery))).toFixed(1) + '"/></svg>' +
          specArt(s.tema) + '</span>' +
          '<span class="spec-name">' + escapeHtml(s.tema) + '</span>' +
          '<span class="spec-lv">' + (certed ? "🏅 " + certifiedWord() : SPEC_LEVELS[s.level].name) + (s.answered ? " · " + pct + "%" : "") + '</span>' +
          (s.tema === prof.fav ? '<span class="spec-star" aria-label="Tu especialidad soñada">★</span>' : "");
        host.appendChild(b);
      });
      // Controles de preferencia
      const trato = prof.trato || "neutral";
      document.querySelectorAll("#tratoSwitch [data-trato]").forEach(function (x) { x.classList.toggle("active", x.dataset.trato === trato); });
      const sel = document.getElementById("favSelect");
      if (sel) {
        sel.innerHTML = '<option value="">Elige tu especialidad soñada…</option>' + TOPIC_KEYWORDS.map(function (k) {
          return '<option value="' + escapeHtml(k.tema) + '"' + (k.tema === prof.fav ? " selected" : "") + '>' + escapeHtml(k.tema) + '</option>';
        }).join("");
      }
      const favLine = document.getElementById("favLine");
      if (favLine) {
        if (prof.fav) {
          const info = certInfo(prof.fav);
          favLine.innerHTML = specArt(prof.fav, "lg") + '<div><b>Camino a ' + escapeHtml(info ? certName(info) : prof.fav) + '</b><span>' +
            (stats[prof.fav] ? SPEC_LEVELS[stats[prof.fav].level].name + " · " + Math.round(stats[prof.fav].mastery * 100) + "% dominado" : "Aún sin preguntas en esta sección") + '</span></div>';
          favLine.hidden = false;
        } else favLine.hidden = true;
      }
    }
    function bindSpecialties() {
      const off = document.getElementById("officialList");
      if (off) off.addEventListener("click", function (ev) {
        const r = ev.target.closest(".off-row");
        if (r) startOfficialAreaFlash(r.dataset.offArea);
      });
      const grid = document.getElementById("specGrid");
      if (grid) grid.addEventListener("click", function (ev) {
        const t = ev.target.closest(".spec-tile");
        if (t) startTopicFlash(t.dataset.tema);
      });
      const ts = document.getElementById("tratoSwitch");
      if (ts) ts.addEventListener("click", function (ev) {
        const b = ev.target.closest("[data-trato]");
        if (!b) return;
        const prof = loadProfile(); prof.trato = b.dataset.trato; saveProfile(prof);
        renderSpecialties(); renderProgress(); renderBrand();
        showToast("Listo. Tus medallas ahora dicen: " + certName(certInfo("Cardiología")) + ".", "ok");
      });
      const sel = document.getElementById("favSelect");
      if (sel) sel.addEventListener("change", function () {
        const prof = loadProfile(); prof.fav = sel.value || null; saveProfile(prof);
        renderSpecialties(); renderBrand(); renderTodayStrip();
        if (prof.fav) { showToast("★ " + prof.fav + " es tu especialidad soñada. ¡Vamos por ella!", "gold"); fxCelebrate(); }
      });
    }
    // ===== Temario oficial (T-21): ENAM = Tabla de especificaciones ASPEFAM; SERUMS = 5 bloques MINSA =====
    const OFFICIAL_AREAS = {
      enam: {
        fuente: "Tabla de especificaciones ASPEFAM · 180 preguntas",
        areas: [
          { area: "Medicina", n: 40, tema: "Medicina Interna" },
          { area: "Pediatría", n: 34, tema: "Pediatría y Neonatología" },
          { area: "Gíneco-obstetricia", n: 30, tema: "Ginecología" },
          { area: "Cirugía", n: 30, tema: "Cirugía" },
          { area: "Emergencias y críticos adultos", n: 16, tema: "Emergencias" },
          { area: "Salud pública y prevención", n: 14, tema: "Salud Pública" },
          { area: "Ciencias básicas", n: 10, tema: "Ciencias Básicas" },
          { area: "Ética", n: 2, tema: "Ética y Legal" },
          { area: "Investigación", n: 2, tema: "Investigación" },
          { area: "Gestión", n: 2, tema: "Gestión" }
        ]
      },
      salud: {
        fuente: "Bloques temáticos MINSA · 100 preguntas",
        areas: [
          { area: "Salud pública", tema: "Salud Pública" },
          { area: "Cuidado integral de salud", tema: "Medicina Interna" },
          { area: "Ética e interculturalidad", tema: "Ética y Legal" },
          { area: "Gestión de servicios de salud", tema: "Gestión" },
          { area: "Investigación", tema: "Investigación" }
        ]
      }
    };
    function officialStats(area) {
      const def = OFFICIAL_AREAS[area];
      const res = {};
      def.areas.forEach(function (a) { res[a.area] = { pool: 0, answered: 0, correct: 0 }; });
      const amap = answerMap(); // Simulacro + Flash
      examsOfArea(area).forEach(function (e) {
        (EXAMES[e] || []).forEach(function (q) {
          const ar = (q.meta || {}).area;
          if (!res[ar]) return;
          res[ar].pool++;
          const k = e + ":" + q.n;
          if (k in amap) { res[ar].answered++; if (amap[k]) res[ar].correct++; }
        });
      });
      return res;
    }
    function renderOfficial() {
      const host = document.getElementById("officialList");
      if (!host) return;
      const def = OFFICIAL_AREAS[activeArea];
      const st = officialStats(activeArea);
      const total = def.areas.reduce(function (s, a) { return s + (st[a.area] ? st[a.area].pool : 0); }, 0);
      setText("officialSrc", def.fuente);
      const card = document.getElementById("officialCard");
      if (card) card.hidden = total === 0;
      host.innerHTML = "";
      let prio = null, prioScore = -1;
      def.areas.forEach(function (a, i) {
        const s = st[a.area];
        if (!s || !s.pool) return;
        const mastery = s.correct / s.pool;
        const weight = a.n ? a.n / 180 : 1 / def.areas.length;
        const score = weight * (1 - mastery);
        if (score > prioScore) { prioScore = score; prio = a; }
        const pct = Math.round(mastery * 100);
        const row = document.createElement("button");
        row.type = "button";
        row.className = "off-row";
        row.dataset.offArea = a.area;
        row.style.setProperty("--sc", (SPEC_ART[a.tema] || SPEC_ART.General).c);
        row.style.setProperty("--fx-i", i);
        row.innerHTML = specArt(a.tema) +
          '<span class="off-body"><span class="off-top"><b>' + escapeHtml(a.area) + '</b>' +
          (a.n ? '<span class="off-w">' + a.n + ' preg. · ' + Math.round(a.n / 180 * 100) + '%</span>' : '<span class="off-w">' + s.pool + ' en el banco</span>') + '</span>' +
          progressBarHTML(pct) +
          '<span class="off-sub">' + s.correct + ' de ' + s.pool + ' dominadas · ' + pct + '%</span></span>';
        host.appendChild(row);
      });
      const pr = document.getElementById("officialPrio");
      if (pr) {
        if (prio) {
          pr.hidden = false;
          pr.innerHTML = '🎯 Tu prioridad ahora: <b>' + escapeHtml(prio.area) + '</b>' + (prio.n ? ' (vale ' + prio.n + ' preguntas del examen)' : '') + '. Tócala para practicar.';
        } else pr.hidden = true;
      }
    }
    function startOfficialAreaFlash(offArea) {
      const pool = examsOfArea(activeArea).reduce(function (s, e) {
        return s + (EXAMES[e] || []).filter(function (q) { return (q.meta || {}).area === offArea; }).length;
      }, 0);
      if (!pool) { showToast("Aún no hay preguntas de " + offArea + " en esta sección."); return; }
      if (flash.phase === "exam" && !flash.finished && !confirm("Hay un Flash en curso. ¿Salir y practicar " + offArea + "?")) return;
      switchView("practicar");
      const btn = document.querySelector('.mode-btn[data-mode="flash"]');
      if (btn) btn.click();
      flash.exams = []; flash.topic = null; flash.topics = []; flash.cert = null;
      flash.offArea = offArea;
      flash.n = Math.min(10, pool);
      flashSetPhase("config"); flashRenderExamChips(); flashRenderTopics(); flashRenderConfig();
      flashStart();
      window.scrollTo({ top: 0, behavior: "smooth" });
      showToast("Flash de " + offArea + ": " + flash.n + " preguntas del temario oficial.", "ok");
    }

    // El ícono del encabezado muestra tu especialidad soñada
    function renderBrand() {
      const dot = document.querySelector("header .brand-dot");
      if (!dot) return;
      const fav = loadProfile().fav;
      dot.innerHTML = fav ? specArt(fav, "on-dark") : "🩺";
      dot.title = fav ? "Camino a " + fav : "";
    }

    // ===================== Rediseño v2 · FX y motivación =====================
    function fxReduced() { try { return !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { return false; } }
    function fxHaptic(p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {} }
    function fxReplay(el, cls, ms) {
      if (!el) return;
      el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);
      setTimeout(function () { el.classList.remove(cls); }, ms || 700);
    }
    function fxEnter(el) { fxReplay(el, "fx-view-in", 340); }
    // scope = .q-card o #flashCardHost; keyLetter = null para no revelar la clave (Flash)
    function fxAnswer(scope, optEl, ok, keyLetter) {
      if (!scope) return;
      scope.querySelectorAll(".fx-ok,.fx-bad,.fx-key").forEach(function (o) { o.classList.remove("fx-ok", "fx-bad", "fx-key"); });
      if (!optEl) return;
      void optEl.offsetWidth;
      if (ok) { optEl.classList.add("fx-ok"); fxHaptic(12); }
      else {
        optEl.classList.add("fx-bad");
        if (keyLetter) scope.querySelectorAll(".opt").forEach(function (o) {
          if (o.querySelector(".letra").textContent === keyLetter) o.classList.add("fx-key");
        });
        fxHaptic([10, 40, 10]);
      }
    }
    function fxPacha(ok) { fxReplay(document.querySelector("#todayStrip .mascot"), ok ? "fx-hop" : "fx-nod", 650); }
    function fxCountUp(el, to, suffix) {
      if (!el) return;
      suffix = suffix || "";
      if (fxReduced() || !(to > 0)) { el.textContent = to + suffix; return; }
      const t0 = performance.now(), D = Math.min(900, 300 + to * 4);
      (function f(t) {
        const k = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - k, 3);
        el.textContent = Math.round(to * e) + suffix;
        if (k < 1) requestAnimationFrame(f);
      })(t0);
    }
    let fxRingPrev = 0;
    function fxRingSVG(pct) {
      const C = 2 * Math.PI * 16, from = C * (1 - fxRingPrev / 100), to = C * (1 - pct / 100);
      fxRingPrev = pct;
      return '<svg class="fx-ring" viewBox="0 0 40 40" width="34" height="34" aria-hidden="true">' +
        '<circle class="fx-ring-bg" cx="20" cy="20" r="16"/>' +
        '<circle class="fx-ring-fg ' + pctLevel(pct) + '" cx="20" cy="20" r="16" stroke-dasharray="' + C.toFixed(2) +
        '" stroke-dashoffset="' + from.toFixed(2) + '" data-to="' + to.toFixed(2) + '"/></svg>';
    }
    function fxRingRun(host) {
      const c = host && host.querySelector(".fx-ring-fg");
      if (!c) return;
      requestAnimationFrame(function () { requestAnimationFrame(function () { c.style.strokeDashoffset = c.dataset.to; }); });
    }
    let fxConfettiOn = false;
    function fxConfetti(n) {
      if (fxConfettiOn || fxReduced()) return;
      const cv = document.createElement("canvas"), ctx = cv.getContext && cv.getContext("2d");
      if (!ctx) return;
      fxConfettiOn = true;
      const dpr = Math.min(window.devicePixelRatio || 1, 2), W = innerWidth, H = innerHeight;
      cv.width = W * dpr; cv.height = H * dpr; cv.className = "fx-confetti";
      ctx.scale(dpr, dpr);
      document.body.appendChild(cv);
      const cols = ["#8b7cf6", "#5b46d6", "#2bb3a3", "#f1c40f", "#7cc7ff", "#fff1de"], ps = [];
      for (let i = 0; i < (n || 80); i++) ps.push({
        x: W / 2 + (Math.random() - .5) * W * .3, y: H * .35,
        vx: (Math.random() - .5) * 9, vy: -Math.random() * 9 - 4,
        r: Math.random() * 3, vr: (Math.random() - .5) * .3,
        w: 5 + Math.random() * 5, h: 3 + Math.random() * 3, c: cols[i % cols.length]
      });
      const t0 = performance.now(), DUR = 1800;
      (function frame(t) {
        const k = (t - t0) / DUR;
        ctx.clearRect(0, 0, W, H);
        ctx.globalAlpha = k > .7 ? Math.max(0, (1 - k) / .3) : 1;
        ps.forEach(function (p) {
          p.vy += .28; p.vx *= .985; p.x += p.vx; p.y += p.vy; p.r += p.vr;
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
          ctx.fillStyle = p.c; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.restore();
        });
        if (k < 1) requestAnimationFrame(frame); else { cv.remove(); fxConfettiOn = false; }
      })(t0);
    }
    function fxCelebrate() { fxConfetti(); fxHaptic([15, 30, 15, 30, 40]); }

    // Micro-copys de Pacha (tuteo neutro peruano)
    const PRAISE = ["¡Esa es! Lo tienes claro.", "Bien razonado. Una más para la meta.", "¡Exacto! Así se responde.", "Correcto. Vas con todo."];
    const COMFORT = ["Casi. Mírala un momento y sigues.", "Mejor fallarla hoy que el día del examen.", "Tranqui, esta ya no se te olvida.", "Cada error de hoy es un punto el día del examen."];
    function pickLine(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
    function fillResult(res, ok, q) {
      res.innerHTML = "";
      const b = document.createElement("b");
      b.textContent = ok ? pickLine(PRAISE) : pickLine(COMFORT);
      res.appendChild(b);
      const k = document.createElement("span");
      k.className = "res-key";
      k.textContent = (ok ? "Respuesta: " : "La correcta es ") + q.ans.letra + ". " + q.ans.texto;
      res.appendChild(k);
      addResultActions(res);
    }
    // T-39: acciones bajo el resultado (la marca queda fija; se cambia solo con Desmarcar)
    function addResultActions(res) {
      const row = document.createElement("div");
      row.className = "res-actions";
      row.innerHTML = '<button type="button" class="q-tool q-unmark" title="Borra tu respuesta de esta pregunta para volver a intentarla">↺ Desmarcar</button>' +
        '<button type="button" class="q-tool q-next" title="Ir a la siguiente pregunta sin responder">Siguiente ↓</button>';
      res.appendChild(row);
    }
    function lockedHint(optEl) {
      fxReplay(optEl, "fx-locked", 420);
      fxHaptic(8);
      showToast("🔒 Tu respuesta queda marcada. Para cambiarla toca «↺ Desmarcar».", "info", { tag: "locked" });
    }
    function goToNextCard(card) {
      if (bankLayout() === "pager") {
        let j = bankFirstPending((RENDER_Q.idx || 0) + 1);
        if (j < 0) j = bankFirstPending(0);
        if (j < 0) { showToast("No quedan preguntas sin responder en esta vista. 🎉", "ok"); return; }
        pagerShow(j, 1); return;
      }
      let n = card.nextElementSibling;
      while (n && !(n.classList && n.classList.contains("q-card") && !n._picked)) n = n.nextElementSibling;
      if (!n) { const more = document.getElementById("bankMore"); if (more) more.scrollIntoView({ behavior: "smooth", block: "center" }); else showToast("No quedan preguntas sin responder en esta vista. 🎉", "ok"); return; }
      n.scrollIntoView({ behavior: fxReduced() ? "auto" : "smooth", block: "start" });
    }
    // Racha de aciertos de la sesión (no se guarda: solo motiva en el momento)
    let sessionStreak = 0;
    const STREAK_LINES = { 3: "🔥 3 seguidas. Estás entrando en ritmo.", 5: "🔥 5 al hilo. Así se prepara un examen.", 10: "🌟 10 seguidas. Pacha está orgullosa de ti.", 20: "👑 20 seguidas. Nivel examen real." };
    function fxSession(ok) {
      sessionStreak = ok ? sessionStreak + 1 : 0;
      if (STREAK_LINES[sessionStreak]) {
        showToast(STREAK_LINES[sessionStreak], "ok", { tag: "streak" });
        if (sessionStreak >= 10 && flash.phase !== "exam") fxCelebrate();
      }
      const chip = document.getElementById("sessionChip");
      if (chip) {
        chip.hidden = sessionStreak < 2;
        chip.textContent = "🔥 " + sessionStreak + " seguidas";
        if (sessionStreak >= 2) fxReplay(chip, "fx-bump", 520);
      }
    }
    // Lleva a la primera pregunta sin responder del banco visible
    function goToNextPending() {
      switchView("practicar");
      const simBtn = document.querySelector('.mode-btn[data-mode="simulacro"]');
      if (document.getElementById("viewSimulacro").hidden && simBtn) simBtn.click();
      if (bankLayout() === "pager") {
        const j = bankFirstPending(0);
        if (j < 0) { showToast("¡Respondiste todo este banco! Cambia de examen o prueba un Flash.", "ok"); return; }
        pagerShow(j, 1);
        const c = document.querySelector("#bankContent .q-card");
        if (c) { c.scrollIntoView({ behavior: fxReduced() ? "auto" : "smooth", block: "start" }); fxReplay(c, "fx-in", 500); }
        return;
      }
      let guard = 0;
      let card = null;
      while (guard++ < 200) {
        card = Array.prototype.find.call(document.querySelectorAll("#bankContent .q-card"), function (c) { return !c._picked; });
        if (card) break;
        const more = document.getElementById("bankMore");
        if (!more) break;
        appendChunk();
      }
      if (card) {
        card.scrollIntoView({ behavior: fxReduced() ? "auto" : "smooth", block: "start" });
        fxReplay(card, "fx-in", 500);
      } else {
        showToast("¡Respondiste todo este banco! Cambia de examen o prueba un Flash.", "ok");
      }
    }
    function daysSinceActive(p) {
      const keys = Object.keys(p.daily || {}).filter(function (k) { return (p.daily[k].q || 0) > 0; }).sort();
      if (!keys.length) return null;
      const last = new Date(keys[keys.length - 1] + "T00:00:00");
      const now = new Date(todayISO() + "T00:00:00");
      return Math.round((now - last) / 86400000);
    }

    // T-10 · PWA: instalable y sin internet. Solo en http(s); con doble clic (file://) no hace nada.
    function setupPWA() {
      if (!/^https?:$/.test(location.protocol)) return;
      const l = document.createElement("link");
      l.rel = "manifest"; l.href = "manifest.webmanifest";
      document.head.appendChild(l);
      const ai = document.createElement("link");
      ai.rel = "apple-touch-icon"; ai.href = "icon-192.png";
      document.head.appendChild(ai);
      if ("serviceWorker" in navigator) {
        const reg = function () { navigator.serviceWorker.register("sw.js").catch(function () {}); };
        if (document.readyState === "complete") reg(); else window.addEventListener("load", reg);
      }
    }


    // ===================== T-40: menos scroll (pestañas, gestos) + consejos de primera vez =====================
    function setProgTab(t) {
      const tabs = ["resumen", "temario", "logros", "ajustes"];
      if (tabs.indexOf(t) === -1) t = "resumen";
      document.querySelectorAll("#progTabs [data-ptab]").forEach(function (b) {
        const on = b.dataset.ptab === t;
        b.classList.toggle("on", on); b.setAttribute("aria-selected", on ? "true" : "false");
      });
      document.querySelectorAll("#viewProgreso [data-ptab-panel]").forEach(function (el) { el.classList.toggle("ptab-on", el.dataset.ptabPanel === t); });
      try { sessionStorage.setItem("serums_ptab", t); } catch (e) {}
    }
    function bindCompact() {
      document.querySelectorAll("[data-seg-q]").forEach(function (el) { el.textContent = String(SEG_Q); }); // T-47
      bindReports(); // T-48
      bindReadiness(); // T-51
      const av = document.getElementById("appVersion");
      if (av) av.textContent = "Versión " + APP_VERSION + " · " + APP_BUILD + " · banco de " + Object.keys(EXAMES).reduce(function (a, e) { return a + EXAMES[e].length; }, 0) + " preguntas · huella del banco " + (typeof BANK_VERSION === "string" ? BANK_VERSION : "—");
      let t0 = "resumen";
      try { t0 = sessionStorage.getItem("serums_ptab") || t0; } catch (e) {}
      setProgTab(t0);
      const pt = document.getElementById("progTabs");
      if (pt) pt.addEventListener("click", function (ev) {
        const b = ev.target.closest("[data-ptab]"); if (!b) return;
        setProgTab(b.dataset.ptab);
        const top = pt.getBoundingClientRect().top;
        if (top < 0 || top > 140) window.scrollTo({ top: Math.max(0, window.scrollY + top - 64), behavior: "auto" });
        setTimeout(hintCycle, 400);
      });
      paintLayoutBtn();
      const lb = document.getElementById("bankLayoutBtn");
      if (lb) lb.addEventListener("click", function () { setBankLayout(bankLayout() === "pager" ? "list" : "pager"); });
      // Deslizar el dedo en el banco para pasar de pregunta (solo en "una por pantalla")
      const bc = document.getElementById("bankContent");
      let sx = 0, sy = 0, st = 0;
      if (bc) {
        bc.addEventListener("touchstart", function (e) { const t = e.changedTouches[0]; sx = t.clientX; sy = t.clientY; st = Date.now(); }, { passive: true });
        bc.addEventListener("touchend", function (e) {
          if (bankLayout() !== "pager" || e.target.closest("textarea, input, .topic-editor, .note-editor")) return;
          const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
          if (Math.abs(dx) > 70 && Math.abs(dy) < 45 && Date.now() - st < 700) pagerStep(dx < 0 ? 1 : -1);
        }, { passive: true });
      }
      document.addEventListener("keydown", function (ev) {
        if (ev.key === "Escape") { closeSheet(); closeCoach(); }
        if (ev.target && /^(INPUT|TEXTAREA|SELECT)$/.test(ev.target.tagName)) return;
        const sim = document.getElementById("viewSimulacro"), pr = document.getElementById("viewPracticar");
        if (!sim || sim.hidden || !pr || pr.hidden || document.getElementById("sheet")) return;
        if (ev.key === "ArrowRight") pagerStep(1);
        if (ev.key === "ArrowLeft") pagerStep(-1);
      });
      const hr = document.getElementById("hintsReset");
      if (hr) hr.addEventListener("click", function () {
        try { localStorage.removeItem(HINTS_KEY); } catch (e) {}
        showToast("💡 Listo: los consejos volverán a aparecer.", "ok");
        switchView("practicar"); setTimeout(hintCycle, 600);
      });
      // Re-evaluar consejos al cambiar de vista, modo o al responder
      document.addEventListener("click", function (ev) {
        if (ev.target.closest(".coach")) return;
        if (document.getElementById("coach")) { closeCoach(true); return; }
        if (ev.target.closest(".app-nav-btn, .mode-btn, .area-btn, #bankContent .opt, .pg-btn, summary")) setTimeout(hintCycle, 700);
      }, true);
      window.addEventListener("resize", function () { closeCoach(); });
      setTimeout(hintCycle, 1500);
    }

    const HINTS_KEY = "serums_hints";
    function hintsState() { try { const s = JSON.parse(localStorage.getItem(HINTS_KEY) || "{}"); return (s && typeof s === "object") ? s : {}; } catch (e) { return {}; } }
    function hintSeen(id) { const s = hintsState(); s[id] = 1; try { localStorage.setItem(HINTS_KEY, JSON.stringify(s)); } catch (e) {} }
    function isShown(el) {
      if (!el) return false;
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && r.bottom > 56 && r.top < window.innerHeight - 70;
    }
    function nMarks() { return Object.keys(getMarks()).length; }
    // Consejos: [id, selector, texto, condición opcional]
    const HINTS = [
      ["area", "#areaSwitch", "Aquí cambias de examen: <b>Salud Ocupacional</b> (SERUMS) o <b>ENAM</b>. Tu avance de cada uno se guarda por separado."],
      ["nooficial", "#noOficialBadge", "ASPEFAM no publica clave. Estas respuestas son <b>elaboradas, no oficiales</b>: úsalas para practicar y contrástalas si dudas. Tócame para leer más."],
      ["sesion", "#sessionCta", "Tus <b>preguntas del día</b> ya están armadas: la pregunta del día, tu repaso, lo que fallas y lo que más toman, todo mezclado. Un toque y empiezas."],
      ["modos", "#modeSwitch", "<b>Práctica libre</b>: recorre los exámenes, ves la respuesta al toque y puedes desmarcar para reintentar. <b>Flash</b>: preguntas al azar con ≈ " + SEG_Q + " s cada una y respuesta definitiva, como en el examen."],
      ["responder", "#bankContent .q-card .opts", "Toca una opción y te digo al instante si está bien. Tu respuesta <b>queda fija</b>; para cambiarla usa <b>↺ Desmarcar</b>.", function () { return nMarks() === 0; }],
      ["pager", "#bankPager", "Pasa de pregunta con <b>←  →</b> o deslizando el dedo. Toca el número para abrir el <b>🗺 Mapa</b> y saltar a cualquiera.", function () { return bankLayout() === "pager"; }],
      ["ia", "#bankContent .deep-btn:not(.hidden)", "¿Quieres el porqué? Esto abre <b>ChatGPT</b> en otra pestaña con la pregunta lista. La app no envía nada por su cuenta.", function () { return nMarks() >= 1; }],
      ["herramientas", "#bankContent .q-tools", "<b>🤔 La dudé</b> la manda a tu repaso, <b>📝 Nota</b> te deja apuntar algo y <b>⚠️ Reportar</b> nos avisa si ves un error. Todo llega a tu cuaderno de errores.", function () { return nMarks() >= 3; }],
      ["desmarcar", "#examFilter .reset-btn", "<b>Desmarcar</b> borra tus respuestas de esta pestaña para volver a practicar. No borra preguntas ni tu progreso, y puedes deshacerlo.", function () { return nMarks() >= 5; }],
      ["oficial", "#flashOfficialBtn", "<b>Simulacro oficial</b>: mismas áreas y peso que el examen real. No ves respuestas hasta entregar, como el día del examen."],
      ["flashFinal", "#flashStart", "En <b>Flash</b> y en el <b>simulacro oficial</b> tu respuesta es <b>definitiva</b>: aciertas o fallas. Lo que falles pasa a tu repaso y a tu cuaderno de errores."],
      ["flashTemas", "#flashTopicsFold > summary", "Puedes elegir <b>varios</b> exámenes y temas. Si no eliges nada, sale de todo el banco."],
      ["planMeta", "#planGoal", "Pon tu meta en <b>% del examen</b> y yo la divido en preguntas por día según los días que tengas."],
      ["progTabs", "#progTabs", "Tu progreso va en pestañas: <b>Resumen</b>, <b>Temario</b>, <b>Logros</b> y <b>Ajustes</b> (respaldo, letra y voz)."],
      ["respaldo", "#backupDown", "Tu avance vive solo en este celular. Descarga un <b>respaldo</b> de vez en cuando para no perderlo.", function () { return nMarks() >= 20; }]
    ];
    function hintCycle() {
      if (document.getElementById("coach") || document.body.classList.contains("in-exam") || document.getElementById("sheet")) return;
      const st = hintsState();
      if (st.off) return;
      for (let i = 0; i < HINTS.length; i++) {
        const H = HINTS[i];
        if (st[H[0]] || (H[3] && !H[3]())) continue;
        const el = document.querySelector(H[1]);
        if (!isShown(el)) continue;
        showCoach(H[0], el, H[2]);
        return;
      }
    }
    function showCoach(id, el, html) {
      closeCoach();
      const c = document.createElement("div");
      c.className = "coach"; c.id = "coach"; c.setAttribute("role", "dialog"); c.setAttribute("aria-live", "polite");
      c.dataset.hint = id;
      c.innerHTML = '<span class="coach-arrow"></span><p>💡 ' + html + '</p><div class="coach-actions"><button type="button" class="coach-off">No mostrar más consejos</button><button type="button" class="coach-ok">Entendido</button></div>';
      document.body.appendChild(c);
      const r = el.getBoundingClientRect(), vw = document.documentElement.clientWidth;
      const w = Math.min(300, vw - 24);
      c.style.width = w + "px";
      const cx = r.left + r.width / 2;
      let left = Math.max(12, Math.min(vw - w - 12, cx - w / 2));
      const below = r.bottom + 12 + c.offsetHeight < window.innerHeight - 80;
      const top = below ? r.bottom + 12 : r.top - c.offsetHeight - 12;
      c.style.left = left + "px";
      c.style.top = (Math.max(8, top) + window.scrollY) + "px";
      c.classList.add(below ? "below" : "above");
      c.querySelector(".coach-arrow").style.left = Math.max(16, Math.min(w - 16, cx - left)) + "px";
      c.querySelector(".coach-ok").addEventListener("click", function () { closeCoach(true); setTimeout(hintCycle, 500); });
      c.querySelector(".coach-off").addEventListener("click", function () {
        const s = hintsState(); s.off = true; try { localStorage.setItem(HINTS_KEY, JSON.stringify(s)); } catch (e) {}
        closeCoach(true);
        showToast("Listo. Puedes volver a verlos en Progreso › Ajustes.", "ok");
      });
    }
    function closeCoach(markSeen) {
      const c = document.getElementById("coach");
      if (!c) return;
      if (markSeen) hintSeen(c.dataset.hint);
      c.remove();
    }

    function initApp() {
      applyAppearance();
      bindTopicPicker();
      bindMusic();
      bindNotebook();
      bindTts();
      bindRecap();
      bindAppearance();
      setupPWA();
      bindStudyTools();
      // Avisar antes de cerrar o recargar con un Flash en curso (RN-17: la sesión se pierde)
      window.addEventListener("beforeunload", function (ev) {
        if (typeof flash !== "undefined" && flash.phase === "exam" && !flash.finished) { ev.preventDefault(); ev.returnValue = ""; }
      });
      bindSpecialties();
      renderBrand();
      bindAreaSwitch();
      bindLabelTools();
      applyArea(activeArea, { keepFlash: true });
      initPlanForm();
      bindNav();
      bindPlan();
      bindProgress();
      bindCompact();
      renderTodayStrip();
      renderPlan();
      renderTasks();
      renderProgress();
      startTimeTracker();
      const p = loadProgress();
      if (p.plan) fillPlanForm(p.plan);
      evaluateBadges();
    }

    window.addEventListener("load", function () { initApp(); });
