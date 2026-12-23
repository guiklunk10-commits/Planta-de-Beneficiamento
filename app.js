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
      if (placa[a]) {                                              // outra pilha: cita as correias dela
        const regs = pilhaRegistros(placa[a]);
        return nomesCorreias(regs).join(" / ") || (regs[0] && regs[0].material) || "Pilha";
      }
      return null;                                                  // ponto sem nome (início de esteira curta)
    }).filter(Boolean);
  }

  // registros vigentes da pilha (uma linha da aba Correias por correia): os de data mais
  // recente até o fim do período (sem período ativo, os últimos). Sem data vale desde sempre.
  function pilhaRegistros(placa) {
    const regs = (typeof MATERIAIS !== "undefined" && MATERIAIS[String(placa)]) || [];
    const limite = view.modo === "periodo" && view.fim ? view.fim : Infinity;
    const validos = regs.filter((r) => { const t = toTs(r.data); return t === null || t <= limite; });
    return validos.filter((r) => r.data === validos[0].data);
  }

  function nomesCorreias(regs) {
    return [...new Set(regs.map((r) => r.correia).filter(Boolean))];
  }

  function linhaPilha(rotulo, valor) {
    return `<div class="eq-card__origem"><span>${rotulo}</span><strong>${valor}</strong></div>`;
  }

  // uma correia: Local, TC e placa em linhas separadas (o nome dela é o título do popup);
  // duas ou mais: uma linha por correia ("Correia 1 · CB1 | TC 5 · Placa 5")
  function linhasCorreias(regs) {
    if (regs.length === 1) {
      const r = regs[0];
      return (r.local ? linhaPilha("Local", r.local) : "")
        + (r.tc ? linhaPilha("TC", r.tc) : "")
        + (r.placa ? linhaPilha("Nº da placa", r.placa) : "");
    }
    return regs.map((r) => {
      const dados = [r.tc && `TC ${r.tc}`, r.placa && `Placa ${r.placa}`].filter(Boolean).join(" · ");
      return linhaPilha([r.correia, r.local].filter(Boolean).join(" · "), dados || "—");
    }).join("");
  }

  function buildPilhaHtml(n) {
    const regs = pilhaRegistros(n.placa);
    const material = [...new Set(regs.map((r) => r.material).filter(Boolean))].join(" · ") || n.material || "";
    const data = regs.length && regs[0].data !== "-" ? regs[0].data : null;
    const origens = pilhaOrigens(n.id);
    // o número da pilha é controle interno e não aparece: o título é o nome da correia
    const titulo = nomesCorreias(regs).join(" · ") || n.nome || "Pilha";
    return `
      <div class="eq-card">
        <div class="eq-card__head">
          <span class="eq-card__dot" style="background:#8a949f;border-radius:50%"></span>
          <span class="eq-card__title">${titulo}</span>
        </div>
        ${n.nome && !material ? "" : `
        <div class="eq-card__grid eq-card__grid--single">
          <div class="eq-card__cell">
            <div class="eq-card__cell-label">Material</div>
            ${material ? deckValueHtml(material) : '<div class="eq-card__cell-value eq-card__cell-value--vazio">—</div>'}
          </div>
        </div>`}
        ${linhaPilha("Origem", origens.join(" · ") || "—")}
        ${linhasCorreias(regs)}
        ${data ? `<div class="eq-card__footer"><span>Última atualização</span><strong>${data}</strong></div>` : ""}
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

  // nome do material de uma pilha (sem material, o nome da pilha, ex.: "Desligado")
  function textoMaterial(n) {
    const material = [...new Set(pilhaRegistros(n.placa).map((r) => r.material).filter(Boolean))].join(" · ");
    return material || n.material || n.nome || "";
  }

  // legenda do material junto da pilha, no esquema (posição em ESQ_MAT; padrão: abaixo)
  function legendaMaterial(n, g) {
    const texto = textoMaterial(n);
    if (!texto) return;
    const [x, y, anchor] = ESQ_MAT[n.placa] || [0, 112, "middle"];
    svgEl("text", { x, y, "text-anchor": anchor, class: "esq-txt-mat" }, g).textContent = texto;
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
        legendaMaterial(n, g);
        attachHoverPilha(g, n);
        return;
      }
      if (n.tipo === "juncao") {
        // ponto de transferência: também é uma pilha (de onde sai outra esteira); mesmo popup
        svgEl("circle", { r: 62, fill: "none", stroke: "rgba(71,82,94,0.32)", "stroke-width": 12, class: "esq-pilha-anel" }, g);
        svgEl("circle", { r: 26, fill: "#fff", stroke: COR.fluxo, "stroke-width": 9, class: "esq-juncao-ponto" }, g);
        svgEl("circle", { r: 76, fill: "transparent" }, g);
        g.classList.add("esq-pilha");
        legendaMaterial(n, g);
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
    // rótulo "TC n" sobre cada correia que tem TC na planilha
    Object.keys(TC_FOTO).forEach((k) => {
      const n = porPlaca[k];
      if (!n) return;
      pilhaRegistros(n.placa).forEach((r) => {
        const pos = TC_FOTO[k][r.local] || TC_FOTO[k]["*"];
        if (!r.tc || !pos) return;
        const el = document.createElement("div");
        el.className = "tc-foto";
        el.textContent = `TC ${r.tc}`;
        el.style.left = `${pos[0]}%`;
        el.style.top = `${pos[1]}%`;
        attachHoverPilha(el, n);
        overlay.appendChild(el);
      });
    });
  }
  desenharPilhasFoto();

  // nome do material junto de cada pilha (sem material, usa o nome da pilha, ex.: "Desligado")
  function desenharMateriaisFoto() {
    ESQUEMA.nos.forEach((n) => {
      const pos = n.placa && MAT_FOTO[n.placa];
      if (!pos) return;
      const texto = textoMaterial(n);
      if (!texto) return;
      const el = document.createElement("div");
      el.className = "mat-foto";
      el.textContent = texto;
      el.style.left = `${pos[0]}%`;
      el.style.top = `${pos[1]}%`;
      attachHoverPilha(el, n);
      overlay.appendChild(el);
    });
  }
  desenharMateriaisFoto();

  // botões que mostram/ocultam os nomes das TCs e dos materiais na foto aérea
  const camadas = document.getElementById("camadas");
  camadas.querySelectorAll(".camada-btn").forEach((b) => b.addEventListener("click", () => {
    const ligado = b.getAttribute("aria-pressed") !== "true";
    b.setAttribute("aria-pressed", ligado);
    frame.classList.toggle(`sem-${b.dataset.camada}`, !ligado);
    popup.classList.remove("visible");
  }));
  // rótulos de TC fixos: correias que não estão na aba Correias (só identificação, sem popup)
  TC_FIXAS.forEach(([texto, x, y]) => {
    const el = document.createElement("div");
    el.className = "tc-foto tc-foto--fixa";
    el.textContent = texto;
    el.style.left = `${x}%`;
    el.style.top = `${y}%`;
    overlay.appendChild(el);
  });

  // ---- alternância Foto aérea / Esquema ----
  const btnVisao = document.querySelectorAll(".view-btn");
  const fundoChk = document.getElementById("esq-fundo-chk");
  const esqLegenda = document.getElementById("esq-legenda");

  function definirVisao(modo) {
    const esquema = modo === "esquema";
    frame.classList.toggle("modo-esquema", esquema);
    btnVisao.forEach((b) => b.classList.toggle("active", b.dataset.visao === modo));
    esqLegenda.hidden = !esquema;
    camadas.querySelector('[data-camada="tc"]').hidden = esquema;   // TCs só existem na foto
    popup.classList.remove("visible");
  }
  btnVisao.forEach((b) => b.addEventListener("click", () => definirVisao(b.dataset.visao)));
  fundoChk.addEventListener("change", () => frame.classList.toggle("sem-fundo", !fundoChk.checked));

  // ---------------- Exportar PDF ----------------
  // Usa a impressão do navegador ("Salvar como PDF"): sai a visão que está na tela, com
  // os nomes ligados/desligados, o fundo e o filtro selecionado. Com filtro de histórico
  // ou de período, as configurações vão numa segunda página.
  const printCab = document.getElementById("print-cab");
  const printAnexo = document.getElementById("print-anexo");
  const tituloPagina = document.title;

  function resumoConfig(c) {
    if ((c.tipo || "").trim().toLowerCase() !== "britador") {
      return `1º deck: ${c.deck1} | 2º deck: ${c.deck2} | 3º deck: ${c.deck3}`;
    }
    if ((c.nome || "").toUpperCase().includes("REMCO")) return `Velocidade: ${c.velocidade} | Configuração: ${c.configuracao}`;
    return `Abertura: ${c.abertura}`;
  }

  // registro escolhido em "Por equipamento", se o painel estiver aberto nessa aba
  function selecaoHistorico() {
    if (!filterPanel.classList.contains("open") || paneEquip.hidden) return null;
    return (HISTORICO[filterNome.value] || [])[Number(filterData.value)] || null;
  }

  function tabelaImpressao(titulo, colunas, linhas) {
    return `<h2>${titulo}</h2><table><thead><tr>${colunas.map((c) => `<th>${c}</th>`).join("")}</tr></thead><tbody>${
      linhas.map((l) => `<tr class="${l.destaque ? "destaque" : ""}">${l.celulas.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")
    }</tbody></table>`;
  }

  function montarImpressao() {
    const visao = frame.classList.contains("modo-esquema") ? "Fluxograma" : "Foto aérea";
    const periodo = view.modo === "periodo";
    const sel = periodo ? null : selecaoHistorico();
    let filtro = "Configuração atual";
    let anexo = "";
    if (periodo) {
      const rotulo = periodBannerText.textContent.replace("Visualizando ", "");
      filtro = `Período: ${rotulo} · ${periodBannerHint.textContent}`;
      const linhas = [];
      Object.keys(view.itens).sort().forEach((num) => view.itens[num].forEach((it) => {
        linhas.push(it.semRegistro
          ? { celulas: [it.nome, "—", "Sem registro na planilha até esta data", "—", "—"] }
          : {
            destaque: it.mudancas > 0,
            celulas: [it.card.nome, it.card.tipoEstagio, resumoConfig(it.card), it.card.data, it.mudancas || "—"],
          });
      }));
      anexo = tabelaImpressao(`Configuração dos equipamentos — ${rotulo}`,
        ["Equipamento", "Tipo · Estágio", "Configuração", "Registro de", "Alterações no período"], linhas);
    } else if (sel) {
      filtro = `Histórico: ${sel.nome} em ${sel.data}`;
      anexo = tabelaImpressao("Configuração selecionada no histórico",
        ["Equipamento", "Tipo · Estágio", "Configuração", "Registro de"],
        [{ celulas: [sel.nome, sel.tipoEstagio, resumoConfig(sel), sel.data] }]);
    }
    const agora = new Date();
    printCab.innerHTML = `<strong>Vila Rica · Planta de Beneficiamento — ${visao}</strong><span>${filtro}</span>`
      + `<span>Emitido em ${fmtTs(agora.getTime())} ${agora.toTimeString().slice(0, 5)}</span>`;
    printAnexo.innerHTML = anexo;
    document.title = `Planta de Beneficiamento - ${visao} - ${fmtIso(agora.getTime())}`;   // nome sugerido do PDF
  }

  window.addEventListener("beforeprint", montarImpressao);
  window.addEventListener("afterprint", () => { document.title = tituloPagina; });
  document.getElementById("exportar-pdf").addEventListener("click", () => {
    popup.classList.remove("visible");
    montarImpressao();
    window.print();
  });

  // a página sempre abre no esquema; a foto aérea é a outra opção no alternador
  definirVisao("esquema");
})();
