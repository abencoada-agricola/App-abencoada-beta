# Supabase exclusivo do beta — preparação

Solicitado pelo usuário em 14/12/2026: hospedar um banco de testes no Supabase e carregar uma pequena amostra do GMAIS somente para o App Abençoada Beta. O app principal permanece separado.

## Estado confirmado

- O app **2.0.58**, código 58, foi instalado no Nothing Phone e usa a API HTTPS exclusiva do Supabase. A dependência da API local/USB foi removida dessa configuração; o protótipo SQL Server local permanece separado para desenvolvimento.
- Criado o projeto exclusivo `app-abencoada-beta` (`fshzxkgikiheluorcubr`), na organização Abençoada Agrícola, região São Paulo. Conexão administrativa PostgreSQL validada com TLS e certificado oficial; credencial protegida localmente, fora do Git e do APK.
- Importada a amostra autorizada em seis tabelas de referência do schema privado `gmais_beta`: 10 frotas, 6 modelos, 8 materiais de combustível, 1 unidade, 2 locais de estoque e 5 locais de serviço descritos como frentes. Existe também uma tabela própria de auditoria da carga. Comparação campo a campo com a amostra de origem aprovada.
- Criada a estrutura operacional com 21 tabelas e 233 campos do catálogo SQL Server documentado, com nomes preservados, domínios PostgreSQL para bit/datetimeoffset(7), decimais exatos, limites Unicode, 44 CHECKs de origem, 12 FKs e quatro triggers adaptadas. Não é uma cópia integral do GMAIS e não permite executar scripts PostgreSQL no SQL Server.
- API `/api/v1` publicada em `https://fshzxkgikiheluorcubr.supabase.co/functions/v1/abencoada-beta-api`. Endpoint HTTPS validado com 31 chamadas; login, contexto e uma ocorrência sem foto confirmados pelo próprio Nothing Phone no banco. Seleção visível das dez frotas validada no abastecimento e checklist na 2.0.58.
- O projeto Supabase antigo Abençoada Diesel foi excluído após confirmação explícita. Essa exclusão não alterou o SQL Server do Luiz/GMAIS.

## Compatibilidade obrigatória com o principal

Em 14/12/2026 o usuário reforçou que o banco/API do Luiz orienta a implementação. Esclareceu que “SQLQuery Lite” se referia ao programa Windows usado para visualizar o banco. A documentação técnica atual identifica SQL Server; essa expressão não autoriza conversão para SQLite.

As referências são o [guia de adaptação da API](api-v1/guia-adaptacao-api-20261211.md), o [contrato do cliente](api-v1/contrato-cliente-atual.openapi.json) e o [padrão de desenvolvimento](padrao-desenvolvimento.md). O snapshot físico documentado deve ter sua revisão conferida com o responsável antes de uma migração para o principal. O protótipo local do beta, com tabelas simplificadas, não substitui o modelo de referência.

| Aspecto | Requisito para implementar e validar |
| --- | --- |
| HTTP e app | Preservar rotas `/api/v1`, DTOs, autenticação, permissões, códigos de erro e recibos consumidos pelo Android e painel. Diferenças de PostgreSQL ficam no servidor. |
| Campos e vínculos | Mapear explicitamente tabela/coluna SQL Server, correspondente PostgreSQL, DTO e origem ERP quando aplicável. Preservar nomes do modelo de referência quando possível; justificar diferenças de representação. Não criar um cadastro mestre concorrente. |
| Identidades | Preservar UUIDs e códigos públicos textuais, incluindo zeros à esquerda. Distinguir FroId, FroCodApp e chave ERP empresa/frota; locais incluem empresa/filial/local. Não renumerar QR ou comandos offline. |
| Tipos e valores | Usar decimal/numeric exato com precisão e escala equivalentes por campo, strings decimais no HTTP, limites de texto e nulabilidade correspondentes. Não substituir por float ou reduzir as oito casas das leituras. Preservar data operacional e timestamps com fuso. |
| Regras SQL | Reproduzir semântica de chaves, CHECKs, unicidade, transações e triggers necessárias. Diferenças de identity, comparação textual/collation e tratamento de erros exigem testes explícitos. |
| Offline e auditoria | Preservar submission_id, comando imutável, hashes, deduplicação, recibos e histórico. Testar resposta perdida, reenvio e concorrência sem duplicar operações nem apagar filas. |
| Entrega ao principal | Transportar funções aprovadas por alterações revisáveis no app/API e, quando necessário, migrations novas SQL Server. Testar contra o modelo de destino; não tratar SQL PostgreSQL como script executável no SQL Server nem promover dados de teste automaticamente. |

A estrutura operacional e a API beta já têm validação inicial de contrato e persistência. Isso não comprova equivalência integral com a implementação hospedada pelo Luiz: collation, diferenças de triggers entre motores e adaptação da API de destino exigem homologação antes de integrar funções ao principal. A conexão do beta nunca deve apontar para produção para facilitar os testes.

## API e configuração operacional do beta

Código compartilhado entre testes e Edge: `supabase/api/handler.mjs`. A Edge usa somente credenciais injetadas no servidor, TLS com CA oficial e o projeto beta fixado. O cliente usa o transporte HTTP `/api/v1`, sem SDK/RPC SQL ou chaves privilegiadas. Sessões com hash, expiração e revogação; credencial do dispositivo restrita a envio e consulta de recibo. Login possui limitação de tentativas persistida.

A implantação pelo painel usa imports fixados no commit de backend registrado em `supabase/deployment.json`; o arquivo versionado da função permite implantação pelo CLI quando houver integração. O JWT legado da plataforma foi substituído pela autenticação própria do handler somente após confirmação explícita do usuário. As tabelas continuam privadas; chamadas sem sessão recebem 401. O runtime pode encaminhar `/abencoada-beta-api/...` ou `/functions/v1/abencoada-beta-api/...`; ambos são normalizados antes de resolver as rotas HTTP.

O painel foi publicado no GitHub Pages e validado com login, dez frotas, históricos e registros do Nothing Phone. Na homologação web foi corrigida a derivação da classificação de checklist no adaptador do cliente, sem exigir novo campo no contrato. A Edge aceita ATENCAO/CRITICO canônicos, normaliza variantes acentuadas e devolve estados canônicos, texto histórico, autor e horário de providências. Teste específico `node tests/supabase-checklist-panel.mjs --http` termina somente a sessão criada pelo próprio teste, preservando credenciais do aparelho e outras sessões; não usa logout global nem apaga checklists.

O schema operacional recebeu a amostra por configuração explícita do beta: dez frotas habilitadas para teste com horímetro de motor, oito materiais, dezesseis pares dos dois locais com os materiais e modelos de checklist fictícios. Essas escolhas são parâmetros de teste, sem afirmar tipo/medidores, disponibilidade ou saldo oficial do ERP. Leituras iniciais desconhecidas permanecem NULL. Mapa completo de empresa/filial/código guardado somente no diretório privado; ambiguidades de código local bloqueiam o seed.

`work_fronts` é extensão opcional do bootstrap beta para sugestões na frente de trabalho. O comando mantém `work_front` textual e aceita entrada manual; servidores que omitem sugestões continuam compatíveis. Nenhum vínculo frente/frota foi inferido.

Testes iniciais: 29 chamadas da API no PostgreSQL real, incluindo quatro operações, oito casas decimais, conflito de comando, duas submissões concorrentes com um único efeito, credencial restrita do aparelho, revogação, providência e remoção/restauração lógica. Fotos recusadas sem recibo enquanto o S3 não estiver configurado. Comparação do schema verificou nomes/nulabilidade de 233 campos, tipos mapeados, CHECKs/FKs de origem, sete casas e offset preservados, limite UTF-16 e código da frota imutável.

Testes físicos `BetaOnlineSmokeTest` são opt-in (`-e beta_online_smoke true`). O login de teste recebe a senha somente como argumento transitório, nunca no código/APK. A inspeção das listas apenas seleciona a opção e confere o código no formulário, sem submeter ou substituir rascunhos. Uma reexecução anterior encontrou a confirmação normal de troca de frota com rascunho; ela não foi aceita e o teste foi ajustado para preservar esse estado. Reexecução final aprovada.

## Implementação prevista

Preservar o contrato HTTP `/api/v1` já consumido pelo Android e pelo painel. Uma API HTTPS no projeto Supabase deverá executar autenticação, autorização, validações, persistência relacional e emissão dos recibos. O cliente não receberá senha PostgreSQL ou chave de serviço. O Supabase utiliza PostgreSQL, portanto o schema SQL Server local exige migrações novas e testes próprios; não basta trocar a URL no APK.

As [Edge Functions](https://supabase.com/docs/guides/functions) podem hospedar essa API, com [acesso ao PostgreSQL no servidor](https://supabase.com/docs/guides/functions/connect-to-postgres). O modelo antigo de RPC/SDK direto do app principal não será restaurado automaticamente.

## Amostra de teste

Seleção inicial autorizada pelo usuário: até 10 frotas e os materiais/locais necessários, em um escopo de empresa/filial identificado. Confirmar as tabelas, chaves e significados antes de selecionar os dados. Não presumir que um local de combustível seja o local de material do app, nem que capacidade de carga seja tanque de combustível.

Usar SELECTs explícitos, limitados e sem execução de rotinas do ERP. Copiar somente os campos necessários; não importar usuários, senhas, documentos pessoais, dados bancários ou movimentos financeiros como parte dessa amostra. Não copiar credenciais de acesso. Não configurar sincronização automática ou acesso permanente ao ERP.

Preservar a chave de origem completa e distinguir configurações próprias de teste de regras confirmadas no GMAIS. Arquivos intermediários, se necessários, ficam em diretório privado ignorado pelo Git e não entram no APK. Contagens e mapeamentos podem ser documentados sem expor os registros reais.

Especificação e correspondência de campos: [amostra-gmais-beta.md](padrao-gmais/amostra-gmais-beta.md). `LOCSER` foi selecionada pelo conteúdo explícito das descrições iniciadas por “FRENTE”; a correspondência com a tela oficial de frentes e os vínculos com frotas ainda precisam de confirmação. Não foi criado vínculo por suposição.

### Aplicação e validação da carga

- Migration nova `supabase/migrations/20261214_0001_gmais_sample.sql`, aplicada apenas no projeto beta fixado em `supabase/project.json`.
- SELECTs limitados em uma transação de leitura no GMAIS, encerrada com rollback. Sem escrita ou execução de rotinas do ERP.
- Simulação PostgreSQL com rollback antes da aplicação; conferido que o schema não persistiu após a simulação. Estado anterior salvo em arquivo privado antes do commit.
- Carga transacional parametrizada, sem sobrescrever cadastros existentes. Reaplicação da mesma amostra inseriu zero registros; campos e chaves conferidos com a cópia privada.
- RLS habilitada e forçada nas sete tabelas. Testes reais confirmaram acesso negado para `anon`, `authenticated` e `service_role`; a amostra é administrativa, ainda sem exposição pela API. A API futura exigirá permissões de servidor delimitadas por migration nova.
- Teste de alteração seguido de rollback preservou o cadastro original. O teste sintético `node tests/supabase-sample.mjs` valida limites, tipos, empresa, campos permitidos, duplicação e referências ausentes, sem consultar serviços.

Ferramentas administrativas (não executadas automaticamente pelo app ou CI): `supabase/admin/import-sample.mjs` recebe `--source-settings` com o caminho da configuração protegida existente; `--dry-run` reverte tudo e `--reuse-private` reutiliza a amostra local recente, sem nova leitura do ERP. `supabase/admin/verify-sample.mjs` compara a carga com essa cópia privada. Amostra, backup e credencial permanecem em `beta-local/private/`, ignorado pelo Git; nunca anexar esses arquivos a issues ou releases.

## Critérios antes de liberar o novo APK

1. Confirmar organização, projeto beta e plano/custo aplicável, sem alterar projetos existentes por suposição.
2. Criar migrações PostgreSQL novas e revisar tipos, escala decimal, chaves e limites conforme o contrato.
3. Validar autorização no servidor e impedir acesso anônimo aos dados e às funções privilegiadas.
4. Implantar a API HTTPS e testar login, bootstrap, quatro operações, idempotência, concorrência, auditoria, permissões e preservação dos registros.
5. Importar somente a amostra aprovada e conferir vínculos/contagens. Não publicar os registros no GitHub.
6. Conferir a fila existente no Nothing Phone antes de trocar o endpoint. Filas e rascunhos não podem ser apagados; uma fila de outra conexão deve permanecer protegida.
7. Compilar um APK com identidade beta preservada e versão crescente permitida; testar no aparelho sem depender do computador/USB.

Fotos permanecem destinadas ao S3 de testes conforme a regra vigente. Esta solicitação de banco Supabase não confirma configuração de S3 nem autoriza guardar imagem/base64 ou criar tabelas de fotos/metadados no SQL.
