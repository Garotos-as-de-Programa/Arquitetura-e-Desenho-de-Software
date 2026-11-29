-- ============================================================================
-- ESQUEMA DO OBJETO BANCO DE DADOS (EOBD-01)
-- Sistema de Gestão de Competências (SGC - Inspirado no Sistema Análogo Lattice)
-- ============================================================================

CREATE TABLE USUARIO (
    id_usuario          SERIAL PRIMARY KEY,
    nome                VARCHAR(120) NOT NULL,
    email               VARCHAR(150) NOT NULL UNIQUE,
    cargo               VARCHAR(100) NOT NULL,
    area                VARCHAR(80)  NOT NULL,
    papel_rbac          VARCHAR(20)  NOT NULL CHECK (papel_rbac IN ('RH', 'GESTOR', 'COLABORADOR')),
    hash_senha_bcrypt   VARCHAR(255) NOT NULL,
    ativo               BOOLEAN      NOT NULL DEFAULT TRUE
);

CREATE TABLE COMPETENCIA (
    id_competencia      SERIAL PRIMARY KEY,
    nome                VARCHAR(100) NOT NULL,
    categoria           VARCHAR(50)  NOT NULL CHECK (categoria IN ('TECNICA', 'COMPORTAMENTAL', 'LIDERANCA')),
    descricao           TEXT         NOT NULL
);

CREATE TABLE QUESTIONARIO (
    id_questionario     SERIAL PRIMARY KEY,
    titulo              VARCHAR(150) NOT NULL,
    tipo_escala         VARCHAR(40)  NOT NULL DEFAULT 'LIKERT_1_A_5',
    perguntas_json      TEXT         NOT NULL,
    ativo               BOOLEAN      NOT NULL DEFAULT TRUE
);

CREATE TABLE CICLO_AVALIACAO (
    id_ciclo            SERIAL PRIMARY KEY,
    id_questionario     INTEGER      NOT NULL REFERENCES QUESTIONARIO(id_questionario),
    nome_ciclo          VARCHAR(120) NOT NULL,
    data_inicio         DATE         NOT NULL,
    data_fim            DATE         NOT NULL,
    status_ciclo        VARCHAR(20)  NOT NULL CHECK (status_ciclo IN ('RASCUNHO', 'ABERTO', 'ENCERRADO')),
    nota_consolidada    NUMERIC(4,2),
    CHECK (data_fim >= data_inicio)
);

CREATE TABLE AVALIACAO_PAR (
    id_avaliacao_par    SERIAL PRIMARY KEY,
    id_ciclo            INTEGER      NOT NULL REFERENCES CICLO_AVALIACAO(id_ciclo),
    id_avaliador        INTEGER      NOT NULL REFERENCES USUARIO(id_usuario),
    id_avaliado         INTEGER      NOT NULL REFERENCES USUARIO(id_usuario),
    status_par          VARCHAR(20)  NOT NULL CHECK (status_par IN ('PENDENTE', 'CONCLUIDA')),
    notas_json          TEXT,
    media_calculada     NUMERIC(4,2) CHECK (media_calculada IS NULL OR (media_calculada >= 1.00 AND media_calculada <= 5.00)),
    comentario_anonimo  TEXT,
    hash_submissao      VARCHAR(64),
    data_submissao      TIMESTAMP,
    UNIQUE (id_ciclo, id_avaliador, id_avaliado),
    CHECK (id_avaliador <> id_avaliado)
);

CREATE TABLE PLANO_PDI (
    id_pdi              SERIAL PRIMARY KEY,
    id_colaborador      INTEGER      NOT NULL REFERENCES USUARIO(id_usuario),
    id_ciclo_origem     INTEGER      NOT NULL REFERENCES CICLO_AVALIACAO(id_ciclo),
    titulo_plano        VARCHAR(150) NOT NULL,
    progresso_geral     INTEGER      NOT NULL DEFAULT 0 CHECK (progresso_geral >= 0 AND progresso_geral <= 100)
);

CREATE TABLE ACAO_PDI (
    id_acao             SERIAL PRIMARY KEY,
    id_pdi              INTEGER      NOT NULL REFERENCES PLANO_PDI(id_pdi),
    id_competencia      INTEGER      NOT NULL REFERENCES COMPETENCIA(id_competencia),
    objetivo            VARCHAR(180) NOT NULL,
    descricao_acao      TEXT         NOT NULL,
    responsavel_apoio   VARCHAR(120) NOT NULL,
    prazo               DATE         NOT NULL,
    status_acao         VARCHAR(20)  NOT NULL CHECK (status_acao IN ('NAO_INICIADO', 'EM_ANDAMENTO', 'CONCLUIDO', 'ATRASADO')),
    percentual_progresso INTEGER     NOT NULL DEFAULT 0 CHECK (percentual_progresso >= 0 AND percentual_progresso <= 100)
);

CREATE TABLE LOG_AUDITORIA (
    id_log              SERIAL PRIMARY KEY,
    timestamp_utc       TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    hash_ator_sha256    VARCHAR(64)  NOT NULL,
    operacao            VARCHAR(80)  NOT NULL,
    entidade_alvo       VARCHAR(80)  NOT NULL,
    resumo_payload      TEXT         NOT NULL
);
