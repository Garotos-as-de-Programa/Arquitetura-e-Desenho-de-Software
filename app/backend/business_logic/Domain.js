/**
 * ============================================================================
 * CAMADA 3: LÓGICA DE NEGÓCIOS E DOMÍNIO (DCmp-03 / DCla-03)
 * Pacote: Server_Backend :: Business_Logic_Domain
 * Classes implementadas:
 *   - Domain_Entities   :: Usuario, Competencia, Questionario, CicloAvaliacao,
 *                          AvaliacaoPar, PlanoPDI, AcaoPDI, LogAuditoria
 *   - Validation_Engine :: RegraNegocioValidator (Escala Likert 1..5, k-Anonimato k >= 3)
 *   - Domain_Services   :: AuthService, CicloService (CO-01),
 *                          Avaliacao360Service (CO-02), PDIService (CO-03)
 * ============================================================================
 */

const crypto = require('crypto');

// ============================================================================
// 1. ENTIDADES DE DOMÍNIO (DCla-03 / MD-01)
// ============================================================================

class Usuario {
  constructor(data) {
    this.idUsuario = Number(data.idUsuario);
    this.nome = data.nome;
    this.email = data.email;
    this.cargo = data.cargo;
    this.area = data.area;
    this.papelRBAC = data.papelRBAC; // 'RH' | 'GESTOR' | 'COLABORADOR'
    this.iniciais = data.iniciais;
    this.corAvatar = data.corAvatar;
    this.ativo = Boolean(data.ativo);
  }
}

class Competencia {
  constructor(data) {
    this.idCompetencia = Number(data.idCompetencia);
    this.nome = data.nome;
    this.categoria = data.categoria;
    this.descricao = data.descricao;
  }
}

class Questionario {
  constructor(data) {
    this.idQuestionario = Number(data.idQuestionario);
    this.titulo = data.titulo;
    this.tipoEscala = data.tipoEscala;
    this.perguntas = data.perguntas || [];
    this.ativo = Boolean(data.ativo);
  }
}

class CicloAvaliacao {
  constructor(data) {
    this.idCiclo = Number(data.idCiclo);
    this.idQuestionario = Number(data.idQuestionario);
    this.nomeCiclo = data.nomeCiclo;
    this.dataInicio = data.dataInicio;
    this.dataFim = data.dataFim;
    this.statusCiclo = data.statusCiclo; // 'RASCUNHO' | 'ABERTO' | 'ENCERRADO'
    this.notaConsolidada = data.notaConsolidada;
    this.etapas = data.etapas || [];
    this.participantes = data.participantes || [];
  }
}

class AvaliacaoPar {
  constructor(data) {
    this.idAvaliacaoPar = Number(data.idAvaliacaoPar);
    this.idCiclo = Number(data.idCiclo);
    this.idAvaliador = Number(data.idAvaliador);
    this.idAvaliado = Number(data.idAvaliado);
    this.statusPar = data.statusPar; // 'PENDENTE' | 'CONCLUIDA'
    this.notas = data.notas || null;
    this.mediaCalculada = data.mediaCalculada;
    this.comentarioAnonimo = data.comentarioAnonimo;
    this.hashSubmissao = data.hashSubmissao;
    this.dataSubmissao = data.dataSubmissao;
  }
}

class PlanoPDI {
  constructor(data) {
    this.idPdi = Number(data.idPdi);
    this.idColaborador = Number(data.idColaborador);
    this.idCicloOrigem = Number(data.idCicloOrigem);
    this.tituloPlano = data.tituloPlano;
    this.progressoGeral = Number(data.progressoGeral || 0);
    this.acoes = data.acoes || [];
  }
}

class LogAuditoria {
  constructor(data) {
    this.idLog = Number(data.idLog);
    this.timestampUtc = data.timestampUtc;
    this.hashAtorSha256 = data.hashAtorSha256;
    this.operacao = data.operacao;
    this.entidadeAlvo = data.entidadeAlvo;
    this.resumoPayload = data.resumoPayload;
  }
}

// ============================================================================
// 2. MOTOR DE VALIDAÇÃO E CRIPTOGRAFIA (DCla-03: RegraNegocioValidator)
// ============================================================================

class RegraNegocioValidator {
  static LIMIAR_K_ANONIMATO = 3;

  static gerarHashSHA256(valor) {
    return crypto.createHash('sha256').update(String(valor)).digest('hex');
  }

  static validarEscalaLikert(notasObj) {
    if (!notasObj || typeof notasObj !== 'object') {
      throw { status: 422, code: 'ESCALA_INVALIDA', message: 'As notas das competências são obrigatórias.' };
    }
    const valores = Object.values(notasObj).map(Number);
    if (valores.length === 0) {
      throw { status: 422, code: 'ESCALA_VAZIA', message: 'Informe ao menos uma nota de competência.' };
    }
    for (const v of valores) {
      if (Number.isNaN(v) || v < 1 || v > 5) {
        throw {
          status: 422,
          code: 'NOTA_FORA_DO_INTERVALO',
          message: `Nota inválida (${v}). A escala Likert exige valores inteiros ou decimais entre 1 e 5.`
        };
      }
    }
    const soma = valores.reduce((acc, n) => acc + n, 0);
    return Number((soma / valores.length).toFixed(2));
  }

  static validarKAnonimato(qtdRespostasConcluidas) {
    return Number(qtdRespostasConcluidas) >= RegraNegocioValidator.LIMIAR_K_ANONIMATO;
  }

  static validarProgressoPDI(percentual, statusInformado) {
    const p = Number(percentual);
    if (Number.isNaN(p) || p < 0 || p > 100) {
      throw {
        status: 422,
        code: 'PROGRESSO_INVALIDO',
        message: 'O percentual de progresso da ação do PDI deve estar entre 0% e 100%.'
      };
    }
    if (p === 100) return 'CONCLUIDO';
    if (p === 0 && (!statusInformado || statusInformado === 'CONCLUIDO')) return 'NAO_INICIADO';
    if (statusInformado === 'ATRASADO') return 'ATRASADO';
    return p > 0 ? 'EM_ANDAMENTO' : 'NAO_INICIADO';
  }
}

// ============================================================================
// 3. SERVIÇOS DE DOMÍNIO (DCla-03: Domain_Services)
// ============================================================================

/**
 * AuthService — Autenticação (RF-002) e Controle de Acesso Baseado em Papéis RBAC (RF-003)
 */
class AuthService {
  constructor(usuarioDAO, auditoriaDAO) {
    this.usuarioDAO = usuarioDAO;
    this.auditoriaDAO = auditoriaDAO;
    this.jwtSecret = 'sgc-lattice-architecture-secret-2026';
  }

  autenticarPorIdOuEmail({ idUsuario, email }) {
    let user = null;
    if (idUsuario) {
      user = this.usuarioDAO.findById(idUsuario);
    } else if (email) {
      user = this.usuarioDAO.findByEmail(email);
    }
    if (!user || !user.ativo) {
      throw { status: 401, code: 'CREDENCIAIS_INVALIDAS', message: 'Usuário não encontrado ou inativo.' };
    }

    const payload = {
      sub: user.idUsuario,
      nome: user.nome,
      email: user.email,
      papelRBAC: user.papelRBAC,
      iat: Date.now()
    };

    const base64Payload = Buffer.from(JSON.stringify(payload)).toString('base64url');
    const signature = crypto
      .createHmac('sha256', this.jwtSecret)
      .update(base64Payload)
      .digest('base64url');
    const token = `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.${base64Payload}.${signature}`;

    const hashAtor = RegraNegocioValidator.gerarHashSHA256(`ACTOR:${user.idUsuario}:${user.email}`);
    this.auditoriaDAO.appendImmutableLog({
      hashAtorSha256: hashAtor,
      operacao: 'AUTH_LOGIN_RBAC',
      entidadeAlvo: `USUARIO#${user.idUsuario}`,
      resumoPayload: `Sessão autenticada via Cookie HttpOnly para perfil RBAC '${user.papelRBAC}' (${user.cargo}).`
    });

    return { usuario: new Usuario(user), token };
  }

  validarToken(token) {
    if (!token) return null;
    const parts = String(token).split('.');
    if (parts.length !== 3) return null;
    const [, base64Payload, sig] = parts;
    const expectedSig = crypto
      .createHmac('sha256', this.jwtSecret)
      .update(base64Payload)
      .digest('base64url');
    if (sig !== expectedSig) return null;
    try {
      const decoded = JSON.parse(Buffer.from(base64Payload, 'base64url').toString('utf-8'));
      return this.usuarioDAO.findById(decoded.sub);
    } catch {
      return null;
    }
  }
}

/**
 * CicloService — UC04 (TELA-01 a TELA-04) e Contrato de Operação CO-01 (encerrarCicloAvaliacao)
 */
class CicloService {
  constructor(cicloDAO, avaliacaoParDAO, usuarioDAO, auditoriaDAO) {
    this.cicloDAO = cicloDAO;
    this.avaliacaoParDAO = avaliacaoParDAO;
    this.usuarioDAO = usuarioDAO;
    this.auditoriaDAO = auditoriaDAO;
  }

  listarCiclos() {
    return this.cicloDAO.findAll().map((c) => this._enriquecerCiclo(c));
  }

  obterCicloDetalhado(idCiclo) {
    const c = this.cicloDAO.findById(idCiclo);
    if (!c) {
      throw { status: 404, code: 'CICLO_NAO_ENCONTRADO', message: `Ciclo #${idCiclo} não localizado.` };
    }
    return this._enriquecerCiclo(c);
  }

  criarCiclo({ nomeCiclo, dataInicio, dataFim, idQuestionario, idsParticipantes }, usuarioAtor) {
    if (!nomeCiclo || !dataInicio || !dataFim) {
      throw { status: 422, code: 'DADOS_INCOMPLETOS', message: 'Nome do ciclo, data de início e data de término são obrigatórios.' };
    }
    if (dataFim < dataInicio) {
      throw { status: 422, code: 'PERIODO_INVALIDO', message: 'A data de encerramento deve ser igual ou posterior à data de início.' };
    }

    const todosUsuarios = this.usuarioDAO.findAll();
    const selecionados = Array.isArray(idsParticipantes) && idsParticipantes.length > 0
      ? todosUsuarios.filter((u) => idsParticipantes.map(Number).includes(u.idUsuario))
      : todosUsuarios.filter((u) => u.papelRBAC !== 'RH');

    const participantes = selecionados.map((u) => ({
      idUsuario: u.idUsuario,
      nome: u.nome,
      cargo: u.cargo,
      area: u.area,
      statusParticipante: 'NAO_INICIADO',
      progressoEtapas: 0
    }));

    const novo = this.cicloDAO.insert({
      nomeCiclo,
      dataInicio,
      dataFim,
      idQuestionario: idQuestionario || 1,
      statusCiclo: 'ABERTO',
      participantes
    });

    const hashAtor = RegraNegocioValidator.gerarHashSHA256(`ACTOR:${usuarioAtor.idUsuario}:${usuarioAtor.email}`);
    this.auditoriaDAO.appendImmutableLog({
      hashAtorSha256: hashAtor,
      operacao: 'UC04_CRIAR_CICLO_AVALIACAO',
      entidadeAlvo: `CICLO_AVALIACAO#${novo.idCiclo}`,
      resumoPayload: `Ciclo '${novo.nomeCiclo}' criado (${novo.dataInicio} a ${novo.dataFim}) com ${participantes.length} participantes.`
    });

    return this._enriquecerCiclo(novo);
  }

  /**
   * ==========================================================================
   * CONTRATO DE OPERAÇÃO CO-01: encerrarCicloAvaliacao(idCiclo, idUsuarioRH)
   * Referência: UC04 — Gerenciar Ciclos de Avaliação (TELA-04)
   * Pré-condições:
   *   1. Ator autenticado com papelRBAC == 'RH' (validado pelo SecurityRBACFilter + Service).
   *   2. Ciclo existe e possui statusCiclo == 'ABERTO'.
   * Pós-condições:
   *   1. Calcula notaConsolidada das avaliações concluídas do ciclo.
   *   2. Altera statusCiclo para 'ENCERRADO' (bloqueando novas submissões com HTTP 409).
   *   3. Registra evento imutável em LogAuditoria com hash SHA-256 do ator.
   * ==========================================================================
   */
  encerrarCicloAvaliacao(idCiclo, usuarioAtor) {
    if (!usuarioAtor || usuarioAtor.papelRBAC !== 'RH') {
      throw {
        status: 403,
        code: 'RBAC_FORBIDDEN_CO01',
        message: 'Apenas usuários com perfil RH/DHO podem encerrar e consolidar um Ciclo de Avaliação (CO-01).'
      };
    }

    const ciclo = this.cicloDAO.findById(idCiclo);
    if (!ciclo) {
      throw { status: 404, code: 'CICLO_NAO_ENCONTRADO', message: `Ciclo #${idCiclo} não existe.` };
    }
    if (ciclo.statusCiclo !== 'ABERTO') {
      throw {
        status: 409,
        code: 'CICLO_JA_ENCERRADO',
        message: `Pré-condição CO-01 violada: O ciclo #${idCiclo} já se encontra com status '${ciclo.statusCiclo}'.`
      };
    }

    const avaliacoes = this.avaliacaoParDAO.findByCiclo(idCiclo);
    const concluidas = avaliacoes.filter((a) => a.statusPar === 'CONCLUIDA' && a.mediaCalculada !== null);
    const mediaGeral = concluidas.length > 0
      ? Number((concluidas.reduce((acc, a) => acc + Number(a.mediaCalculada), 0) / concluidas.length).toFixed(2))
      : 0.0;

    const cicloAtualizado = this.cicloDAO.updateStatus(idCiclo, 'ENCERRADO', mediaGeral);

    const hashAtor = RegraNegocioValidator.gerarHashSHA256(`ACTOR:${usuarioAtor.idUsuario}:${usuarioAtor.email}`);
    const log = this.auditoriaDAO.appendImmutableLog({
      hashAtorSha256: hashAtor,
      operacao: 'CO-01_ENCERRAR_CICLO_AVALIACAO',
      entidadeAlvo: `CICLO_AVALIACAO#${idCiclo}`,
      resumoPayload: `Ciclo #${idCiclo} encerrado por RH. Status='ENCERRADO', NotaConsolidada=${mediaGeral} (${concluidas.length} avaliações processadas).`
    });

    return {
      contrato: 'CO-01',
      ciclo: this._enriquecerCiclo(cicloAtualizado),
      resumoConsolidacao: {
        totalAvaliacoesConcluidas: concluidas.length,
        notaConsolidadaCiclo: mediaGeral,
        bloqueioSubmissoesAtivo: true
      },
      auditoria: new LogAuditoria(log)
    };
  }

  _enriquecerCiclo(ciclo) {
    const avaliacoes = this.avaliacaoParDAO.findByCiclo(ciclo.idCiclo);
    const totalPares = avaliacoes.length;
    const paresConcluidos = avaliacoes.filter((a) => a.statusPar === 'CONCLUIDA').length;
    const contadoresStatus = {
      NAO_INICIADO: 0,
      EM_ANDAMENTO: 0,
      CONCLUIDO: 0,
      ATRASADO: 0
    };
    (ciclo.participantes || []).forEach((p) => {
      if (contadoresStatus[p.statusParticipante] !== undefined) {
        contadoresStatus[p.statusParticipante] += 1;
      }
    });

    return {
      ...new CicloAvaliacao(ciclo),
      metricas: {
        totalParticipantes: (ciclo.participantes || []).length,
        totalAvaliacoesPares: totalPares,
        avaliacoesConcluidas: paresConcluidos,
        percentualConclusao: totalPares > 0 ? Math.round((paresConcluidos / totalPares) * 100) : 100,
        contadoresStatus
      }
    };
  }
}

/**
 * Avaliacao360Service — UC07 (TELA-05 a TELA-07) e Contrato de Operação CO-02 (submeterAvaliacaoPar)
 */
class Avaliacao360Service {
  constructor(avaliacaoParDAO, cicloDAO, questionarioDAO, usuarioDAO, auditoriaDAO) {
    this.avaliacaoParDAO = avaliacaoParDAO;
    this.cicloDAO = cicloDAO;
    this.questionarioDAO = questionarioDAO;
    this.usuarioDAO = usuarioDAO;
    this.auditoriaDAO = auditoriaDAO;
  }

  listarAvaliacoesParaUsuario(idUsuarioLogado, idCiclo = 14) {
    const usuarios = this.usuarioDAO.findAll();
    const todasDoCiclo = this.avaliacaoParDAO.findByCiclo(idCiclo);
    const ciclo = this.cicloDAO.findById(idCiclo);
    const questionario = this.questionarioDAO.findById(ciclo ? ciclo.idQuestionario : 1);

    // Se o usuário logado tem avaliações atribuídas como avaliador, lista; além disso, lista todas as avaliações do ciclo para facilitar a demonstração
    const minhasAtribuicoes = todasDoCiclo.map((av) => {
      const avaliado = usuarios.find((u) => u.idUsuario === av.idAvaliado);
      const avaliador = usuarios.find((u) => u.idUsuario === av.idAvaliador);
      return {
        idAvaliacaoPar: av.idAvaliacaoPar,
        idCiclo: av.idCiclo,
        idAvaliador: av.idAvaliador,
        nomeAvaliador: avaliador ? avaliador.nome : 'Avaliador',
        cargoAvaliador: avaliador ? avaliador.cargo : '',
        idAvaliado: av.idAvaliado,
        nomeAvaliado: avaliado ? avaliado.nome : 'Colega',
        cargoAvaliado: avaliado ? avaliado.cargo : '',
        areaAvaliado: avaliado ? avaliado.area : '',
        iniciaisAvaliado: avaliado ? avaliado.iniciais : 'CL',
        corAvatarAvaliado: avaliado ? avaliado.corAvatar : '#4f46e5',
        statusPar: av.statusPar,
        mediaCalculada: av.mediaCalculada,
        hashSubmissao: av.hashSubmissao,
        dataSubmissao: av.dataSubmissao,
        pertenceAoUsuarioLogado: av.idAvaliador === Number(idUsuarioLogado)
      };
    });

    return {
      cicloStatus: ciclo ? ciclo.statusCiclo : 'ABERTO',
      nomeCiclo: ciclo ? ciclo.nomeCiclo : '',
      questionario,
      avaliacoes: minhasAtribuicoes
    };
  }

  /**
   * ==========================================================================
   * CONTRATO DE OPERAÇÃO CO-02: submeterAvaliacaoPar(payload, usuarioAtor)
   * Referência: UC07 — Realizar Avaliação 360º de Pares (TELA-05, TELA-06, TELA-07)
   * Pré-condições:
   *   1. Ciclo de avaliação deve estar com statusCiclo == 'ABERTO'.
   *   2. idAvaliador != idAvaliado (vedada autoavaliação como par).
   *   3. Notas na escala Likert [1..5].
   * Pós-condições:
   *   1. Calcula mediaCalculada das competências avaliadas.
   *   2. Gera hashSubmissao SHA-256 pseudonimizado.
   *   3. Atualiza statusPar = 'CONCLUIDA' e persiste comentário sem expor o avaliador no relatório.
   *   4. Registra evento em LogAuditoria e recalcula elegibilidade de k-anonimato (k >= 3).
   * ==========================================================================
   */
  submeterAvaliacaoPar({ idCiclo, idAvaliador, idAvaliado, notas, comentarioAnonimo }) {
    const ciclo = this.cicloDAO.findById(idCiclo || 14);
    if (!ciclo) {
      throw { status: 404, code: 'CICLO_NAO_ENCONTRADO', message: 'Ciclo de avaliação não encontrado.' };
    }
    if (ciclo.statusCiclo !== 'ABERTO') {
      throw {
        status: 409,
        code: 'CICLO_ENCERRADO_CO02',
        message: `Submissão rejeitada (CO-02): O ciclo '${ciclo.nomeCiclo}' já foi ENCERRADO e não aceita novas avaliações.`
      };
    }

    if (Number(idAvaliador) === Number(idAvaliado)) {
      throw {
        status: 422,
        code: 'AUTOAVALIACAO_PAR_VEDADA',
        message: 'Em avaliação 360º de pares, o avaliador não pode avaliar a si mesmo.'
      };
    }

    const mediaCalculada = RegraNegocioValidator.validarEscalaLikert(notas);
    const comentarioLimpo = String(comentarioAnonimo || '').trim();
    if (comentarioLimpo.length < 10) {
      throw {
        status: 422,
        code: 'COMENTARIO_MUITO_CURTO',
        message: 'Por favor, escreva um feedback construtivo com pelo menos 10 caracteres.'
      };
    }

    const salt = Date.now().toString();
    const hashSubmissao = RegraNegocioValidator.gerarHashSHA256(
      `CO02:${idCiclo}:${idAvaliador}->${idAvaliado}:${salt}`
    );

    const registro = this.avaliacaoParDAO.saveSubmissao({
      idCiclo: Number(idCiclo),
      idAvaliador: Number(idAvaliador),
      idAvaliado: Number(idAvaliado),
      notas,
      mediaCalculada,
      comentarioAnonimo: comentarioLimpo,
      hashSubmissao
    });

    const totalConcluidasAvaliado = this.avaliacaoParDAO.countConcluidasByAvaliado(idAvaliado, idCiclo);
    const kAnonimatoAtingido = RegraNegocioValidator.validarKAnonimato(totalConcluidasAvaliado);

    const log = this.auditoriaDAO.appendImmutableLog({
      hashAtorSha256: hashSubmissao,
      operacao: 'CO-02_SUBMETER_AVALIACAO_PAR',
      entidadeAlvo: `AVALIACAO_PAR#${registro.idAvaliacaoPar}`,
      resumoPayload: `Submissão 360º pseudonimizada registrada para CICLO#${idCiclo} (média=${mediaCalculada}, respostasAvaliado=${totalConcluidasAvaliado}/3, kAnonimatoLiberado=${kAnonimatoAtingido}).`
    });

    return {
      contrato: 'CO-02',
      protocoloSubmissao: hashSubmissao.slice(0, 16).toUpperCase(),
      hashSubmissaoSha256: hashSubmissao,
      dataSubmissao: registro.dataSubmissao,
      mediaCalculada,
      statusKAnonimatoAvaliado: {
        idAvaliado: Number(idAvaliado),
        respostasConcluidas: totalConcluidasAvaliado,
        limiarMinimoK: RegraNegocioValidator.LIMIAR_K_ANONIMATO,
        relatorioDesbloqueado: kAnonimatoAtingido
      },
      auditoria: new LogAuditoria(log)
    };
  }

  /**
   * Relatório Consolidado 360º com proteção de k-Anonimato (k >= 3) — RNF-SEG-02
   * Jamais retorna idAvaliador ou dataSubmissao individual dos comentários.
   */
  obterRelatorio360Anonimizado(idAvaliado = 3, idCiclo = 14) {
    const avaliado = this.usuarioDAO.findById(idAvaliado);
    const concluidas = this.avaliacaoParDAO.findConcluidasByAvaliadoECiclo(idAvaliado, idCiclo);
    const qtd = concluidas.length;
    const limiarK = RegraNegocioValidator.LIMIAR_K_ANONIMATO;
    const liberado = RegraNegocioValidator.validarKAnonimato(qtd);

    if (!liberado) {
      return {
        idAvaliado: Number(idAvaliado),
        nomeAvaliado: avaliado ? avaliado.nome : 'Colaborador',
        cargoAvaliado: avaliado ? avaliado.cargo : '',
        idCiclo: Number(idCiclo),
        qtdRespostasConcluidas: qtd,
        limiarKAnonimato: limiarK,
        bloqueadoPorKAnonimato: true,
        mensagemPrivacidade: `Proteção de k-Anonimato ativa (RNF-SEG-02): Apenas ${qtd} de ${limiarK} avaliações de pares foram concluídas. Médias e comentários permanecem ocultos para impedir inferência de autoria.`,
        mediaGeral360: null,
        mediasPorQuestao: null,
        comentariosAnonimizados: []
      };
    }

    const somaGeral = concluidas.reduce((acc, a) => acc + Number(a.mediaCalculada), 0);
    const mediaGeral360 = Number((somaGeral / qtd).toFixed(2));

    const somaQ = { q1: 0, q2: 0, q3: 0 };
    concluidas.forEach((a) => {
      if (a.notas) {
        somaQ.q1 += Number(a.notas.q1 || 0);
        somaQ.q2 += Number(a.notas.q2 || 0);
        somaQ.q3 += Number(a.notas.q3 || 0);
      }
    });

    // Embaralha comentários de forma determinística pelo hash para desassociar a ordem cronológica de envio
    const comentariosAnonimizados = [...concluidas]
      .sort((a, b) => String(a.hashSubmissao).localeCompare(String(b.hashSubmissao)))
      .map((a, idx) => ({
        ordemExibicao: idx + 1,
        hashVerificacaoCurto: String(a.hashSubmissao || '').slice(0, 12),
        comentario: a.comentarioAnonimo
      }));

    return {
      idAvaliado: Number(idAvaliado),
      nomeAvaliado: avaliado ? avaliado.nome : 'Colaborador',
      cargoAvaliado: avaliado ? avaliado.cargo : '',
      idCiclo: Number(idCiclo),
      qtdRespostasConcluidas: qtd,
      limiarKAnonimato: limiarK,
      bloqueadoPorKAnonimato: false,
      mensagemPrivacidade: `Limiar de k-Anonimato atingido (${qtd}/${limiarK} avaliações concluídas). Resultados consolidados e comentários embaralhados sem vínculo com idAvaliador.`,
      mediaGeral360,
      mediasPorQuestao: {
        q1: Number((somaQ.q1 / qtd).toFixed(2)),
        q2: Number((somaQ.q2 / qtd).toFixed(2)),
        q3: Number((somaQ.q3 / qtd).toFixed(2))
      },
      comentariosAnonimizados
    };
  }
}

/**
 * PDIService — UC15 (TELA-08 a TELA-10) e Contrato de Operação CO-03 (atualizarProgressoAcaoPDI)
 */
class PDIService {
  constructor(pdiDAO, questionarioDAO, auditoriaDAO) {
    this.pdiDAO = pdiDAO;
    this.questionarioDAO = questionarioDAO;
    this.auditoriaDAO = auditoriaDAO;
  }

  obterPlanoPorColaborador(idColaborador = 3) {
    const plano = this.pdiDAO.findByColaborador(idColaborador);
    const competencias = this.questionarioDAO.findAllCompetencias();
    return {
      plano: new PlanoPDI(plano),
      competenciasDisponiveis: competencias.map((c) => new Competencia(c))
    };
  }

  criarNovaAcaoPDI(idColaborador, payload, usuarioAtor) {
    if (!payload.objetivo || !payload.descricaoAcao || !payload.prazo) {
      throw {
        status: 422,
        code: 'CAMPOS_OBRIGATORIOS_PDI',
        message: 'Objetivo, descrição da ação e prazo são obrigatórios para criar uma ação no PDI.'
      };
    }

    const resultado = this.pdiDAO.insertAcao(idColaborador || 3, payload);
    const hashAtor = RegraNegocioValidator.gerarHashSHA256(`ACTOR:${usuarioAtor.idUsuario}:${usuarioAtor.email}`);
    this.auditoriaDAO.appendImmutableLog({
      hashAtorSha256: hashAtor,
      operacao: 'UC15_CRIAR_ACAO_PDI',
      entidadeAlvo: `ACAO_PDI#${resultado.acao.idAcao}`,
      resumoPayload: `Nova ação '${resultado.acao.objetivo}' adicionada ao PDI#${resultado.plano.idPdi} (Progresso Geral=${resultado.plano.progressoGeral}%).`
    });

    return {
      plano: new PlanoPDI(resultado.plano),
      acaoCriada: resultado.acao
    };
  }

  /**
   * ==========================================================================
   * CONTRATO DE OPERAÇÃO CO-03: atualizarProgressoAcaoPDI(idAcao, payload, usuarioAtor)
   * Referência: UC15 — Gerenciar Plano de Desenvolvimento Individual (TELA-08, TELA-10)
   * Pré-condições:
   *   1. Ação de PDI existe e pertence a um plano ativo.
   *   2. percentualProgresso está contido no intervalo [0..100].
   * Pós-condições:
   *   1. Atualiza percentualProgresso e sincroniza statusAcao ('CONCLUIDO' se 100%).
   *   2. Recalcula progressoGeral do PlanoPDI pai.
   *   3. Registra evento em LogAuditoria com hash SHA-256 do ator.
   * ==========================================================================
   */
  atualizarProgressoAcaoPDI(idAcao, { percentualProgresso, statusAcao }, usuarioAtor) {
    const existente = this.pdiDAO.findAcaoById(idAcao);
    if (!existente) {
      throw { status: 404, code: 'ACAO_PDI_NAO_ENCONTRADA', message: `Ação de PDI #${idAcao} não encontrada.` };
    }

    const statusNormalizado = RegraNegocioValidator.validarProgressoPDI(percentualProgresso, statusAcao);
    const atualizado = this.pdiDAO.updateAcaoProgress(idAcao, statusNormalizado, Number(percentualProgresso));

    const hashAtor = RegraNegocioValidator.gerarHashSHA256(
      `ACTOR:${usuarioAtor ? usuarioAtor.idUsuario : 3}:${usuarioAtor ? usuarioAtor.email : 'victor.dev@empresa.com.br'}`
    );
    const log = this.auditoriaDAO.appendImmutableLog({
      hashAtorSha256: hashAtor,
      operacao: 'CO-03_ATUALIZAR_PROGRESSO_PDI',
      entidadeAlvo: `ACAO_PDI#${idAcao}`,
      resumoPayload: `Ação #${idAcao} atualizada para ${percentualProgresso}% (status='${statusNormalizado}'). Progresso geral do PDI#${atualizado.plano.idPdi} recalculado para ${atualizado.plano.progressoGeral}%.`
    });

    return {
      contrato: 'CO-03',
      acaoAtualizada: atualizado.acao,
      planoAtualizado: new PlanoPDI(atualizado.plano),
      auditoria: new LogAuditoria(log)
    };
  }
}

module.exports = {
  Usuario,
  Competencia,
  Questionario,
  CicloAvaliacao,
  AvaliacaoPar,
  PlanoPDI,
  LogAuditoria,
  RegraNegocioValidator,
  AuthService,
  CicloService,
  Avaliacao360Service,
  PDIService
};
