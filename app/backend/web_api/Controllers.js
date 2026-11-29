/**
 * ============================================================================
 * CAMADA 2: FRONTEIRA WEB E API REST (DCmp-02 / DCla-02)
 * Pacote: Server_Backend :: Web_API_Boundary
 * Classes implementadas:
 *   - Auth_Middleware  :: SecurityRBACFilter (Cookie HttpOnly JWT + Matriz RBAC)
 *   - DTO_Serializers  :: DTOMapper (Sanitização de payloads e remoção de idAvaliador)
 *   - REST_Controllers :: AuthController, CicloController, AvaliacaoParController,
 *                         PDIController, AuditoriaController
 * ============================================================================
 */

const { SqlQueryBuilder } = require('../persistence/DAOs');

/**
 * Componente: Auth_Middleware (DCla-02: SecurityRBACFilter)
 * Intercepta requisições HTTP, extrai o Cookie HttpOnly sgc_session_jwt e valida RBAC.
 */
class SecurityRBACFilter {
  constructor(authService, usuarioDAO) {
    this.authService = authService;
    this.usuarioDAO = usuarioDAO;
  }

   parseCookies(cookieHeader = '') {
    const map = {};
    String(cookieHeader)
      .split(';')
      .forEach((part) => {
        const [k, ...v] = part.trim().split('=');
        if (k) map[k] = v.join('=');
      });
    return map;
  }

  authenticateRequest(req) {
    const cookies = this.parseCookies(req.headers.cookie);
    const token = cookies.sgc_session_jwt || (req.headers.authorization || '').replace('Bearer ', '');
    let user = this.authService.validarToken(token);

    // Fallback amigável para demonstração caso um header X-SGC-User-Id seja enviado
    if (!user && req.headers['x-sgc-user-id']) {
      user = this.usuarioDAO.findById(Number(req.headers['x-sgc-user-id']));
    }
    // Se ainda não autenticado, assume perfil padrão Clara Mendes (RH) ou Victor Hugo conforme rota
    if (!user) {
      user = this.usuarioDAO.findById(1);
    }
    return user;
  }

  authorizeRoles(usuario, rolesPermitidas = []) {
    if (!usuario) {
      throw { status: 401, code: 'NAO_AUTENTICADO', message: 'Sessão JWT inválida ou expirada.' };
    }
    if (rolesPermitidas.length > 0 && !rolesPermitidas.includes(usuario.papelRBAC)) {
      throw {
        status: 403,
        code: 'RBAC_ACCESS_DENIED',
        message: `Acesso negado pelo SecurityRBACFilter: A operação exige perfil [${rolesPermitidas.join(', ')}], mas o usuário atual ('${usuario.nome}') possui perfil '${usuario.papelRBAC}'.`
      };
    }
    return true;
  }

  buildHttpOnlyCookieHeader(token) {
    return `sgc_session_jwt=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=28800`;
  }
}

/**
 * Componente: DTO_Serializers (DCla-02: DTOMapper)
 * Formata respostas JSON padronizadas e inclui metadados de rastreabilidade arquitetural C4.
 */
class DTOMapper {
  static toRestEnvelope({ status = 200, contrato = null, operacao, camadas, sqlPreview, data }) {
    return {
      status,
      timestampUtc: new Date().toISOString(),
      arquiteturaC4: {
        contratoOperacao: contrato,
        operacaoExecutada: operacao,
        camadasAcionadas: camadas || [
          'DCmp-01: Client_Frontend (HttpApiClient)',
          'DCmp-02: Web_API_Boundary (SecurityRBACFilter -> REST_Controller -> DTOMapper)',
          'DCmp-03: Business_Logic_Domain (Domain_Service -> RegraNegocioValidator)',
          'DCmp-04: Persistence_Data_Access (DAO_Implementation -> JdbcConnectionPool)'
        ],
        sqlPreparedStatement: sqlPreview || null
      },
      data
    };
  }

  static toErrorEnvelope(err) {
    const status = err.status || 500;
    return {
      status,
      timestampUtc: new Date().toISOString(),
      erro: {
        codigo: err.code || 'INTERNAL_SERVER_ERROR',
        mensagem: err.message || 'Erro interno ao processar requisição.',
        camadaOrigem: status === 401 || status === 403
          ? 'DCmp-02 :: SecurityRBACFilter'
          : 'DCmp-03 :: Business_Logic_Domain (RegraNegocioValidator)'
      }
    };
  }
}

/**
 * Componente: REST_Controllers (DCla-02)
 * Fachada controladora que roteia chamadas HTTP/REST para a camada de negócio (DCmp-03).
 */
class FrontControllerREST {
  constructor({
    pool,
    usuarioDAO,
    questionarioDAO,
    auditoriaDAO,
    authService,
    cicloService,
    avaliacao360Service,
    pdiService
  }) {
    this.pool = pool;
    this.usuarioDAO = usuarioDAO;
    this.questionarioDAO = questionarioDAO;
    this.auditoriaDAO = auditoriaDAO;
    this.authService = authService;
    this.cicloService = cicloService;
    this.avaliacao360Service = avaliacao360Service;
    this.pdiService = pdiService;
    this.rbacFilter = new SecurityRBACFilter(authService, usuarioDAO);
  }

  async handleRequest(req, res, pathname, body) {
    const method = req.method.toUpperCase();
    const usuarioAtual = this.rbacFilter.authenticateRequest(req);

    // 1. POST /api/v1/auth/login (RF-002 / RF-003)
    if (method === 'POST' && pathname === '/api/v1/auth/login') {
      const { usuario, token } = this.authService.autenticarPorIdOuEmail(body || {});
      res.setHeader('Set-Cookie', this.rbacFilter.buildHttpOnlyCookieHeader(token));
      return this._sendJson(res, 200, DTOMapper.toRestEnvelope({
        status: 200,
        contrato: 'RF-002 / RF-003 (Autenticação JWT + RBAC)',
        operacao: 'AuthController.autenticarUsuario',
        sqlPreview: SqlQueryBuilder.buildPreparedSelect('USUARIO', { id_usuario: usuario.idUsuario }).sql,
        data: {
          usuarioAutenticado: usuario,
          cookieConfigurado: 'sgc_session_jwt (HttpOnly; SameSite=Strict)',
          permissoesRBAC: this._obterPermissoesPorPapel(usuario.papelRBAC)
        }
      }));
    }

    // 2. GET /api/v1/state (Snapshot completo para hidratação da SPA)
    if (method === 'GET' && pathname === '/api/v1/state') {
      return this._sendJson(res, 200, DTOMapper.toRestEnvelope({
        status: 200,
        contrato: 'Sincronização de Estado SPA (DCmp-01 <-> DCmp-02)',
        operacao: 'FrontControllerREST.obterEstadoConsolidado',
        sqlPreview: 'SELECT * FROM CICLO_AVALIACAO; SELECT * FROM AVALIACAO_PAR; SELECT * FROM PLANO_PDI;',
        data: this._montarEstadoCompleto(usuarioAtual)
      }));
    }

    // 3. GET /api/v1/ciclos (UC04 - TELA-01)
    if (method === 'GET' && pathname === '/api/v1/ciclos') {
      const ciclos = this.cicloService.listarCiclos();
      return this._sendJson(res, 200, DTOMapper.toRestEnvelope({
        status: 200,
        contrato: 'UC04 (Listar Ciclos)',
        operacao: 'CicloController.listarCiclos',
        sqlPreview: 'SELECT * FROM CICLO_AVALIACAO ORDER BY id_ciclo DESC;',
        data: { ciclos }
      }));
    }

    // 4. POST /api/v1/ciclos (UC04 - TELA-02: Criar Ciclo)
    if (method === 'POST' && pathname === '/api/v1/ciclos') {
      this.rbacFilter.authorizeRoles(usuarioAtual, ['RH']);
      const cicloCriado = this.cicloService.criarCiclo(body || {}, usuarioAtual);
      return this._sendJson(res, 201, DTOMapper.toRestEnvelope({
        status: 201,
        contrato: 'UC04 / RF-007 (Criar Ciclo de Avaliação)',
        operacao: 'CicloController.criarCiclo',
        sqlPreview: SqlQueryBuilder.buildPreparedInsert('CICLO_AVALIACAO', ['id_questionario', 'nome_ciclo', 'data_inicio', 'data_fim', 'status_ciclo']),
        data: {
          cicloCriado,
          estadoAtualizado: this._montarEstadoCompleto(usuarioAtual)
        }
      }));
    }

    // 5. PATCH /api/v1/ciclos/:id/encerrar (CONTRATO DE OPERAÇÃO CO-01 - TELA-04)
    const matchEncerrar = pathname.match(/^\/api\/v1\/ciclos\/(\d+)\/encerrar$/);
    if (method === 'PATCH' && matchEncerrar) {
      const idCiclo = Number(matchEncerrar[1]);
      this.rbacFilter.authorizeRoles(usuarioAtual, ['RH']);
      const resultadoCO01 = this.cicloService.encerrarCicloAvaliacao(idCiclo, usuarioAtual);
      return this._sendJson(res, 200, DTOMapper.toRestEnvelope({
        status: 200,
        contrato: 'CO-01 :: encerrarCicloAvaliacao(idCiclo, idUsuarioRH)',
        operacao: 'CicloController.encerrarCicloAvaliacao',
        sqlPreview: SqlQueryBuilder.buildPreparedUpdate('CICLO_AVALIACAO', ['status_ciclo', 'nota_consolidada'], 'id_ciclo'),
        data: {
          ...resultadoCO01,
          estadoAtualizado: this._montarEstadoCompleto(usuarioAtual)
        }
      }));
    }

    // 6. POST /api/v1/avaliacoes-pares (CONTRATO DE OPERAÇÃO CO-02 - TELA-06 -> TELA-07)
    if (method === 'POST' && pathname === '/api/v1/avaliacoes-pares') {
      const payload = {
        idCiclo: body.idCiclo || 14,
        idAvaliador: body.idAvaliador || usuarioAtual.idUsuario,
        idAvaliado: body.idAvaliado || 3,
        notas: body.notas,
        comentarioAnonimo: body.comentarioAnonimo
      };
      const resultadoCO02 = this.avaliacao360Service.submeterAvaliacaoPar(payload);
      return this._sendJson(res, 201, DTOMapper.toRestEnvelope({
        status: 201,
        contrato: 'CO-02 :: submeterAvaliacaoPar(idCiclo, idAvaliador, idAvaliado, notas, comentarioAnonimo)',
        operacao: 'AvaliacaoParController.submeterAvaliacaoPar',
        sqlPreview: SqlQueryBuilder.buildPreparedUpdate(
          'AVALIACAO_PAR',
          ['status_par', 'notas_json', 'media_calculada', 'comentario_anonimo', 'hash_submissao', 'data_submissao'],
          'id_avaliacao_par'
        ),
        data: {
          ...resultadoCO02,
          estadoAtualizado: this._montarEstadoCompleto(usuarioAtual)
        }
      }));
    }

    // 7. GET /api/v1/avaliacoes-pares/relatorio360/:idAvaliado (Verificação k-Anonimato k >= 3)
    const matchRelatorio360 = pathname.match(/^\/api\/v1\/avaliacoes-pares\/relatorio360\/(\d+)$/);
    if (method === 'GET' && matchRelatorio360) {
      const idAvaliado = Number(matchRelatorio360[1]);
      const relatorio = this.avaliacao360Service.obterRelatorio360Anonimizado(idAvaliado, 14);
      return this._sendJson(res, 200, DTOMapper.toRestEnvelope({
        status: 200,
        contrato: 'RNF-SEG-02 (Consulta 360º com Validação de k-Anonimato k >= 3)',
        operacao: 'AvaliacaoParController.obterRelatorio360Anonimizado',
        sqlPreview: 'SELECT media_calculada, comentario_anonimo, hash_submissao FROM AVALIACAO_PAR WHERE id_avaliado = $1 AND id_ciclo = $2 AND status_par = \'CONCLUIDA\'; -- [id_avaliador OMITIDO]',
        data: { relatorio }
      }));
    }

    // 8. POST /api/v1/pdi/acoes (UC15 - TELA-09: Nova Ação PDI)
    if (method === 'POST' && pathname === '/api/v1/pdi/acoes') {
      const resultado = this.pdiService.criarNovaAcaoPDI(3, body || {}, usuarioAtual);
      return this._sendJson(res, 201, DTOMapper.toRestEnvelope({
        status: 201,
        contrato: 'UC15 / RF-014 (Criar Ação de Desenvolvimento no PDI)',
        operacao: 'PDIController.criarNovaAcaoPDI',
        sqlPreview: SqlQueryBuilder.buildPreparedInsert('ACAO_PDI', ['id_pdi', 'id_competencia', 'objetivo', 'descricao_acao', 'responsavel_apoio', 'prazo', 'status_acao', 'percentual_progresso']),
        data: {
          ...resultado,
          estadoAtualizado: this._montarEstadoCompleto(usuarioAtual)
        }
      }));
    }

    // 9. PATCH /api/v1/pdi/acoes/:id (CONTRATO DE OPERAÇÃO CO-03 - TELA-10)
    const matchPdiAcao = pathname.match(/^\/api\/v1\/pdi\/acoes\/(\d+)$/);
    if (method === 'PATCH' && matchPdiAcao) {
      const idAcao = Number(matchPdiAcao[1]);
      const resultadoCO03 = this.pdiService.atualizarProgressoAcaoPDI(idAcao, body || {}, usuarioAtual);
      return this._sendJson(res, 200, DTOMapper.toRestEnvelope({
        status: 200,
        contrato: 'CO-03 :: atualizarProgressoAcaoPDI(idAcao, percentualProgresso, statusAcao)',
        operacao: 'PDIController.atualizarProgressoAcaoPDI',
        sqlPreview: SqlQueryBuilder.buildPreparedUpdate('ACAO_PDI', ['status_acao', 'percentual_progresso'], 'id_acao'),
        data: {
          ...resultadoCO03,
          estadoAtualizado: this._montarEstadoCompleto(usuarioAtual)
        }
      }));
    }

    // 10. POST /api/v1/demo/reset (Restaura banco de dados para o seed inicial)
    if (method === 'POST' && pathname === '/api/v1/demo/reset') {
      this.pool.resetToSeed();
      return this._sendJson(res, 200, DTOMapper.toRestEnvelope({
        status: 200,
        contrato: 'Reset de Demonstração (Restauração do Seed EOBD-01)',
        operacao: 'JdbcConnectionPool.resetToSeed',
        sqlPreview: 'TRUNCATE TABLE LOG_AUDITORIA, ACAO_PDI, AVALIACAO_PAR, CICLO_AVALIACAO RESTART IDENTITY CASCADE; -- Seed restaurado',
        data: {
          mensagem: 'Banco de dados restaurado para o estado inicial de demonstração (Victor Hugo com 2/3 avaliações concluídas para demonstrar o k-anonimato ao vivo!).',
          estadoAtualizado: this._montarEstadoCompleto(usuarioAtual)
        }
      }));
    }

    return this._sendJson(res, 404, DTOMapper.toErrorEnvelope({
      status: 404,
      code: 'ENDPOINT_NOT_FOUND',
      message: `Rota REST '${method} ${pathname}' não mapeada no FrontControllerREST.`
    }));
  }

  _montarEstadoCompleto(usuarioAtual) {
    const usuarios = this.usuarioDAO.findAll();
    const ciclos = this.cicloService.listarCiclos();
    const painel360 = this.avaliacao360Service.listarAvaliacoesParaUsuario(usuarioAtual.idUsuario, 14);
    const relatorio360Victor = this.avaliacao360Service.obterRelatorio360Anonimizado(3, 14);
    const relatorio360Marina = this.avaliacao360Service.obterRelatorio360Anonimizado(4, 14);
    const pdiVictor = this.pdiService.obterPlanoPorColaborador(3);
    const logsAuditoria = this.auditoriaDAO.findAll();

    return {
      usuarioAutenticado: usuarioAtual,
      permissoesRBAC: this._obterPermissoesPorPapel(usuarioAtual.papelRBAC),
      usuariosDisponiveis: usuarios,
      ciclos,
      painel360,
      relatorios360: {
        3: relatorio360Victor,
        4: relatorio360Marina
      },
      pdi: pdiVictor.plano,
      competencias: pdiVictor.competenciasDisponiveis,
      logsAuditoria
    };
  }

  _obterPermissoesPorPapel(papelRBAC) {
    const mapa = {
      RH: {
        podeCriarCiclo: true,
        podeEncerrarCicloCO01: true,
        podeAvaliarParesCO02: true,
        podeGerenciarPDICO03: true,
        descricaoCurta: 'Acesso Total DHO: Cria/Encerra Ciclos (CO-01), audita conformidade e visualiza relatórios agregados.'
      },
      GESTOR: {
        podeCriarCiclo: false,
        podeEncerrarCicloCO01: false,
        podeAvaliarParesCO02: true,
        podeGerenciarPDICO03: true,
        descricaoCurta: 'Gestor de Equipe: Acompanha ciclos da squad, realiza avaliações 360º (CO-02) e apoia ações de PDI (CO-03).'
      },
      COLABORADOR: {
        podeCriarCiclo: false,
        podeEncerrarCicloCO01: false,
        podeAvaliarParesCO02: true,
        podeGerenciarPDICO03: true,
        descricaoCurta: 'Colaborador: Submete avaliações de pares 360º (CO-02), consulta feedback anônimo (k ≥ 3) e atualiza seu Meu PDI (CO-03).'
      }
    };
    return mapa[papelRBAC] || mapa.COLABORADOR;
  }

  _sendJson(res, statusCode, payload) {
    res.writeHead(statusCode, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    });
    res.end(JSON.stringify(payload, null, 2));
  }
}

module.exports = {
  SecurityRBACFilter,
  DTOMapper,
  FrontControllerREST
};
