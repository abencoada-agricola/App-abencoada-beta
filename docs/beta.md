# Abençoada Beta

Criado em 14/12/2026 a partir de `abencoada-agricola/App-Abencoada`, commit `21554835580abc9542397cbd3ba47665b7a21d91` (main publicado). Alterações não publicadas da pasta original não foram copiadas. O histórico Git foi preservado para facilitar a integração futura.

## Versão online atual

O APK beta **2.0.65**, código 65, usa a API HTTPS exclusiva do Supabase. Instalado como atualização no Nothing Phone A063, sem desinstalar ou limpar dados. Não precisa da API local, computador ligado ou encaminhamento USB para se conectar. O primeiro login requer internet; filas, rascunhos e acesso offline continuam protegidos pelo app.

O catálogo contém a amostra autorizada do GMAIS e configurações próprias de teste: dez frotas, oito materiais, dois locais e cinco sugestões de frente. As frotas aparecem numa seleção explícita com código/nome no abastecimento e no checklist, mantendo digitação e QR. Login administrativo configurado pelo usuário, com acesso guardado somente em `beta-local/private/acesso-admin.txt`. Nenhuma senha no APK ou nesta documentação.

Compilar para o ambiente online: `powershell.exe -NoProfile -ExecutionPolicy Bypass -File Preparar-APK-Beta.ps1 -Online`. Sem `-Online`, o script mantém o protótipo local descrito abaixo. Detalhes e limites de compatibilidade: [supabase-beta.md](supabase-beta.md). Fotos continuam pendentes de S3 de testes; não usar banco ou bucket do principal.

Validação: testes do app/Java aprovados, 31 chamadas ao endpoint HTTPS, login/contexto e ocorrência confirmada no banco a partir do Nothing Phone sem reverse USB. Antes de cada atualização foram conferidas filas vazias; backup privado preservado. Na 2.0.58 foram selecionadas frotas reais da amostra nos dois fluxos no aparelho, sem gravar operações adicionais nesse teste. A edição de medidores/tipos é configuração exclusiva do beta, sem inferir regras do ERP.

O menu da 2.0.59 tem quadro compacto sem título, ícone pequeno para troca de local/material/frente e botões principais centralizados. Atualização sobre a 2.0.58 validada no Nothing Phone A063: mesma assinatura, backup privado, 62 arquivos de persistência idênticos durante a instalação e um rascunho preservado após reabrir. Não houve desinstalação, limpeza de dados ou alteração no principal.

Na 2.0.60, os rótulos “Local do material” e “Material” passam de 10 para 12 px. Atualização instalada sobre a 2.0.59, com backup privado e 60 arquivos de persistência idênticos durante a instalação.

Na 2.0.64, o design aprovado oferece tema claro cinza com botões verde-escuros e tema escuro verde. A barra inferior contém Início, Ocorrência e Configurações. Configurações usa somente dois botões de aparência (Claro/Escuro), conexão/envios, versão e Sair, sem botão Voltar. A escolha fica salva somente no BETA. Atualização instalada com backup privado, arquivos de persistência idênticos durante a instalação e dados operacionais idênticos após testar os dois temas e reiniciar.

Na 2.0.65, por solicitação do usuário, foi restaurada a interface da 2.0.60: somente fundo verde, Ocorrência e Sair no cabeçalho, sem barra inferior, configurações ou modo claro. Quadro compacto, ícone de troca e fontes maiores mantidos. Atualização sobre a instalação existente, sem desinstalação ou limpeza de dados.

## Identidade e isolamento

### Painel no GitHub Pages

Endereço do painel beta: `https://abencoada-agricola.github.io/App-abencoada-beta/`. O workflow `.github/workflows/pages.yml` publica somente `dist/`, compilado com a variável de repositório `BETA_PANEL_API_V1_URL` apontando para a API HTTPS beta. Essa variável é independente da configuração de publicação do APK.

O painel exige o mesmo login do beta para consultar frotas, abastecimentos, transferências, ocorrências, checklists e permissões. Os dados ficam no Supabase e não são incorporados ao site estático ou repositório. A publicação do painel não libera acesso anônimo ao banco.

Armazenamento web separado: IndexedDB `abencoada-diesel-beta-web`, cache `abencoada-beta-pages-*` e tema `abencoada-beta-web-theme`. O worker usa o escopo do projeto e preserva caches do principal. Não copiar ou limpar o IndexedDB legado de outros painéis para resolver problemas de login/sincronização.

### Repositório e aplicativo

- Repositório: https://github.com/abencoada-agricola/App-abencoada-beta
- Pasta: `C:\Users\Usuario\Documents\App-abencoada-beta`.
- Nome de instalação: **Abençoada Beta**; applicationId: `br.com.abencoada.diesel.beta`. O namespace Java original é mantido para reutilizar os componentes sem mudar o app principal.
- Ícone com logo original centralizado na área branca e faixa azul no rodapé com texto `teste`. Matriz: `assets/beta/app-icon.svg`, com PNG e variantes Android, favicon e PWA. As telas e os fluxos funcionais vieram do app principal.
- App principal e beta têm instalações, sessões, permissões Android e filas próprias. Não importar a fila do principal, desinstalá-lo ou apagar seus dados.
- API principal bloqueada em `scripts/api-v1-config.mjs`. Não existe URL de produção como fallback. Esse bloqueio do hostname conhecido é uma proteção contra erro de configuração, não uma garantia sobre um servidor arbitrário: qualquer futura URL precisa apontar para recursos efetivamente separados.

## Ambiente local

Requisitos: Windows, Node.js 22 ou posterior, npm, SQL Server local ativo, `sqlcmd` e uma conta Windows autorizada a criar o banco beta. A autenticação SQL usa a conta Windows; nenhum login SQL ou senha do servidor é copiado.

Na raiz, após `npm ci`, execute:

```powershell
.\Iniciar-Beta.ps1
```

O script prepara somente o banco `APP_ABENCOADA_BETA`, aplica as migrations novas de `beta-local/migrations`, compila as interfaces e inicia a API em loopback. Executar novamente preserva a senha, os cadastros e os registros existentes. Não executa os instaladores SQL históricos do principal.

- Painel: http://127.0.0.1:4788
- Interface mobile no computador: http://127.0.0.1:4788/mobile/
- Verificação do ambiente: http://127.0.0.1:4788/health
- Usuário: `beta`. A senha aleatória fica somente em `beta-local/private/acesso.txt`, ignorado pelo Git. Não publicá-la.
- Frota fictícia: `900000`; locais `900001` e `900002`; material `900003` (DIESEL DE TESTE). São códigos exclusivos de teste, sem correspondência ERP presumida. As referências alfanuméricas antigas permanecem no banco para preservar históricos e recibos; não aparecem no catálogo de novas capturas, pois os campos atuais do app aceitam somente números.
- Para executar em segundo plano: `.\Iniciar-Beta.ps1 -Background`. Logs e PID ficam em `beta-local/`, fora do Git. A API foi iniciada assim neste computador; não foi configurada inicialização automática do Windows.

A API só escuta `127.0.0.1`, rejeita hosts/origens externos e não permite acesso público. Ela usa parâmetros SQL, hashes scrypt nas senhas, hashes dos tokens, expiração/revogação de sessão, autorização por usuário/perfil, recibos duráveis e uma transação para cada envio. As operações e respostas têm colunas relacionais; não se grava JSON de negócio no banco. `BETA_AUDITORIA` preserva ações de envio, remoção, restauração e providências. São estruturas exclusivas do beta, sem equivalência ERP presumida.

O contrato HTTP acompanha os caminhos consumidos pelo cliente, mas este servidor é uma implementação inicial para testes locais. Não comprova paridade com a API do fornecedor, homologação das regras reais de estoque/medidores, multiempresa, concorrência de estoque ou prontidão para produção. Não expor à internet nem colocar dados reais neste ambiente. O processo usa as permissões da conta Windows local.

### Modelagem exclusiva do ambiente local

| Estrutura | Finalidade e correspondência HTTP |
| --- | --- |
| BETA_AMBIENTE / BETA_REGRAS | Marcador de isolamento e regra `allow_future_date`. |
| BETA_USUARIOS / BETA_SESSOES / BETA_DISPOSITIVOS | Conta fictícia, autorização local e dispositivo. Sem importação ERP. |
| BETA_FROTAS / BETA_LOCAIS | Referências fictícias para bootstrap: `FroCod` corresponde a `fleet_code`; `LocCod`/`MatCod`, a `local_code`/`material_code`. |
| BETA_PERGUNTAS / BETA_RESPOSTAS | Versões do modelo, perguntas e snapshots de respostas/providências. IDs são UUIDs do contrato. |
| BETA_OPERACOES | `OpeEnvio` é `submission_id` único, preservado no reenvio; `OpeId`, o recibo interno. Colunas próprias para os quatro tipos, datas, medidores e contexto. |
| BETA_AUDITORIA | Eventos do ambiente beta, sem reescrever recibos ou apagar históricos. |

As 11 tabelas são exclusivas do teste local, não réplicas das tabelas aplicadas no principal nem correspondências oficiais com GMAIS. Códigos são Unicode/texto, sem conversão para uma identidade ERP presumida. Quantidades usam `decimal(18,8)` para manter as oito casas aceitas pelo cliente; permissões são `bit`, eventos são `datetimeoffset` e a data do abastecimento é `date`. Frente de trabalho mantém o limite de 120 caracteres. Os demais limites estão explícitos na migration e nos validadores locais; exigem revisão antes de qualquer uso além dos testes fictícios. Nenhuma migration histórica aplicada foi editada.

Fotos dependem de S3 de testes, ainda não configurado. Um envio com foto recebe `503 S3_NOT_CONFIGURED`, sem recibo: o app mantém a pendência para reenvio. Não há tabela de fotos, imagem/base64 no SQL ou cópia de buckets reais. Ocorrências sem foto funcionam. Não foram consultados ou alterados registros do GMAIS nem do banco principal.

## APK e celular

A versão **2.0.56** usa faixa azul com texto **teste**, encostada no rodapé, e logo centralizado na área branca. Validada em vários tamanhos no emulador Android. [Baixar APK beta](https://github.com/abencoada-agricola/App-abencoada-beta/releases/download/beta-local-android-2.0.56/abencoada-beta.apk). Atualize sobre a instalação beta existente; não é necessário desinstalar ou apagar dados.

Execute `.\Preparar-APK-Beta.ps1` com JDK 21, Android SDK e dependências instalados. O script usa as versões de `app-version.json`, executa testes Java e gera `output/beta/abencoada-beta.apk`. `JAVA_HOME` e `ANDROID_HOME` podem ser informados antes da execução. A chave debug local permanece a mesma entre builds neste computador.

O APK local usa `http://127.0.0.1:4788`. Com o celular conectado por USB e a depuração USB autorizada:

```powershell
adb reverse tcp:4788 tcp:4788
adb install -r output/beta/abencoada-beta.apk
```

Reaplicar `adb reverse` após reconectar ou reiniciar o celular. O computador precisa estar ligado e a API executando. A permissão HTTP existe somente no manifesto `debug`; builds release continuam exigindo HTTPS. A instalação física e os recursos de câmera/QR/notificação exigem conferência no aparelho. Não há acesso remoto por rede móvel nesta etapa.

Para refazer a comunicação USB de forma guiada, execute `.\Conectar-Celular-Beta.ps1` na raiz. O comando verifica a API beta e um aparelho autorizado, configura somente a porta de testes e preserva os dados existentes. Com vários aparelhos conectados, informe `-Serial`.

Validado no Nothing Phone A063, Android 17, com APK 2.0.56: login admin, captura dos quatro tipos sem foto, persistência da fila após reinício sem acesso à API e envio sem duplicação ao restaurar a conexão USB. A conta admin deste computador é uma configuração local, separada da conta fictícia inicial beta; nenhuma senha foi incluída no Git ou APK. Câmera/QR e S3 de fotos não foram homologados por essa verificação.

## Testar e integrar

```text
npm test
npm run test:beta-local
npm run test:browser
```

`test:beta-local` exige a preparação do SQL local. Cria somente registros e usuários fictícios no banco beta; os registros permanecem como evidência de teste. `test:browser` usa sua própria API/vídeo sintéticos e requer Chrome/Playwright. Depois dos testes, execute novamente `Iniciar-Beta.ps1` para recompilar com a API local correta.

O CI `Beta checks` executa os testes independentes do SQL em pushes e PRs. O painel usa GitHub Pages e `BETA_PANEL_API_V1_URL`. A publicação automática de APK continua dependendo de `BETA_API_V1_URL` e dos segredos de assinatura próprios deste repositório, sem copiar as chaves do principal ou trocar a assinatura local das instalações existentes. Credenciais e banco de produção não foram copiados.

Novas funções devem ficar em branches `codex/<funcao>` deste repositório e passar pelos testes e pela conferência no aparelho. Depois da aprovação, criar um PR de integração no principal ou transportar os commits funcionais selecionados. Excluir dessa integração a identidade beta, ícones beta, API/banco locais e configuração de publicação beta. Não fazer merge automático de toda a main beta no principal.

O remoto `upstream` local permite consultar o principal e tem push desabilitado; `origin` aponta para o beta. Nenhum push foi feito no principal.

## Validação inicial

`npm test` aprovado. Integração SQL/HTTP local aprovada para login, bootstrap, dispositivos, quatro operações, persistência após reinício, reenvio concorrente, conflito de payload, recuperação de recibo, autorização por conta, remoção/restauração, CORS e recusa de foto sem S3. Esses testes são uma base para evoluir o ambiente e não substituem testes das regras completas da API hospedada.

Também aprovados: teste de navegador com API/vídeo sintéticos herdado do principal; `tests/beta-local-browser.mjs` com login mobile, menu e histórico do painel usando o SQL beta real; testes unitários Java e compilação do APK debug `2.0.54` (código `54`). Identidade e assinatura do APK verificadas. Não houve instalação ou homologação física no celular. Graphify atualizado em modo AST, com limitações de extração de Gradle/PowerShell registradas no relatório local.
