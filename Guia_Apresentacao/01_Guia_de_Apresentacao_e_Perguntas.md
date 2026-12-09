# Guia de Apresentação e Defesa — Arquitetura e Desenho Detalhado (SGC / Lattice)

Este guia foi estruturado diretamente a partir dos **Critérios de Avaliação (Seções 7 a 11 e Apêndices 2 e 3)** do edital `Enunciado_Parte_III_Arquitetura_final.pdf` e da **Tabela 7.1 (Autoria e Revisão Cruzada)** da equipe.

> **Onde estão os maiores pesos na nota da Professora Adriana:**
> - **Peso 3 (maior impacto):** (1) **Completude** estrutural/comportamental, (2) **Consistência** (regras `a`–`s` do Apêndice 2), (3) **Corretude** sintática/semântica (Apêndice 3) e (8) **Contribuição Individual** (todos precisam saber explicar o processo e os artefatos que criaram/revisaram).
> - **Critério "Apresentação" (Seção 9):** *"Cada membro do grupo deve ser capaz de explicar o processo de criação e desenvolvimento do trabalho."*
> - **Mapa exato de páginas e figuras dos PDFs:** consulte [02_Explicacao_Arquitetural_e_Mapa_de_Paginas_PDF.md](./02_Explicacao_Arquitetural_e_Mapa_de_Paginas_PDF.md).

---

## 1. Checklist 5 Minutos Antes de Apresentar

Deixe **4 abas/janelas prontas** no computador da apresentação para alternar sem perder tempo:

1. **PDF Geral Completo (112 págs.) ou PDF da Parte III (33 págs.) abertos em zoom 100%:**
   - PDF Geral: [`Parte_Final/Entrega_Completa_Impressao_Lattice.pdf`](../Parte_Final/Entrega_Completa_Impressao_Lattice.pdf) *(Parte III começa na **Pág. 80**)*
   - PDF só da Parte III: [`Parte_Final/Parte3_Arquitetura_e_Desenho_Detalhado_Lattice.pdf`](../Parte_Final/Parte3_Arquitetura_e_Desenho_Detalhado_Lattice.pdf) *(**Págs. 1 a 33**)*
2. **Protótipo Web Funcional rodando:** dê duplo clique em [`Iniciar_SGC_Lattice.bat`](../Iniciar_SGC_Lattice.bat) e confirme que `http://localhost:3000` carregou na `TELA-01`.
3. **GitHub do repositório aberto:** mostrando as pastas organizadas (`Marco_1` a `Marco_4`, `Parte_Final`, `Guia_Apresentacao`, `app`), commits/PRs, Kanban e a professora (`Adriana.silveira.souza@gmail.com`) na equipe.
4. **Este guia + o Mapa de Páginas** abertos no celular ou segundo monitor para ir direto à página certa de qualquer diagrama que a professora pedir.

---

## 2. Roteiro de Apresentação Dividido pelos 5 Integrantes (15 a 20 min)

A ordem segue o fluxo **de cima para baixo (Top-Down)** do Modelo C4 adaptado, respeitando a autoria real de cada integrante na **Tabela 7.1 (PDF Geral: págs. 108–109 | PDF Parte III: págs. 29–30)**:

### Bloco 1 — Kaique Caio de Sousa (Abertura, Estrutura C4, Pacotes e Classes) — *~3 min*
- **Páginas para abrir no PDF:**
  - Capa e Seção 1 (`SEC-01`): **PDF Geral p. 80–81** *(Parte III p. 1–2)*
  - `DCdu-01` (Figura 5.2): **PDF Geral p. 91** *(Parte III p. 12)*
  - `DPac-01` (Figura 5.5): **PDF Geral p. 93** *(Parte III p. 14)*
  - `DCla-01..04` (Figuras 5.12 e 5.13): **PDF Geral p. 102** *(Parte III p. 23)*
- **Fala-chave (sem ler o texto):**
  - Apresentar o problema e o domínio: **Sistema de Gestão de Competências e Feedback** (análogo *Lattice People Platform*), evoluído dos Marcos 1–4 (`RF-001..051`, `RNF-001..016`) para uma arquitetura Web em **4 níveis do Modelo C4 adaptado**.
  - Mostrar o núcleo funcional em **`DCdu-01`**: 3 atores (`RH/DHO`, `Gestor`, `Colaborador`) + autenticação RBAC transversal + 5 casos de uso essenciais (`UC03`, `UC04`, `UC07`, `UC14`, `UC15`).
  - Explicar o **`DPac-01`** (separação estrita entre `Frontend [UI / BOUNDARY]` e `Backend [Web_API / Business_Logic / Persistence]` com o subpacote `Database_Schema [ECBD-01]`) e mostrar como os 12 componentes viram classes tipadas com métodos e restrições de integridade em **`DCla-01..04`**.

### Bloco 2 — Clara Morais Jorge Ribeiro (Stakeholders, IHC, Navegação e Sequência de Componentes) — *~3 min*
- **Páginas para abrir no PDF:**
  - Seção 2 (`SEC-02`, Tabelas 2.1 e 2.2): **PDF Geral p. 82–83** *(Parte III p. 3–4)*
  - `PIhc-01..05` (`TELA-01..12`, Figura 5.6) e `DTE-01` (Figura 5.7): **PDF Geral p. 95** *(Parte III p. 16)*
  - `DSeq-Cmp-01..05` (Figuras 5.10 e 5.11): **PDF Geral p. 99** *(Parte III p. 20)*
- **Fala-chave:**
  - Mostrar que mapeamos **8 grupos de stakeholders** (`STK-01..08`) conforme a ISO/IEC/IEEE 12207 (incluindo DPO/Auditoria, Operadores TI, Diretoria, Fornecedores e Desenvolvedores) ligados a 12 preocupações (`CON-01..12`).
  - Explicar a rastreabilidade de IHC (regras `q`, `r`, `s` do Apêndice 2): cada caso de uso possui telas (`TELA-01..12`), todas viram estados em **`DTE-01`**, e os botões viram eventos de transição (`evEncerrarCiclo`, `evConfirmarEnvio`, `evAtualizarProgresso`).
  - Explicar nos **`DSeq-Cmp-01..05`** como a requisição atravessa os componentes das 4 camadas até o banco (`ECBD-01`).

### Bloco 3 — Ighor Gonçalves Lima (Ambiente Operacional Web, Componentes, CO-03 e Governança) — *~3 min*
- **Páginas para abrir no PDF:**
  - Seção 4 (`SEC-04`, Figuras 4.1 e 4.2, Tabelas 4.1 e 4.2): **PDF Geral p. 86–89** *(Parte III p. 7–10)*
  - `DCmp-01..04` (Figura 5.8): **PDF Geral p. 96** *(Parte III p. 17)*
  - `CO-03` e Tabela 5.4: **PDF Geral p. 106–107** *(Parte III p. 27–28)*
  - Seções 6–8 e Apêndices I–III: **PDF Geral p. 108–112** *(Parte III p. 29–33)*
- **Fala-chave:**
  - Explicar o **ciclo completo da requisição Web (8 etapas na Figura 4.2)**: Browser $\rightarrow$ DNS $\rightarrow$ TCP/TLS 1.3 no Servidor Web (Nginx) $\rightarrow$ Proxy Reverso (`/api/v1/*`) $\rightarrow$ Servidor de Aplicação (JWT/RBAC, regras, DAO) $\rightarrow$ PostgreSQL via JDBC $\rightarrow$ resposta JSON $\rightarrow$ DOM.
  - Explicar os **12 componentes** em **`DCmp-01..04`** e sua dependência explícita com o `ECBD-01`.
  - Destacar o fechamento formal: **Tabela 7.1 (5 autorias × 5 revisões equilibradas)**, **Seção 8 + Apêndice I (citação formal de IA)** e **Apêndice II (prova das 19 regras `a`–`s` de consistência)**.

### Bloco 4 — Victor Hugo Alves de Jesus (Implantação, Processos de Negócio e Sequência de Código) — *~3 min*
- **Páginas para abrir no PDF:**
  - `DImp-01` (Figura 5.1): **PDF Geral p. 90** *(Parte III p. 11)*
  - `DPN-01..05` (Figuras 5.3 e 5.4): **PDF Geral p. 92** *(Parte III p. 13)*
  - `ECU-05` (`UC15`, Tabela 5.1): **PDF Geral p. 93–94** *(Parte III p. 14–15)*
  - `DSeq-Cod-01..03` (Figura 5.14): **PDF Geral p. 103** *(Parte III p. 24)*
- **Fala-chave:**
  - Explicar o **`DImp-01`**: 3 nós físicos (`Cliente Browser`, `Servidor Web/Aplicação` em 3 camadas, `SGBD PostgreSQL 16` onde o `ECBD-01/EOBD-01` é instalado), protocolos (`HTTPS/TLS 1.3` e `JDBC/ODBC`) e os 3 atores no contexto.
  - Mostrar que os 5 casos de uso em `DCdu-01` são detalhados 1:1 pelos diagramas de atividades com raias em **`DPN-01..05`**.
  - Explicar nos **`DSeq-Cod-01..03`** as chamadas internas entre classes (`«int»`) e mensagens a componentes externos (`«ext»`) nas 3 operações críticas (`encerrarCicloAvaliacao`, `submeterAvaliacaoPar`, `atualizarProgressoAcaoPDI`).

### Bloco 5 — Miguel Vitta (RNFs ISO/IEC 25010, Dados ECBD/EOBD e Contratos CO-01/CO-02) — *~3 min*
- **Páginas para abrir no PDF:**
  - Seção 3 (`SEC-03`, Tabelas 3.1 e 3.2): **PDF Geral p. 84–85** *(Parte III p. 5–6)*
  - `ECBD-01`: `DCD-01` (Figura 5.9) e `DDC-01` (Tabela 5.2): **PDF Geral p. 96–98** *(Parte III p. 17–19)*
  - `EOBD-01` (Tabela 5.3): **PDF Geral p. 100–101** *(Parte III p. 21–22)*
  - Contratos `CO-01` e `CO-02`: **PDF Geral p. 104–105** *(Parte III p. 25–26)*
- **Fala-chave:**
  - Mostrar as **9 características da ISO/IEC 25010**, destacando **Safety (NR-1)** (proibição de rankings punitivos) e **k-anonimato ($k \ge 3$)** no `UC07`.
  - Explicar a evolução dos dados do Nível 3 para o Nível 4: **8 classes sem operações (`DCD-01`)** + **Dicionário (`DDC-01`)** ligado às telas $\rightarrow$ **8 tabelas físicas PostgreSQL (`EOBD-01`)** com tipos, tamanhos, PKs, FKs, `CHECK` e índices.
  - Explicar **`CO-01` e `CO-02` (Larman Cap. 11)**: reforçar que contrato **não é diagrama UML**, mas especifica a semântica (pré/pós-condições, exceções HTTP e auditoria SHA-256).

---

## 3. Roteiro de Demonstração Ao Vivo do Protótipo Funcional (2 a 3 min)

Abra `http://localhost:3000` (via [`Iniciar_SGC_Lattice.bat`](../Iniciar_SGC_Lattice.bat)) e faça este roteiro de 4 passos:

1. **Clique em `⚡ Inspetor C4 / Logs`** (canto inferior esquerdo da barra lateral) para exibir ao vivo o endpoint HTTP, o Contrato acionado, o Prepared Statement SQL e a trilha `LogAuditoria`.
2. **`UC07` + Contrato `CO-02` (`TELA-05` $\rightarrow$ `TELA-06` $\rightarrow$ `TELA-07`):** clique em `Avaliações pendentes` $\rightarrow$ `Responder →` $\rightarrow$ escolha as notas `1..5` $\rightarrow$ `Revisar e enviar`. Mostre `HTTP 201` + hash SHA-256 no Inspetor.
3. **`UC15` + Contrato `CO-03` (`TELA-08` $\rightarrow$ `TELA-10`):** clique em `Meu PDI` $\rightarrow$ `Acompanhar →` $\rightarrow$ mude o progresso para `100` $\rightarrow$ `Salvar progresso`. Mostre `PATCH /api/v1/pdi/acoes/8` (`CO-03`).
4. **RBAC (`HTTP 403`) + Contrato `CO-01` (`TELA-04`):** troque o avatar no topo direito de **`RH`** para **`CO`** (Colaborador) e clique em **`Encerrar ciclo`** na `TELA-04` $\rightarrow$ mostre o `SecurityRBACFilter` bloqueando com **`HTTP 403 Forbidden`**. Volte o avatar para **`RH`** e clique em **`Encerrar ciclo`** $\rightarrow$ o **`CO-01`** executa (`HTTP 200`), consolida a média e grava na auditoria SHA-256.

---

## 4. Banco de Perguntas Prováveis da Professora + Respostas Prontas

### Bloco A — Processamento Web e HTTP (Seção 4 — PDF Geral págs. 86–89)

**1. "Qual a diferença entre o papel do Servidor Web e do Servidor de Aplicação?"**
- O **Servidor Web** (ex.: Nginx) é o ponto de entrada na porta `443`: faz a terminação **TLS 1.2/1.3**, entrega arquivos estáticos do Front-end (HTML/CSS/JS) com cache e compressão, aplica *rate limiting* e cabeçalhos de segurança (`HSTS`, `CSP`), e faz **proxy reverso** das rotas `/api/v1/*` para o **Servidor de Aplicação**. O **Servidor de Aplicação** executa o código dinâmico do Backend: valida JWT/RBAC, aplica as regras de negócio (*k-anonimato* $k \ge 3$, bloqueio de ciclo encerrado), coordena transações ACID pelos DAOs com o PostgreSQL e devolve DTOs em JSON.

**2. "O HTTP é *stateless*. Como vocês mantêm a sessão autenticada com segurança?"**
- No login (`POST /api/v1/auth/login`), o servidor valida a senha contra o hash **Argon2id/bcrypt** e devolve um **JWT assinado** no cabeçalho `Set-Cookie` com as diretivas **`HttpOnly; Secure; SameSite=Strict`**. O browser reenvia o cookie automaticamente a cada requisição, e o `SecurityRBACFilter` valida a assinatura e o perfil RBAC sem guardar estado em memória (permitindo escalonamento horizontal). Cookie `HttpOnly` evita roubo por **XSS** (ao contrário do `localStorage`), e `SameSite=Strict` mitiga **CSRF**.

**3. "Quando retornam HTTP `401`, `403`, `409` e `422`?"**
- **`401 Unauthorized`:** não autenticado (login inválido ou JWT expirado/ausente).
- **`403 Forbidden`:** autenticado, mas sem permissão RBAC ou vínculo hierárquico (ex.: Colaborador tentando encerrar ciclo `CO-01`, ou Gestor acessando PDI de outro time).
- **`409 Conflict`:** violação de estado do domínio (ex.: enviar avaliação em ciclo já `ENCERRADO`, ou envio duplicado).
- **`422 Unprocessable Entity`:** violação semântica de regra de negócio (ex.: nota fora de 1..5 ou questionário sem perguntas).

**4. "Descrevam passo a passo o ciclo de uma requisição Web do clique até a tela atualizar."**
- **8 etapas (Figura 4.2, PDF Geral p. 88):** (1) Evento no Browser (`fetch()`); (2) Resolução **DNS** para IP; (3) Handshake **TCP + TLS 1.3** no Servidor Web; (4) Proxy Reverso encaminha HTTP/JSON ao Servidor de Aplicação; (5) `Web_API` (JWT/RBAC) $\rightarrow$ `Business_Logic` (regras) $\rightarrow$ `Persistence` (DAO); (6) **PostgreSQL** executa SQL via **JDBC** sob ACID; (7) Resposta HTTP (Status + Headers + JSON DTO); (8) Browser atualiza o **DOM** na tela.

---

### Bloco B — Consistência (Apêndice 2) e Corretude (Apêndice 3) (PDF Geral págs. 111–112)

**5. "Como provam que os modelos dos Níveis 1 a 4 são consistentes entre si?"**
- Na **Tabela A.1 (Apêndice II, PDF Geral p. 111)** comprovamos todos os 19 itens (`a`–`s`):
  - **Dados (`a`–`f`):** 8 classes de `DCD-01` = 8 entradas de `DDC-01` = 8 tabelas de `EOBD-01`; `DImp-01` mostra instalação no PostgreSQL; `DPac-01` mostra o subpacote `Database_Schema`; `DCmp-03/04` mostram a dependência; `DDC-01` mapeia cada campo para `TELA-01..12`.
  - **Estrutura (`h`–`l`):** 3 atores idênticos em `DImp-01` e `DCdu-01`; exatamente os **12 mesmos componentes** em `DImp-01`, `DPac-01` e `DCmp-01..04`; todas as classes de `DCla-01..04` pertencem a esses componentes.
  - **Comportamento/IHC (`m`–`s`):** 5 UCs de `DCdu-01` = 5 `DPN` = 5 `DSeq-Cmp` = 5 conjuntos `PIhc` (`TELA-01..12`), todos estados e eventos mapeados em `DTE-01`.

**6. "Qual a diferença entre `DCD-01` (Nível 3) e `DCla-01..04` (Nível 4)?"**
- **`DCD-01`** (PDF Geral p. 96) é um **Diagrama de Classes de Dados sem operações** (perspectiva única de **Dados**: entidades persistentes, atributos conceituais e multiplicidades). Já **`DCla-01..04`** (PDF Geral p. 102) são **Diagramas de Classes de Projeto** para todos os 12 componentes, com atributos tipados, visibilidade, operações/métodos e restrições de integridade.

**7. "Por que o Contrato de Operação (Larman Cap. 11) não é UML?"**
- Porque é uma especificação textual declarativa que define a **semântica** da operação (*o que precisa ser verdade antes* — pré-condições — e *o que muda no estado do sistema depois* — pós-condições e exceções HTTP), complementando o `DSeq-Cod`, que mostra *como* os objetos trocam mensagens.

**8. "Como aplicaram o Apêndice 3 (foco, perspectiva única e $7 \pm 2$)?"**
- Todo modelo tem cabeçalho `.meta-tag` com ID único, perspectiva única (Dados, Estrutura, Comportamento ou IHC), foco exclusivo (Análise *ou* Projeto, sem misturar), propósito, público-alvo, acrônimos e referências; os diagramas seguem **$7 \pm 2$ elementos principais** (ex.: 5 UCs, 8 classes de dados, 3 componentes por pacote), leitura esquerda-cima para direita-baixo e legenda explícita.

---

### Bloco C — Segurança, LGPD, ISO/IEC 25010 e Escopo (PDF Geral págs. 84–85)

**9. "Como o sistema garante anonimato no 360º (`UC07`) e ainda permite ao RH cobrar quem está atrasado?"**
- Separamos o controle de status da tarefa (que o RH vê apenas como contagens agregadas por setor na `TELA-04`, sem notas) da consulta de resultados 360º, protegida pelo **k-anonimato ($k \ge 3$)** no `Avaliacao360Service`. Enquanto $n < 3$, médias e comentários ficam bloqueados; com $n \ge 3$, o `DTOMapper` omite `idAvaliador` e embaralha os comentários.

**10. "O `LogAuditoria` não quebra o anonimato do 360º?"**
- Não. A tabela `tb_log_auditoria` (*append-only*, sem `UPDATE`/`DELETE`) grava a operação e um **hash SHA-256 pseudonimizado**, sem jamais gravar no log o conteúdo da nota ou o vínculo nominal do avaliador — atendendo ao art. 37 da LGPD sem expor autoria.

**11. "Por que incluíram *Safety* na ISO/IEC 25010?"**
- Na ISO/IEC 25010, *Safety / Freedom from Risk* inclui riscos jurídicos e psicossociais no uso (NR-1 e Lei nº 9.029/1995). Nossa arquitetura impõe a proibição de rankings punitivos comparativos e veda decisões punitivas puramente automatizadas.

---

### Bloco D — Equipe, IA e Protótipo Funcional

**12. "Como foi a divisão individual? Alguém revisou o próprio artefato?"**
- Na **Tabela 7.1 (PDF Geral págs. 108–109)**, os 25 itens estão divididos com equilíbrio exato: **5 autorias e 5 revisões por integrante**, sem sobreposição entre autor e revisor no mesmo item.

**13. "Vocês usaram IA? Como documentaram?"**
- Sim, como apoio em diagnóstico contra o edital, revisão textual e diagramação SVG. Seguimos a **Seção 8 do edital**: todas as ferramentas estão citadas na **Seção 8.2 (PDF Geral p. 110)** com produtora, URL e data de acesso, e os prompts completos constam no **Apêndice I (PDF Geral p. 110)**.

**14. "Por que o documento tem 5 UCs/12 telas/PostgreSQL e o protótipo `app/` tem 3 UCs/10 telas/JSON?"**
- A Parte III especifica a arquitetura completa dos 5 casos de uso essenciais (1 por integrante) com banco PostgreSQL (`EOBD-01`). O `app/` é um **MVP executável** que implementa fielmente as 10 telas do Figma (`UC04`, `UC07`, `UC15`), espelha 1:1 as 4 camadas C4 e os 3 contratos (`CO-01`, `CO-02`, `CO-03`), usando persistência local JSON apenas para rodar instantaneamente em sala sem precisar instalar servidor PostgreSQL.
