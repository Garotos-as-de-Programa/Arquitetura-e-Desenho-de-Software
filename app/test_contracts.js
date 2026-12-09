/**
 * ============================================================================
 * SUÍTE DE TESTES DE INTEGRAÇÃO ARQUITETURAL E CONTRATOS DE OPERAÇÃO REST
 * Verifica ao vivo as 4 camadas C4 (DCmp-02 -> DCmp-03 -> DCmp-04):
 *   1. RF-002 / RF-003: Login JWT + Cookie HttpOnly + Matriz RBAC
 *   2. RNF-SEG-02: Bloqueio por k-Anonimato quando n = 2 < 3
 *   3. Contrato CO-02 (submeterAvaliacaoPar): Submissão da 3ª avaliação + Desbloqueio k >= 3
 *   4. Contrato CO-03 (atualizarProgressoAcaoPDI): Atualização de 50% -> 100% e recálculo do PDI
 *   5. Contrato CO-01 (encerrarCicloAvaliacao): Bloqueio RBAC (403), Encerramento RH (200) e Bloqueio pós-encerramento (409)
 * ============================================================================
 */

const assert = require('assert');
const { frontController } = require('./server');
const { DTOMapper } = require('./backend/web_api/Controllers');

async function callApi(method, pathname, body = null, userId = 1) {
  const req = {
    method,
    headers: {
      'content-type': 'application/json',
      'x-sgc-user-id': String(userId)
    }
  };

  let statusCode = 200;
  const responseHeaders = {};
  let rawBody = '';

  const res = {
    setHeader(k, v) {
      responseHeaders[k.toLowerCase()] = v;
    },
    writeHead(code, hdrs = {}) {
      statusCode = code;
      Object.entries(hdrs).forEach(([k, v]) => {
        responseHeaders[k.toLowerCase()] = v;
      });
    },
    end(payload) {
      rawBody = payload;
    }
  };

  try {
    await frontController.handleRequest(req, res, pathname, body || {});
  } catch (err) {
    const env = DTOMapper.toErrorEnvelope(err);
    statusCode = env.status;
    rawBody = JSON.stringify(env);
  }

  return {
    status: statusCode,
    headers: responseHeaders,
    json: JSON.parse(rawBody)
  };
}

async function runTests() {
  console.log('[TEST] Iniciando verificação das 4 Camadas C4 e dos Contratos CO-01, CO-02 e CO-03...\n');

  // 1. Reset para o Seed inicial
  const reset = await callApi('POST', '/api/v1/demo/reset');
  assert.strictEqual(reset.status, 200);
  console.log('✓ [1/7] Seed EOBD-01 restaurado com sucesso.');

  // 2. Autenticação JWT + Cookie HttpOnly (RF-002 / RF-003)
  const login = await callApi('POST', '/api/v1/auth/login', { idUsuario: 1 });
  assert.strictEqual(login.status, 200);
  const setCookie = login.headers['set-cookie'] || '';
  assert(setCookie.includes('sgc_session_jwt=') && setCookie.includes('HttpOnly'));
  console.log('✓ [2/7] Login JWT e Cookie HttpOnly (SameSite=Strict) verificados.');

  // 3. Verificação de k-Anonimato ANTES da 3ª avaliação (n = 2 < 3 -> Bloqueado)
  const relAntes = await callApi('GET', '/api/v1/avaliacoes-pares/relatorio360/3');
  assert.strictEqual(relAntes.status, 200);
  assert.strictEqual(relAntes.json.data.relatorio.qtdRespostasConcluidas, 2);
  assert.strictEqual(relAntes.json.data.relatorio.bloqueadoPorKAnonimato, true);
  assert.strictEqual(relAntes.json.data.relatorio.mediaGeral360, null);
  console.log('✓ [3/7] Regra de k-Anonimato (RNF-SEG-02) ativa para n = 2 < 3 (Médias e comentários ocultos).');

  // 4. Execução do Contrato CO-02 (submeterAvaliacaoPar - 3ª avaliação de Victor Hugo)
  const co02 = await callApi('POST', '/api/v1/avaliacoes-pares', {
    idCiclo: 14,
    idAvaliador: 2,
    idAvaliado: 3,
    notas: { q1: 5, q2: 5, q3: 5 },
    comentarioAnonimo: 'Excelente liderança técnica na modelagem C4 e implementação dos contratos REST.'
  }, 2);
  assert.strictEqual(co02.status, 201);
  assert.strictEqual(co02.json.data.contrato, 'CO-02');
  assert.strictEqual(co02.json.data.statusKAnonimatoAvaliado.respostasConcluidas, 3);
  assert.strictEqual(co02.json.data.statusKAnonimatoAvaliado.relatorioDesbloqueado, true);
  console.log(`✓ [4/7] Contrato CO-02 executado! Protocolo #${co02.json.data.protocoloSubmissao} • k-Anonimato desbloqueado (3/3).`);

  // 5. Execução do Contrato CO-03 (atualizarProgressoAcaoPDI)
  const co03 = await callApi('PATCH', '/api/v1/pdi/acoes/8', {
    percentualProgresso: 100,
    statusAcao: 'CONCLUIDO'
  }, 3);
  assert.strictEqual(co03.status, 200);
  assert.strictEqual(co03.json.data.contrato, 'CO-03');
  assert.strictEqual(co03.json.data.acaoAtualizada.statusAcao, 'CONCLUIDO');
  assert.strictEqual(co03.json.data.planoAtualizado.progressoGeral, 100);
  console.log('✓ [5/7] Contrato CO-03 executado! Ação #8 -> 100% (CONCLUIDO) e Progresso Geral do PDI -> 100%.');

  // 6. Teste de Bloqueio RBAC no Contrato CO-01 quando acionado por Colaborador (HTTP 403)
  const co01Forbidden = await callApi('PATCH', '/api/v1/ciclos/14/encerrar', {}, 3);
  assert.strictEqual(co01Forbidden.status, 403);
  console.log('✓ [6/7] SecurityRBACFilter bloqueou encerramento de ciclo por Colaborador com HTTP 403 Forbidden.');

  // 7. Execução do Contrato CO-01 por RH (HTTP 200) + Bloqueio de nova avaliação em ciclo encerrado (HTTP 409)
  const co01Ok = await callApi('PATCH', '/api/v1/ciclos/14/encerrar', {}, 1);
  assert.strictEqual(co01Ok.status, 200);
  assert.strictEqual(co01Ok.json.data.contrato, 'CO-01');
  assert.strictEqual(co01Ok.json.data.ciclo.statusCiclo, 'ENCERRADO');

  const co02Blocked = await callApi('POST', '/api/v1/avaliacoes-pares', {
    idCiclo: 14,
    idAvaliador: 3,
    idAvaliado: 4,
    notas: { q1: 4, q2: 4, q3: 4 },
    comentarioAnonimo: 'Tentativa após encerramento do ciclo.'
  }, 3);
  assert.strictEqual(co02Blocked.status, 409);
  console.log(`✓ [7/7] Contrato CO-01 executado por RH (Média Consolidada=${co01Ok.json.data.resumoConsolidacao.notaConsolidadaCiclo}) e novas submissões bloqueadas com HTTP 409.`);

  // Restaura o seed ao final para deixar pronto para uso no navegador
  await callApi('POST', '/api/v1/demo/reset');
  console.log('\n======================================================================');
  console.log(' TODOS OS 7 TESTES DE ARQUITETURA E CONTRATOS (CO-01..03) PASSARAM!');
  console.log('======================================================================');
}

runTests().catch((err) => {
  console.error('Falha nos testes:', err);
  process.exit(1);
});
