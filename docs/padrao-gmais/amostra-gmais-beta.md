# Amostra limitada GMAIS para o beta

## Finalidade e escopo

Cadastros de referência para testes no Supabase exclusivo `app-abencoada-beta`, autorizados em 14/12/2026. Leitura única do GMAIS_ABENCOADA, empresa 2 para entidades que possuem empresa na chave. A empresa global não é inventada para MODELO, MATERI, UNIDAD ou LOCSER. Filiais seguem os valores efetivamente consultados. Acesso administrativo ao snapshot privado; contas do app e API online ainda pendentes.

Não são movimentos, saldos ou cadastros mestres editáveis. Não há sincronização automática, escrita de retorno, cópia de usuários ou senhas, informações financeiras ou imagens. Não se cria hierarquia entre frente, frota e estoque a partir de nomes.

## Entidades, campos e correspondência

Cada tabela PostgreSQL pertence a `gmais_beta`, preservando os identificadores SQL entre aspas. Cada coluna corresponde diretamente ao campo de mesmo nome em `GMAIS_ABENCOADA.dbo`, verificado em catálogo e SELECT limitado em 14/12/2026. Nenhum desses campos é publicado por DTO neste momento.

| Entidade / tabela | Campos PostgreSQL (equivalente SQL Server) | Chave e nulabilidade | Limite da carga |
| --- | --- | --- | ---: |
| Modelo / MODELO | ModCod smallint; ModDes char(30) | PK ModCod; ambos obrigatórios | 10 |
| Frota / FROTAS | Empcod smallint; FroCod integer (int); ModCod smallint; FroFilCod smallint; FroSta smallint; FroTip char(1) | PK Empcod/FroCod obrigatória; demais campos aceitam NULL | 10 |
| Unidade / UNIDAD | UniCod char(2); UniDes char(15) | PK UniCod obrigatória; descrição aceita NULL | 8 |
| Material / MATERI | MatCod integer (int); MatDes char(70); UniCod char(2); MatSta smallint | PK MatCod obrigatória; demais campos aceitam NULL | 8 |
| Local de estoque / LOCEST | Empcod smallint; FilCod smallint; LocCod smallint; LocDes char(40); LocSta smallint | PK Empcod/FilCod/LocCod e descrição obrigatórias; situação aceita NULL | 5 |
| Local de serviço / LOCSER | LseCod integer (int); LseDes char(35) | PK LseCod obrigatória; descrição aceita NULL | 5 |

Prefixos e limites reproduzem a projeção de origem. Espaços de preenchimento à direita são retirados no transporte e recompostos pelo tipo char no destino; conteúdo, maiúsculas e espaços à esquerda são preservados. Não são copiados campos de auditoria com nomes de usuários. Indicadores FroSta/MatSta/LocSta/FroTip são preservados sem presumir seus domínios. Não há decimais ou datas operacionais nessa projeção.

FKs no snapshot: FROTAS.ModCod → MODELO.ModCod e MATERI.UniCod → UNIDAD.UniCod. São vínculos lógicos reforçados no destino; não se afirma que ambos sejam FKs físicas no ERP. As dependências necessárias são incluídas na mesma carga. Nenhuma identidade é gerada ou renumerada. Futuro adapter manterá FroCodApp/UUIDs do modelo operacional separados das chaves ERP.

## Evidências e limites funcionais

- Modelos e unidades selecionados somente como dependências das frotas e materiais escolhidos.
- Materiais selecionados por descrição iniciada em DIESEL, OLEO DIESEL, GASOLINA ou ETANOL. Isso seleciona uma amostra; não implementa classificação oficial, regra de estoque ou validação de situação.
- Locais de estoque filtrados por descrição contendo COMBUST, DIESEL ou POSTO no escopo da empresa. A presença do nome não comprova disponibilidade de material ou registradora.
- LOCSER contém descrições iniciadas em FRENTE e fornece os cinco exemplos de referência. A correspondência com a tela de frentes e os vínculos operacionais continuam a confirmar. Não atribuir uma frente a uma frota por inferência.
- Chaves numéricas e char estão preservadas nesta amostra. Collations SQL Server e PostgreSQL não são presumidas equivalentes; novas chaves textuais e consultas da API exigirão testes específicos antes da integração.

## Auditoria, segurança e manutenção

`gmais_beta.IMPORTACOES` é própria do beta: ImpHash char(64) PK (SHA-256 do conteúdo), ImpFonte text obrigatória e fixa, ImpCapturadoEm timestamptz obrigatório, ImpRecebidoEm timestamptz obrigatório gerado no servidor e ImpContagens jsonb obrigatório. Não armazena os registros da origem em JSON; somente contagens da carga. `beta_admin.migrations` registra ID, hash do arquivo e data da aplicação. Não há metadados de foto.

RLS habilitada e forçada, sem policies públicas; privilégios dos papéis anon, authenticated e service_role revogados no schema e tabelas. Acesso só administrativo nesta etapa. Uma API futura precisa de migration nova com permissões mínimas de servidor. Não colocar chave administrativa no app.

Importação em transação com lock administrativo, parâmetros SQL, limites estritos, validação de escopo e comparação do resultado. Conflito com cadastro existente divergente interrompe a carga inteira; nenhum dado é sobrescrito ou apagado. Reenvio idêntico não duplica registros. Fonte consultada somente por SELECT, com rollback ao terminar.

## Migração e aceite

Migration nova `20261214_0001_gmais_sample.sql`; estado anterior salvo em backup privado antes do commit. Primeiro dry-run revertido e ausência de schema confirmada. Aplicação real comparada campo a campo com a cópia privada; reaplicação inseriu zero cadastros. Testes com papéis anon/authenticated/service_role confirmaram recusa. Alteração experimental revertida preservou descrição original. O teste sintético não contém dados reais.

Conteúdo e backup local ficam em `beta-local/private/`, ignorado pelo Git. Documentação pública mostra estrutura e contagens, sem códigos ou nomes da amostra. Sem remoção automática ou efeito no principal. A API, testes de operações/offline e novo APK são etapas posteriores; esta carga não comprova equivalência funcional com o servidor do Luiz.
