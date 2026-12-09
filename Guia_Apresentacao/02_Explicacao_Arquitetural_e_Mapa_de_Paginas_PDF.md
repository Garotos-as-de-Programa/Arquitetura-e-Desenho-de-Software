# Explicação Arquitetural e Mapa de Páginas dos PDFs (Guia Rápido de Bancada)

Use este documento aberto durante a apresentação para **ir direto à página exata de qualquer diagrama, tabela ou seção** nos dois PDFs finais e **explicar a arquitetura com clareza sem precisar ler o texto à risca**.

- **PDF Geral Completo (112 páginas — Marcos 1 a 4 + Parte III):** [`Parte_Final/Entrega_Completa_Impressao_Lattice.pdf`](../Parte_Final/Entrega_Completa_Impressao_Lattice.pdf)
- **PDF Exclusivo da Parte III (33 páginas — Arquitetura e Desenho Detalhado):** [`Parte_Final/Parte3_Arquitetura_e_Desenho_Detalhado_Lattice.pdf`](../Parte_Final/Parte3_Arquitetura_e_Desenho_Detalhado_Lattice.pdf)
- *(Regra rápida de conversão: `Página no PDF Geral = Página da Parte III + 79`)*

---

## 1. Mapa Mestre de Diagramas, Figuras e Seções da Parte III (Com Páginas Exatas)

| Seção | ID / Artefato / Figura / Tabela | Pág. no PDF Geral (112 p.) | Pág. no PDF Parte III (33 p.) | O que apontar e falar em 20 segundos |
| :--- | :--- | :---: | :---: | :--- |
| **Capa / 1** | **Capa e Seção 1 (`SEC-01`)** — Visão geral, objetivo e estrutura | **p. 80–81** | **p. 1–2** | Apresenta o SGC (análogo *Lattice*), a evolução dos Marcos 1–4 (`RF-001..051`, `RNF-001..016`) e a adoção do Modelo C4 adaptado (4 níveis) sob a ISO/IEC/IEEE 12207 e Larman. |
| **Seção 2** | **`SEC-02` — Tabela 2.1 (8 Stakeholders) e Tabela 2.2 (Matriz)** | **p. 82–83** | **p. 3–4** | Mostra que olhamos além do usuário final: 8 grupos (`STK-01` a `STK-08`, incluindo DPO, Operadores TI, Diretoria, Fornecedores e Devs) rastreados a 12 preocupações (`CON-01..12`), RFs, RNFs e UCs. |
| **Seção 3** | **`SEC-03` — Tabela 3.1 (ISO/IEC 25010) e Tabela 3.2 (Racional)** | **p. 84–85** | **p. 5–6** | Cobre as **9 características da ISO/IEC 25010** (incluindo *Safety*/NR-1 contra rankings punitivos) e justifica os 7 mecanismos técnicos (TLS 1.3, Argon2id, Cookie `HttpOnly` JWT, *k-anonimato* $k \ge 3$, versionamento imutável, auditoria SHA-256, 4 camadas ACID). |
| **Seção 4.1–4.2** | **Figura 4.1 (HTTP Req/Resp) e Tabela 4.1 (Métodos/Status)** | **p. 86–87** | **p. 7–8** | Explica o papel distinto do Browser, Servidor Web (Nginx), Servidor de Aplicação e SGBD; mostra um exemplo real de `POST` + `201 Created` do `UC07` e a semântica de `200`, `201`, `400`, `401`, `403`, `409`, `422`. |
| **Seção 4.3** | **Figura 4.2 — Ciclo Completo da Requisição Web (8 Etapas)** | **p. 88** | **p. 9** | **Diagrama-chave da Seção 4:** aponte com o mouse o fluxo completo ida e volta: `Browser` $\rightarrow$ `1. DNS` $\rightarrow$ `2. TCP/TLS 1.3 (Nginx)` $\rightarrow$ `3. Proxy Reverso` $\rightarrow$ `4–5. App Server (Web_API / Business_Logic / Persistence)` $\rightarrow$ `6. PostgreSQL (JDBC)` $\rightarrow$ `7. DTO JSON` $\rightarrow$ `8. DOM`. |
| **Seção 4.4–4.5** | **Sessão/Estado (JWT Cookie `HttpOnly`) e Tabela 4.2 (Invocações)** | **p. 89** | **p. 10** | Mostra como resolvemos o HTTP *stateless* (JWT em Cookie `HttpOnly; SameSite=Strict` + rascunhos no banco + estado efêmero na UI) e as 5 formas de invocação da aplicação (URL direta, Login, Fetch/AJAX escrita, Query String analítica e Gatilho de notificação). |
| **Seção 5.1.1** | **Figura 5.1 — `DImp-01` (Diagrama UML de Implantação)** | **p. 90** | **p. 11** | **Nível 1 (Estrutural):** 3 atores no contexto (`RH/DHO`, `Gestor`, `Colaborador`), 3 nós físicos (`Browser`, `Servidor Web/Aplicação` com 3 camadas e 9 componentes, `SGBD PostgreSQL 16`), protocolos (`HTTPS/TLS 1.3` e `JDBC/ODBC`) e **local de instalação do `ECBD-01`** (item `b` do Apêndice 2). |
| **Seção 5.1.2** | **Figura 5.2 — `DCdu-01` (Diagrama UML de Casos de Uso)** | **p. 91** | **p. 12** | **Nível 1 (Comportamental):** Fronteira do sistema, os 3 mesmos atores do `DImp-01` (item `h`) e os **5 Casos de Uso Essenciais** (`UC03`, `UC04`, `UC07`, `UC14`, `UC15`), respeitando o princípio $7 \pm 2$ (8 elementos). |
| **Seção 5.1.3** | **Figuras 5.3 e 5.4 — `DPN-01` a `DPN-05` (Atividades / Raias)** | **p. 92** | **p. 13** | **Nível 1 (Comportamental):** 5 diagramas UML de atividades com raias (Ator × Sistema), detalhando 1:1 cada UC do `DCdu-01` (item `m`) e apontando na raia Sistema qual `DSeq` detalha cada ação (item `n`). |
| **Seção 5.2.1** | **Figura 5.5 — `DPac-01` (Diagrama UML de Pacotes)** | **p. 93** | **p. 14** | **Nível 2 (Estrutural):** Divide o software em `Frontend` (`UI`, `BOUNDARY`) e `Backend` (`Web_API`, `Business_Logic/DOMAIN`, `Persistence/DAOS`), mostrando explicitamente o subpacote **`Database_Schema [ECBD-01]`** armazenado na persistência (item `c`). |
| **Seção 5.2.2** | **Tabela 5.1 — `ECU-01` a `ECU-05` (Casos de Uso Larman Cap. 6)** | **p. 93–94** | **p. 14–15** | **Nível 2 (Comportamental):** Especificação completa no padrão Larman Cap. 6 (atores, pré/pós-condições, fluxo principal, alternativos e exceções) para todos os 5 UCs de `DCdu-01`. |
| **Seção 5.2.3–4** | **Figura 5.6 (`PIhc-01..05` Telas) e Figura 5.7 (`DTE-01` Estados)** | **p. 95** | **p. 16** | **Nível 2 (IHC):** Mostra os protótipos de tela (`TELA-01` a `TELA-12`) cobrindo os 5 UCs (item `q`) e o **Diagrama de Transição de Estados `DTE-01`**, onde cada tela é um estado e cada botão é um evento de transição (itens `r`, `s`). |
| **Seção 5.3.1** | **Figura 5.8 — `DCmp-01` a `DCmp-04` (Componentes)** | **p. 96** | **p. 17** | **Nível 3 (Estrutural):** Detalha os **12 componentes** nos 4 pacotes (3 por pacote — idênticos aos de `DImp-01` e `DPac-01`, itens `j`, `k`), lista suas classes internas (item `l`) e mostra setas tracejadas de dependência para o **`ECBD-01`** (item `d`). |
| **Seção 5.3.2** | **Figura 5.9 — `ECBD-01 / DCD-01` (Classes de Dados sem operações)** | **p. 96** | **p. 17** | **Nível 3 (Dados):** Modelo conceitual com **8 classes persistentes sem métodos** (`Usuario`, `Competencia`, `Questionario`, `CicloAvaliacao`, `AvaliacaoPar`, `Reuniao1a1`, `PlanoPDI`, `LogAuditoria`), cardinalidades e sentido de leitura. |
| **Seção 5.3.3** | **Tabela 5.2 — `DDC-01` (Dicionário de Dados Conceituais)** | **p. 97–98** | **p. 18–19** | **Nível 3 (Dados — não-UML):** Define semântica e domínio de todas as 8 classes de `DCD-01` (item `a`) e mapeia cada atributo na última coluna para os campos das telas `TELA-01..12` (item `f`). |
| **Seção 5.3.4** | **Figuras 5.10 e 5.11 — `DSeq-Cmp-01` a `DSeq-Cmp-05`** | **p. 99** | **p. 20** | **Nível 3 (Comportamental):** 5 diagramas UML de sequência mostrando as mensagens trocadas entre componentes (`Frontend` $\rightarrow$ `Web_API` $\rightarrow$ `Business_Logic` $\rightarrow$ `Persistence` $\rightarrow$ `ECBD-01`) para os 5 UCs, referenciando todas as 8 classes de dados (item `e`). |
| **Seção 5.4.1** | **Tabela 5.3 — `EOBD-01` (Esquema Operacional SQL PostgreSQL)** | **p. 100–101** | **p. 21–22** | **Nível 4 (Dados Físicos):** Converte as 8 classes de `DCD-01` nas 8 tabelas físicas (`tb_usuario` a `tb_log_auditoria`), com tipos SQL (`VARCHAR`, `NUMERIC`, `TIMESTAMP`), tamanhos, PKs, FKs, `CHECK` (ex.: nota 1..5, progresso 0..100) e índices. |
| **Seção 5.4.2** | **Figuras 5.12 e 5.13 — `DCla-01` a `DCla-04` (Diagramas de Classes)** | **p. 102** | **p. 23** | **Nível 4 (Estrutural):** Classes de projeto com atributos privados (`-`), operações públicas tipadas (`+`) para todos os 12 componentes e quadro explícito de **Restrições de Integridade** (vínculo gestor–liderado e trava *k-anonimato*/ciclo encerrado). |
| **Seção 5.4.3** | **Figura 5.14 — `DSeq-Cod-01` a `DSeq-Cod-03` (Sequência de Código)** | **p. 103** | **p. 24** | **Nível 4 (Comportamental — 3 exemplos):** Detalha as interações internas (`«int»`) e chamadas externas (`«ext»`) para `encerrarCicloAvaliacao`, `submeterAvaliacaoPar` e `atualizarProgressoAcaoPDI`. |
| **Seção 5.4.4–5** | **Contratos `CO-01`, `CO-02`, `CO-03` e Tabela 5.4 (Matriz Contratual)** | **p. 104–107** | **p. 25–28** | **Nível 4 (Semântica — Larman Cap. 11):** Especificação formal (não-UML) das responsabilidades, pré-condições, pós-condições, exceções HTTP e isolamento ACID das 3 operações + cobertura contratual das demais classes na Tabela 5.4 (itens `g`, `p`). |
| **Seções 6 e 7** | **Tabela 6.1 (Quadro-Resumo) e Tabela 7.1 (Autoria e Revisão)** | **p. 108–109** | **p. 29–30** | Consolida toda a rastreabilidade ponta a ponta e comprova o equilíbrio exato de **5 autorias e 5 revisões cruzadas por integrante** (Critério 8 — Peso 3). |
| **Seção 8 / Ap. I** | **Referências Bibliográficas (incl. IA) e Apêndice I (Prompts)** | **p. 110** | **p. 31** | Normas citadas no texto (LGPD, LBI, ISO 25010, ISO 12207, Larman, C4, RFC 9110, OMG UML 2.5, WCAG 2.2) + citação formal de IA com prompts completos no Apêndice I. |
| **Apêndice II–III** | **Tabela A.1 (Consistência `a`–`s`) e Tabela A.2 (Reuniões/Riscos)** | **p. 111–112** | **p. 32–33** | Prova item a item das 19 regras de consistência do Apêndice 2, verificação de corretude do Apêndice 3 e histórico de reuniões/commits/gerência de riscos da equipe. |

---

## 2. Explicação Arquitetural em Linguagem Clara (Para Falar Sem Ler)

### A. Por que essa arquitetura foi escolhida? (Os 4 Pilares)
1. **Separação estrita em 4 camadas (`DPac-01` — PDF Geral p. 93):**
   - **`Frontend (UI + Boundary)`** cuida apenas de renderizar as telas (`TELA-01..12`), validar formato inicial e falar HTTPS/JSON via `API_Client`. Nunca contém regra de negócio crítica nem acesso a banco.
   - **`Backend :: Web_API`** é a fronteira de segurança: valida o **Cookie `HttpOnly` JWT** e a matriz **RBAC** (`SecurityRBACFilter`) e sanitiza o JSON de saída (`DTOMapper`) removendo `senhaHash` e `idAvaliador`.
   - **`Backend :: Business_Logic (DOMAIN)`** concentra o coração do sistema: as 8 entidades, os serviços (`AuthService`, `CicloService`, `Avaliacao360Service`, `PDIService`) e o motor de regras (`RegraNegocioValidator` com *k-anonimato* $k \ge 3$, bloqueio de ciclo encerrado e vínculo hierárquico).
   - **`Backend :: Persistence (DAOS)`** isola o SQL com *Prepared Statements* (`SqlQueryBuilder`, prevenindo SQL Injection) e transações ACID (`JdbcConnectionPool`) sobre o PostgreSQL (`EOBD-01`).

2. **Privacidade e Segurança por Design (`SEC-03` — PDF Geral p. 84–85):**
   - **RBAC no servidor (`RNF-003`):** mesmo que alguém tente burlar o botão no navegador usando `curl` ou Postman, o `SecurityRBACFilter` barra com **`HTTP 403 Forbidden`**.
   - **k-Anonimato ($k \ge 3$) no 360º (`RNF-005`):** médias e comentários só são exibidos quando há pelo menos 3 respostas concluídas para o avaliado; antes disso o sistema retorna bloqueio de anonimato, e depois disso omite o avaliador e embaralha os comentários.
   - **Auditoria *Append-Only* SHA-256 (`RNF-006`):** toda operação crítica grava um log imutável (sem `UPDATE`/`DELETE` no `AuditoriaDAO`) com hash SHA-256 pseudonimizado.

3. **Como a arquitetura conversa de cima para baixo (Do Nível 1 ao Nível 4):**
   - **Nível 1 (p. 90–92):** *Onde roda e quem usa?* (`DImp-01`, `DCdu-01`, `DPN-01..05`).
   - **Nível 2 (p. 93–95):** *Como o software se divide em grandes blocos e telas?* (`DPac-01`, `ECU-01..05`, `PIhc-01..05`, `DTE-01`).
   - **Nível 3 (p. 96–99):** *Quais são os 12 componentes internos, os dados conceituais e as mensagens entre componentes?* (`DCmp-01..04`, `DCD-01`/`DDC-01`, `DSeq-Cmp-01..05`).
   - **Nível 4 (p. 100–107):** *Como o programador implementa no banco e no código?* (`EOBD-01`, `DCla-01..04`, `DSeq-Cod-01..03`, `CO-01..03`).

4. **Conexão direta entre o PDF e o Protótipo Funcional em [`app/`](../app/):**

| Camada na Parte III | Diagrama no PDF Geral | Arquivo Real no Repositório (`app/`) |
| :--- | :---: | :--- |
| **Camada 1 — `Frontend` (`DCmp-01` / `DCla-01`)** | p. 93, 96, 102 | [`app/frontend/index.html`](../app/frontend/index.html), [`styles.css`](../app/frontend/styles.css), [`app.js`](../app/frontend/app.js) (`HttpApiClient`, `ViewRenderer`, `SGCApplicationController`) |
| **Camada 2 — `Web_API` (`DCmp-02` / `DCla-02`)** | p. 93, 96, 102 | [`app/backend/web_api/Controllers.js`](../app/backend/web_api/Controllers.js) (`SecurityRBACFilter`, `DTOMapper`, `FrontControllerREST`) + [`app/server.js`](../app/server.js) |
| **Camada 3 — `Business_Logic` (`DCmp-03` / `DCla-03`)** | p. 93, 96, 102 | [`app/backend/business_logic/Domain.js`](../app/backend/business_logic/Domain.js) (Entidades, `RegraNegocioValidator`, `AuthService`, `CicloService` [`CO-01`], `Avaliacao360Service` [`CO-02`], `PDIService` [`CO-03`]) |
| **Camada 4 — `Persistence` (`DCmp-04` / `DCla-04` / `EOBD-01`)** | p. 96, 100, 102 | [`app/backend/persistence/DAOs.js`](../app/backend/persistence/DAOs.js) (`JdbcConnectionPool`, `SqlQueryBuilder`, 6 DAOs) + [`schema.sql`](../app/backend/persistence/schema.sql) |

---

## 3. Referência Rápida dos Marcos 1 a 4 no PDF Geral (Caso a Professora Peça para Voltar)

Se durante a arguição a professora perguntar *"De onde saiu esse requisito / essa tela / essa dor?"*, vá direto à página no **PDF Geral (`Entrega_Completa_Impressao_Lattice.pdf`)**:

| Marco | Artefato no PDF Geral | Pág. no PDF Geral | Pasta no Repositório |
| :---: | :--- | :---: | :--- |
| **Capa / Sumário** | Capa Institucional e Sumário Geral do Caderno | **p. 1–2** | [`Parte_Final/`](../Parte_Final/) |
| **Marco 1** | Processo de Engenharia de Requisitos | **p. 3–5** | [`Marco_1/`](../Marco_1/) |
| **Marco 1** | Pesquisa Documental e Legal (LGPD, ANPD, LBI, ISO 25010) | **p. 6–13** | [`Marco_1/`](../Marco_1/) |
| **Marco 2** | TCLE e Transcrições das Entrevistas (`E1` e `E2`) | **p. 14–18** | [`Marco_2/`](../Marco_2/) |
| **Marco 2** | Respostas dos Questionários Externos (`Q1` e `Q2`) | **p. 19–22** | [`Marco_2/`](../Marco_2/) |
| **Marco 2** | **Diagrama BPMN do Processo Atual (Dores)** | **p. 23** | [`Marco_2/`](../Marco_2/) |
| **Marco 2** | Levantamento do Sistema Análogo (*Lattice People Platform*) | **p. 24–31** | [`Marco_2/`](../Marco_2/) |
| **Marco 3** | Sínteses das Entrevistas e Questionários + Consolidações (v1.1 e v2.0) | **p. 32–45** | [`Marco_3/`](../Marco_3/) |
| **Marco 3** | Lista Geral de Requisitos (`RF-001..051`, `RNF-001..016`) | **p. 46–49** | [`Marco_3/`](../Marco_3/) |
| **Marco 4** | Documento de Visão (Larman Cap. 7) | **p. 50–51** | [`Marco_4/`](../Marco_4/) |
| **Marco 4** | Diagramas de Casos de Uso UML (`UC01` a `UC29`) | **p. 52–54** | [`Marco_4/`](../Marco_4/) |
| **Marco 3** | Matriz de Rastreabilidade Inicial (Requisitos × Fontes) | **p. 55–57** | [`Marco_3/`](../Marco_3/) |
| **Marco 4** | 5 Casos de Uso Essenciais Detalhados (Larman Cap. 6) | **p. 58–62** | [`Marco_4/`](../Marco_4/) |
| **Marco 4** | **Protótipos das 10 Telas do Figma (`TELA-01` a `TELA-10`)** | **p. 63–67** | [`Marco_4/Marco4_Prototipos_Figma/`](../Marco_4/Marco4_Prototipos_Figma/) |
| **Marco 4** | Especificação de Requisitos de Software (IEEE 830 / EOR) | **p. 68–76** | [`Marco_4/`](../Marco_4/) |
| **Marco 4** | Matriz de Rastreabilidade Final (Horizontal e Vertical) | **p. 77–79** | [`Marco_4/`](../Marco_4/) |
| **Parte III** | **Documento Completo de Arquitetura e Desenho Detalhado** | **p. 80–112** | [`Parte_Final/`](../Parte_Final/) |
