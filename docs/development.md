# Desenvolvimento

Solicitação de 14/12/2026: Supabase e uma pequena amostra autorizada do GMAIS somente para o beta. Ver [supabase-beta.md](supabase-beta.md) para estado, escopo e limites de compatibilidade. Projeto exclusivo, cadastros privados, estrutura operacional e API HTTPS implantados; APK 2.0.58 instalado e validado no Nothing Phone sem depender do computador. O modelo SQL Server/API do Luiz é a referência obrigatória de compatibilidade; a portabilidade PostgreSQL não comprova equivalência integral com o servidor dele. As restrições históricas de não copiar dados do ERP são substituídas somente para essa amostra de testes identificada, sem alterações no ERP ou no app principal.

Este checkout é o **Abençoada Beta**. Consulte [beta.md](beta.md) para API/banco locais, APK online e painel no GitHub Pages. Builds locais usam explicitamente `API_V1_URL=http://127.0.0.1:4788` e `REQUIRE_HTTPS=false`. O workflow do painel usa `BETA_PANEL_API_V1_URL`; a publicação automática do APK usa `BETA_API_V1_URL` e assinatura própria. Não há fallback para a API principal.

Na arquitetura original do principal, Android e painel usam a API HTTPS do fornecedor com SQL Server/S3 no servidor. No beta online, ambos usam a função HTTPS do projeto Supabase exclusivo, registrada em `supabase/deployment.json`; o hostname do principal está bloqueado. O cliente nunca recebe credenciais de banco/S3. A amostra GMAIS foi importada somente para testes; integração automática e S3 de testes continuam pendentes.

O painel beta usa IndexedDB `abencoada-diesel-beta-web`, cache `abencoada-beta-pages-*` e tema próprios. Projetos GitHub Pages da mesma organização compartilham a origem, portanto o worker não pode remover caches de outros apps nem acessar o IndexedDB legado do principal. A alteração não migra nem apaga dados existentes desses outros painéis.

## Preparar e testar

Com Node.js 22 e npm, na raiz:

~~~sh
npm ci
npm test
npm run build
npm run build:mobile
~~~

`dist/` contém o painel; `mobile-dist/`, a interface do Android. Para desenvolvimento, `npm run dev` abre o painel local. O CORS da API precisa permitir a origem utilizada. Os builds aceitam `API_V1_URL` para escolher a URL base; `APP_BACKEND`, se informado, deve ser `api-v1`. Em produção, `REQUIRE_HTTPS=true` rejeita HTTP e endereços locais. Testes isolados podem usar HTTP de loopback.

O GitHub Actions executa os testes, publica o site e gera o APK assinado. O fluxo Android usa `app-version.json` e `scripts/app-version.mjs` para manter versões crescentes sem os dígitos proibidos. Antes de publicar, conferir a identidade Git do usuário. Não adicionar autoria ou coautoria de ferramentas.

## O que os testes cobrem

| Área | Verificação local |
| --- | --- |
| Login e acesso | Credenciais, recusa, expiração, troca de senha, cache criptografado, retomada persistente, saída voluntária e reentrada offline. |
| Permissões | Todas as 16 combinações das quatro funções, mudanças ao atualizar o catálogo e preservação de rascunhos. |
| Captura | Números, medidores, capacidade, registradora, QR, fotos e respostas obrigatórias de checklist. |
| Envio | Quatro comandos, identidade, comando imutável, recibos, resposta perdida, duplicação, falhas transitórias e espera para nova tentativa. |
| Publicação | API como único transporte, URL segura, ausência de dependências retiradas, imports e arquivos do cache offline. |
| Interface completa | Teste de navegador com servidor e vídeo sintéticos, captura/cancelamento da câmera, quatro operações, reinício, painel e histórico. |

`npm run test:browser` requer Chrome e Playwright; `PLAYWRIGHT_MODULE` pode indicar o caminho do módulo instalado. O teste gera builds com uma API local fictícia e artefatos em `output/`. Antes de publicar manualmente esses diretórios, refazer os builds com a configuração oficial. O workflow sempre compila novamente com a URL oficial após os testes.

Os testes locais não implementam o servidor externo. Autorização por empresa, transações SQL, concorrência, limites de login, regras de leitura, inativação, versões, auditoria e S3 devem ser exercitados na API de homologação conforme o [guia funcional](api-v1/funcionamento-completo-api.md). Não simular aprovação dessas regras com uma cópia de outro backend. O Android também tem testes Java e instrumentados em `android/app/src/`; a compilação oficial executa os testes unitários Java. Câmera, QR e envio em segundo plano exigem validação no aparelho.

## Preservar dados nas atualizações

Não limpar dados do navegador ou celular para corrigir sincronização. Manter os mesmos identificadores, bancos IndexedDB e armazenamento criptografado nativo. O Android lembra a conta sem encerrar o acesso por prazo local; expiração do token pausa o envio, mantendo a captura local. A seleção inicial pode ser alterada sem reescrever os registros pendentes. Uma fila de outra conta ou conexão bloqueia a transição no Android e permanece intacta. Pendências antigas do painel ficam preservadas para recuperação, sem conversão ou envio automático para a API atual.

O painel é administrativo; a captura dos quatro tipos de registro acontece no Android. Cadastros oficiais são consultados; regras, permissões específicas do app e checklists mantêm suas funções administrativas. Fotos seguem pela API para S3; não criar tabelas de fotos ou gravar imagem/base64 no SQL.

## Banco e contrato

As instruções atuais estão em [docs/api-v1](api-v1/README.md). O mapa de persistência corresponde às 21 tabelas e 233 campos do catálogo documentado. Os scripts em `sqlserver/migrations/` e seus baselines são registros de alterações aplicadas: não reaplicá-los para instalar um banco novo. Alterações físicas exigem nova migração ordenada e verificações de dados, vínculos e regras. Esta limpeza do cliente não altera o banco.

O GMAIS é a referência de modelagem. Seguir o [padrão de desenvolvimento](padrao-desenvolvimento.md), o [padrão estrutural](padrao-gmais/padrao-construcao.md) e o [glossário](glossario.md). Não alterar o ERP nem copiar dados dele. Investigações estruturais exigem autorização específica e ficam separadas dos testes do aplicativo.

## Documentação editável

O manual fica em `docs/api-v1/downloads/`. `scripts/update-api-manual.py` incorpora o guia e o capítulo funcional e preserva o dicionário de campos. Para mudar o schema, revisar primeiro o mapa e o dicionário. `scripts/export-manual-word.ps1` renderiza em uma instância oculta do Word; `scripts/qa-database-manual.py` confere cobertura e imagens de páginas. Arquivos intermediários ficam em `output/`, fora do Git e do site.

## Mapa e decisões locais

Antes de explorar dependências, usar `node scripts/project-graph.mjs query "pergunta"`. Depois de alterar fontes, executar `node scripts/project-graph.mjs update` e conferir `health`. A instalação isolada é preparada com `setup`, usando `tools/graphify-requirements.txt`. `rebuild` usa apenas parsers de código e SQL, sem modelos ou consultas a bancos. O mapa reúne migrações históricas e não prova o estado de produção. Eventos dinâmicos e ligações Java/JavaScript podem ficar incompletos. Saídas geradas permanecem locais; o workflow fornece snapshots com commit e relatório.

Consultar Memorix para decisões locais relacionadas. Antes do plugin carregar, usar o CLI local:

~~~powershell
node "$HOME/.local/share/abastece/memorix/node_modules/memorix/dist/cli/index.js" memory search --query "assunto" --cwd "C:/Users/Usuario/Documents/APP Abençoada"
~~~

Memória não substitui fontes e testes atuais. Não guardar credenciais, registros operacionais ou dados pessoais. Captura automática, modelos externos, embeddings, sincronização e hooks Memorix permanecem desabilitados. O histórico completo de alterações está no Git; [changes.md](changes.md) resume decisões atuais relevantes.
