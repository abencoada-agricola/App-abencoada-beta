<img src="android/app/src/main/res/mipmap-xxxhdpi/ic_launcher.png" alt="Ícone do App Abençoada Beta" width="120" height="120">

# App Abençoada Beta

Cópia independente do app principal para testar novas funções antes da integração. Ícone com faixa azul `teste` no rodapé, logo centralizado e instalação Android própria. O beta online usa uma API HTTPS e um banco Supabase exclusivos, com amostra limitada autorizada do GMAIS e configurações próprias de teste.

**[Abrir painel de controle no GitHub Pages](https://abencoada-agricola.github.io/App-abencoada-beta/)** · **[Baixar APK beta 2.0.64](https://github.com/abencoada-agricola/App-abencoada-beta/releases/tag/beta-android-2.0.64)**

Use o login fornecido pelo responsável pelo beta. Senhas, credenciais e dados reais da amostra não são publicados neste repositório ou incluídos no APK. Veja [o guia completo](docs/beta.md).

Aplicativo para registrar **abastecimentos, transferências, ocorrências com fotos e checklists das frotas**, com painel web para gestão e consulta.

Funciona em **Android 8.0 (Oreo) ou superior**, em celulares e tablets. O primeiro login exige internet. Depois, o app mantém a conta conectada e reabre no menu, inclusive offline. Se usar **Sair**, pode entrar novamente sem rede com a conta e a senha já validadas no aparelho. Os registros ficam salvos e são enviados quando a conexão e a autorização permitem; **Registro enviado** confirma o recebimento pelo servidor.

## Acessos

- [Painel online no GitHub Pages](https://abencoada-agricola.github.io/App-abencoada-beta/), com dados carregados após o login.
- [APK beta 2.0.64](https://github.com/abencoada-agricola/App-abencoada-beta/releases/tag/beta-android-2.0.64), instalado separadamente do principal.
- [Supabase, API e limites de compatibilidade](docs/supabase-beta.md).
- Desenvolvimento local opcional: `Iniciar-Beta.ps1` e `http://127.0.0.1:4788`. Esse protótipo continua separado da configuração online.

O beta online não exige computador ligado ou encaminhamento USB. Para compilar: `powershell.exe -NoProfile -ExecutionPolicy Bypass -File Preparar-APK-Beta.ps1 -Online`. Atualize sobre o beta existente, sem desinstalar ou apagar dados.

## Numeração das frotas

O código mostrado no app e no painel segue exatamente a coluna **“Nº”** do cadastro **Frotas** no GMAIS. A seleção atual de teste foi conferida no navegador com o filtro **Ativas**, por consulta, sem editar, inserir, excluir ou executar manutenção no ERP.

- Preservar o número público como texto, incluindo eventuais zeros à esquerda; não usar posição da lista ou uma sequência nova.
- Distinguir número público, chave de origem empresa/frota e `FroId`, que é a chave interna do banco do app.
- O catálogo corrente contém até dez frotas consultadas. Referências e códigos anteriores continuam preservados para históricos, recibos e comandos offline já capturados; não são renumerados para aparentar correspondência.
- Mudanças do catálogo são recebidas ao conectar e atualizar os dados do beta. A URL da API e a instalação permanecem as mesmas.
- Modelos vêm da consulta autorizada; medidores, tipos operacionais e perguntas configurados para teste não comprovam as regras reais do ERP.

## Funções principais

| Função | Para que serve |
| --- | --- |
| Abastecimento | Informa frota, local, material, frente de trabalho opcional, litros e medidores aplicáveis: KM, horas do motor e do elevador. |
| Transferência | Registra o local atual, a leitura final da registradora e o novo local, calculando os litros desde a leitura anterior. |
| Ocorrência | Registra observação ou problema sem exigir frota, local ou material. Fotos dependem do S3 de testes, ainda pendente; não são confirmadas como enviadas enquanto essa integração não existir. |
| Checklist | Identifica a frota e responde às perguntas configuradas, classificando cada item como perfeito, atenção ou crítico. |
| Trabalho offline | Preserva rascunhos e registros pendentes no aparelho e tenta enviá-los novamente, evitando duplicação. |
| Painel web | Consulta históricos, indicadores, filtros e relatórios; acompanha ocorrências e checklists; administra perguntas, providências e permissões do app. |

As funções disponíveis dependem das permissões da conta. Checklist também depende de estar habilitado e ter perguntas configuradas para a frota.

## Comunicação entre app, site e banco

Android e painel usam a mesma **API HTTPS exclusiva do beta**. O painel consulta os registros recebidos do app por essa API. O banco online é PostgreSQL no Supabase; celulares e navegadores não recebem credenciais SQL ou chaves administrativas.

A estrutura operacional foi adaptada do catálogo documentado do SQL Server/API do Luiz: 21 tabelas e 233 campos, com correspondência e testes próprios. Isso não comprova equivalência integral entre os motores ou com a API do principal. Cada função aprovada precisa de revisão e homologação antes da integração; scripts PostgreSQL não são migrations executáveis no SQL Server.

```mermaid
flowchart TD
    APP["App Android"] <-->|"Rascunhos e registros offline"| FILA["Armazenamento no aparelho"]
    APP <-->|"HTTPS: login, catálogos, envios e recibos"| API["API do sistema"]
    SITE["Painel web no GitHub Pages"] <-->|"HTTPS: consultas e gestão"| API
    API <-->|"Leituras e gravações no beta"| SQL[("Supabase / PostgreSQL beta")]
    GMAIS[("GMAIS: somente consulta")] -.->|"Amostra limitada autorizada, sem sincronização automática"| SQL
    API -.->|"Fotos: configuração pendente"| S3["S3 de testes"]
```


Sem internet, o Android guarda os lançamentos. Ao reconectar, envia cada registro e aguarda o recibo da API. Depois de recebido, o registro pode ser consultado no site conforme as permissões do usuário. Não apague os dados do app para resolver uma pendência.

## Botões e telas

<details>
<summary><strong>Aplicativo Android — funções de cada botão</strong></summary>

### Acesso e navegação

| Botão ou indicação | O que faz |
| --- | --- |
| Entrar | Valida usuário e senha na API. Sem rede, permite desbloquear a conta previamente validada no aparelho. |
| Ícone de olho | Mostra ou oculta a senha digitada. |
| Salvar senha | Aparece quando a API exige trocar uma senha temporária; confirma a nova senha e pede novo login. |
| Sair (em Configurações) | Encerra voluntariamente a retomada automática e fecha o acesso visível e volta ao login, preservando rascunhos, fila e acesso offline criptografado. |
| Validar envio / Voltar ao aplicativo | Valida a autorização de envio com internet quando necessária, ou volta ao uso local sem encerrar a conta. |
| Início na barra inferior | Retorna ao menu, preservando rascunhos e pendências. |
| Configurações na barra inferior | Escolhe Claro/Escuro, consulta conexão/envios e versão, e permite sair da conta. |
| Ícone de troca no quadro de local/material/frente | Na tela inicial, abre a seleção dos códigos e da frente para os próximos lançamentos. |
| Salvar seleção | Aplica a escolha e volta ao menu, sem alterar registros já pendentes. |
| Abastecimento | Inicia o lançamento de combustível para uma frota. |
| Transferência | Abre o fechamento da registradora do local atual e a indicação do novo local. |
| Checklist | Abre a identificação da frota para responder ao questionário. |
| Ocorrência na barra inferior | Abre o formulário de observação e foto, inclusive durante outra operação. |
| Continuar | Confirma os códigos solicitados naquela tela e avança. Local e material são pedidos no abastecimento e na transferência; checklist e ocorrência não exigem essa etapa. |
| Voltar | Sai da ocorrência e retorna à tela em que ela foi aberta. |
| Voltar ao menu | Retorna às funções principais. Rascunhos já salvos no aparelho permanecem disponíveis. |
| Conectado / Sem conexão / Enviando | Mostra a situação da comunicação e do envio. |

### Abastecimento e transferência

| Botão | O que faz |
| --- | --- |
| QR Code | Escolhe o abastecimento pela registradora: identifica a frota e calcula os litros pela diferença entre a leitura final e a anterior. Também permite digitar o código da frota. |
| Abrir câmera | Abre o leitor de QR Code da frota. |
| Digitar dados do abastecimento | Escolhe a entrada manual: informa o código da frota, os medidores aplicáveis e os litros diretamente. |
| Selecionar frota | Busca a frota pelo código informado no catálogo disponível no aparelho. |
| Alterar local / frente | Reabre o local, material e frente de trabalho do abastecimento, preservando os demais dados da correção ou rascunho. |
| Salvar abastecimento | Valida os dados e salva o lançamento na fila do aparelho para envio. |
| Corrigir e enviar | Salva a correção de um abastecimento devolvido para revisão, mantendo sua identificação de envio. |
| Confirmar transferência | Salva o local atual, a leitura final e o novo local na fila para envio. |

### Ocorrência e foto

| Botão | O que faz |
| --- | --- |
| Adicionar foto | Abre a câmera para anexar uma foto à ocorrência. |
| Tirar foto | Captura a imagem exibida na câmera. |
| Cancelar | Fecha a câmera sem anexar uma nova foto. |
| Galeria | Permite escolher uma imagem já existente no aparelho. |
| Remover foto | Retira a imagem anexada ao rascunho da ocorrência. |
| Salvar ocorrência | Salva a observação e a foto, quando anexada, na fila para envio. |

### Checklist e pendências

| Botão ou indicação | O que faz |
| --- | --- |
| Ler QR Code | Identifica a frota para abrir suas perguntas de checklist. |
| Digite a frota | Mostra o campo para informar o código da frota manualmente. |
| Perfeito / Atenção / Crítico | Registra a situação de cada item do checklist. Todas as perguntas precisam de resposta. |
| Enviar checklist | Salva as respostas e a versão das perguntas na fila do aparelho e inicia a tentativa de envio. |
| Enviar, em Aguardando envio | Tenta sincronizar os registros pendentes; respeita bloqueios e intervalos de nova tentativa. |
| Conferir e corrigir | Reabre um registro recusado para revisão quando a correção é permitida. Envios ainda sem confirmação não são alterados livremente. |
| Salvo no aparelho | O registro está guardado localmente e aguarda envio; ainda não confirma gravação no servidor. |
| Registro enviado | A API confirmou o recebimento do registro. |

</details>

<details>
<summary><strong>Painel web — funções das telas e dos botões</strong></summary>

O painel é destinado à gestão. A captura dos quatro tipos de registro acontece no aplicativo Android; as consultas e ações abaixo dependem da autorização do usuário e da implementação da API.

| Tela ou botão | O que faz |
| --- | --- |
| Entrar / Sair | Inicia ou encerra a sessão do painel. |
| Visão geral | Apresenta volumes, quantidade de abastecimentos, gráficos, médias e registros recentes. |
| Período | Altera o intervalo utilizado nos indicadores da visão geral. |
| Abastecimentos | Lista o histórico de combustível e permite consultar cada lançamento. |
| Transferências / Ocorrências | Exibe os movimentos e as observações recebidas, com consulta de detalhes e foto quando disponível. |
| Pesquisa e filtros | Selecionam registros por frota, operador, datas e situação, conforme a tela. |
| Limpar filtros | Retira os filtros de transferências ou ocorrências e volta a mostrar a listagem completa disponível. |
| Detalhes / Ver abastecimentos / Ver todas | Abrem o registro, o histórico da frota ou a listagem correspondente. |
| Exportar | Baixa os abastecimentos selecionados em CSV, para uso em planilhas. |
| Imprimir | Abre a impressão do relatório de abastecimentos. |
| Frotas | Consulta códigos, nomes, modelos, medidores, capacidade e histórico das frotas fornecidas ao app. |
| Gerar QR Code | Mostra o QR da frota para identificação no Android. |
| Baixar QR Code / Imprimir etiqueta | Salva a imagem do QR ou imprime a etiqueta daquela frota. |
| Imprimir QR Codes | Prepara as etiquetas das frotas ativas. |
| Checklist / Checklists recebidos | Consulta questionários respondidos e itens que exigem atenção. |
| Ver itens em aberto / Itens críticos / Itens de atenção | Abrem ou filtram os problemas de checklist que ainda não têm providência registrada. |
| Todos | Retira a seleção por tipo de item pendente no checklist. |
| Ver respostas | Abre as respostas e as providências de um checklist. |
| Baixar PDF | Gera o relatório do checklist selecionado. |
| Configurar perguntas | Abre o questionário de cada frota. |
| Copiar | Carrega perguntas de outra frota no editor; a cópia precisa ser salva. |
| Adicionar pergunta / Remover | Inclui ou retira uma pergunta no editor do questionário. Não apaga respostas históricas. |
| Salvar perguntas | Publica uma nova versão do questionário, preservando os checklists já respondidos. |
| Registrar troca / serviço | Abre o registro de uma providência para um item com atenção ou crítico. |
| Marcar como resolvido | Grava o serviço informado, seu responsável e a data da resolução. |
| Configurações / Salvar regras | Consulta as regras e salva a opção de permitir datas futuras. A conferência de medidores aparece como consulta no cliente atual. |
| Permissões / Salvar permissões | Ajusta o perfil e as funções específicas do app para uma conta, conforme a autorização. Não altera o cadastro oficial do ERP. |
| Sino de notificações | Mostra avisos de novos registros recebidos. |
| Ativar aviso do navegador | Solicita permissão para exibir notificações no navegador. |
| Ver pendências / Sincronizar agora | Consulta pendências preservadas naquele navegador ou atualiza os dados do painel. Não envia a fila de um celular à distância. |
| Excluir registro / Confirmar exclusão | Retira uma operação das listas e totais mediante motivo, preservando seu histórico. |
| Excluídos / Restaurar | Consulta operações excluídas e permite restaurá-las quando autorizado. |
| Fechar ou X | Fecha a janela de detalhes ou de configuração. |

Usuários, frotas e materiais oficiais serão mantidos na origem GMAIS. O painel não oferece um segundo cadastro mestre desses dados.

</details>
