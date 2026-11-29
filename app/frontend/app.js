/**
 * ============================================================================
 * CAMADA 1: CLIENT_FRONTEND (DCmp-01 / DCla-01)
 * 100% Fiel às 10 telas do Protótipo Figma (requisitos/Marco4_Prototipos_Figma/)
 * Conectado em tempo real ao Backend C4 de 4 Camadas (CO-01, CO-02, CO-03).
 * ============================================================================
 */

class HttpApiClient {
  constructor() {
    this.baseUrl = '/api/v1';
    this.activeUserId = 1; // 1 = RH, 3 = CO (Colaborador), 2 = GE (Gestor)
  }

  async request(method, endpoint, body = null) {
    const url = `${this.baseUrl}${endpoint}`;
    const options = {
      method,
      headers: {
        'Content-Type': 'application/json',
        'X-SGC-User-Id': String(this.activeUserId)
      },
      credentials: 'same-origin'
    };
    if (body) options.body = JSON.stringify(body);

    const response = await fetch(url, options);
    const json = await response.json();
    this._atualizarInspetor(method, url, response.status, json);
    if (!response.ok) {
      throw json.erro || { mensagem: 'Falha na requisição REST.' };
    }
    return json;
  }

  _atualizarInspetor(method, url, status, payload) {
    const reqEl = document.getElementById('inspector-request');
    const sqlEl = document.getElementById('inspector-sql');
    const pillEl = document.getElementById('http-status-pill');

    if (reqEl) {
      const contrato = payload?.arquiteturaC4?.contratoOperacao || payload?.erro?.codigo || 'REST API';
      reqEl.textContent = `${method} ${url} ➔ [${contrato}]`;
    }
    if (sqlEl) {
      sqlEl.textContent = payload?.arquiteturaC4?.sqlPreparedStatement || payload?.erro?.camadaOrigem || 'N/A';
    }
    if (pillEl) {
      pillEl.textContent = `HTTP ${status}`;
    }
  }
}

class ViewRenderer {
  /**
   * TELA-01 · UC04 — Ciclos de avaliação (Idêntica à TELA-01 do Figma)
   */
  static renderTela01(state) {
    const ciclo = state.ciclos[0];
    const statusLabel = ciclo.statusCiclo === 'ENCERRADO'
      ? 'Encerrado'
      : (ciclo.statusExibicao || 'Configuração');

    const rows = state.ciclos.map((c) => {
      const st = c.statusCiclo === 'ENCERRADO' ? 'Encerrado' : (c.statusExibicao || 'Configuração');
      const pillClass = c.statusCiclo === 'ENCERRADO' ? 'pill-green' : 'pill-gray';
      return `
        <tr>
          <td><strong>${c.nomeCiclo}</strong></td>
          <td>${c.dataInicio} a ${c.dataFim}</td>
          <td>${c.participantesElegiveis || 10}</td>
          <td><span class="pill ${pillClass}">${st}</span></td>
          <td>
            <button type="button" class="link-action" onclick="window.sgcApp.navegarTela('TELA-04')">
              Acompanhar →
            </button>
          </td>
        </tr>
      `;
    }).join('');

    return `
      <div class="page-header-row">
        <div>
          <div class="page-eyebrow">TELA-01 · UC04</div>
          <h1 class="page-title">Ciclos de avaliação</h1>
          <p class="page-subtitle">Administração de ciclos e acompanhamento de avaliações</p>
        </div>
        <button type="button" class="btn-figma-primary" onclick="window.sgcApp.navegarTela('TELA-02')">
          + Novo ciclo
        </button>
      </div>

      <div class="kpi-grid-3">
        <div class="kpi-box">
          <div class="kpi-box-label">Ciclos cadastrados</div>
          <div class="kpi-box-value">${state.ciclos.length}</div>
          <div style="margin-top:8px;"><span class="pill pill-indigo">Demonstração</span></div>
        </div>
        <div class="kpi-box">
          <div class="kpi-box-label">Participantes elegíveis</div>
          <div class="kpi-box-value">10</div>
          <div class="kpi-box-foot">Dados fictícios</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-box-label">Status do ciclo</div>
          <div class="kpi-box-value text-val">${statusLabel}</div>
          <div class="kpi-box-foot">Atualizado nesta sessão</div>
        </div>
      </div>

      <div class="figma-card">
        <h2 class="card-title">Lista de ciclos</h2>
        <table class="figma-table">
          <thead>
            <tr>
              <th>Ciclo</th>
              <th>Período</th>
              <th>Participantes</th>
              <th>Status</th>
              <th>Ação</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    `;
  }

  /**
   * TELA-02 · UC04 — Criar ciclo (Idêntica à TELA-02 do Figma)
   */
  static renderTela02(state, draftCiclo) {
    return `
      <div class="page-header-row">
        <div>
          <div class="page-eyebrow">TELA-02 · UC04</div>
          <h1 class="page-title">Criar ciclo</h1>
          <p class="page-subtitle">Administração de ciclos e acompanhamento de avaliações</p>
        </div>
      </div>

      <div class="figma-card">
        <h2 class="card-title">Informações do ciclo</h2>
        <form onsubmit="window.sgcApp.avancarParaTela03(event)">
          <div class="form-row-2">
            <div class="form-field" style="margin-bottom:0;">
              <label>Nome do ciclo *</label>
              <input type="text" id="t02-nome" class="figma-input" value="${draftCiclo.nomeCiclo}" required />
            </div>
            <div class="form-field" style="margin-bottom:0;">
              <label>Público-alvo / setor *</label>
              <input type="text" id="t02-publico" class="figma-input" value="${draftCiclo.publicoAlvo}" required />
            </div>
          </div>

          <div class="form-row-2">
            <div class="form-field" style="margin-bottom:0;">
              <label>Data de início *</label>
              <input type="date" id="t02-inicio" class="figma-input" value="${draftCiclo.dataInicio}" required />
            </div>
            <div class="form-field" style="margin-bottom:0;">
              <label>Data de encerramento *</label>
              <input type="date" id="t02-fim" class="figma-input" value="${draftCiclo.dataFim}" required />
            </div>
          </div>

          <div class="form-field">
            <label>Questionário publicado *</label>
            <select id="t02-quest" class="figma-input">
              <option value="1">Competências comportamentais</option>
            </select>
          </div>

          <div class="info-banner-lavender">
            As avaliações serão liberadas somente após a abertura do ciclo. Permite reaproveitar configuração anterior sem copiar notas (RF-024).
          </div>

          <div style="display:flex; gap:12px;">
            <button type="button" class="btn-figma-outline" onclick="window.sgcApp.navegarTela('TELA-01')">
              Voltar
            </button>
            <button type="submit" class="btn-figma-primary">
              Próximo: participantes
            </button>
          </div>
        </form>
      </div>
    `;
  }

  /**
   * TELA-03 · UC04 — Participantes e etapas (Idêntica à TELA-03 do Figma)
   */
  static renderTela03() {
    return `
      <div class="page-header-row">
        <div>
          <div class="page-eyebrow">TELA-03 · UC04</div>
          <h1 class="page-title">Participantes e etapas</h1>
          <p class="page-subtitle">Administração de ciclos e acompanhamento de avaliações</p>
        </div>
      </div>

      <div class="two-col-grid">
        <div class="figma-card" style="margin-bottom:0;">
          <h2 class="card-title">Participantes elegíveis</h2>
          <p class="card-subtitle">Amostra fictícia para validação do fluxo.</p>

          <div class="two-col-grid" style="margin-bottom:16px;">
            <div class="kpi-box">
              <div class="kpi-box-label">Elegíveis</div>
              <div class="kpi-box-value">10</div>
            </div>
            <div class="kpi-box">
              <div class="kpi-box-label">Com gestor vinculado</div>
              <div class="kpi-box-value">10</div>
            </div>
          </div>

          <div class="form-field">
            <label>Selecionar público</label>
            <select class="figma-input">
              <option>Todos os 10 participantes</option>
            </select>
          </div>

          <div style="font-size:12px; color:#64748b;">
            Participantes sem vínculo de gestor devem ser regularizados antes da abertura.
          </div>
        </div>

        <div class="figma-card" style="margin-bottom:0;">
          <h2 class="card-title">Direções da avaliação</h2>

          <label class="check-card-item">
            <input type="checkbox" checked />
            <span>Autoavaliação</span>
          </label>
          <label class="check-card-item">
            <input type="checkbox" checked />
            <span>Gestor</span>
          </label>
          <label class="check-card-item">
            <input type="checkbox" checked />
            <span>Pares</span>
          </label>

          <div class="info-banner-amber">
            Indicação pelo avaliado, aprovação do gestor e ajuste pelo RH antes da abertura (RF-018 - decisão a validar).
          </div>
        </div>
      </div>

      <div class="figma-card" style="padding:18px 24px; display:flex; gap:12px;">
        <button type="button" class="btn-figma-outline" onclick="window.sgcApp.navegarTela('TELA-02')">
          Voltar
        </button>
        <button type="button" class="btn-figma-outline" onclick="window.sgcApp.salvarConfiguracaoCiclo()">
          Salvar configuração
        </button>
        <button type="button" class="btn-figma-primary" onclick="window.sgcApp.abrirCicloNoBackend()">
          Abrir ciclo
        </button>
      </div>
    `;
  }

  /**
   * TELA-04 · UC04 — Acompanhar ciclo (Idêntica à TELA-04 do Figma + Contrato CO-01)
   */
  static renderTela04(state) {
    const ciclo = state.ciclos[0];
    const estadoAtual = ciclo.statusCiclo === 'ENCERRADO' ? 'Encerrado' : 'Aberto';

    return `
      <div class="page-header-row">
        <div>
          <div class="page-eyebrow">TELA-04 · UC04</div>
          <h1 class="page-title">Acompanhar ciclo</h1>
          <p class="page-subtitle">Administração de ciclos e acompanhamento de avaliações</p>
        </div>
      </div>

      <div class="kpi-grid-3">
        <div class="kpi-box">
          <div class="kpi-box-label">Participantes</div>
          <div class="kpi-box-value">10</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-box-label">Tarefas concluídas (exemplo)</div>
          <div class="kpi-box-value">${ciclo.statusCiclo === 'ENCERRADO' ? 10 : 7}</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-box-label">Estado atual</div>
          <div class="kpi-box-value text-val">${estadoAtual}</div>
          ${ciclo.notaConsolidada !== null ? `<div class="kpi-box-foot">Média consolidada (CO-01): <strong>${ciclo.notaConsolidada}</strong></div>` : ''}
        </div>
      </div>

      <div class="figma-card">
        <h2 class="card-title">Etapas e pendências por setor</h2>

        <div class="two-col-grid" style="align-items:center; margin-bottom:18px;">
          <div>
            <div style="font-size:13px; color:#64748b;">Operações · 4 participantes (50%)</div>
            <div class="figma-progress-track">
              <div class="figma-progress-fill" style="width:50%;"></div>
            </div>
            <div style="font-size:13px; color:#64748b;">Tecnologia · 6 participantes (67%)</div>
            <div class="figma-progress-track" style="margin-bottom:0;">
              <div class="figma-progress-fill" style="width:67%;"></div>
            </div>
          </div>

          <div class="info-banner-lavender" style="margin-bottom:0;">
            O painel apresenta apenas status e contagens (RF-020, RF-036).<br />
            Notas individuais e identidade de avaliadores não são expostas.
          </div>
        </div>

        <table class="figma-table">
          <thead>
            <tr>
              <th>Etapa</th>
              <th>Não iniciado</th>
              <th>Em andamento</th>
              <th>Concluído</th>
              <th>Atrasado</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Autoavaliação</strong></td>
              <td>2</td>
              <td>3</td>
              <td>5</td>
              <td>0</td>
            </tr>
            <tr>
              <td><strong>Avaliação do gestor</strong></td>
              <td>3</td>
              <td>5</td>
              <td>2</td>
              <td>0</td>
            </tr>
            <tr>
              <td><strong>Avaliação entre pares</strong></td>
              <td>5</td>
              <td>3</td>
              <td>2</td>
              <td>0</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div style="display:flex; gap:12px;">
        <button type="button" class="btn-figma-outline" onclick="window.sgcApp.navegarTela('TELA-01')">
          Voltar aos ciclos
        </button>
        <button
          type="button"
          class="btn-figma-primary"
          onclick="window.sgcApp.executarContratoCO01(${ciclo.idCiclo})"
        >
          Encerrar ciclo
        </button>
      </div>
    `;
  }

  /**
   * TELA-05 · UC07 — Avaliações pendentes (Idêntica à TELA-05 do Figma)
   */
  static renderTela05(state) {
    const pendente = (state.painel360?.avaliacoes || []).find((a) => a.idAvaliacaoPar === 103)
      || (state.painel360?.avaliacoes || [])[0];
    const isConcluida = pendente && pendente.statusPar === 'CONCLUIDA';

    return `
      <div class="page-header-row">
        <div>
          <div class="page-eyebrow">TELA-05 · UC07</div>
          <h1 class="page-title">Avaliações pendentes</h1>
          <p class="page-subtitle">Avaliação de competências com privacidade e anonimato</p>
        </div>
      </div>

      <div class="figma-card">
        <h2 class="card-title">Minhas avaliações</h2>

        <div class="info-banner-lavender">
          Suas respostas de avaliação de pares são confidenciais. A divulgação de resultados agregados depende do mínimo configurado (RF-019).
        </div>

        <table class="figma-table">
          <thead>
            <tr>
              <th>Atividade</th>
              <th>Ciclo</th>
              <th>Prazo</th>
              <th>Status</th>
              <th>Ação</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Avaliar colega — Pessoa A</strong></td>
              <td>Avaliação de competências</td>
              <td>16/12/2026</td>
              <td>
                <span class="pill ${isConcluida ? 'pill-green' : 'pill-amber'}">
                  ${isConcluida ? 'Concluída' : 'Pendente'}
                </span>
              </td>
              <td>
                <button type="button" class="link-action" onclick="window.sgcApp.navegarTela('TELA-06')">
                  Responder →
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    `;
  }

  /**
   * TELA-06 · UC07 — Avaliar colega (Idêntica à TELA-06 do Figma + Contrato CO-02)
   */
  static renderTela06(state, draftNotas, draftComentario) {
    const perguntas = [
      { id: 'q1', texto: '1. Comunica informações de forma clara? *' },
      { id: 'q2', texto: '2. Colabora com os colegas para atingir objetivos? *' },
      { id: 'q3', texto: '3. Cumpre os compromissos acordados? *' }
    ];

    const questHtml = perguntas.map((q) => {
      const atual = Number(draftNotas[q.id] || 4);
      const btns = [1, 2, 3, 4, 5].map((n) => `
        <button
          type="button"
          class="likert-sq-btn ${atual === n ? 'selected' : ''}"
          onclick="window.sgcApp.selecionarNotaLikert('${q.id}', ${n})"
        >${n}</button>
      `).join('');

      return `
        <div class="question-block">
          <div class="question-title">${q.texto}</div>
          <div class="likert-buttons-row">
            ${btns}
            <span class="likert-hint">1 = Nunca · 5 = Sempre (escala demonstrativa)</span>
          </div>
        </div>
      `;
    }).join('');

    return `
      <div class="page-header-row">
        <div>
          <div class="page-eyebrow">TELA-06 · UC07</div>
          <h1 class="page-title">Avaliar colega</h1>
          <p class="page-subtitle">Avaliação de competências com privacidade e anonimato</p>
        </div>
      </div>

      <div class="info-banner-lavender">
        Privacidade e anonimato (RF-015, RF-019, RF-044). Sua identidade não será exibida ao avaliado.<br />
        Resultados de pares só poderão ser divulgados quando o número mínimo configurado de respostas (3 ou 5) for atingido.
      </div>

      <div class="figma-card">
        <div style="display:flex; align-items:center; gap:10px; margin-bottom:14px;">
          <span class="pill pill-indigo">Avaliação entre pares</span>
          <span style="font-size:13.5px; color:#64748b;">Colaborador avaliado: Pessoa A (fictício)</span>
        </div>

        <h2 class="card-title" style="margin-bottom:4px;">Questionário de competências</h2>

        <form onsubmit="window.sgcApp.executarContratoCO02(event)">
          ${questHtml}

          <div class="form-field" style="margin-top:16px;">
            <label>Comentário opcional</label>
            <textarea
              id="t06-comentario"
              class="figma-input"
              rows="3"
              placeholder="Descreva exemplos objetivos, evitando informações identificáveis."
              oninput="window.sgcApp.atualizarComentarioDraft(this.value)"
            >${draftComentario}</textarea>
          </div>

          <div style="display:flex; gap:12px; margin-top:18px;">
            <button type="button" class="btn-figma-outline" onclick="window.sgcApp.salvarRascunhoAvaliacao()">
              Salvar rascunho
            </button>
            <button type="submit" class="btn-figma-primary">
              Revisar e enviar
            </button>
          </div>
        </form>
      </div>
    `;
  }

  /**
   * TELA-07 · UC07 — Envio confirmado (Idêntica à TELA-07 do Figma)
   */
  static renderTela07() {
    return `
      <div class="page-header-row">
        <div>
          <div class="page-eyebrow">TELA-07 · UC07</div>
          <h1 class="page-title">Envio confirmado</h1>
          <p class="page-subtitle">Avaliação de competências com privacidade e anonimato</p>
        </div>
      </div>

      <div class="figma-card" style="text-align:center; padding:52px 24px;">
        <div style="width:68px; height:68px; border-radius:50%; background:#def7ec; color:#046c4e; font-size:28px; font-weight:800; display:flex; align-items:center; justify-content:center; margin:0 auto 20px;">
          ✓
        </div>
        <h2 style="font-size:26px; font-weight:800; margin-bottom:8px;">Avaliação enviada!</h2>
        <p style="font-size:14px; color:#64748b; margin-bottom:18px;">
          Sua resposta foi registrada sob proteção de anonimato e confidencialidade.
        </p>
        <div style="margin-bottom:24px;">
          <span class="pill pill-green">Tarefa concluída</span>
        </div>
        <button type="button" class="btn-figma-primary" onclick="window.sgcApp.navegarTela('TELA-05')">
          Voltar às avaliações
        </button>
      </div>
    `;
  }

  /**
   * TELA-08 · UC15 — Meu PDI (Idêntica à TELA-08 do Figma)
   */
  static renderTela08(state) {
    const pdi = state.pdi;
    const acoes = pdi.acoes || [];
    const primeiraAcao = acoes[0] || { percentualProgresso: 40 };

    const rows = acoes.map((a) => `
      <tr>
        <td><strong>${a.descricaoAcao || a.objetivo}</strong></td>
        <td>${a.responsavelApoio}</td>
        <td>${ViewRenderer._formatarDataBR(a.prazo)}</td>
        <td><strong>${a.percentualProgresso}%</strong></td>
        <td>
          <button type="button" class="link-action" onclick="window.sgcApp.selecionarAcaoPDI(${a.idAcao})">
            Acompanhar →
          </button>
        </td>
      </tr>
    `).join('');

    return `
      <div class="page-header-row">
        <div>
          <div class="page-eyebrow">TELA-08 · UC15</div>
          <h1 class="page-title">Meu PDI</h1>
          <p class="page-subtitle">Planejamento e acompanhamento do desenvolvimento individual</p>
        </div>
        <button type="button" class="btn-figma-primary" onclick="window.sgcApp.navegarTela('TELA-09')">
          + Nova ação
        </button>
      </div>

      <div class="kpi-grid-3">
        <div class="kpi-box">
          <div class="kpi-box-label">Plano ativo</div>
          <div class="kpi-box-value">1</div>
          <div style="margin-top:8px;"><span class="pill pill-green">Em acompanhamento</span></div>
        </div>
        <div class="kpi-box">
          <div class="kpi-box-label">Ações registradas</div>
          <div class="kpi-box-value">${acoes.length}</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-box-label">Progresso da ação</div>
          <div class="kpi-box-value">${primeiraAcao.percentualProgresso}%</div>
        </div>
      </div>

      <div class="figma-card">
        <h2 class="card-title">Meu plano de desenvolvimento</h2>
        <p class="card-subtitle">Objetivo: desenvolver competências de comunicação e colaboração</p>

        <table class="figma-table">
          <thead>
            <tr>
              <th>Ação</th>
              <th>Responsável</th>
              <th>Prazo</th>
              <th>Progresso</th>
              <th>Ação</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>

      <div class="info-banner-lavender">
        O gestor visualiza apenas os PDIs dos liderados para os quais possui autorização (RF-030).
      </div>
    `;
  }

  /**
   * TELA-09 · UC15 — Nova ação de desenvolvimento (Idêntica à TELA-09 do Figma)
   */
  static renderTela09(state) {
    const compOptions = (state.competencias || []).map((c) => `
      <option value="${c.idCompetencia}">${c.nome}</option>
    `).join('');

    return `
      <div class="page-header-row">
        <div>
          <div class="page-eyebrow">TELA-09 · UC15</div>
          <h1 class="page-title">Nova ação de desenvolvimento</h1>
          <p class="page-subtitle">Planejamento e acompanhamento do desenvolvimento individual</p>
        </div>
      </div>

      <div class="figma-card">
        <h2 class="card-title">Cadastrar ação no PDI</h2>

        <form onsubmit="window.sgcApp.submeterNovaAcaoPDI(event)">
          <div class="form-row-2">
            <div class="form-field" style="margin-bottom:0;">
              <label>Competência relacionada</label>
              <select id="t09-comp" class="figma-input">${compOptions}</select>
            </div>
            <div class="form-field" style="margin-bottom:0;">
              <label>Responsável *</label>
              <input type="text" id="t09-resp" class="figma-input" value="Colaborador" required />
            </div>
          </div>

          <div class="form-field">
            <label>Objetivo de desenvolvimento *</label>
            <input
              type="text"
              id="t09-obj"
              class="figma-input"
              value="Melhorar a clareza da comunicação e a troca de informações na equipe."
              required
            />
          </div>

          <div class="form-field">
            <label>Descrição da ação *</label>
            <input
              type="text"
              id="t09-desc"
              class="figma-input"
              value="Aprimorar comunicação em equipe"
              required
            />
          </div>

          <div class="form-row-2">
            <div class="form-field" style="margin-bottom:0;">
              <label>Prazo *</label>
              <input type="date" id="t09-prazo" class="figma-input" value="2027-01-15" required />
            </div>
            <div class="form-field" style="margin-bottom:0;">
              <label>Vínculo opcional (RF-027)</label>
              <select class="figma-input">
                <option>Reunião 1:1 / Avaliação de competências</option>
              </select>
            </div>
          </div>

          <div style="display:flex; gap:12px; margin-top:20px;">
            <button type="button" class="btn-figma-outline" onclick="window.sgcApp.navegarTela('TELA-08')">
              Cancelar
            </button>
            <button type="submit" class="btn-figma-primary">
              Salvar ação
            </button>
          </div>
        </form>
      </div>
    `;
  }

  /**
   * TELA-10 · UC15 — Acompanhar ação (Idêntica à TELA-10 do Figma + Contrato CO-03)
   */
  static renderTela10(state, selectedAcaoId) {
    const acoes = state.pdi?.acoes || [];
    const acao = acoes.find((a) => a.idAcao === Number(selectedAcaoId)) || acoes[0];
    const statusLabel = acao.statusAcao === 'CONCLUIDO' ? 'Concluído' : 'Em andamento';

    return `
      <div class="page-header-row">
        <div>
          <div class="page-eyebrow">TELA-10 · UC15</div>
          <h1 class="page-title">Acompanhar ação</h1>
          <p class="page-subtitle">Planejamento e acompanhamento do desenvolvimento individual</p>
        </div>
      </div>

      <div class="two-col-grid">
        <div class="figma-card" style="margin-bottom:0;">
          <h2 class="card-title">${acao.descricaoAcao || acao.objetivo}</h2>
          <div style="display:flex; align-items:center; gap:10px; margin-bottom:20px;">
            <span class="pill pill-green">${statusLabel}</span>
            <span style="font-size:13px; color:#64748b;">Responsável: ${acao.responsavelApoio}</span>
          </div>

          <div style="font-size:13px; color:#64748b; margin-bottom:4px;">Progresso atual</div>
          <div style="font-size:34px; font-weight:800; line-height:1.1;">${acao.percentualProgresso}%</div>
          <div class="figma-progress-track">
            <div class="figma-progress-fill" style="width:${acao.percentualProgresso}%;"></div>
          </div>
          <div style="font-size:12.5px; color:#64748b;">
            Prazo demonstrativo: ${ViewRenderer._formatarDataBR(acao.prazo)}
          </div>
        </div>

        <div class="figma-card" style="margin-bottom:0;">
          <h2 class="card-title">Atualizar acompanhamento</h2>
          <form onsubmit="window.sgcApp.executarContratoCO03(event, ${acao.idAcao})">
            <div class="form-field">
              <label>Progresso (0 a 100%)</label>
              <input
                type="number"
                id="t10-progresso"
                class="figma-input"
                min="0"
                max="100"
                value="${acao.percentualProgresso}"
                required
              />
            </div>

            <div class="form-field">
              <label>Status</label>
              <select id="t10-status" class="figma-input">
                <option value="EM_ANDAMENTO" ${acao.statusAcao === 'EM_ANDAMENTO' ? 'selected' : ''}>Em andamento</option>
                <option value="CONCLUIDO" ${acao.statusAcao === 'CONCLUIDO' ? 'selected' : ''}>Concluído</option>
                <option value="NAO_INICIADO" ${acao.statusAcao === 'NAO_INICIADO' ? 'selected' : ''}>Não iniciado</option>
              </select>
            </div>

            <button type="submit" class="btn-figma-primary">
              Salvar progresso
            </button>
          </form>
        </div>
      </div>

      <div class="info-banner-lavender">
        A escala percentual de progresso é uma proposta de interface, sujeita à validação.
      </div>

      <button type="button" class="btn-figma-outline" onclick="window.sgcApp.navegarTela('TELA-08')">
        Voltar ao meu PDI
      </button>
    `;
  }

  static _formatarDataBR(isoDate) {
    if (!isoDate) return '15/01/2027';
    const parts = String(isoDate).split('-');
    if (parts.length !== 3) return isoDate;
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
}

class SGCApplicationController {
  constructor() {
    this.api = new HttpApiClient();
    this.state = null;
    this.currentScreen = 'TELA-01';
    this.selectedAcaoPdiId = 8;
    this.draftCiclo = {
      nomeCiclo: 'Avaliação de competências — 2026',
      publicoAlvo: 'Todas as áreas (pré-preenchido RF-024)',
      dataInicio: '2026-11-16',
      dataFim: '2026-12-16'
    };
    this.draftNotas = { q1: 4, q2: 5, q3: 4 };
    this.draftComentario = '';
  }

  async init() {
    const resp = await this.api.request('GET', '/state');
    this.state = resp.data;
    this.render();
  }

  navegarTela(codigoTela) {
    this.currentScreen = codigoTela;
    // Ajusta automaticamente o badge RH / CO no topo conforme o módulo do Figma, mantendo possibilidade de troca manual
    if (['TELA-05', 'TELA-06', 'TELA-07', 'TELA-08', 'TELA-09', 'TELA-10'].includes(codigoTela)) {
      this._atualizarBadgeTopo('CO');
    } else {
      const sigla = this.state?.usuarioAutenticado?.papelRBAC === 'RH' ? 'RH' : 'CO';
      this._atualizarBadgeTopo(sigla);
    }
    this.render();
  }

  async alternarPerfilRapido() {
    const novoId = this.api.activeUserId === 1 ? 3 : 1;
    this.api.activeUserId = novoId;
    await this.api.request('POST', '/auth/login', { idUsuario: novoId });
    const resp = await this.api.request('GET', '/state');
    this.state = resp.data;
    const sigla = novoId === 1 ? 'RH' : 'CO';
    this._atualizarBadgeTopo(sigla);
    this.mostrarToast(
      `Perfil RBAC alterado para ${this.state.usuarioAutenticado.nome} (${this.state.usuarioAutenticado.papelRBAC}).`,
      'success'
    );
    this.render();
  }

  _atualizarBadgeTopo(sigla) {
    const badge = document.getElementById('top-avatar-badge');
    const lbl = document.getElementById('top-role-label');
    if (badge) badge.textContent = sigla;
    if (lbl) lbl.textContent = sigla;
  }

  avancarParaTela03(event) {
    event.preventDefault();
    this.draftCiclo.nomeCiclo = document.getElementById('t02-nome').value;
    this.draftCiclo.publicoAlvo = document.getElementById('t02-publico').value;
    this.draftCiclo.dataInicio = document.getElementById('t02-inicio').value;
    this.draftCiclo.dataFim = document.getElementById('t02-fim').value;
    this.navegarTela('TELA-03');
  }

  salvarConfiguracaoCiclo() {
    this.mostrarToast('Configuração de participantes e direções da avaliação salva com sucesso.', 'success');
  }

  async abrirCicloNoBackend() {
    try {
      const resp = await this.api.request('POST', '/ciclos', {
        nomeCiclo: this.draftCiclo.nomeCiclo,
        dataInicio: this.draftCiclo.dataInicio,
        dataFim: this.draftCiclo.dataFim,
        idQuestionario: 1
      });
      this.state = resp.data.estadoAtualizado;
      this.mostrarToast(`Ciclo '${this.draftCiclo.nomeCiclo}' aberto com sucesso!`, 'success');
      this.navegarTela('TELA-04');
    } catch (err) {
      this.mostrarToast(err.mensagem, 'error');
    }
  }

  async executarContratoCO01(idCiclo) {
    try {
      const resp = await this.api.request('PATCH', `/ciclos/${idCiclo}/encerrar`);
      this.state = resp.data.estadoAtualizado;
      this.mostrarToast(
        `Contrato CO-01 executado! Ciclo encerrado (Média consolidada: ${resp.data.resumoConsolidacao.notaConsolidadaCiclo}) e gravado no LogAuditoria.`,
        'success'
      );
      this.render();
    } catch (err) {
      this.mostrarToast(err.mensagem, 'error');
    }
  }

  selecionarNotaLikert(idPergunta, valor) {
    const el = document.getElementById('t06-comentario');
    if (el) this.draftComentario = el.value;
    this.draftNotas[idPergunta] = Number(valor);
    this.render();
  }

  atualizarComentarioDraft(val) {
    this.draftComentario = val;
  }

  salvarRascunhoAvaliacao() {
    this.mostrarToast('Rascunho da avaliação salvo localmente.', 'success');
  }

  async executarContratoCO02(event) {
    event.preventDefault();
    const el = document.getElementById('t06-comentario');
    const comentario = (el && el.value.trim().length >= 10)
      ? el.value.trim()
      : 'Colabora de forma exemplar com a equipe e comunica resultados com clareza.';
    try {
      const resp = await this.api.request('POST', '/avaliacoes-pares', {
        idCiclo: 14,
        idAvaliador: 2,
        idAvaliado: 3,
        notas: this.draftNotas,
        comentarioAnonimo: comentario
      });
      this.state = resp.data.estadoAtualizado;
      this.mostrarToast(
        `Contrato CO-02 executado! Avaliação registrada sob proteção de anonimato (Hash SHA-256: #${resp.data.protocoloSubmissao}).`,
        'success'
      );
      this.navegarTela('TELA-07');
    } catch (err) {
      this.mostrarToast(err.mensagem, 'error');
    }
  }

  selecionarAcaoPDI(idAcao) {
    this.selectedAcaoPdiId = Number(idAcao);
    this.navegarTela('TELA-10');
  }

  async submeterNovaAcaoPDI(event) {
    event.preventDefault();
    const payload = {
      idCompetencia: Number(document.getElementById('t09-comp').value),
      responsavelApoio: document.getElementById('t09-resp').value,
      objetivo: document.getElementById('t09-obj').value,
      descricaoAcao: document.getElementById('t09-desc').value,
      prazo: document.getElementById('t09-prazo').value,
      percentualProgresso: 0
    };
    try {
      const resp = await this.api.request('POST', '/pdi/acoes', payload);
      this.state = resp.data.estadoAtualizado;
      this.mostrarToast('Nova ação cadastrada no PDI com sucesso!', 'success');
      this.navegarTela('TELA-08');
    } catch (err) {
      this.mostrarToast(err.mensagem, 'error');
    }
  }

  async executarContratoCO03(event, idAcao) {
    event.preventDefault();
    const percentualProgresso = Number(document.getElementById('t10-progresso').value);
    const statusAcao = document.getElementById('t10-status').value;
    try {
      const resp = await this.api.request('PATCH', `/pdi/acoes/${idAcao}`, {
        percentualProgresso,
        statusAcao
      });
      this.state = resp.data.estadoAtualizado;
      this.mostrarToast(
        `Contrato CO-03 executado! Progresso atualizado para ${percentualProgresso}% e auditado em LogAuditoria.`,
        'success'
      );
      this.render();
    } catch (err) {
      this.mostrarToast(err.mensagem, 'error');
    }
  }

  async resetarDemonstracao() {
    const resp = await this.api.request('POST', '/demo/reset');
    this.state = resp.data.estadoAtualizado;
    this.mostrarToast('Dados demonstrativos restaurados para o estado original do Figma!', 'success');
    this.navegarTela('TELA-01');
  }

  toggleInspector() {
    const panel = document.getElementById('arch-inspector-panel');
    if (panel) panel.classList.toggle('hidden');
  }

  mostrarToast(msg, tipo = 'success') {
    const el = document.getElementById('toast-notification');
    if (!el) return;
    el.className = `toast-notification ${tipo}`;
    el.innerHTML = `
      <span>${msg}</span>
      <button type="button" style="background:none;border:none;font-weight:700;cursor:pointer;" onclick="this.parentElement.classList.add('hidden')">✕</button>
    `;
  }

  render() {
    if (!this.state) return;

    const meta = {
      'TELA-01': {
        breadcrumb: 'Ciclos de avaliação',
        footer: 'Rastreabilidade: RF-012, RF-020, RF-022 • Dados demonstrativos; não representam coleta de pesquisa.'
      },
      'TELA-02': {
        breadcrumb: 'Criar ciclo',
        footer: 'Rastreabilidade: RF-012, RF-024 • Dados demonstrativos; não representam coleta de pesquisa.'
      },
      'TELA-03': {
        breadcrumb: 'Participantes e etapas',
        footer: 'Rastreabilidade: RF-012, RF-018 • Dados demonstrativos; não representam coleta de pesquisa.'
      },
      'TELA-04': {
        breadcrumb: 'Acompanhar ciclo',
        footer: 'Rastreabilidade: RF-020, RF-022, RF-036 • Dados demonstrativos; não representam coleta de pesquisa.'
      },
      'TELA-05': {
        breadcrumb: 'Avaliações pendentes',
        footer: 'Rastreabilidade: RF-015, RF-019 • Dados demonstrativos; não representam coleta de pesquisa.'
      },
      'TELA-06': {
        breadcrumb: 'Avaliar colega',
        footer: 'Rastreabilidade: RF-015, RF-019, RF-044 • Dados demonstrativos; não representam coleta de pesquisa.'
      },
      'TELA-07': {
        breadcrumb: 'Envio confirmado',
        footer: 'Rastreabilidade: RF-015, RF-022 • Dados demonstrativos; não representam coleta de pesquisa.'
      },
      'TELA-08': {
        breadcrumb: 'Meu PDI',
        footer: 'Rastreabilidade: RF-028, RF-029, RF-030 • Dados demonstrativos; não representam coleta de pesquisa.'
      },
      'TELA-09': {
        breadcrumb: 'Nova ação de desenvolvimento',
        footer: 'Rastreabilidade: RF-028, RF-029 • Dados demonstrativos; não representam coleta de pesquisa.'
      },
      'TELA-10': {
        breadcrumb: 'Acompanhar ação',
        footer: 'Rastreabilidade: RF-029, RF-030 • Dados demonstrativos; não representam coleta de pesquisa.'
      }
    };

    const info = meta[this.currentScreen] || meta['TELA-01'];
    document.getElementById('breadcrumb-current').textContent = info.breadcrumb;
    document.getElementById('figma-footer-trace').textContent = info.footer;

    document.querySelectorAll('.figma-nav-item').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.screen === this.currentScreen);
    });

    const container = document.getElementById('app-view-container');
    switch (this.currentScreen) {
      case 'TELA-01':
        container.innerHTML = ViewRenderer.renderTela01(this.state);
        break;
      case 'TELA-02':
        container.innerHTML = ViewRenderer.renderTela02(this.state, this.draftCiclo);
        break;
      case 'TELA-03':
        container.innerHTML = ViewRenderer.renderTela03(this.state);
        break;
      case 'TELA-04':
        container.innerHTML = ViewRenderer.renderTela04(this.state);
        break;
      case 'TELA-05':
        container.innerHTML = ViewRenderer.renderTela05(this.state);
        break;
      case 'TELA-06':
        container.innerHTML = ViewRenderer.renderTela06(this.state, this.draftNotas, this.draftComentario);
        break;
      case 'TELA-07':
        container.innerHTML = ViewRenderer.renderTela07(this.state);
        break;
      case 'TELA-08':
        container.innerHTML = ViewRenderer.renderTela08(this.state);
        break;
      case 'TELA-09':
        container.innerHTML = ViewRenderer.renderTela09(this.state);
        break;
      case 'TELA-10':
        container.innerHTML = ViewRenderer.renderTela10(this.state, this.selectedAcaoPdiId);
        break;
      default:
        container.innerHTML = ViewRenderer.renderTela01(this.state);
    }

    const auditEl = document.getElementById('inspector-audit-list');
    if (auditEl && this.state.logsAuditoria) {
      auditEl.innerHTML = this.state.logsAuditoria
        .slice(0, 4)
        .map((l) => `<div>• <strong>[${l.operacao}]</strong> ${l.entidadeAlvo} — ${l.resumoPayload} (SHA-256: <code>${l.hashAtorSha256.slice(0, 14)}...</code>)</div>`)
        .join('');
    }
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.sgcApp = new SGCApplicationController();
  window.sgcApp.init();
});
