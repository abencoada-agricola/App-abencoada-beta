# Design do App Abençoada Beta

Interface aprovada em esboços e autorizada para implementação em 18/12/2026.

- Somente tema verde, fundo #193C2B e botões verde-claros.
- Ocorrência e Sair no cabeçalho. Sem barra inferior, tela de configurações ou opção de modo claro.
- Caixa compacta de local, material e frente, com ícones SVG locais, borda de 3 px e troca circular com área de toque de 44 px.
- Nas operações, caixa ao lado da seta Voltar: botão branco de 52 × 52 px, seta preta, bordas de 18 px. Não esticar o botão até a altura da caixa.
- Frota em destaque com 34 px, sem foto ou nome do veículo. Rótulos curtos, centralizados e em caixa alta.
- Campos brancos, texto preto de 24 px sem negrito e bordas de 18 px; rótulos de 22 px. Leituras anteriores aparecem como texto grande, sem caixa editável.
- Na seleção, mostrar código e nome de local/material disponíveis no cadastro offline, com reticências quando faltar espaço. Ao editar, manter código numérico, zeros à esquerda, sugestões e validação. Persistir somente os códigos existentes.
- Campos de código/KM abrem teclado numérico; litros e horímetros usam entrada decimal; frente mantém texto.
- Botão principal menor, centralizado e distante do retorno, com texto SALVAR (CONTINUAR nas etapas de seleção e TRANSFERIR na transferência). Menu com espaçamento de 30 px entre ações.
- Telas menores e teclado aberto permitem rolagem. Sem fontes, imagens de frota ou ícones carregados da internet.
- Na seleção de local/material/frente, priorizar os três campos e a ação juntos sem rolagem com o teclado fechado: espaços proporcionais à altura disponível, campos de 52–64 px, sem grande margem acima de Salvar/Continuar. Em paisagem baixa e larga, campos em três colunas. Preservar rolagem de apoio para teclado, mensagens, acessibilidade e pendências.
- No início, local, material e frente em três linhas verticais; troca circular à direita. Nos fluxos, manter o resumo compacto ao lado de Voltar.
- Escolher frota por um único campo de número com sugestões pelo prefixo digitado, sem seletor separado. Sugestões usam catálogo ativo offline; tocar preenche o código e Continuar confirma. Manter QR.
- Na escolha da frota, não mostrar botão Digitar frota: o campo branco já fica disponível para digitação direta. QR e Continuar permanecem.
- Caixa inicial dinâmica com altura mínima de 144 px: sem avisos, local/material/frente ficam à esquerda e a troca circular à direita. Com pendências, envio em andamento, revisão ou validação da conta, substituir o conteúdo por SVG e aviso centralizados, sem botão de troca. Avisos usam borda dourada e o mesmo espaço do resumo. Tocar leva aos detalhes ou à validação; controles de envio/correção permanecem disponíveis abaixo. A caixa só volta ao contexto após a confirmação real e retirada da fila. Não alterar estados ou apagar registros para mudar a apresentação.
- Preservar recursos, permissões, configurações operacionais, rascunhos, filas e recibos.
- Nunca usar vermelho. Não alterar o app principal.
