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

    div.addEventListener("mouseenter", (ev) => {
      if (itensDoMarcador(num).length === 0) return;
      div.classList.add("active");
      renderPopup(num);
      popup.classList.add("visible");
      positionPopup(ev);
    });
    div.addEventListener("mousemove", (ev) => positionPopup(ev));
    div.addEventListener("mouseleave", () => {
      div.classList.remove("active");
      popup.classList.remove("visible");
    });
  });

  function atualizarHotspots() {
    overlay.querySelectorAll(".hotspot").forEach((el) => {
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
    const prev = overlay.querySelector(".hotspot.filter-highlight");
    if (prev) prev.classList.remove("filter-highlight");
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
    const el = overlay.querySelector(`.hotspot[data-num="${reg.marcador}"]`);
    if (el) el.classList.add("filter-highlight");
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
})();
