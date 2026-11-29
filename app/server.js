/**
 * ============================================================================
 * SERVIDOR DE APLICAÇÃO E WEB SERVER (INó-02: Servidor de Aplicação SGC)
 * Sistema de Gestão de Competências (SGC) — Inspirado no Sistema Análogo Lattice
 * Execução sem dependências externas:
 *   node app/server.js
 * Acesse no navegador:
 *   http://localhost:3000
 * ============================================================================
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const {
  JdbcConnectionPool,
  UsuarioDAO,
  QuestionarioDAO,
  CicloDAO,
  AvaliacaoParDAO,
  PDIDAO,
  AuditoriaDAO
} = require('./backend/persistence/DAOs');

const {
  AuthService,
  CicloService,
  Avaliacao360Service,
  PDIService
} = require('./backend/business_logic/Domain');

const {
  DTOMapper,
  FrontControllerREST
} = require('./backend/web_api/Controllers');

// 1. Instanciação da Camada 4 — Persistência (DCmp-04)
const pool = new JdbcConnectionPool();
const usuarioDAO = new UsuarioDAO(pool);
const questionarioDAO = new QuestionarioDAO(pool);
const cicloDAO = new CicloDAO(pool);
const avaliacaoParDAO = new AvaliacaoParDAO(pool);
const pdiDAO = new PDIDAO(pool);
const auditoriaDAO = new AuditoriaDAO(pool);

// 2. Instanciação da Camada 3 — Lógica de Negócios e Domínio (DCmp-03)
const authService = new AuthService(usuarioDAO, auditoriaDAO);
const cicloService = new CicloService(cicloDAO, avaliacaoParDAO, usuarioDAO, auditoriaDAO);
const avaliacao360Service = new Avaliacao360Service(
  avaliacaoParDAO,
  cicloDAO,
  questionarioDAO,
  usuarioDAO,
  auditoriaDAO
);
const pdiService = new PDIService(pdiDAO, questionarioDAO, auditoriaDAO);

// 3. Instanciação da Camada 2 — Fronteira Web e API REST (DCmp-02)
const frontController = new FrontControllerREST({
  pool,
  usuarioDAO,
  questionarioDAO,
  auditoriaDAO,
  authService,
  cicloService,
  avaliacao360Service,
  pdiService
});

const FRONTEND_DIR = path.join(__dirname, 'frontend');
const PORT = process.env.PORT || 3000;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png'
};

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 1e6) req.destroy();
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch (e) {
        reject({ status: 400, code: 'INVALID_JSON', message: 'Payload JSON malformado.' });
      }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;

  // Roteamento da API REST (/api/v1/*)
  if (pathname.startsWith('/api/v1/')) {
    try {
      const body = ['POST', 'PATCH', 'PUT'].includes(req.method.toUpperCase())
        ? await readJsonBody(req)
        : {};
      await frontController.handleRequest(req, res, pathname, body);
    } catch (err) {
      const envelope = DTOMapper.toErrorEnvelope(err);
      res.writeHead(envelope.status, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(envelope, null, 2));
    }
    return;
  }

  // Servidor de Arquivos Estáticos da Camada 1 — Front-end SPA (DCmp-01)
  let filePath = pathname === '/'
    ? path.join(FRONTEND_DIR, 'index.html')
    : path.join(FRONTEND_DIR, pathname);

  if (!filePath.startsWith(FRONTEND_DIR)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(FRONTEND_DIR, 'index.html');
  }

  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';

  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(500);
      res.end('Erro ao carregar arquivo do Front-end.');
      return;
    }
    res.writeHead(200, { 'Content-Type': contentType });
    res.end(content);
  });
});

if (require.main === module) {
  server.listen(PORT, () => {
    console.log('======================================================================');
    console.log(' SGC (Lattice People Platform MVP) — Servidor Web & Aplicação Ativo!');
    console.log(` URL no Navegador: http://localhost:${PORT}`);
    console.log(' Arquitetura em 4 Camadas C4:');
    console.log('   [DCmp-01] Client_Frontend        (app/frontend/)');
    console.log('   [DCmp-02] Web_API_Boundary       (app/backend/web_api/Controllers.js)');
    console.log('   [DCmp-03] Business_Logic_Domain  (app/backend/business_logic/Domain.js)');
    console.log('   [DCmp-04] Persistence_Data_Access(app/backend/persistence/DAOs.js)');
    console.log('======================================================================');
  });
}

module.exports = { server, frontController };
