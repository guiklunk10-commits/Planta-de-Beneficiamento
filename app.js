(function () {
  const overlay = document.getElementById("overlay");
  const popup = document.getElementById("popup");
  const popupInner = document.getElementById("popup-inner");
  const frame = document.getElementById("frame");

  const NUMEROS = Object.keys(POSICOES).sort();

  // Converte o poligono (em % da imagem toda) numa caixa retangular
  // (left/top/width/height em % da imagem) + um clip-path polygon() com
  // pontos relativos a essa caixa (0-100%), pra criar um <div> hover no
  // formato exato da peça, sem depender de SVG.
  function bboxAndClip(poly) {
    const xs = poly.map((p) => p[0]);
    const ys = poly.map((p) => p[1]);
    const minX = Math.min(...xs), maxX = Math.max(...xs);
    const minY = Math.min(...ys), maxY = Math.max(...ys);
    const w = maxX - minX, h = maxY - minY;
    const clipPts = poly.map((p) => {
      const rx = w === 0 ? 0 : ((p[0] - minX) / w) * 100;
      const ry = h === 0 ? 0 : ((p[1] - minY) / h) * 100;
      return `${rx.toFixed(2)}% ${ry.toFixed(2)}%`;
    });
    return {
      left: minX, top: minY, width: w, height: h,
      clipPath: `polygon(${clipPts.join(", ")})`,
    };
  }

  function deckValueHtml(v, forceLong) {
    const s = String(v);
    const cls = forceLong || s.length > 7 ? "eq-card__cell-value eq-card__cell-value--long" : "eq-card__cell-value";
    return `<div class="${cls}">${s}</div>`;
  }

  // Britador: mostra so "Abertura" — exceto se o nome contiver "REMCO", caso em
  // que mostra "Velocidade" e "Configuração" no lugar. Peneira (ou tipo
  // desconhecido/fallback sem nenhum registro): mostra os 3 decks. Regra de
  // negocio pedida pelo usuario.
  function fieldsGridHtml(card) {
    const tipo = (card.tipo || "").trim().toLowerCase();
    if (tipo === "britador") {
      const isRemco = (card.nome || "").toUpperCase().includes("REMCO");
      if (isRemco) {
        // Velocidade e Configuração lado a lado: mesmo tamanho de fonte nos dois
        // (se um deles for "longo", ambos usam a fonte menor).
        const longo = String(card.velocidade).length > 7 || String(card.configuracao).length > 7;
        return `
        <div class="eq-card__grid eq-card__grid--double">
          <div class="eq-card__cell">
            <div class="eq-card__cell-label">Velocidade</div>
            ${deckValueHtml(card.velocidade, longo)}
          </div>
          <div class="eq-card__cell">
            <div class="eq-card__cell-label">Configura&ccedil;&atilde;o</div>
            ${deckValueHtml(card.configuracao, longo)}
          </div>
        </div>
      `;
      }
      const label = "Abertura";
      const valor = card.abertura;
      return `
        <div class="eq-card__grid eq-card__grid--single">
          <div class="eq-card__cell">
            <div class="eq-card__cell-label">${label}</div>
            ${deckValueHtml(valor)}
          </div>
        </div>
      `;
    }
    return `
      <div class="eq-card__grid">
        <div class="eq-card__cell">
          <div class="eq-card__cell-label">1&ordm; Deck</div>
          ${deckValueHtml(card.deck1)}
        </div>
        <div class="eq-card__cell">
          <div class="eq-card__cell-label">2&ordm; Deck</div>
          ${deckValueHtml(card.deck2)}
        </div>
        <div class="eq-card__cell">
          <div class="eq-card__cell-label">3&ordm; Deck</div>
          ${deckValueHtml(card.deck3)}
        </div>
      </div>
    `;
  }

  function buildCardHtml(card, cor, note) {
    return `
      <div class="eq-card">
        <div class="eq-card__head">
          <span class="eq-card__dot" style="background:${cor}"></span>
          <span class="eq-card__title">${card.nome}</span>
        </div>
        <div class="eq-card__subtitle">${card.tipoEstagio}</div>
        ${fieldsGridHtml(card)}
        ${note || ""}
        <div class="eq-card__footer">
          <span>Última atualização</span>
          <strong>${card.data}</strong>
        </div>
      </div>
    `;
  }

  // Visão atual: "atual" (último registro de cada equipamento, EQUIPAMENTOS) ou
  // "periodo" (configuração vigente ao fim de um período, calculada abaixo).
  const view = { modo: "atual", itens: {} };

  // Itens do popup de um marcador na visão ativa. Cada item: { card, note, semRegistro }.
  function itensDoMarcador(num) {
    if (view.modo === "periodo") return view.itens[num] || [];
    return (EQUIPAMENTOS[num] || []).map((card) => ({ card }));
  }

  // Cria os hotspots (um <div> recortado no formato exato da peça, via clip-path).
  // Marcadores sem nenhum equipamento ativo na visão corrente (ex.: unico
  // equipamento "Desativado") ficam com a classe "no-data": o mouse passa por
  // cima sem nenhuma reacao.
  NUMEROS.forEach((num) => {
    const pos = POSICOES[num];
    const box = bboxAndClip(pos.poly);
    const div = document.createElement("div");
    div.className = "hotspot";
    div.dataset.num = num;
    div.style.left = box.left + "%";
    div.style.top = box.top + "%";
    div.style.width = box.width + "%";
    div.style.height = box.height + "%";
    div.style.clipPath = box.clipPath;
    div.style.backgroundColor = pos.cor;
    overlay.appendChild(div);
    attachHover(div, num);
  });

  // popup ao passar o mouse: usado pelos hotspots da foto e pelos nós do esquema
  function attachHover(el, num) {
    el.addEventListener("mouseenter", (ev) => {
      if (itensDoMarcador(num).length === 0) return;
      el.classList.add("active");
      renderPopup(num);
      popup.classList.add("visible");
      positionPopup(ev);
    });
    el.addEventListener("mousemove", (ev) => positionPopup(ev));
    el.addEventListener("mouseleave", () => {
      el.classList.remove("active");
      popup.classList.remove("visible");
    });
  }

  // atualiza hotspots (foto) e nós (esquema) conforme a visão ativa
  function atualizarHotspots() {
    frame.querySelectorAll(".hotspot, .esq-node[data-num]").forEach((el) => {
      const itens = itensDoMarcador(el.dataset.num);
      el.classList.toggle("no-data", itens.length === 0);
      el.classList.toggle("changed", itens.some((it) => it.mudancas > 0));
    });
  }
  atualizarHotspots();

  function renderPopup(num) {
    const cor = POSICOES[num].cor;
    popupInner.innerHTML = itensDoMarcador(num).map((it) => (
      it.semRegistro ? buildSemRegistroHtml(it.nome, cor) : buildCardHtml(it.card, cor, it.note)
    )).join("");
  }

  function buildSemRegistroHtml(nome, cor) {
    return `
      <div class="eq-card">
        <div class="eq-card__head">
          <span class="eq-card__dot" style="background:${cor}"></span>
          <span class="eq-card__title">${nome}</span>
        </div>
        <div class="eq-card__empty">Sem registro na planilha até esta data</div>
      </div>
    `;
  }

  function positionPopup(ev) {
    const margin = 18;
    const rect = popup.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    let left = ev.clientX + margin;
    let top = ev.clientY + margin;

    if (left + rect.width > vw - 8) {
      left = ev.clientX - rect.width - margin;
    }
    if (top + rect.height > vh - 8) {
      top = ev.clientY - rect.height - margin;
    }
    left = Math.max(8, left);
    top = Math.max(8, top);

    popup.style.left = left + "px";
    popup.style.top = top + "px";
  }

  // ---------------- Filtro de configurações anteriores ----------------

  const filterToggle = document.getElementById("filter-toggle");
  const filterPanel = document.getElementById("filter-panel");
  const filterClose = document.getElementById("filter-close");
  const filterNome = document.getElementById("filter-nome");
  const filterData = document.getElementById("filter-data");
  const filterResult = document.getElementById("filter-result");

  const NOMES_HISTORICO = Object.keys(HISTORICO).sort();

  NOMES_HISTORICO.forEach((nome) => {
    const opt = document.createElement("option");
    opt.value = nome;
    opt.textContent = nome;
    filterNome.appendChild(opt);
  });

  function clearHighlight() {
    frame.querySelectorAll(".filter-highlight").forEach((el) => el.classList.remove("filter-highlight"));
  }

  function populateDatas(nome) {
    filterData.innerHTML = "";
    const regs = HISTORICO[nome] || [];
    regs.forEach((reg, i) => {
      const opt = document.createElement("option");
      opt.value = i;
      opt.textContent = reg.data;
      filterData.appendChild(opt);
    });
  }

  function renderFiltro() {
    const nome = filterNome.value;
    const idx = Number(filterData.value);
    const regs = HISTORICO[nome] || [];
    const reg = regs[idx];
    clearHighlight();
    if (!reg) {
      filterResult.innerHTML = "";
      return;
    }
    const cor = POSICOES[reg.marcador] ? POSICOES[reg.marcador].cor : "#999";
    filterResult.innerHTML = buildCardHtml(reg, cor);
    frame.querySelectorAll(`[data-num="${reg.marcador}"]`).forEach((el) => el.classList.add("filter-highlight"));
  }

  filterNome.addEventListener("change", () => {
    populateDatas(filterNome.value);
    renderFiltro();
  });
  filterData.addEventListener("change", renderFiltro);

  filterToggle.addEventListener("click", () => {
    filterPanel.classList.add("open");
    // Chrome restaura o valor do <select> ao dar reload na pagina; força
    // sempre um estado valido + renderiza (idempotente, seguro repetir).
    if (NOMES_HISTORICO.length && filterNome.selectedIndex < 0) {
      filterNome.value = NOMES_HISTORICO[0];
    }
    populateDatas(filterNome.value);
    renderFiltro();
  });

  filterClose.addEventListener("click", () => {
    filterPanel.classList.remove("open");
    clearHighlight();
  });

  // primeira carga do dropdown de equipamento (nao mexe no <select> de data
  // aqui pra nao brigar com a restauração de estado do navegador; quem
  // popula de fato é o clique no botao "Histórico")
  if (NOMES_HISTORICO.length) {
    filterNome.value = NOMES_HISTORICO[0];
  }

  // ---------------- Visão por período ----------------
  //
  // Regras (combinadas com o usuário):
  //  - Para cada equipamento vale o ULTIMO registro com data <= fim do período
  //    (se houve mais de uma alteração no período, vale a mais recente; se não
  //    houve nenhuma, vale a anterior ao período, que continua valendo).
  //  - Equipamento cujo registro vigente e "Desativado" nao participa da visão
  //    por período (continua disponível no filtro por equipamento).
  //  - Antes do primeiro registro do equipamento: "sem registro até esta data".
  //  - Cada popup informa quantas alterações (registros) ocorreram no período.

  function toTs(s) {
    const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(s || "");
    return m ? new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1])).getTime() : null;
  }
  function fmtTs(t) {
    const d = new Date(t);
    const p = (n) => String(n).padStart(2, "0");
    return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()}`;
  }
  function fmtIso(t) {
    const d = new Date(t);
    const p = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  }
  function isoToTs(iso) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
    return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])).getTime() : null;
  }

  // nome -> [{ t, reg }] do mais recente para o mais antigo
  const HIST_IDX = {};
  Object.keys(HISTORICO).forEach((nome) => {
    const arr = [];
    HISTORICO[nome].forEach((reg) => {
      const t = toTs(reg.data);
      if (t !== null) arr.push({ t, reg });
    });
    arr.sort((a, b) => b.t - a.t);
    HIST_IDX[nome] = arr;
  });

  function noteAlteracoes(n) {
    if (n === 0) return `<div class="eq-card__period">Sem alterações no período</div>`;
    const txt = n === 1 ? "1 alteração no período" : `${n} alterações no período`;
    return `<div class="eq-card__period eq-card__period--changed">${txt}</div>`;
  }

  function calcularPeriodo(ini, fim) {
    const porMarcador = {};
    Object.keys(HISTORICO).forEach((nome) => {
      const arr = HIST_IDX[nome];
      const marcador = HISTORICO[nome][0].marcador;
      const vigente = arr.find((x) => x.t <= fim);
      let item;
      if (vigente) {
        if (vigente.reg.desativado) return;
        const mudancas = arr.filter((x) => x.t >= ini && x.t <= fim).length;
        item = { card: vigente.reg, mudancas, note: noteAlteracoes(mudancas) };
      } else {
        // sem registro ate a data final; ignora equipamento hoje desativado
        const maisRecente = arr[0] || { reg: HISTORICO[nome][0] };
        if (maisRecente.reg.desativado) return;
        item = { semRegistro: true, nome, mudancas: 0 };
      }
      (porMarcador[marcador] = porMarcador[marcador] || []).push({ nome, ...item });
    });
    Object.keys(porMarcador).forEach((k) => porMarcador[k].sort((a, b) => a.nome.localeCompare(b.nome)));
    return porMarcador;
  }

  // ---- UI ----
  const tabs = document.querySelectorAll(".filter-tab");
  const paneEquip = document.getElementById("pane-equip");
  const panePeriodo = document.getElementById("pane-periodo");
  const periodIni = document.getElementById("period-ini");
  const periodFim = document.getElementById("period-fim");
  const periodMsg = document.getElementById("period-msg");
  const periodBanner = document.getElementById("period-banner");
  const periodBannerText = document.getElementById("period-banner-text");
  const periodBannerHint = document.getElementById("period-banner-hint");
  const periodApply = document.getElementById("period-apply");
  const periodClear = document.getElementById("period-clear");

  tabs.forEach((tab) => tab.addEventListener("click", () => {
    tabs.forEach((t) => t.classList.toggle("active", t === tab));
    const periodo = tab.dataset.tab === "periodo";
    paneEquip.hidden = periodo;
    panePeriodo.hidden = !periodo;
    if (periodo) clearHighlight();
    else renderFiltro();
  }));

  function aplicarPeriodo() {
    const ini = isoToTs(periodIni.value);
    const fim = isoToTs(periodFim.value);
    if (ini === null || fim === null) {
      periodMsg.textContent = "Escolha as duas datas ou use um atalho.";
      return;
    }
    if (ini > fim) {
      periodMsg.textContent = "A data inicial é maior que a final.";
      return;
    }
    view.modo = "periodo";
    view.fim = fim;
    view.itens = calcularPeriodo(ini, fim);
    atualizarHotspots();
    popup.classList.remove("visible");

    const alterados = new Set();
    Object.keys(view.itens).forEach((k) => view.itens[k].forEach((it) => { if (it.mudancas > 0) alterados.add(it.nome); }));
    const total = new Set();
    Object.keys(view.itens).forEach((k) => view.itens[k].forEach((it) => { if (!it.semRegistro) total.add(it.nome); }));
    periodMsg.textContent = "";
    periodBannerHint.textContent = alterados.size === 0
      ? "Nenhum equipamento teve alteração no período"
      : `${alterados.size} de ${total.size} equipamentos com alteração (destacados)`;

    const rotulo = ini === fim ? fmtTs(ini) : `${fmtTs(ini)} a ${fmtTs(fim)}`;
    periodBannerText.textContent = `Visualizando ${rotulo}`;
    periodBanner.classList.add("visible");

    // aplicado: fecha o painel e mantém o filtro ativo (aviso no rodapé)
    filterPanel.classList.remove("open");
    clearHighlight();
  }

  function voltarAoAtual() {
    view.modo = "atual";
    view.fim = null;
    view.itens = {};
    atualizarHotspots();
    popup.classList.remove("visible");
    periodBanner.classList.remove("visible");
    periodMsg.textContent = "";
  }

  periodApply.addEventListener("click", aplicarPeriodo);
  [periodIni, periodFim].forEach((el) => {
    el.addEventListener("change", () => { periodMsg.textContent = ""; });
    el.addEventListener("keydown", (ev) => { if (ev.key === "Enter") aplicarPeriodo(); });
  });
  periodClear.addEventListener("click", voltarAoAtual);
  document.getElementById("period-reset").addEventListener("click", () => {
    periodIni.value = "";
    periodFim.value = "";
    voltarAoAtual();
  });

  function hojeTs() {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  }
  const ATALHOS = {
    "7d": () => { const h = hojeTs(); return [h - 6 * 86400000, h]; },
    "30d": () => { const h = hojeTs(); return [h - 29 * 86400000, h]; },
    "mes": () => { const d = new Date(); return [new Date(d.getFullYear(), d.getMonth(), 1).getTime(), hojeTs()]; },
    "mes-ant": () => {
      const d = new Date();
      return [new Date(d.getFullYear(), d.getMonth() - 1, 1).getTime(), new Date(d.getFullYear(), d.getMonth(), 0).getTime()];
    },
  };
  document.querySelectorAll(".period-chip").forEach((chip) => chip.addEventListener("click", () => {
    const [a, b] = ATALHOS[chip.dataset.atalho]();
    periodIni.value = fmtIso(a);
    periodFim.value = fmtIso(b);
    periodMsg.textContent = "";
  }));

  // ---------------- Visão em esquema (fluxo desenhado) ----------------
  //
  // Segunda forma de ver a planta: o fluxo redesenhado como diagrama (nós e
  // fluxos de ESQUEMA, em esquema.js), com a foto aérea esmaecida ao fundo.
  // Os nós dos equipamentos usam os mesmos popups, filtros e período da foto.

  const SVG_NS = "http://www.w3.org/2000/svg";
  const VB_W = 3507, VB_H = 2480;             // mesmo sistema de coordenadas da planta.jpeg
  const esqSvg = document.getElementById("esquema-svg");
  const COR = { britador: "#c2571a", peneira: "#1f6290", fluxo: "#47525e" };
  const RAIO = { britador: 62, peneira: 62, comando: 70, juncao: 26, pilha: 26, ponto: 0 };

  function svgEl(nome, attrs, pai) {
    const e = document.createElementNS(SVG_NS, nome);
    Object.keys(attrs || {}).forEach((k) => e.setAttribute(k, attrs[k]));
    if (pai) pai.appendChild(e);
    return e;
  }

  // ---- popup das pilhas (material + origem) ----
  function pilhaOrigens(idPilha) {
    const nome = {}, placa = {};
    ESQUEMA.nos.forEach((n) => { nome[n.id] = n.rotulo; placa[n.id] = n.placa; });
    return ESQUEMA.fluxos.filter(([, b]) => b === idPilha).map(([a]) => {
      if (/^\d\d$/.test(a)) return `${a} - ${nome[a]}`;            // equipamento
      if (placa[a]) return `Pilha ${String(placa[a]).padStart(2, "0")}`; // outra pilha / ponto de transferência
      return null;                                                  // ponto sem nome (início de esteira curta)
    }).filter(Boolean);
  }

  // material vigente da pilha: último registro da aba Correias com data <= fim do período
  // (sem período ativo, o mais recente). Registro sem data vale desde sempre.
  function pilhaMaterial(placa) {
    const regs = (typeof MATERIAIS !== "undefined" && MATERIAIS[String(placa)]) || [];
    const limite = view.modo === "periodo" && view.fim ? view.fim : Infinity;
    return regs.find((r) => { const t = toTs(r.data); return t === null || t <= limite; }) || null;
  }

  function buildPilhaHtml(n) {
    const mat = pilhaMaterial(n.placa);
    const origens = pilhaOrigens(n.id);
    const titulo = `Pilha ${String(n.placa).padStart(2, "0")}`;
    return `
      <div class="eq-card">
        <div class="eq-card__head">
          <span class="eq-card__dot" style="background:#8a949f;border-radius:50%"></span>
          <span class="eq-card__title">${titulo}</span>
        </div>
        <div class="eq-card__grid eq-card__grid--single">
          <div class="eq-card__cell">
            <div class="eq-card__cell-label">Material</div>
            ${mat && mat.material ? deckValueHtml(mat.material) : '<div class="eq-card__cell-value eq-card__cell-value--vazio">—</div>'}
          </div>
        </div>
        <div class="eq-card__origem"><span>Origem</span><strong>${origens.join(" · ") || "—"}</strong></div>
        ${mat && mat.placa ? `<div class="eq-card__origem"><span>Nº da placa</span><strong>${mat.placa}</strong></div>` : ""}
        ${mat && mat.data !== "-" ? `<div class="eq-card__footer"><span>Última atualização</span><strong>${mat.data}</strong></div>` : ""}
      </div>
    `;
  }

  function attachHoverPilha(el, n) {
    el.addEventListener("mouseenter", (ev) => {
      el.classList.add("active");
      popupInner.innerHTML = buildPilhaHtml(n);
      popup.classList.add("visible");
      positionPopup(ev);
    });
    el.addEventListener("mousemove", (ev) => positionPopup(ev));
    el.addEventListener("mouseleave", () => {
      el.classList.remove("active");
      popup.classList.remove("visible");
    });
  }

  function desenharEsquema() {
    const nos = {};
    ESQUEMA.nos.forEach((n) => { nos[n.id] = { ...n, px: n.x / 100 * VB_W, py: n.y / 100 * VB_H }; });

    const gFluxos = svgEl("g", { class: "esq-fluxos" }, esqSvg);
    const existe = new Set(ESQUEMA.fluxos.map(([a, b]) => `${a}>${b}`));
    ESQUEMA.fluxos.forEach(([a, b, via, tSeta]) => {
      const A = nos[a], B = nos[b];
      if (via && via.length) {
        // esteira com desvio: passa por pontos intermediários (em % da imagem) para não cobrir outros nós
        const P = [[A.px, A.py], ...via.map(([x, y]) => [x / 100 * VB_W, y / 100 * VB_H]), [B.px, B.py]];
        const dir = (p, q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; };
        const d0 = dir(P[0], P[1]), dn = dir(P[P.length - 2], P[P.length - 1]);
        const ra = RAIO[A.tipo] || 0, rb = RAIO[B.tipo] || 0;
        P[0] = [P[0][0] + d0[0] * ra, P[0][1] + d0[1] * ra];
        P[P.length - 1] = [P[P.length - 1][0] - dn[0] * rb, P[P.length - 1][1] - dn[1] * rb];
        svgEl("polyline", { points: P.map((p) => p.join(",")).join(" "), fill: "none", stroke: COR.fluxo, "stroke-width": 9, "stroke-linecap": "round", "stroke-linejoin": "round" }, gFluxos);
        const mx = (P[P.length - 2][0] + P[P.length - 1][0]) / 2, my = (P[P.length - 2][1] + P[P.length - 1][1]) / 2, h = 40, w = 24;
        const [ux, uy] = dn;
        const pts = [[mx + ux * h, my + uy * h], [mx - ux * h * 0.2 - uy * w, my - uy * h * 0.2 + ux * w], [mx - ux * h * 0.2 + uy * w, my - uy * h * 0.2 - ux * w]];
        svgEl("polygon", { points: pts.map((p) => p.join(",")).join(" "), fill: COR.fluxo }, gFluxos);
        return;
      }
      const dx = B.px - A.px, dy = B.py - A.py, len = Math.hypot(dx, dy);
      if (!len) return;
      const ux = dx / len, uy = dy / len;
      const ra = RAIO[A.tipo] || 0, rb = RAIO[B.tipo] || 0;
      // onde ha retorno (A->B e B->A), cada sentido vira uma linha própria, lado a lado
      const off = existe.has(`${b}>${a}`) ? 26 : 0;
      const ox = -uy * off, oy = ux * off;
      const x1 = A.px + ux * ra + ox, y1 = A.py + uy * ra + oy, x2 = B.px - ux * rb + ox, y2 = B.py - uy * rb + oy;
      svgEl("line", { x1, y1, x2, y2, stroke: COR.fluxo, "stroke-width": 9, "stroke-linecap": "round" }, gFluxos);
      // seta no meio do trecho, apontando o sentido do fluxo
      const t = tSeta || 0.56, mx = x1 + (x2 - x1) * t, my = y1 + (y2 - y1) * t, h = 40, w = 24;
      const pts = [[mx + ux * h, my + uy * h], [mx - ux * h * 0.2 - uy * w, my - uy * h * 0.2 + ux * w], [mx - ux * h * 0.2 + uy * w, my - uy * h * 0.2 - ux * w]];
      svgEl("polygon", { points: pts.map((p) => p.join(",")).join(" "), fill: COR.fluxo }, gFluxos);
    });

    const gNos = svgEl("g", { class: "esq-nos" }, esqSvg);
    ESQUEMA.nos.forEach((n0) => {
      const n = nos[n0.id];
      if (n.tipo === "ponto") return;
      const eqNum = (n.tipo === "britador" || n.tipo === "peneira") ? n.id : null;
      const g = svgEl("g", { class: `esq-node esq-${n.tipo}`, transform: `translate(${n.px} ${n.py})` }, gNos);
      if (eqNum) g.dataset.num = eqNum;

      if (n.tipo === "pilha") {
        svgEl("circle", { r: 62, fill: "none", stroke: "rgba(71,82,94,0.32)", "stroke-width": 12, class: "esq-pilha-anel" }, g);
        svgEl("circle", { r: 26, fill: "#fff", stroke: COR.fluxo, "stroke-width": 9 }, g);
        svgEl("circle", { r: 76, fill: "transparent" }, g);   // área de passagem do mouse, maior que o desenho
        g.classList.add("esq-pilha");
        attachHoverPilha(g, n);
        return;
      }
      if (n.tipo === "juncao") {
        // ponto de transferência: também é uma pilha (de onde sai outra esteira); mesmo popup
        svgEl("circle", { r: 62, fill: "none", stroke: "rgba(71,82,94,0.32)", "stroke-width": 12, class: "esq-pilha-anel" }, g);
        svgEl("circle", { r: 26, fill: "#fff", stroke: COR.fluxo, "stroke-width": 9, class: "esq-juncao-ponto" }, g);
        svgEl("circle", { r: 76, fill: "transparent" }, g);
        g.classList.add("esq-pilha");
        attachHoverPilha(g, n);
        return;
      }
      if (n.tipo === "comando") {
        svgEl("rect", { x: -76, y: -33, width: 152, height: 66, rx: 11, fill: "#fff", stroke: COR.fluxo, "stroke-width": 6 }, g);
        svgEl("text", { y: 16, "text-anchor": "middle", class: "esq-txt-cmd" }, g).textContent = n.rotulo;
        return;
      }
      // britador / peneira: halo (aparece quando o equipamento mudou no período), forma e número
      svgEl("ellipse", { class: "esq-halo", rx: 100, ry: 82 }, g);
      if (n.tipo === "britador") {
        svgEl("rect", { x: -54, y: -42, width: 108, height: 84, rx: 16, fill: COR.britador, stroke: "#fff", "stroke-width": 8 }, g);
      } else {
        svgEl("ellipse", { rx: 60, ry: 46, fill: COR.peneira, stroke: "#fff", "stroke-width": 8 }, g);
      }
      svgEl("text", { y: 17, "text-anchor": "middle", class: "esq-txt-num" }, g).textContent = n.id;
      svgEl("text", { y: 112, "text-anchor": "middle", class: "esq-txt-rot" }, g).textContent = n.rotulo;
      attachHover(g, eqNum);
    });
    atualizarHotspots();
  }
  desenharEsquema();

  // ---- marcadores das pilhas na foto aérea: bolinha discreta, só popup ao passar o mouse ----
  function desenharPilhasFoto() {
    const porPlaca = {};
    ESQUEMA.nos.forEach((n) => { if (n.placa) porPlaca[n.placa] = n; });
    Object.keys(PILHAS_FOTO).forEach((k) => {
      const n = porPlaca[k];
      if (!n) return;
      PILHAS_FOTO[k].forEach(([x, y]) => {
        const el = document.createElement("div");
        el.className = "pilha-foto";
        el.style.left = `${x}%`;
        el.style.top = `${y}%`;
        attachHoverPilha(el, n);
        overlay.appendChild(el);
      });
    });
  }
  desenharPilhasFoto();

  // ---- alternância Foto aérea / Esquema ----
  const btnVisao = document.querySelectorAll(".view-btn");
  const fundoChk = document.getElementById("esq-fundo-chk");
  const esqLegenda = document.getElementById("esq-legenda");

  function definirVisao(modo) {
    const esquema = modo === "esquema";
    frame.classList.toggle("modo-esquema", esquema);
    btnVisao.forEach((b) => b.classList.toggle("active", b.dataset.visao === modo));
    esqLegenda.hidden = !esquema;
    popup.classList.remove("visible");
  }
  btnVisao.forEach((b) => b.addEventListener("click", () => definirVisao(b.dataset.visao)));
  fundoChk.addEventListener("change", () => frame.classList.toggle("sem-fundo", !fundoChk.checked));

  // a página sempre abre no esquema; a foto aérea é a outra opção no alternador
  definirVisao("esquema");
})();
