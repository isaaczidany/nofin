# NØ·FIN: decisões de design

## Princípios (em ordem: o de cima vence quando dois brigam)

1. **Um número por tela.** O "Pode gastar" é o herói da tela inicial. Todo o resto apoia esse número.
2. **Vermelho é alarme.** Só aparece em risco: limite perto do fim, orçamento estourado, conta atrasada, erro. A única exceção é o ponto da marca.
3. **Ponto só onde há dado.** A matriz de pontos desenha números, o anel do limite, barras e o horizonte de gastos. Nunca é enfeite. O horizonte de fundo só aparece na área vazia, abaixo do conteúdo, e nunca passa atrás de texto.
4. **O dinheiro fica no aparelho.** Sem internet, dados cifrados, bloqueio automático.

## Marca

`NØ·FIN` em Doto. O símbolo é um Ø em matriz de pontos 9×9 com o ponto central vermelho, que é o "·" do nome. O ícone do app é o símbolo branco sobre preto, na versão adaptativa do Android.

## Tokens

| Grupo | Valores |
|---|---|
| Cor | `--bg` `--surface` `--ink` `--muted` `--line` `--field` `--accent` `--danger`, cada um com valor claro e escuro via `light-dark()` |
| Tipo | Doto 900 para números e marca. Space Mono 400/700 para o resto. Escala 1,25: 12, 14, 16, 20, 25, 39, 49 px. Corpo de 16 px |
| Espaço | Base 4: 4, 8, 12, 16, 24, 32, 48 |
| Forma | Raio 12 (campos), 24 (blocos), pílula (botões). Toque mínimo de 48 px |
| Movimento | 120, 200 e 300 ms. Entrada desacelera, saída acelera. "Reduzir movimento" zera as durações |

## Abertura

Ao abrir o app, o Ø de pontos surge do desfoque e cresce com um leve repique, enquanto cópias do anel se espalham para cima e para baixo e somem. Em seguida o nome é digitado como num terminal, `> NØ·FIN`, com o cursor piscando. Depois a tela some com um leve zoom. São cerca de 2,9 s. Um toque pula a abertura, e com "reduzir movimento" ela não aparece.

O contraste foi conferido nos dois temas: o texto fica acima de 4,5:1 e a borda dos campos acima de 3:1.

## Padrões

- **Android:** barra inferior com 4 destinos e rótulos, mais o botão de ação (+) na própria barra, à direita: ele nunca flutua sobre o conteúdo. No Início sem limite definido o + some, porque a ação principal é Definir limite. O botão Voltar do sistema fecha a folha aberta e depois volta pelas telas.
- **Tela larga (tablet):** trilho lateral com o botão "Lançar" no topo e a tela inicial em duas colunas.
- **Formulários:** rótulo sempre visível acima do campo. O erro aparece junto do formulário, marca o campo (borda de alarme) e mantém o que você digitou.
- **Folhas:** todas seguem o mesmo molde: título, campos com rótulo, rodapé fixo com `Cancelar` (1/3) e a ação principal com verbo específico (2/3, no alcance do polegar). Escolhas curtas (tipo, categoria) são botões de um toque, não listas. Lançar gasto/ganho: valor em Doto primeiro, categoria da última vez já marcada, data de hoje.
- **Perfil:** seções por frequência de uso (grupos, dados, widgets, preferências, segurança). Cada ação diz o que faz numa linha; idioma e tema são segmentados.
- **Editar e excluir lançamento:** tocar na linha abre a folha de lançar em modo edição (valores preenchidos, tipo e categoria corrigíveis, `Salvar alterações`, e `Excluir` como botão secundário). Não há X em cada linha. Vale para Gastos e para Últimos lançamentos do Início. Contas fixas, dívidas, metas e categorias mantêm o X, que fica oculto quando só há um grupo.
- **Excluir:** sem caixa de confirmação. Um aviso com Desfazer fica na tela por 6 segundos. Exceção: descartar uma importação já corrigida pede confirmação na própria barra.
- **Alvos de toque:** 48 px no mínimo em tudo que se toca (abas, Pagar, Desfazer, segmentados, botões de estado vazio). O Pagar é o mesmo componente em Início, Fixos e Parcelas.
- **Botão principal da folha:** sempre ativo. Faltou o valor, o erro aparece junto do campo. Categorias terminam com o chip `+ Nova`, que abre a folha de categoria e volta com ela marcada.
- **Ação sem volta:** o código de recuperação pede um segundo toque no próprio botão.
- **Cor de alarme:** vermelho nunca sozinho. Alarmes levam ícone ou peso (negrito). No Comparar, vermelho só para gasto que subiu e passou do orçamento.
- **Importação sem regra:** linha sem regra de categoria e sem aprendizagem vem sem categoria ("Escolher categoria"), marcada como atenção. "Preencher N sem categoria com..." aplica uma categoria às vazias (por tipo). Importar fica bloqueado, com o motivo escrito ao lado. Importar extrato mora só em Gastos > Mês e nos Primeiros passos.
- **Sem emoji:** só ícones SVG do app (alerta, check), nunca caracteres que o Android troque por emoji.
- **Calendário (Gastos > Mês):** grade de 7 colunas; o ponto tem 4 tamanhos conforme a posição do dia entre os dias com gasto, sem vermelho; hoje tem contorno. Tocar filtra a lista e mostra o total do dia; tocar de novo limpa.
- **Comparar:** no mês atual vale "Até dia N" por padrão (ou "Mês inteiro"), e o título diz qual. Abaixo do número principal, os gastos de 6 meses em colunas de pontos, com mês e valor em texto (em reais inteiros; o exato está nas tabelas e no resumo para leitor de tela) e base zero.
- **Pagar em Fixos e Dívidas:** sólido só quando atrasado; os demais em contorno, do mesmo tamanho. A ação "Nova ..." do cabeçalho é em contorno.
- **Metas:** um botão "Guardar ou retirar" abre o campo. Meta batida é texto com check, sem comemoração.
- **Descrição da aba:** aparece só no estado vazio.
