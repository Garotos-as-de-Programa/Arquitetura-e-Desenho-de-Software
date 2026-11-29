/**
 * ============================================================================
 * CAMADA 4: PERSISTÊNCIA E ACESSO A DADOS (DCmp-04 / DCla-04)
 * Pacote: Server_Backend :: Persistence_Data_Access
 * Classes implementadas:
 *   - DatabaseConnector :: JdbcConnectionPool
 *   - Query_Builder     :: SqlQueryBuilder
 *   - DAO_Implementation:: UsuarioDAO, QuestionarioDAO, CicloDAO,
 *                          AvaliacaoParDAO, PDIDAO, AuditoriaDAO
 * ============================================================================
 */

const fs = require('fs');
const path = require('path');

const SEED_PATH = path.join(__dirname, 'seed.json');
const RUNTIME_DB_PATH = path.join(__dirname, 'database.runtime.json');

/**
 * Componente: DatabaseConnector (DCla-04: JdbcConnectionPool)
 * Gerencia transações atômicas (BEGIN, COMMIT, ROLLBACK) e persistência em disco.
 */
class JdbcConnectionPool {
  constructor() {
    this.maxPoolSize = 20;
    this.timeoutMs = 5000;
    this._snapshot = null;
    this._initStore();
  }

  _initStore() {
    if (!fs.existsSync(RUNTIME_DB_PATH)) {
      const seedData = fs.readFileSync(SEED_PATH, 'utf-8');
      fs.writeFileSync(RUNTIME_DB_PATH, seedData, 'utf-8');
    }
  }

  getConnection() {
    const raw = fs.readFileSync(RUNTIME_DB_PATH, 'utf-8');
    return JSON.parse(raw);
  }

  beginTransaction() {
    this._snapshot = fs.readFileSync(RUNTIME_DB_PATH, 'utf-8');
    return JSON.parse(this._snapshot);
  }

  commit(dbState) {
    fs.writeFileSync(RUNTIME_DB_PATH, JSON.stringify(dbState, null, 2), 'utf-8');
    this._snapshot = null;
    return true;
  }

  rollback() {
    if (this._snapshot) {
      fs.writeFileSync(RUNTIME_DB_PATH, this._snapshot, 'utf-8');
      this._snapshot = null;
    }
    return true;
  }

  resetToSeed() {
    const seedData = fs.readFileSync(SEED_PATH, 'utf-8');
    fs.writeFileSync(RUNTIME_DB_PATH, seedData, 'utf-8');
    return JSON.parse(seedData);
  }
}

/**
 * Componente: Query_Builder (DCla-04: SqlQueryBuilder)
 * Constrói instruções SQL parametrizadas (Prepared Statements) para rastreabilidade técnica.
 */
class SqlQueryBuilder {
  static buildPreparedSelect(tabela, filtros = {}) {
    const keys = Object.keys(filtros);
    const whereClause = keys.length
      ? ' WHERE ' + keys.map((k, idx) => `${k} = $${idx + 1}`).join(' AND ')
      : '';
    return {
      sql: `SELECT * FROM ${tabela}${whereClause};`,
      params: Object.values(filtros)
    };
  }

  static buildPreparedInsert(tabela, colunas = []) {
    const placeholders = colunas.map((_, idx) => `$${idx + 1}`).join(', ');
    return `INSERT INTO ${tabela} (${colunas.join(', ')}) VALUES (${placeholders}) RETURNING *;`;
  }

  static buildPreparedUpdate(tabela, colunas = [], pkCol = 'id') {
    const sets = colunas.map((col, idx) => `${col} = $${idx + 1}`).join(', ');
    return `UPDATE ${tabela} SET ${sets} WHERE ${pkCol} = $${colunas.length + 1} RETURNING *;`;
  }
}

/**
 * DAO: UsuarioDAO (DCla-04)
 */
class UsuarioDAO {
  constructor(pool) {
    this.pool = pool;
  }

  findAll() {
    const db = this.pool.getConnection();
    return db.usuarios;
  }

  findById(idUsuario) {
    const db = this.pool.getConnection();
    return db.usuarios.find((u) => u.idUsuario === Number(idUsuario)) || null;
  }

  findByEmail(email) {
    const db = this.pool.getConnection();
    return db.usuarios.find((u) => u.email.toLowerCase() === String(email).toLowerCase()) || null;
  }
}

/**
 * DAO: QuestionarioDAO (DCla-04)
 */
class QuestionarioDAO {
  constructor(pool) {
    this.pool = pool;
  }

  findAll() {
    const db = this.pool.getConnection();
    return db.questionarios;
  }

  findById(idQuestionario) {
    const db = this.pool.getConnection();
    return db.questionarios.find((q) => q.idQuestionario === Number(idQuestionario)) || null;
  }

  findAllCompetencias() {
    const db = this.pool.getConnection();
    return db.competencias;
  }
}

/**
 * DAO: CicloDAO (DCla-04)
 */
class CicloDAO {
  constructor(pool) {
    this.pool = pool;
  }

  findAll() {
    const db = this.pool.getConnection();
    return db.ciclos;
  }

  findById(idCiclo) {
    const db = this.pool.getConnection();
    return db.ciclos.find((c) => c.idCiclo === Number(idCiclo)) || null;
  }

  insert(novoCiclo) {
    const db = this.pool.beginTransaction();
    try {
      const nextId = db.ciclos.reduce((max, c) => Math.max(max, c.idCiclo), 0) + 1;
      const registro = {
        idCiclo: nextId,
        idQuestionario: Number(novoCiclo.idQuestionario || 1),
        nomeCiclo: novoCiclo.nomeCiclo,
        dataInicio: novoCiclo.dataInicio,
        dataFim: novoCiclo.dataFim,
        statusCiclo: novoCiclo.statusCiclo || 'ABERTO',
        notaConsolidada: null,
        etapas: novoCiclo.etapas || [
          { ordem: 1, nome: 'Autoavaliação e Seleção de Pares', status: 'EM_ANDAMENTO', prazo: novoCiclo.dataInicio },
          { ordem: 2, nome: 'Avaliação 360º entre Pares (k ≥ 3)', status: 'PENDENTE', prazo: novoCiclo.dataFim },
          { ordem: 3, nome: 'Calibração e Consolidação RH (CO-01)', status: 'PENDENTE', prazo: novoCiclo.dataFim },
          { ordem: 4, nome: 'Desdobramento em PDI / Lattice Grow', status: 'PENDENTE', prazo: novoCiclo.dataFim }
        ],
        participantes: novoCiclo.participantes || []
      };
      db.ciclos.unshift(registro);
      this.pool.commit(db);
      return registro;
    } catch (err) {
      this.pool.rollback();
      throw err;
    }
  }

  updateStatus(idCiclo, novoStatus, notaConsolidada = null) {
    const db = this.pool.beginTransaction();
    try {
      const ciclo = db.ciclos.find((c) => c.idCiclo === Number(idCiclo));
      if (!ciclo) return null;
      ciclo.statusCiclo = novoStatus;
      if (notaConsolidada !== null) {
        ciclo.notaConsolidada = Number(notaConsolidada);
      }
      if (novoStatus === 'ENCERRADO') {
        ciclo.etapas.forEach((etapa) => {
          etapa.status = 'CONCLUIDA';
        });
      }
      this.pool.commit(db);
      return ciclo;
    } catch (err) {
      this.pool.rollback();
      throw err;
    }
  }
}

/**
 * DAO: AvaliacaoParDAO (DCla-04)
 */
class AvaliacaoParDAO {
  constructor(pool) {
    this.pool = pool;
  }

  findByCiclo(idCiclo) {
    const db = this.pool.getConnection();
    return db.avaliacoesPares.filter((a) => a.idCiclo === Number(idCiclo));
  }

  findByAvaliadorECiclo(idAvaliador, idCiclo) {
    const db = this.pool.getConnection();
    return db.avaliacoesPares.filter(
      (a) => a.idAvaliador === Number(idAvaliador) && a.idCiclo === Number(idCiclo)
    );
  }

  findById(idAvaliacaoPar) {
    const db = this.pool.getConnection();
    return db.avaliacoesPares.find((a) => a.idAvaliacaoPar === Number(idAvaliacaoPar)) || null;
  }

  findConcluidasByAvaliadoECiclo(idAvaliado, idCiclo) {
    const db = this.pool.getConnection();
    return db.avaliacoesPares.filter(
      (a) =>
        a.idAvaliado === Number(idAvaliado) &&
        a.idCiclo === Number(idCiclo) &&
        a.statusPar === 'CONCLUIDA'
    );
  }

  countConcluidasByAvaliado(idAvaliado, idCiclo) {
    return this.findConcluidasByAvaliadoECiclo(idAvaliado, idCiclo).length;
  }

  saveSubmissao({ idCiclo, idAvaliador, idAvaliado, notas, mediaCalculada, comentarioAnonimo, hashSubmissao }) {
    const db = this.pool.beginTransaction();
    try {
      let registro = db.avaliacoesPares.find(
        (a) =>
          a.idCiclo === Number(idCiclo) &&
          a.idAvaliador === Number(idAvaliador) &&
          a.idAvaliado === Number(idAvaliado)
      );

      const timestamp = new Date().toISOString();

      if (registro) {
        registro.statusPar = 'CONCLUIDA';
        registro.notas = notas;
        registro.mediaCalculada = Number(mediaCalculada);
        registro.comentarioAnonimo = comentarioAnonimo;
        registro.hashSubmissao = hashSubmissao;
        registro.dataSubmissao = timestamp;
      } else {
        const nextId = db.avaliacoesPares.reduce((max, a) => Math.max(max, a.idAvaliacaoPar), 100) + 1;
        registro = {
          idAvaliacaoPar: nextId,
          idCiclo: Number(idCiclo),
          idAvaliador: Number(idAvaliador),
          idAvaliado: Number(idAvaliado),
          statusPar: 'CONCLUIDA',
          notas,
          mediaCalculada: Number(mediaCalculada),
          comentarioAnonimo,
          hashSubmissao,
          dataSubmissao: timestamp
        };
        db.avaliacoesPares.push(registro);
      }

      // Atualiza progresso do participante avaliador no ciclo
      const ciclo = db.ciclos.find((c) => c.idCiclo === Number(idCiclo));
      if (ciclo) {
        const part = ciclo.participantes.find((p) => p.idUsuario === Number(idAvaliador));
        if (part) {
          part.statusParticipante = 'CONCLUIDO';
          part.progressoEtapas = 100;
        }
      }

      this.pool.commit(db);
      return registro;
    } catch (err) {
      this.pool.rollback();
      throw err;
    }
  }
}

/**
 * DAO: PDIDAO (DCla-04)
 */
class PDIDAO {
  constructor(pool) {
    this.pool = pool;
  }

  findByColaborador(idColaborador) {
    const db = this.pool.getConnection();
    return db.planosPDI.find((p) => p.idColaborador === Number(idColaborador)) || db.planosPDI[0];
  }

  findAllPlanos() {
    const db = this.pool.getConnection();
    return db.planosPDI;
  }

  findAcaoById(idAcao) {
    const db = this.pool.getConnection();
    for (const plano of db.planosPDI) {
      const acao = plano.acoes.find((a) => a.idAcao === Number(idAcao));
      if (acao) return { plano, acao };
    }
    return null;
  }

  insertAcao(idColaborador, novaAcao) {
    const db = this.pool.beginTransaction();
    try {
      let plano = db.planosPDI.find((p) => p.idColaborador === Number(idColaborador)) || db.planosPDI[0];
      let maxId = 0;
      db.planosPDI.forEach((p) => p.acoes.forEach((a) => { if (a.idAcao > maxId) maxId = a.idAcao; }));

      const comp = db.competencias.find((c) => c.idCompetencia === Number(novaAcao.idCompetencia)) || db.competencias[0];

      const registroAcao = {
        idAcao: maxId + 1,
        idPdi: plano.idPdi,
        idCompetencia: comp.idCompetencia,
        competenciaNome: comp.nome,
        objetivo: novaAcao.objetivo,
        descricaoAcao: novaAcao.descricaoAcao,
        responsavelApoio: novaAcao.responsavelApoio,
        prazo: novaAcao.prazo,
        statusAcao: Number(novaAcao.percentualProgresso) === 100 ? 'CONCLUIDO' : (Number(novaAcao.percentualProgresso) > 0 ? 'EM_ANDAMENTO' : 'NAO_INICIADO'),
        percentualProgresso: Number(novaAcao.percentualProgresso || 0)
      };

      plano.acoes.push(registroAcao);
      this._recalcularProgressoPlano(plano);
      this.pool.commit(db);
      return { plano, acao: registroAcao };
    } catch (err) {
      this.pool.rollback();
      throw err;
    }
  }

  updateAcaoProgress(idAcao, statusAcao, percentualProgresso) {
    const db = this.pool.beginTransaction();
    try {
      for (const plano of db.planosPDI) {
        const acao = plano.acoes.find((a) => a.idAcao === Number(idAcao));
        if (acao) {
          acao.statusAcao = statusAcao;
          acao.percentualProgresso = Number(percentualProgresso);
          this._recalcularProgressoPlano(plano);
          this.pool.commit(db);
          return { plano, acao };
        }
      }
      this.pool.rollback();
      return null;
    } catch (err) {
      this.pool.rollback();
      throw err;
    }
  }

  _recalcularProgressoPlano(plano) {
    if (!plano.acoes || plano.acoes.length === 0) {
      plano.progressoGeral = 0;
      return;
    }
    const soma = plano.acoes.reduce((acc, a) => acc + Number(a.percentualProgresso || 0), 0);
    plano.progressoGeral = Math.round(soma / plano.acoes.length);
  }
}

/**
 * DAO: AuditoriaDAO (DCla-04)
 * Append-only log (RF-019 / RNF-SEG-04) — sem métodos de UPDATE ou DELETE.
 */
class AuditoriaDAO {
  constructor(pool) {
    this.pool = pool;
  }

  findAll() {
    const db = this.pool.getConnection();
    return [...db.logsAuditoria].sort((a, b) => b.idLog - a.idLog);
  }

  appendImmutableLog({ hashAtorSha256, operacao, entidadeAlvo, resumoPayload }) {
    const db = this.pool.beginTransaction();
    try {
      const nextId = db.logsAuditoria.reduce((max, l) => Math.max(max, l.idLog), 0) + 1;
      const entry = {
        idLog: nextId,
        timestampUtc: new Date().toISOString(),
        hashAtorSha256,
        operacao,
        entidadeAlvo,
        resumoPayload
      };
      db.logsAuditoria.push(entry);
      this.pool.commit(db);
      return entry;
    } catch (err) {
      this.pool.rollback();
      throw err;
    }
  }
}

module.exports = {
  JdbcConnectionPool,
  SqlQueryBuilder,
  UsuarioDAO,
  QuestionarioDAO,
  CicloDAO,
  AvaliacaoParDAO,
  PDIDAO,
  AuditoriaDAO
};
