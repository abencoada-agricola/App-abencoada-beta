# Alterações atuais

## 18 de dezembro de 2026 — digitação direta da frota no beta 2.0.70

Removido o botão redundante Digitar frota da escolha de frota do checklist. O campo branco já aparece disponível para tocar e digitar, mantendo sugestões locais pelo número, leitura QR e Continuar. No navegador sem scanner nativo, Ler QR continua direcionando o foco ao campo, sem depender do botão removido. Nenhuma mudança em permissões, registros, dados ou app principal.

Validação: testes de menu/permissões e navegador com quatro operações, caixa dinâmica, offline e preservação de filas/rascunhos. O navegador confere a ausência do botão, digitação direta, sugestões e fallback do QR para o campo.

APK online 2.0.70, código 70, build e testes Android aprovados. Instalado sobre o BETA do Nothing Phone A063 com backup privado e 61 arquivos de persistência idênticos imediatamente antes/depois; instalação principal inalterada e inspeção web/nativa aprovada. Conferida a tela aberta no aparelho: botão ausente, campo branco visível/habilitado com entrada numérica, QR e Continuar presentes. Leitura de fila/contexto/rascunho sem alterações nessa conferência, sem criar registros.

## 18 de dezembro de 2026 — caixa dinâmica no beta 2.0.69

Aplicada a caixa inicial aprovada: local/material/frente alinhados à esquerda e troca circular à direita quando não há avisos; pendências, envio em andamento, revisão, validação e falha de atualização mostram SVG e texto centralizados, sem o controle de troca. Borda dourada e altura mínima de 144 px mantêm a posição das ações. Tocar no aviso abre os detalhes preservados da fila (com Fechar detalhes), a validação da conta ou a atualização. No início, detalhes ficam recolhidos até esse toque, sem duplicar o aviso ou deslocar os botões principais. A seleção de contexto continua acessível nas operações enquanto o resumo exibe um aviso.

A apresentação deriva da fila e dos estados reais já existentes. Não altera registros, tentativas, IDs, recibos, protocolo, banco, credenciais, configurações nem a regra de confirmação de recebimento. Resposta perdida continua pendente até a conciliação do recibo; voltar a exibir contexto não depende de temporizador. Atualização do painel acompanha mudanças durante sincronização e conectividade, sem trocar a tela ou recriar formulários abertos.

Validação: suíte JavaScript, testes de estados e navegador sobre HTTP sintético aprovados. Exercitados perda de resposta após aceite, pendência offline/reinício, envio em andamento, recusa 422/revisão, acesso aos detalhes sem modificar o comando, retomada da conta e restauração do resumo após confirmação. Avisos centralizados sem transbordamento em três larguras. Testes existentes das quatro operações, permissões, seleção compacta e preservação de filas/rascunhos mantidos. App principal e servidor sem alterações.

Build online e testes Android aprovados. APK 2.0.69, código 69, instalado sobre o BETA no Nothing Phone A063 com backup privado e 62 arquivos de persistência idênticos imediatamente antes/depois. Inspeção web/nativa de filas e rascunhos aprovada; metadados da instalação principal inalterados. Cenários de aviso foram exercitados no servidor HTTP sintético, sem criar operações de teste no aparelho.

## 18 de dezembro de 2026 — busca de frota e resumo inicial no beta 2.0.68

Retirada a lista separada de seleção da frota no abastecimento e checklist. Um único campo numérico mostra sugestões dos códigos ativos conforme o prefixo digitado, usando somente o catálogo já carregado. Tocar na sugestão preenche o campo; Continuar mantém a validação e o fluxo existentes. Sem resultado, aparece aviso curto; campo vazio não abre lista. Mantidas leitura QR, permissões, códigos textuais/zeros e ausência de fotos/modelos na seleção. No início, local, material e frente ficam um abaixo do outro, com a troca circular à direita; resumo das operações permanece ao lado do retorno.

Validação: testes de menus/permissões e navegador sobre HTTP sintético exercitam busca sem resultados, filtro por prefixo, preenchimento sem envio ao tocar, ausência de seletor separado nos dois fluxos e três linhas ordenadas no início. Mantidas as verificações da seleção de contexto inteira na tela e das quatro operações/offline. Sem alterações de banco, API, rascunhos, filas, recibos ou app principal.

APK online 2.0.68, código 68, build e testes Android aprovados. Instalado sobre o BETA do Nothing Phone A063 com backup privado: 62 arquivos idênticos imediatamente antes/depois, inspeção web/nativa aprovada e metadados da instalação principal inalterados. Na conferência física (411×914), seleção com scrollHeight igual a clientHeight, três campos e botão visíveis com o teclado fechado; início em três linhas e sugestões reais exibidas pelo prefixo digitado. Nenhuma operação enviada nessa navegação; fila, contexto e rascunho idênticos antes/depois.

## 18 de dezembro de 2026 — seleção de contexto em uma tela no beta 2.0.67

Reduzidos somente os espaços e a altura dos campos de seleção de local/material/frente. Retorno, três campos e ação principal ficam visíveis juntos com o teclado fechado; preservados fontes legíveis, nomes com reticências e área de toque de pelo menos 48 px. Espaçamento acompanha a altura disponível; em telas largas e baixas, os campos ficam lado a lado. Mantida rolagem quando necessária para teclado, mensagens, acessibilidade e pendências, sem esconder dados ou controles.

Validação: testes de permissões/contexto, login offline e navegador com quatro operações aprovados. O navegador verifica expressamente que a seleção não exige rolagem e que a ação está dentro da tela em 320×568, 360×640, 412×915 e 740×360. Nenhuma alteração de contratos, persistência, servidor ou app principal.

## 18 de dezembro de 2026 — interface aprovada no beta 2.0.66

Aplicado o padrão revisado em esboços: campos brancos com texto preto sem negrito, rótulos menores e diretos, frota em destaque, botão principal menor e centralizado. Caixa compacta de local/material/frente com borda grossa e SVGs locais; troca circular. Seta Voltar branca no alto à esquerda, ao lado da caixa nas operações, mantendo seu tamanho próprio. Preservados tema verde, logo, Ocorrência e Sair no cabeçalho, permissões, medidores e validações. Sem barra inferior, configurações, modo claro ou imagens de frota.

Local/material mostram código e nome do catálogo já recebido, com reticências visuais quando necessário. Ao editar, o campo continua numérico; FormData e persistência conservam somente os códigos, incluindo zeros à esquerda. Não altera versão do IndexedDB, migrações, API, autenticação, filas ou recibos. Nenhuma mudança no app principal.

Validação: suíte JavaScript e navegador real com servidor HTTP sintético aprovados. Exercitadas quatro operações, foto/câmera simulada, permissões, correção de contexto, reinício offline e preservação de fila/rascunho. Conferidos 320×568, 360×640, 412×915 e 740×360; códigos numéricos, nomes, cores, alinhamento e ausência de transbordamento horizontal. Build online e testes unitários Android aprovados; APK 2.0.66, código 66, pacote exclusivo do beta e mesma assinatura do APK 2.0.65. Teste físico/instalação depende do aparelho conectado e é registrado separadamente após execução.

## 17 de dezembro de 2026 — restaurar interface verde no beta 2.0.65

Restaurados os arquivos de interface da 2.0.60, a pedido do usuário: somente verde, Ocorrência e Sair no cabeçalho, sem navegação inferior, configurações ou modo claro. Mantidos quadro compacto, ícone de troca, rótulos maiores, recursos e fluxos anteriores. Preferência própria de aparência fica inativa, sem excluir dados. Testes JavaScript, navegador com quatro operações sintéticas e Android aprovados. Instalação sobre o beta existente com backup privado e comparação dos dados, sem desinstalar ou limpar armazenamento. App principal e banco/API não alterados.

## 17 de dezembro de 2026 — barra inferior e aparências no beta 2.0.64

Aplicado o design aprovado: tema claro #F2F2F7, quadro de contexto #DEE1DD, botões #193C2B com texto/ícones #D8E8AD; tema escuro mantém o fundo verde. Cabeçalho com logo, conta e conexão. Início, Ocorrência e Configurações ficam na barra inferior, com permissões e áreas seguras respeitadas. Configurações contém escolha compacta Claro/Escuro, conexão/envios, versão e Sair; sem botão Voltar. O controle Sair mantém a mesma função de bloqueio seguro. A preferência própria abencoada-beta-mobile-theme não altera a chave legada nem os dados operacionais. Padrão claro, seleção persistente offline. DESIGN.md registra as escolhas aprovadas.

Validação: suíte JavaScript e testes Android aprovados; navegador real exercitou quatro operações sintéticas, retorno após reinício offline, permissões, preservação de fila/rascunho, saída/entrada offline e dez combinações de tamanho/tema. Ajustado o teste de navegador para usar o IndexedDB exclusivo do painel beta. No Nothing Phone A063, atualização sobre a instalação existente com backup privado, sem desinstalação/limpeza: 60 arquivos de persistência idênticos antes/depois da instalação. Fila, rascunho, contexto e preferência legada idênticos após navegar, alternar os dois temas e reiniciar. Botões Claro/Escuro, ausência de Voltar nas configurações, cores e barra inferior conferidos no aparelho. Nenhum envio operacional nesse teste físico. Sem alterações de banco/API ou do app principal.

## 17 de dezembro de 2026 — rótulos de local e material maiores no beta

Aumentados somente os rótulos “Local do material” e “Material” de 10 para 12 px no quadro inicial. Mantidos os valores, o ícone de troca e os demais rótulos. Conferência em cinco tamanhos de tela, testes de versão e regressão do menu aprovados; build e testes Android aprovados. APK 2.0.60 instalado sobre o beta 2.0.59, com backup privado e 60 arquivos de persistência idênticos imediatamente antes/depois. Inspeção web/nativa aprovada após reabrir. Nenhuma alteração no aplicativo principal.

## 17 de dezembro de 2026 — menu compacto no Android beta

O menu após o login passa a mostrar local, material e frente em um quadro compacto, sem o título “Local de abastecimento”. Um ícone de troca no canto superior direito abre o mesmo formulário de seleção, com nome acessível e área de toque de 44 px. Abastecimento, transferência e checklist ficam agrupados e centralizados no espaço abaixo do quadro, com rótulos centralizados no botão e rolagem disponível em telas baixas. Mantidos logo, cores, permissões, configurações, IDs dos controles e fluxos existentes; nenhuma mudança de API, banco ou armazenamento.

Validação: suíte completa de testes JavaScript aprovada, incluindo permissões, troca do contexto e preservação de rascunhos e filas. Conferência visual em navegador com dados sintéticos em 320×568, 360×640, 412×876, 768×1024 e 740×360: sem transbordamento horizontal, grupo e rótulos centralizados. Compilação Android e testes Java aprovados; APK online 2.0.59, código 59, gerado em `output/beta/abencoada-beta.apk`, com identidade e API exclusivas do beta. Atualização 2.0.59 instalada sobre a 2.0.58 no Nothing Phone A063 com a mesma assinatura, sem desinstalação. Backup privado feito antes da instalação. Os 62 arquivos de persistência estavam idênticos imediatamente antes/depois; após reabrir, a inspeção confirmou um rascunho preservado, filas web/nativa vazias e nenhum recibo nativo pendente. Nenhum novo login ou envio de operação foi realizado nesta atualização. APK publicado manualmente para manter a mesma versão e assinatura conferidas no aparelho.

## 14 de dezembro de 2026 — numeração conferida no navegador GMAIS

Consultada a grade oficial de Frotas, coluna Nº, com filtro Ativas. Nenhum cadastro ou manutenção do GMAIS foi alterado. A seleção de até dez frotas do beta passa a usar esses números exatos e os modelos apresentados na consulta, com empresa/filial registrados em metadados privados.

Migration nova acrescenta somente a seleção administrativa do catálogo corrente. Novas referências são inseridas sem renumerar FroCodApp/FroId anteriores. O bootstrap filtra frotas e modelos de checklist pela mesma seleção; referências antigas permanecem disponíveis ao histórico e ao processamento de comandos já capturados. Os 233 campos operacionais não foram alterados. Dados da consulta e backups ficam fora do Git.

Validação: simulação com rollback, reaplicação sem novas inserções, chaves/campos antigos de frota preservados e contagem/hash de abastecimentos, movimentos, checklists e recibos inalterados. API comparada com a consulta privada e recibo histórico conferido. README atualizado com painel Pages, APK online, Supabase, limitações, S3 pendente e regra da numeração. Publicação da API deve usar o commit de backend atualizado registrado no manifesto após a implantação.

## 14 de dezembro de 2026 — painel beta no GitHub Pages

Publicado e validado o painel em `https://abencoada-agricola.github.io/App-abencoada-beta/`, consumindo a mesma API HTTPS do Supabase usada pelo APK. Dados operacionais continuam no banco privado, carregados somente após login. Não há registros reais, senhas ou credenciais administrativas nos arquivos estáticos.

Separado o controle da publicação web (`BETA_PANEL_API_V1_URL`) do pipeline Android. Como projetos da organização compartilham a origem github.io, o painel beta passa a usar IndexedDB `abencoada-diesel-beta-web`, cache `abencoada-beta-pages-*` e preferência de tema próprios. Nenhum banco/fila/cookie do principal é migrado ou apagado; o service worker só remove versões antigas do cache beta.

Validação: testes do app, resolução de imports/cache e regressão de ativação do service worker preservando caches do principal e de outros projetos. Workflow Pages aprovado, HTTP 200 e login real no endereço publicado. Conferidos dez cadastros de frota, abastecimentos, transferências, ocorrência enviada pelo Nothing Phone e configurações administrativas, sem alterar registros ou permissões nessa navegação.

A conferência real encontrou falta de cálculo do resultado no adaptador de checklist. Corrigido o mapeamento para derivar PERFEITO/ATENCAO/CRITICO das respostas e rejeitar situação desconhecida. A API beta passa a aceitar os estados canônicos do contrato, mantendo compatibilidade com grafias acentuadas e devolvendo estados canônicos; providências incluem autor e horário. Correção implantada na Edge, com testes sintéticos e dois checklists via HTTPS (atenção/crítico) e validação dos detalhes no painel. As sessões do celular e do painel foram preservadas. Não houve alteração de schema nem atualização do APK.

Substituídos os tons vermelhos/salmão herdados dos estilos de erro e situação por azul nos temas claro e escuro, conforme a preferência do usuário. Mantidos os rótulos de severidade e contraste; build estático conferido.

Uma publicação posterior falhou na consulta de metadados logo após o upload bem-sucedido: o GitHub retornou zero artifacts e o mesmo arquivo apareceu na API em seguida. Adicionada verificação com tentativas limitadas antes do deploy e permissão de leitura de Actions. O site anterior continuou disponível durante a falha.

## 14 de dezembro de 2026 — beta online 2.0.58 no Nothing Phone

Aplicadas migrations novas ao Supabase exclusivo para reproduzir a estrutura operacional documentada de 21 tabelas e 233 campos, com portabilidade explícita SQL Server/PostgreSQL. Implementado adaptador HTTP compartilhado para Edge e testes, mantendo login/Bearer, quatro comandos, recibos, permissões, auditoria, versão de checklist e histórico relacional. Credenciais do servidor fora do cliente; tabelas privadas com RLS. Snapshot autorizado do GMAIS preservado separadamente.

Validação inicial real e 31 chamadas pelo endpoint HTTPS: quatro operações, concorrência idempotente, precisão decimal, credencial restrita do dispositivo, revogação e recusa de foto sem S3. Schema validado contra nomes, nulabilidade e tipos mapeados dos 233 campos e restrições documentadas. Sugestões opcionais de frente adicionadas ao bootstrap e campo existente, sem mudar o texto enviado ou exigir essa extensão no servidor principal. Autenticação própria da função ativada após confirmação explícita. Corrigida a normalização do prefixo das rotas encaminhadas pela Edge.

APK online 2.0.57 instalado sobre o beta existente e validado no Nothing Phone com login, sugestões e uma ocorrência sem foto confirmada uma única vez no PostgreSQL. Nenhuma rota reverse USB ativa. O usuário informou que as frotas não apareciam; a tela manual de abastecimento tinha apenas código e não exibia a lista. Na **2.0.58**, código 58, adicionada seleção explícita de frotas ativas com código/nome nos fluxos de abastecimento e checklist, sem retirar digitação ou QR. Atualização instalada e dez opções selecionáveis verificadas nos dois fluxos pelo aparelho. Teste não enviou novos registros. Filas web/nativa e acks vazios conferidos antes de ambas as atualizações; dados e backup privado preservados. S3/câmera/QR físicos continuam pendentes de homologação nesta entrega.

## 14 de dezembro de 2026 — amostra GMAIS no Supabase beta

Criadas seis tabelas privadas de referência no projeto exclusivo do beta e importada a amostra expressamente autorizada: 10 frotas, 6 modelos, 8 materiais descritos como combustível, 1 unidade, 2 locais de estoque e 5 registros de local de serviço cuja descrição inicia com FRENTE. Mantidas as chaves, nomes, tipos inteiros e limites de texto de origem. Indicadores não foram convertidos em regras funcionais nem foram inventados vínculos de frente/frota. Modelo, campos e limites documentados em [amostra-gmais-beta.md](padrao-gmais/amostra-gmais-beta.md).

GMAIS consultado somente por SELECTs limitados, sem alteração de cadastros, saldos ou movimentos. Dados reais e backups ficam fora do Git e do APK. Migration PostgreSQL nova com transação, histórico de hash, RLS e acesso direto negado aos papéis do cliente. Validação: simulação revertida, comparação exata da amostra, reaplicação com zero inserções, referências íntegras, três papéis sem acesso e rollback preservando cadastro. Testes sintéticos de tipos, escopo, limites e chaves aprovados. API online não implantada nesta carga; o APK instalado continua local.

## 14 de dezembro de 2026 — referência SQL Server para o Supabase beta

Registrado o requisito do usuário de preservar o padrão do banco/API do Luiz ao implementar o backend PostgreSQL de testes. Documentados o mapeamento obrigatório de campos, tipos e chaves, as diferenças entre os motores e os critérios de validação de contratos, decimais, transações, idempotência e filas antes de integrar funções ao principal. O protótipo local simplificado não substitui o modelo SQL Server documentado.

Atualizado o estado do projeto Supabase exclusivo criado, da conexão administrativa validada e da amostra limitada já autorizada. Tabelas de negócio, importação da amostra e API online continuam pendentes. A exclusão confirmada do projeto Supabase antigo não alterou o banco do Luiz. Esta revisão é documental; não executa migration, altera o APK ou comprova equivalência dos backends.

## 14 de dezembro de 2026 — validação no Nothing Phone

Login, retomada da sessão após reinício sem API, preservação da fila offline e reenvio único validados no Nothing Phone A063 com Android 17 e APK 2.0.56. Cinco registros fictícios capturados pelo aparelho e confirmados no SQL beta: um abastecimento, uma transferência, um checklist e duas ocorrências sem foto. Fila web/nativa vazia ao concluir; nenhum dado do aparelho foi apagado. Câmera/QR não exercitados nesta verificação; fotos continuam dependentes de S3 de testes.

Corrigidas as referências fictícias usadas no contexto de captura: os campos do app aceitam somente códigos numéricos, mas os locais/materiais iniciais continham letras. A nova migration adiciona locais 900001/900002 e material 900003, sem alterar referências antigas, operações, recibos ou seus hashes. O bootstrap local apresenta somente referências compatíveis com os campos atuais. Esta restrição é do protótipo local e não define uma regra nova para o ERP.

Backup COPY_ONLY com CHECKSUM validado por RESTORE VERIFYONLY antes da aplicação; rollback simulado, contagem/checksum de operações preservados e reaplicação idempotente conferida. Setup SQL passa a ler migrations em UTF-8. Integração SQL/HTTP e navegador aprovados, com regressão para seleção real de local/material e nomes Unicode. O APK permanece 2.0.56: não houve mudança no cliente instalado. Adicionado `Conectar-Celular-Beta.ps1` para refazer a comunicação USB sem alterar armazenamento ou permissões do aparelho.

## 14 de dezembro de 2026 — beta 2.0.56

A pedido do usuário, o texto da faixa do ícone passou de `beta` para `teste`. A faixa azul agora chega até o rodapé, sem margem branca inferior, e o logo original está centralizado na área branca acima dela. Composição atualizada nos ícones adaptativos Android, PNGs legados, mobile e PWA; matriz vetorial em `assets/beta/app-icon.svg`. Mantidos nome Abençoada Beta, applicationId e dados/filas da instalação existente.

Versão 2.0.56, código 56. Validação: testes do app e Java, assinatura do APK e teste instrumentado em 48, 72, 192 e 384 pixels, incluindo visibilidade da faixa, borda inferior azul e alinhamento do logo. API e banco continuam no ambiente local de testes.

## 14 de dezembro de 2026 — beta 2.0.55

Corrigido o ícone adaptativo Android: o bitmap com tamanho fixo em dp deixava a faixa beta pequena ou fora da área visível conforme o tamanho solicitado pelo launcher. O logo agora usa margens proporcionais e a faixa azul com letras vetoriais permanece dentro da área segura do ícone. Mantidos os PNGs de ícones não adaptativos, as filas e a identidade de instalação beta.

Versão 2.0.55, código 55; rodapé e APK alinhados. O teste de versões acompanha a base do arquivo oficial sem fixar a versão inicial. Validação: testes do app, testes Java, compilação e teste instrumentado do ícone em 48, 72, 192 e 384 pixels no emulador Android. A versão anterior foi reproduzida e reprovada no teste de visibilidade antes da correção. O servidor continua local; não houve alteração no app principal nem instalação em aparelho físico.

## 14 de dezembro de 2026 — repositório beta independente

Cópia do principal publicado em `21554835580abc9542397cbd3ba47665b7a21d91`, com histórico preservado. Criados nome, applicationId, ícones com faixa azul `beta`, identidade PWA e identificação discreta no rodapé. Mesmas telas, contratos e filas; o beta usa armazenamento Android próprio. Nenhuma alteração publicada no principal.

Preparada API inicial local em loopback e banco novo `APP_ABENCOADA_BETA`, com migrations próprias, autenticação Windows para o SQL e apenas dados fictícios. Senha do usuário beta gerada fora do Git. Persistência relacional e recibos transacionais; produção bloqueada no build. S3 separado pendente, fotos recusadas sem recibo e mantidas na fila. Publicação HTTPS depende da configuração beta; teste e APK locais usam loopback, com HTTP liberado apenas em debug.

Validação: testes do app e integração SQL/HTTP aprovados. O stub do teste ERP agora declara uma URL sintética em vez de depender da URL padrão de produção. Guia, limites e integração futura: [beta.md](beta.md).

## 11 de dezembro de 2026

Acesso Android persistente: após uma entrada válida, o app retoma a conta ao reabrir sem rede por meio da chave não exportável do cache criptografado. Removido o prazo local de 30 dias; sair exige ação explícita. Token expirado pausa o envio e oferece validação sem expulsar o usuário do app. A seleção de local/material/frente passa a ser editável na tela inicial e fica preservada entre entradas, sem modificar a fila capturada ou os rascunhos. Os testes de armazenamento, interface e navegador passaram, incluindo reinício completo do navegador com perfil em disco, reentrada offline após sair e recibos dos quatro tipos de operação. API e Android físico continuam exigindo homologação própria. Detalhes em [offline-access.md](offline-access.md).

O cliente passou a ter somente o transporte da API HTTPS. Foram retirados SDK, funções, esquema e testes do backend anterior, junto com o servidor/emulador SQL antigo, o catálogo fixo de frotas e as configurações de conexão substituídas. O contexto histórico fica em `historico/`; o histórico completo de fontes continua no Git.

As validações compartilhadas de números, capacidade, medidores, fotos, checklist e permissões foram preservadas. Os testes agora exercitam o contrato atual, o transporte HTTP, o login offline, as filas e os recibos. O Android mantém o armazenamento criptografado e recusa enviar pendências de outra conexão. O painel preserva filas antigas sem enviá-las automaticamente. O cache offline inclui os módulos da API e recebe uma nova versão conforme o conteúdo publicado.

Validação desta limpeza: 27 suítes locais e teste de navegador com API/vídeo sintéticos aprovados. Cobrem quatro operações, captura/cancelamento de foto, reinício com pendências, resposta perdida, reconciliação, identidade, histórico e permissões. O workflow Android executa testes unitários Java antes do APK assinado. SQL, ERP, S3 e aparelho físico não foram homologados por esses testes locais.

O banco documentado permanece com 21 tabelas, 233 campos e 44 CHECKs. As últimas revisões físicas consolidaram CHECKs duplicadas e datas tipadas e retiraram campos de pesquisa/legados e medidores simulados. Migrações, baselines e evidências estruturais necessárias foram preservados. A limpeza do cliente não acessou nem modificou SQL Server ou GMAIS.

A API externa ainda precisa seguir o [guia atual](api-v1/guia-adaptacao-api-20261211.md), o [contrato do cliente](api-v1/contrato-cliente-atual.openapi.json) e o [mapa SQL](api-v1/mapeamento-persistencia-20261210.json). Os cadastros oficiais serão fornecidos pelo GMAIS. Imagens ficam no S3, sem tabela nova de fotos no SQL. A publicação do cliente não implanta essas adaptações no servidor.
