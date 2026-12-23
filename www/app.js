'use strict';
// NØ·FIN: controle financeiro offline. Os dados ficam cifrados no aparelho (AES-GCM),
// com a chave protegida pela senha (PBKDF2) e por um código de recuperação.
const $ = (s, r = document) => r.querySelector(s);
/* ---------- idioma ---------- */
const LANG = (() => { try { return localStorage.getItem('nofin:lang') || (navigator.language || '').slice(0, 2) == 'en' && 'en' || 'pt'; } catch { return 'pt'; } })();
const LOC = LANG == 'en' ? 'en-US' : 'pt-BR', DEC = LANG == 'en' ? '.' : ',';
const EN = {"Pode gastar":"Left to spend","sem limite definido":"no limit set","Definir limite":"Set limit","Ajustar limite":"Adjust limit","Ganhos":"Income","Gastos":"Expenses","Fixos a pagar":"Bills due","Parcelas a pagar":"Installments due","Resumo do mês em reais":"Month summary in reais","Primeiros passos":"Getting started","Definir quanto pode gastar no mês":"Set how much you can spend this month","Registrar o primeiro gasto ou ganho":"Log your first expense or income","Cadastrar uma conta fixa, como aluguel":"Add a recurring bill, like rent","Fazer":"Do it","Gastos por categoria":"Spending by category","Nenhum gasto neste mês.":"No expenses this month.","Últimos lançamentos":"Latest entries","Toque em + para registrar o primeiro lançamento.":"Tap + to log your first entry.","digite ajuda para listar comandos":"type help to list commands","Linha de comando":"Command line","Sem categoria":"No category","Mês":"Month","Fixos":"Bills","Dívidas":"Debts","Metas":"Goals","Lançamentos do mês e quanto você quer gastar em cada categoria.":"This month's entries and how much you want to spend per category.","Contas que se repetem todo mês, como aluguel e internet.":"Bills that repeat every month, like rent and internet.","Compras parceladas e valores que você deve.":"Installment purchases and money you owe.","Quanto você quer juntar e até quando.":"How much you want to save, and by when.","Lançamentos":"Entries","Nada neste mês.":"Nothing this month.","Lançar":"Add","Categorias e orçamentos":"Categories and budgets","gasto":"expense","ganho":"income","Categoria":"Category","Orçamento do mês (R$)":"Monthly budget (R$)","Definir orçamento":"Set budget","Nova categoria":"New category","Farmácia":"Pharmacy","Tipo":"Type","Gasto":"Expense","Ganho":"Income","Criar categoria":"Create category","Fixos do mês":"This month's bills","Nenhuma conta fixa ainda.":"No recurring bills yet.","Desfazer":"Undo","Pagar":"Pay","Receber":"Receive","Nova conta fixa":"New recurring bill","Nome":"Name","Aluguel":"Rent","Valor (R$)":"Amount (R$)","Dia do vencimento":"Due day","Criar conta fixa":"Create bill","Parcelas do mês":"This month's installments","Nenhuma parcela vence neste mês.":"No installments due this month.","Nenhuma dívida cadastrada.":"No debts yet.","+ valor":"+ amount","Somar":"Add","Nova dívida":"New debt","Notebook":"Laptop","Valor total (R$)":"Total amount (R$)","Parcelas":"Installments","1 = pagamento único":"1 = single payment","Criar dívida":"Create debt","Nenhuma meta ainda.":"No goals yet.","+/− R$":"+/− R$","Guardar":"Save","Nova meta":"New goal","Viagem":"Trip","Valor alvo (R$)":"Target (R$)","Já guardado (opcional)":"Already saved (optional)","Prazo (opcional)":"Deadline (optional)","Criar meta":"Create goal","Comparar com o mês anterior":"Compared with last month","Em R$":"In R$","Variação":"Change","Dados cifrados neste aparelho. O app não usa internet.":"Data encrypted on this device. The app does not use the internet.","Aparência e acesso":"Appearance and access","Tema: ":"Theme: ","do sistema":"system","claro":"light","escuro":"dark","Bloquear agora":"Lock now","O app se bloqueia sozinho após 5 minutos sem uso.":"The app locks itself after 5 minutes of inactivity.","Grupos":"Groups","Ativo":"Active","Abrir":"Open","Nenhum grupo.":"No groups.","Novo grupo":"New group","Casa":"Home","Criar grupo":"Create group","Segurança":"Security","Senha atual":"Current password","Nova senha":"New password","Trocar senha":"Change password","Gerar novo código de recuperação":"Generate a new recovery code","O código antigo deixa de funcionar.":"The old code stops working.","Backup":"Backup","Sem internet, seus dados só existem neste aparelho. Faça um backup cifrado e guarde o texto em outro lugar.":"Without internet, your data only exists on this device. Make an encrypted backup and keep the text somewhere else.","Fazer backup":"Make backup","Restaurar backup":"Restore backup","Idioma":"Language","Mudar idioma":"Change language","Entrar":"Sign in","Criar conta":"Create account","Abrindo o cofre…":"Opening the vault…","Criando o cofre…":"Creating the vault…","Controle financeiro offline. Seus dados ficam cifrados neste aparelho.":"Offline money tracker. Your data stays encrypted on this device.","Usuário":"Username","Código de recuperação":"Recovery code","Senha":"Password","Mostrar senha":"Show password","Esconder senha":"Hide password","Use pelo menos 8 caracteres. Sem a senha e sem o código de recuperação, ninguém abre os dados, nem você.":"Use at least 8 characters. Without the password and the recovery code, nobody can open the data, not even you.","Esqueci minha senha":"I forgot my password","Voltar":"Back","Novo lançamento":"New entry","Data":"Date","Descrição (opcional)":"Description (optional)","Almoço":"Lunch","Cancelar":"Cancel","Salvar":"Save","Quanto pode gastar":"How much you can spend","Tipo de limite":"Limit type","Valor fixo":"Fixed amount","% dos ganhos":"% of income","Valor por mês, ou porcentagem dos ganhos":"Amount per month, or percentage of income","1000 ou 70":"1000 or 70","Com % dos ganhos, cada ganho lançado no mês aumenta o limite.":"With % of income, each income you log this month raises the limit.","Anote este código em papel ou num gerenciador de senhas. Ele é a única forma de entrar se você esquecer a senha, e não aparece de novo.":"Write this code on paper or in a password manager. It is the only way in if you forget your password, and it will not be shown again.","Sua senha tem menos de 8 caracteres. Troque em Perfil, Segurança.":"Your password has fewer than 8 characters. Change it in Profile, Security.","Anotei o código":"I saved the code","Texto cifrado":"Encrypted text","Copiar texto":"Copy text","Fechar":"Close","Senha do backup":"Backup password","Pode ser diferente da senha da conta. Sem ela, o backup não abre.":"It can differ from your account password. Without it, the backup will not open.","Gerar backup":"Create backup","Texto do backup":"Backup text","Os grupos atuais são substituídos. Você pode desfazer logo depois.":"Your current groups are replaced. You can undo right after.","Restaurar":"Restore","Início":"Home","Comparar":"Compare","Perfil":"Profile","Principal":"Main","Lançar gasto ou ganho":"Add expense or income","Mês anterior":"Previous month","Próximo mês":"Next month","Excluir":"Delete","Painel":"Panel","Tudo calmo. Seu gato está feliz.":"All calm. Your cat is happy.","Segue o plano.":"On track.","Ritmo acelerado. O gato está de olho.":"Spending fast. The cat is watching.","Quase no limite. O gato está nervoso.":"Almost at the limit. The cat is nervous.","Limite estourado. O gato desmaiou.":"Limit exceeded. The cat fainted.","Defina quanto pode gastar no mês para começar.":"Set how much you can spend this month to start.","Orçamento de ":"Budget for "," estourado.":" exceeded.","Lance um ganho para liberar ":"Log an income to unlock ","% dele como limite.":"% of it as your limit.","Não foi possível salvar. Libere espaço no aparelho e tente de novo.":"Could not save. Free up space on the device and try again.","Use de 2 a 24 letras minúsculas, números, ponto, hífen ou _.":"Use 2 to 24 lowercase letters, numbers, dot, hyphen or _.","Esse usuário já existe neste aparelho.":"That username already exists on this device.","A senha precisa de pelo menos 8 caracteres.":"The password needs at least 8 characters.","Muitas tentativas. Espere ":"Too many attempts. Wait ","Usuário ou senha incorretos.":"Wrong username or password.","Usuário ou código incorretos.":"Wrong username or code.","A nova senha precisa de pelo menos 8 caracteres.":"The new password needs at least 8 characters.","Senha atual incorreta.":"Wrong current password.","Selecione o texto e copie manualmente.":"Select the text and copy it manually.","Texto copiado":"Text copied","Crie outro grupo antes de excluir o último.":"Create another group before deleting the last one.","Grupo excluído":"Group deleted","Lançamento excluído":"Entry deleted","Essa categoria tem lançamentos. Exclua-os antes.":"This category has entries. Delete them first.","Categoria excluída":"Category deleted","Conta fixa excluída":"Bill deleted","Dívida excluída":"Debt deleted","Meta excluída":"Goal deleted","Pagamento desfeito":"Payment undone","Pago: ":"Paid: ","Senha trocada. Entre com a nova senha.":"Password changed. Sign in with the new one.","Informe um valor maior que zero.":"Enter an amount greater than zero.","Informe a data.":"Enter the date.","Crie uma categoria antes.":"Create a category first."," registrado":" recorded"," de ":" of ","Informe um número.":"Enter a number.","A porcentagem vai de 0 a 100.":"The percentage goes from 0 to 100.","Escolha a categoria e informe o valor.":"Choose the category and enter the amount.","Dê um nome.":"Give it a name.","Essa categoria já existe.":"This category already exists.","Informe nome, valor e um dia de 1 a 31.":"Enter name, amount and a day from 1 to 31.","Informe nome, valor total, parcelas (1 a 600) e um dia de 1 a 31.":"Enter name, total, installments (1 to 600) and a day from 1 to 31."," somado em ":" added to ","Informe nome e valor alvo.":"Enter a name and target.","Informe um valor.":"Enter an amount.","Meta batida: ":"Goal reached: ","Senha trocada.":"Password changed.","Use pelo menos 8 caracteres.":"Use at least 8 characters.","Backup pronto":"Backup ready","Guarde este texto num lugar seguro, fora do aparelho. Para restaurar, use Restaurar backup e a senha que você escolheu.":"Keep this text somewhere safe, off this device. To restore, use Restore backup with the password you chose.","Texto ou senha incorretos.":"Wrong text or password.","Esse backup não é válido.":"This backup is not valid.","Backup restaurado":"Backup restored","Algo deu errado. Tente de novo.":"Something went wrong. Try again.","Este aparelho não oferece a criptografia que o NØ·FIN precisa. Atualize o Android System WebView.":"This device lacks the encryption NØ·FIN needs. Update Android System WebView.","pago":"paid","atrasado, venceu dia ":"overdue, was due on day ","vence dia ":"due on day ",", em breve":", soon",", acima":", over","meta batida":"goal reached","guarde ":"save "," por mês até ":" per month until ","prazo vencido, faltam ":"deadline passed, missing ","faltam ":"missing "," lançamentos":" entries","a pagar ":"due ","total ":"total "," parcelas pagas, restam ":" installments paid, remaining ","Formato: ":"Format: ","Crie uma categoria desse tipo antes.":"Create a category of that type first."," em ":" in ","limite: ":"limit: ","limite mensal: ":"monthly limit: ","orçamento de ":"budget for ","fixo criado: ":"bill created: ",", dia ":", day ","dívida criada: ":"debt created: ","x de ":"x of ","Nenhuma conta ou parcela pendente com esse nome.":"No pending bill or installment with that name.","pago: ":"paid: ","meta criada: ":"goal created: ",", alvo ":", target ",": total ":": total ",", parcela de ":", installment of ","ganhos ":"income ","\ngastos ":"\nexpenses ","\nsaldo ":"\nbalance ","Comando desconhecido. Digite ajuda.":"Unknown command. Type help.","Erro no comando. Digite ajuda.":"Command error. Type help.","comandos: ":"commands: ","gasto [valor] [nome] #categoria":"spend [amount] [name] #category","ganho [valor] [nome] #categoria":"earn [amount] [name] #category","limite [valor ou %]":"limit [amount or %]","orc [categoria] [valor]":"budget [category] [amount]","fixo [valor] [nome] dia [dia] #categoria":"bill [amount] [name] day [day] #category","divida [valor total] [nome] x[parcelas] dia [dia] #categoria":"debt [total] [name] x[installments] day [day] #category","pagar [nome]":"pay [name]","meta [nome] [valor]":"goal [name] [amount]","guardar [meta] [valor]":"save [goal] [amount]","somar [dívida] [valor]":"add [debt] [amount]","saldo":"balance","0,00":"0.00","limite de ":"limit of ",", faltam ":", "," dias":" days left","Escolha o idioma":"Choose your language","O app reinicia ao trocar o idioma.":"The app restarts when you change the language.","Importar extrato":"Import statement","Importar um extrato do banco":"Import a bank statement","Orçamento":"Budget","Nova":"New","Novo":"New","Valor a somar em ":"Amount to add to ","Valor a guardar em ":"Amount to save in ","Dados":"Data","Widgets":"Widgets","Mostrar resumo nos widgets":"Summary in widgets","Ligado":"on","Desligado":"off","Os widgets mostram quanto pode gastar e as próximas contas na tela inicial, mesmo com o app bloqueado.":"Widgets show what you can spend and upcoming bills on the home screen, even while the app is locked.","Preferências":"Preferences","Orçamento do mês":"Monthly budget","já importado":"already imported","transferência ou fatura":"transfer or card bill","estorno, desconta dos gastos":"refund, subtracts from expenses","saída marcada como ganho, desconta dos ganhos":"outflow marked as income, subtracts from income","Arquivo grande demais.":"File too large.","Não consegui ler esse arquivo.":"Could not read this file.","Não encontrei lançamentos nesse arquivo.":"No entries found in this file.","Conferir importação":"Review import","Confira cada linha. Toque em Gasto, Ganho ou Ignorar para corrigir, e ajuste a categoria.":"Check each line. Tap Expense, Income or Skip to fix it, and adjust the category.","Por mês":"By month","Use Inverter sinais se os gastos apareceram como ganhos, comum em extratos de cartão.":"Use Flip signs if expenses show up as income, common in card statements.","Inverter sinais":"Flip signs"," lançamentos serão importados":" entries will be imported","paga a conta fixa ":"pays the bill ","Ignorar":"Skip","Importar ":"Import ","Nada para importar. Todos estão marcados como Ignorar.":"Nothing to import. Every entry is set to Skip."," lançamentos importados":" entries imported"," dias restantes":" days left"," por dia":" per day","Próximas contas":"Upcoming bills","Nenhuma conta pendente":"No pending bills","Abra o app para atualizar":"Open the app to update"};
Object.assign(EN, {/* modo discreto */ "Mostrar": "Show", "Mostrar valor": "Show amount"});
Object.assign(EN, {/* prévia skills */ "Esconder valores": "Hide amounts", "Os valores aparecem como R$ •••• na tela e nos widgets.": "Amounts show as R$ •••• on screen and in widgets.", "Repetir": "Repeat", "Repetir ": "Repeat ", "Mostrar valores": "Show amounts", "último dia do mês": "last day of the month", "Dias do mês": "Days of the month", "Nenhum lançamento em ": "No entries in ", "Guardar ou retirar": "Save or withdraw", "Guardar ou retirar em ": "Save or withdraw in ", "Meta batida": "Goal reached", "Período da comparação": "Comparison period", "Até dia ": "Up to day ", "Mês inteiro": "Full month", ", até dia ": ", up to day ", ", mês inteiro": ", full month", "Gastos em 6 meses, em R$": "6 months of expenses, in R$", "Gastos por mês: ": "Expenses per month: ", "O mês atual ainda está em andamento.": "The current month is still in progress."});
Object.assign(EN, {/* resumo contas */ " a pagar": " due"});
Object.assign(EN, {/* integração */ "Os widgets mostram quanto pode gastar e as próximas contas na tela inicial, mesmo com o app bloqueado. O + do widget lança um gasto. Na virada do mês, abra o app para atualizar.": "Widgets show what you can spend and upcoming bills on the home screen, even while the app is locked. The + on the widget logs an expense. When the month changes, open the app to refresh."});
Object.assign(EN, {/* perfil e componentes */ "Excluir ": "Delete ", "Nenhuma categoria deste tipo. Crie uma em Gastos.": "No categories of this type. Create one in Expenses.", "Arquivo OFX ou CSV do seu banco.": "OFX or CSV file from your bank.", "Gera um texto cifrado para guardar fora do aparelho.": "Creates an encrypted text to keep outside this device.", "Substitui os grupos atuais. Dá para desfazer logo depois.": "Replaces the current groups. You can undo right after.", "Tema": "Theme", "Sistema": "System", "Claro": "Light", "Escuro": "Dark", "O app também se bloqueia sozinho após 5 minutos sem uso.": "The app also locks itself after 5 minutes of inactivity.", "Pede a senha atual.": "Asks for your current password.", "Pede a senha atual. O código antigo deixa de funcionar.": "Asks for your current password. The old code stops working.", "Salvar gasto": "Save expense", "Salvar ganho": "Save income", "Porcentagem dos ganhos (%)": "Percentage of income (%)", "Valor por mês (R$)": "Amount per month (R$)", "Gerar código": "Generate code", "Cifrando…": "Encrypting…", "Abrindo…": "Opening…", "Escolha a categoria.": "Choose a category.", "Informe o valor.": "Enter the amount.", "Informe a senha atual.": "Enter your current password."});
Object.assign(EN, {/* início */ "Definir":"Set","Cadastrar":"Add","Contas a pagar":"Bills to pay","Ver todas":"See all","Ver todos":"See all","% usado de ":"% used of "," por dia, ":" per day, ","faltam ":" ","menos ":"minus "," atrasada, ":" overdue, "," atrasadas, ":" overdue, "});
Object.assign(EN, {/* gastos */ "restam ": "remaining ", "lançamento": "entry", "de": "of", "acima em ": "over by ", "gastos": "expenses", "Excluir ": "Delete ", "Nenhum lançamento em ": "No entries in ", ". Toque em Lançar para registrar um gasto ou ganho, ou importe o extrato do banco.": ". Tap Add to record an expense or income, or import your bank statement.", "Defina quanto quer gastar em cada categoria. A barra mostra o quanto já foi usado e fica vermelha ao passar.": "Set how much you want to spend in each category. The bar shows how much is used and turns red when you go over.", "A pagar ": "To pay ", " atrasada(s)": " overdue", "Nenhuma conta fixa. Cadastre aluguel, internet ou outra conta que vence todo mês, e o app mostra o que falta pagar. Toque em Nova conta fixa.": "No recurring bills. Add rent, internet or any bill due every month, and the app shows what is left to pay. Tap New recurring bill.", "Nenhuma parcela vence neste mês. Para parcelar uma compra, toque em Nova dívida.": "No installments due this month. To split a purchase, tap New debt.", "Restam ": "Remaining ", " parcelas pagas": " installments paid", "batida": "reached", "Nenhuma meta. Defina quanto quer juntar e até quando, e o app mostra quanto guardar por mês. Toque em Nova meta.": "No goals. Set how much you want to save and by when, and the app shows how much to put aside each month. Tap New goal.", "a mais": "more", "a menos": "less", "Sem lançamentos em ": "No entries in ", " nem em ": " or in ", ". Registre gastos e ganhos e volte aqui para ver o que mudou.": ". Record expenses and income, then come back to see what changed.", "Maior mudança: ": "Biggest change: ", "Ganhos: ": "Income: ", "que em ": "than in ", "Ganhos iguais a ": "Income same as in ", "Gastos de ": "Expenses in ", " contra ": " versus ", "sem gastos no mês anterior": "no expenses in the previous month", "iguais ao mês anterior": "same as the previous month", "Por categoria": "By category", "Diferença": "Difference"});
Object.assign(EN, {/* importação */ "Já importado antes. Ignorado para não duplicar.": "Already imported. Skipped to avoid duplicates.", "Parece transferência ou pagamento de fatura. Ignorado.": "Looks like a transfer or card bill payment. Skipped.", "Estorno: abate dos gastos.": "Refund: subtracts from expenses.", "Saída marcada como ganho: abate dos ganhos.": "Outflow marked as income: subtracts from income.", "ignorada: transferência ou fatura": "skipped: transfer or card bill", "ignoradas: transferência ou fatura": "skipped: transfers or card bills", "já importada antes": "already imported", "já importadas antes": "already imported", "estorno, abate dos gastos": "refund, subtracts from expenses", "estornos, abatem dos gastos": "refunds, subtract from expenses", "paga uma conta fixa": "pays a fixed bill", "pagam contas fixas": "pay fixed bills", "saída marcada como ganho": "outflow marked as income", "saídas marcadas como ganho": "outflows marked as income", "Arquivo acima de 5 MB. Exporte um período menor e tente de novo.": "File over 5 MB. Export a shorter period and try again.", "Não consegui ler. Exporte o extrato em OFX ou CSV e tente de novo.": "Could not read it. Export the statement as OFX or CSV and try again.", "Não achei lançamentos. Use um extrato em OFX ou CSV com data e valor.": "No entries found. Use an OFX or CSV statement with date and amount.", "Paga a conta fixa ": "Pays the fixed bill ", "Período: ": "Period: ", " a ": " to ", "Por mês, em R$": "By month, in R$", "Sinais invertidos: positivo no arquivo conta como gasto.": "Signs flipped: positive in the file counts as an expense.", "Compras aparecem como ganhos? Faturas de cartão trazem os sinais trocados.": "Purchases showing as income? Card bills come with flipped signs.", "Precisa de atenção": "Needs attention", "Lançamentos": "Entries", "Toque em Gasto, Ganho ou Ignorar para corrigir a linha.": "Tap Expense, Income or Skip to fix the line.", "Mostrar": "Show", "Todas ": "All ", "Só atenção ": "Attention only ", " lançamento": " entry", "Nada para importar": "Nothing to import"});
Object.assign(EN, {/* entrada */ "Entrar na sua conta": "Sign in to your account", "Criar sua conta": "Create your account", "Trocar a senha com o código de recuperação": "Reset your password with the recovery code", "Seus dados ficam cifrados neste aparelho, sem internet e sem conta na nuvem.": "Your data stays encrypted on this device: no internet, no cloud account.", "Use o código que você anotou ao criar a conta.": "Use the code you saved when you created the account.", "2 a 24 letras minúsculas, números, ponto, hífen ou _.": "2 to 24 lowercase letters, numbers, dot, hyphen or _.", "Pelo menos 8 caracteres.": "At least 8 characters.", "Já tenho conta": "I already have an account", "Voltar para entrar": "Back to sign in", "Informe o usuário.": "Enter your username.", "Informe o código de recuperação.": "Enter your recovery code.", "Informe a senha.": "Enter your password.", "Use pelo menos 8 caracteres. Faltam ": "Use at least 8 characters. Missing ", "Guarde seu código de recuperação": "Save your recovery code", "Este é o seu novo código. O anterior deixou de valer.": "This is your new code. The old one no longer works.", "Se você esquecer a senha, só este código recupera seus dados. Guarde em papel ou num gerenciador de senhas. Ele não aparece de novo.": "If you forget your password, only this code recovers your data. Keep it on paper or in a password manager. It will not be shown again.", "Copiar código": "Copy code", "Código copiado": "Code copied", "Selecione o código e copie manualmente.": "Select the code and copy it manually."});
Object.assign(EN, {/* correções */ "Nenhuma categoria deste tipo. Use + Nova.": "No categories of this type. Use + New.", ". Toque em + para registrar um gasto ou ganho, ou importe o extrato do banco.": ". Tap + to record an expense or income, or import your bank statement.", "parcela ": "installment ", "Acrescentar à dívida (R$)": "Add to the debt (R$)", "Valor a acrescentar em ": "Amount to add to ", "Acrescentar": "Add", " acrescentado em ": " added to ", "Valor em ": "Amount in ", "Guardar em ": "Save into ", "Retirar de ": "Withdraw from ", "Retirar": "Withdraw", "Dif.": "Diff.", "Total": "Total", "Vermelho: gasto que subiu e passou do orçamento.": "Red: spending that rose and went over budget.", "Seus dados só existem neste aparelho. Gera um texto cifrado para você guardar em outro lugar.": "Your data only exists on this device. Creates an encrypted text for you to keep somewhere else.", "2 a 24 caracteres: a-z, 0-9, . - _": "2 to 24 characters: a-z, 0-9, . - _", "Editar lançamento": "Edit entry", "Descrição": "Description", "opcional": "optional", "Excluir lançamento": "Delete entry", "Salvar alterações": "Save changes", "Lançamento atualizado": "Entry updated", "Toque de novo para confirmar: ele não aparece de novo": "Tap again to confirm: it will not be shown again", "Os gastos vieram como ganhos? Toque em Inverter sinais.": "Did expenses come in as income? Tap Flip signs.", "Descartar as correções que você fez?": "Discard the changes you made?", "Voltar à conferência": "Back to review", "Descartar e sair": "Discard and leave", " atrasada": " overdue", " atrasadas": " overdue", " vencida sem pagar": " past due, unpaid", " vencidas sem pagar": " past due, unpaid"});
Object.assign(EN, {/* ajustes finais */ "Sem categoria. Escolha uma.": "No category. Pick one.", "Escolher categoria": "Choose category", "Preencher ": "Fill ", "ganhos": "income", " sem categoria com": " without category with", "Preencher": "Fill", "lançamento sem categoria": "entry without category", "lançamentos sem categoria": "entries without category", "Escolha a categoria dos lançamentos sem categoria.": "Choose a category for the entries without one.", "lançamento preenchido": "entry filled", "lançamentos preenchidos": "entries filled", "sem categoria": "no category"});
const $t = s => LANG == 'en' && EN[s] || s; // a chave é o texto em português
const E = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');

/* ---------- datas e dinheiro ---------- */
const td = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); }; // data local, não UTC
const ym = () => td().slice(0, 7);
const diff = (a, b) => (+b.slice(0, 4) - +a.slice(0, 4)) * 12 + (+b.slice(5, 7) - +a.slice(5, 7));
const sh = (m, n) => { const d = new Date(+m.slice(0, 4), +m.slice(5, 7) - 1 + n, 1); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); };
const dim = m => new Date(+m.slice(0, 4), +m.slice(5, 7), 0).getDate();
const dd = (m, d) => m + '-' + String(Math.min(d, dim(m))).padStart(2, '0');
const mname = (m, o = { month: 'long' }) => new Date(+m.slice(0, 4), +m.slice(5, 7) - 1, 15).toLocaleDateString(LOC, o);
const lb = m => mname(m, { month: 'short' }).replace('.', '') + '/' + m.slice(2, 4); // jun/27
const mshort = m => mname(m, { month: 'short' }).replace('.', '');
const cap = t => t.charAt(0).toUpperCase() + t.slice(1);
// modo discreto: contra olhar por cima do ombro; toda função de dinheiro devolve a máscara
let DISC = (() => { try { return localStorage.getItem('nofin:disc') == '1'; } catch { return false; } })();
const MASK = 'R$ ••••';
const M = v => DISC ? MASK : (v || 0).toLocaleString(LOC, { style: 'currency', currency: 'BRL' });
const NR = v => DISC ? MASK : (v || 0).toLocaleString(LOC, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const haptic = k => { try { window.NofinBridge?.tap?.(k); } catch {} }; // 'ok' | 'err' | 'pay'
const nm = t => { t = String(t ?? '').replace(/[^\d.,-]/g, ''); if (LANG == 'en') t = t.replace(/,/g, ''); return parseFloat(t.includes(',') ? t.replace(/\./g, '').replace(',', '.') : t); };
const nz = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const dok = d => Number.isInteger(d) && d >= 1 && d <= 31;
let last = 0; const uid = () => (last = Math.max(Date.now(), last + 1));
// shortcut: reais como número decimal; somas podem errar frações de centavo, guardar em centavos se isso aparecer
const sm = (g, m, t, c) => g.tx.reduce((a, x) => x.date.startsWith(m) && x.t == t && (!c || x.c == c) ? a + x.v : a, 0);
const fxm = (g, m) => g.fx.filter(f => diff(f.s, m) >= 0).map(f => ({ ...f, k: f.id + ':' + m, ok: g.fp[f.id + ':' + m] }));
const dvm = (g, m) => g.dv.filter(x => { const k = diff(x.s, m); return k >= 0 && k < x.p; })
  .map(x => { const ok = g.dp[x.id + ':' + m], t = ok && g.tx.find(y => y.id == ok); return { ...x, i: diff(x.s, m) + 1, k: x.id + ':' + m, ok, v: t ? t.v : x.v }; });
const dvs = (g, x) => { const ks = Object.keys(g.dp).filter(k => k.split(':')[0] == x.id); return { k: ks.length, s: ks.reduce((a, k) => { const t = g.tx.find(y => y.id == g.dp[k]); return a + (t ? t.v : x.v); }, 0) }; };
const bump = (g, x, v) => { const st = dvs(g, x), un = x.p - st.k; x.tot = +(x.tot + v).toFixed(2); if (un <= 0) { x.p += 1; x.v = v; } else x.v = +((x.tot - st.s) / un).toFixed(2); };
const lim = (g, m) => g.lp > 0 ? +(sm(g, m, 'r') * g.lp / 100).toFixed(2) : g.lim || 0;
const fcat = (g, t, w) => { const tag = w.find(x => x[0] == '#'), pool = g.cats.filter(c => c.t == t), f = s => pool.find(c => nz(c.n).startsWith(nz(s))); return (tag && f(tag.slice(1))) || w.map(f).find(Boolean) || pool[0]; };

const CATS = LANG == 'en' ? [['Food', 'g'], ['Housing', 'g'], ['Transport', 'g'], ['Leisure', 'g'], ['Salary', 'r']] : [['Alimentação', 'g'], ['Moradia', 'g'], ['Transporte', 'g'], ['Lazer', 'g'], ['Salário', 'r']];
const newGroup = n => ({ id: uid(), n, lim: 0, lp: 0, cats: CATS.map(([n, t], i) => ({ i: i + 1, n, t })), tx: [], fx: [], fp: {}, dv: [], dp: {}, mt: [], lr: {} });
const isN = v => typeof v == 'number' && isFinite(v), isS = v => typeof v == 'string' && v.length <= 200;
// valida um grupo vindo de fora (importação, migração); completa campos que versões antigas não tinham
function okGroup(g) {
  if (!g || typeof g != 'object' || !isN(g.id) || !isS(g.n)) return null;
  for (const k of ['cats', 'tx', 'fx', 'dv', 'mt']) g[k] = Array.isArray(g[k]) ? g[k] : [];
  for (const k of ['fp', 'dp', 'lr']) g[k] = g[k] && typeof g[k] == 'object' && !Array.isArray(g[k]) ? g[k] : {};
  g.lim = isN(g.lim) ? g.lim : 0; g.lp = isN(g.lp) ? g.lp : 0;
  const ok = g.cats.every(c => isN(c.i) && isS(c.n)) && g.tx.every(t => isN(t.v) && isN(t.id) && /^\d{4}-\d{2}-\d{2}$/.test(t.date))
    && g.fx.every(f => isN(f.v) && isS(f.n) && /^\d{4}-\d{2}$/.test(f.s)) && g.dv.every(x => isN(x.tot) && isN(x.p) && /^\d{4}-\d{2}$/.test(x.s)) && g.mt.every(m => isN(m.a) && isN(m.u));
  return ok ? (({ o, m, code, ...rest }) => rest)(g) : null;
}

/* ---------- cofre: criptografia e contas ---------- */
const IT = 600000; // PBKDF2-SHA256, recomendação OWASP
const te = new TextEncoder(), tdc = new TextDecoder(), C = () => crypto.subtle;
const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); };
const ub = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const rnd = n => crypto.getRandomValues(new Uint8Array(n));
const kdf = async (pw, salt) => C().deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: IT },
  await C().importKey('raw', te.encode(pw), 'PBKDF2', false, ['deriveKey']), { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
const enc = async (k, u) => { const iv = rnd(12); return { iv: b64(iv), ct: b64(new Uint8Array(await C().encrypt({ name: 'AES-GCM', iv }, k, u))) }; };
const dec = async (k, o) => new Uint8Array(await C().decrypt({ name: 'AES-GCM', iv: ub(o.iv) }, k, ub(o.ct)));
const wrap = async (raw, secret) => { const s = rnd(16); return { s: b64(s), ...await enc(await kdf(secret, s), raw) }; };
const unwrap = async (w, secret) => dec(await kdf(secret, ub(w.s)), w);
const aes = raw => C().importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
const RC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const rcode = () => [...rnd(12)].map(b => RC[b & 31]).join('').match(/..../g).join('-'); // 60 bits
const rnorm = s => String(s).toUpperCase().replace(/[^A-Z0-9]/g, '');
const seal = async (obj, pass) => { const s = rnd(16); return 'NOFIN1.' + b64(te.encode(JSON.stringify({ s: b64(s), ...await enc(await kdf(pass, s), te.encode(JSON.stringify(obj))) }))); };
const unseal = async (txt, pass) => { const t = String(txt).replace(/\s/g, ''); if (!t.startsWith('NOFIN1.')) throw 0; const o = JSON.parse(tdc.decode(ub(t.slice(7)))); return JSON.parse(tdc.decode(await dec(await kdf(pass, ub(o.s)), o))); };

const ls = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { localStorage.setItem(k, JSON.stringify(v)); } };
const AC = () => ls.get('nofin') || {};
let K = null, U = '', V = null, q = Promise.resolve();
const save = () => (q = q.then(async () => { if (K) ls.set('nofin:v:' + U, await enc(K, te.encode(JSON.stringify(V)))); })
  .catch(() => toast($t('Não foi possível salvar. Libere espaço no aparelho e tente de novo.'))));
const okUser = u => /^[a-z0-9._-]{2,24}$/.test(u);

async function register(u, p, groups) {
  const a = AC();
  if (!okUser(u)) return $t('Use de 2 a 24 letras minúsculas, números, ponto, hífen ou _.');
  if (a[u]) return $t('Esse usuário já existe neste aparelho.');
  if (!groups && p.length < 8) return $t('A senha precisa de pelo menos 8 caracteres.');
  const raw = rnd(32), rc = rcode();
  K = await aes(raw); U = u; V = { groups: groups || [newGroup('Pessoal')], gid: null };
  await save(); // o cofre é gravado antes da conta, para a conta nunca apontar para um cofre vazio
  a[u] = { p: await wrap(raw, p), r: await wrap(raw, rnorm(rc)), f: 0, t: 0 };
  ls.set('nofin', a);
  return { rc };
}
const wait = x => Math.ceil((x.t - Date.now()) / 1000);
async function tryOpen(u, w, secret, bad) { // tenta abrir a chave; conta falhas e trava com espera crescente
  const a = AC(), x = a[u];
  if (x.t > Date.now()) throw $t('Muitas tentativas. Espere ') + wait(x) + ' s.';
  try { const raw = await unwrap(x[w], secret); x.f = 0; x.t = 0; ls.set('nofin', a); return raw; }
  catch { x.f++; x.t = x.f >= 5 ? Date.now() + 30000 * 2 ** (x.f - 5) : 0; ls.set('nofin', a); throw bad || (w == 'p' ? $t('Usuário ou senha incorretos.') : $t('Usuário ou código incorretos.')); }
}
async function login(u, p) {
  if (!AC()[u]) return migrate(u, p) || $t('Usuário ou senha incorretos.');
  const raw = await tryOpen(u, 'p', p);
  K = await aes(raw); U = u;
  V = JSON.parse(tdc.decode(await dec(K, ls.get('nofin:v:' + u))));
}
// dados da versão anterior (sem cifra, chave 'nf'): migra a conta na primeira entrada
function migrate(u, p) {
  const old = ls.get('nf'), ou = old?.users?.find(x => x.u == u && x.p == btoa(unescape(encodeURIComponent(p))));
  if (!ou) return null;
  const mine = g => (g.m || [g.o]).includes(u), gs = (old.groups || []).filter(mine).map(g => okGroup(structuredClone(g))).filter(Boolean);
  return register(u, p, gs.length ? gs : [newGroup('Pessoal')]).then(r => {
    if (typeof r == 'string') return r;
    old.users = old.users.filter(x => x != ou);
    old.groups = (old.groups || []).filter(g => !mine(g) || (g.m || []).some(x => x != u && old.users.some(y => y.u == x)));
    old.users.length ? ls.set('nf', old) : localStorage.removeItem('nf');
    return { rc: r.rc, weak: p.length < 8 };
  });
}
async function resetPw(u, code, np) {
  const a = AC(); if (!a[u]) return $t('Usuário ou código incorretos.');
  if (np.length < 8) return $t('A nova senha precisa de pelo menos 8 caracteres.');
  const raw = await tryOpen(u, 'r', rnorm(code)), rc = rcode(), b = AC();
  b[u].p = await wrap(raw, np); b[u].r = await wrap(raw, rnorm(rc)); ls.set('nofin', b); // o código usado foi exposto; gera outro
  return { rc };
}
async function rewrap(cur, np, newCode) {
  const raw = await tryOpen(U, 'p', cur, $t('Senha atual incorreta.')), a = AC();
  if (np) a[U].p = await wrap(raw, np);
  if (newCode) a[U].r = await wrap(raw, rnorm(newCode));
  ls.set('nofin', a);
}
async function lock() { await q; K = null; V = null; imp = null; term = ''; tt = null; paintToast(); if ($('#dlg').open) $('#dlg').close(); R(); }

/* ---------- estado da tela ---------- */
let view = { t: 'home', s: 'mes' }, mo = ym(), mode = 'in', term = '', focusCmd = false, lr = null, sheet = null, sheetO = null, out = null;
const G = () => V.groups.find(g => g.id == V.gid) || V.groups[0];
let gday = '', mtOpen = 0, cmpFull = false; // Gastos: dia filtrado no calendário e meta aberta; Comparar: mês inteiro
const MS = [$t('Tudo calmo. Seu gato está feliz.'), $t('Segue o plano.'), $t('Ritmo acelerado. O gato está de olho.'), $t('Quase no limite. O gato está nervoso.'), $t('Limite estourado. O gato desmaiou.')];
const DS = { mes: $t('Lançamentos do mês e quanto você quer gastar em cada categoria.'), fix: $t('Contas que se repetem todo mês, como aluguel e internet.'), dv: $t('Compras parceladas e valores que você deve.'), met: $t('Quanto você quer juntar e até quando.') };
const SY = [[['gasto', 'g'], $t('gasto [valor] [nome] #categoria')], [['ganho', 'receita', 'r'], $t('ganho [valor] [nome] #categoria')], [['limite'], $t('limite [valor ou %]')], [['orc', 'orcamento'], $t('orc [categoria] [valor]')], [['fixo'], $t('fixo [valor] [nome] dia [dia] #categoria')], [['divida'], $t('divida [valor total] [nome] x[parcelas] dia [dia] #categoria')], [['pagar'], $t('pagar [nome]')], [['meta'], $t('meta [nome] [valor]')], [['guardar'], $t('guardar [meta] [valor]')], [['somar'], $t('somar [dívida] [valor]')], [['saldo'], $t('saldo')]];
const ALIAS = { spend: 'gasto', expense: 'gasto', earn: 'ganho', income: 'ganho', limit: 'limite', budget: 'orc', bill: 'fixo', debt: 'divida', pay: 'pagar', goal: 'meta', save: 'guardar', add: 'somar', balance: 'saldo', help: 'ajuda' };
for (const x of SY) x[0].push(...Object.keys(ALIAS).filter(a => x[0].includes(ALIAS[a])));
const us = k => $t('Formato: ') + SY.find(x => x[0].includes(k))[1];

/* ---------- desenho ---------- */
const P = { in: `<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>`, home: `<path d="M4 11l8-7 8 7v8.5a.5.5 0 0 1-.5.5H15v-6H9v6H4.5a.5.5 0 0 1-.5-.5z"/>`, list: `<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>`, cmp: `<path d="M5 20V10M12 20V4M19 20v-7"/>`, user: `<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>`, plus: `<path d="M12 5v14M5 12h14"/>`, x: `<path d="M6 6l12 12M18 6L6 18"/>`, l: `<path d="M15 5l-7 7 7 7"/>`, r: `<path d="M9 5l7 7-7 7"/>`, lock: `<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>`, eye: `<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>` };
P.eyeoff = P.eye + `<path class="sl" d="M4 4l16 16"/>`; P.ok = `<path d="M5 12.5l4.5 4.5L19 7.5"/>`; P.alert = `<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17.2v.3"/>`;
const ico = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;
// marca: Ø em matriz de pontos 9x9, com o ponto vermelho no centro (o "·" de NØ·FIN)
const MARKP = ['..#####.#', '.#.....#.', '#.....#.#', '#....#..#', '#...R...#', '#..#....#', '#.#.....#', '.#.....#.', '#.#####..'];
const MARK = `<svg class="mark" viewBox="0 0 90 90" aria-hidden="true">${MARKP.map((row, r) => [...row].map((ch, c) => ch == '.' ? '' : `<circle cx="${c * 10 + 5}" cy="${r * 10 + 5}" r="3.6" class="${ch == 'R' ? 'k2' : 'k1'}"/>`).join('')).join('')}</svg>`;
const HD = ['.#.........#.', '.##.......##.', '.###.....###.', '.###########.', '.###########.', '.###########.', '.###########.', '.###########.', '..#########..', '...#######...'];
function cat(s) { // o gato do Isaac em pontos; o estado (0 a 4) segue o quanto do limite já foi gasto
  const K2 = l => new Set(l.flatMap(([r, c]) => [r * 13 + c, r * 13 + 12 - c]));
  const A = [[[4, 3], [5, 2], [5, 4]], [[4, 3], [5, 3]], [[4, 2], [4, 3], [4, 4], [5, 2], [5, 3], [5, 4]], [[3, 2], [3, 3], [3, 4], [4, 2], [4, 3], [4, 4], [5, 2], [5, 3], [5, 4]], []][s],
    Mo = [[[6, 5], [7, 6]], [[6, 5], [7, 6]], [[7, 5], [7, 6]], [[7, 6], [8, 6]], [[7, 4], [8, 5], [7, 6]]][s],
    off = K2(A.concat(Mo)), pp = s == 2 ? K2([[5, 3]]) : new Set(), rd = K2(s == 3 ? [[4, 3]] : s == 4 ? [[3, 2], [3, 4], [4, 3], [5, 2], [5, 4]] : []),
    dr = new Set((s > 1 ? [[2, 12], [3, 12]].concat(s == 3 ? [[2, 0], [3, 0]] : []) : []).map(([r, c]) => r * 13 + c));
  let o = '';
  for (let r = 0; r < 10; r++) for (let c = 0; c < 13; c++) { const k = r * 13 + c, h = HD[r][c] == '#', f = dr.has(k) || rd.has(k) ? 'k2' : h && (!off.has(k) || pp.has(k)) ? 'k1' : h ? 'k0' : ''; if (f) o += `<circle cx="${84 + c * 11}" cy="${97 + r * 11}" r="3.8" class="${f}"/>`; }
  return `<g transform="rotate(${s == 4 ? 8 : 0} 150 150)"><g class="${s > 2 ? 'shake' : ''}">${o}</g></g>`;
}
const btn = (t, a, v = '', c = '', x = '') => `<button type="button" class="b ${c}" data-a="${a}" data-v="${E(v)}" ${x}>${t}</button>`;
const xbtn = (a, v, what) => `<button type="button" class="b ib" data-a="${a}" data-v="${v}" aria-label="${$t('Excluir ')}${E(what)}">${ico('x')}</button>`;
const fld = (name, label, a = '') => `<label class="f"><span>${label}</span><input name="${name}" ${a}></label>`;
// modo discreto: campo que viria preenchido fica vazio, com a máscara e um botão Mostrar; o valor fica só na memória e vale se o campo não for tocado
let held = null; // { v: texto do valor, m: tipo de limite, p: placeholder normal }
const showBtn = () => btn($t('Mostrar'), 'show', '', 'sm', `aria-label="${$t('Mostrar valor')}"`);
const vfld = (label, v, hide, ph, a, c = '') => `<label class="f${c}"><span>${label}</span><span class="vh"><input name="v" ${a} placeholder="${hide ? MASK : ph}" value="${hide ? '' : E(v)}">${hide ? showBtn() : ''}</span></label>`;
const unhide = i => { i.placeholder = held.p; i.parentNode.querySelector('[data-a=show]')?.remove(); held = null; };
const catOpts = (g, t, sel) => g.cats.filter(c => !t || c.t == t).map(c => `<option value="${c.i}" ${c.i == sel ? 'selected' : ''}>${E(c.n)}</option>`).join('');
const catSel = (g, t, name = 'c', label = $t('Categoria')) => `<label class="f"><span>${label}</span><select name="${name}">${catOpts(g, t)}</select></label>`;
// categorias como botões de escolha (um toque); a última usada no tipo já vem marcada
const lastCat = (g, t) => [...g.tx].reverse().find(x => x.t == t && g.cats.some(c => c.i == x.c))?.c;
const catChips = (g, t, sel, nw = false, label = $t('Categoria')) => { const l = g.cats.filter(c => !t || c.t == t); sel = l.some(c => c.i == sel) ? sel : l[0]?.i;
  return `<fieldset class="chips"><legend>${label}</legend>${l.map(c => `<label><input type="radio" name="c" value="${c.i}" ${c.i == sel ? 'checked' : ''}><span>${E(c.n)}</span></label>`).join('') || `<p class="desc">${$t('Nenhuma categoria deste tipo. Use + Nova.')}</p>`}${nw ? `<button type="button" class="chip-new" data-a="newcat">+ ${$t('Nova')}</button>` : ''}</fieldset>`; };
// repetir lançamento: até 3 recentes distintos do tipo; pagamentos de conta e parcela ficam de fora (repetir contaria em dobro)
function recent(g, t) {
  const paid = new Set([...Object.values(g.fp), ...Object.values(g.dp)]), seen = new Set();
  return g.tx.filter(x => x.t == t && x.v > 0 && !paid.has(x.id) && g.cats.some(c => c.i == x.c && c.t == t)).sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)
    .filter(x => { const k = JSON.stringify([nz(x.d || '').trim(), x.v, x.c]); return !seen.has(k) && seen.add(k); }).slice(0, 3);
}
const repChips = (g, t) => { const l = recent(g, t); return l.length ? `<span class="lbl">${$t('Repetir')}</span>` + l.map(x => { const n = x.d || g.cats.find(c => c.i == x.c).n;
  return `<button type="button" class="b sm" data-a="rep" data-v="${x.id}" aria-label="${$t('Repetir ')}${E(n)}${DISC ? '' : ', ' + M(x.v)}"><span class="rep-n">${E(n)}</span>${DISC ? '' : `<span class="num">${M(x.v)}</span>`}</button>`; }).join('') : ''; };
const segR = (name, opts, cur) => `<fieldset class="seg lg"><legend class="sr">${opts.legend}</legend>${opts.l.map(([v, n]) => `<label><input type="radio" name="${name}" value="${v}" ${v == cur ? 'checked' : ''}><span>${n}</span></label>`).join('')}</fieldset>`;
const payBtn = (x, a, quiet, receive) => { const l = x.ok ? $t('Desfazer') : receive ? $t('Receber') : $t('Pagar'); return btn(l, a, x.id, x.ok || quiet ? '' : 'pri', `aria-label="${l} ${E(x.n)}"`); }; // o mesmo em Início, Fixos e Parcelas
const sheetBtn = (label, k) => btn(ico('plus') + label, 'sheet', k, 'sm');
const fileBtn = (cls = 'sm') => `<label class="b ${cls}">${ico('in')}<span>${$t('Importar extrato')}</span><input type="file" class="sr" accept=".ofx,.qfx,.csv,.txt,text/csv" data-imp></label>`;
const foot = (label, back) => `<div class="foot">${err}<div class="foot-b">${btn($t('Cancelar'), back ? 'back' : 'close')}<button class="b pri">${label}</button></div></div>`;
const err = `<p class="err" role="alert"></p>`;
const sec = (t, body, extra = '') => `<section class="sec"><div class="sec-h"><h2>${t}</h2>${extra}</div>${body}</section>`;
const empty = t => `<p class="empty">${t}</p>`;
const bar = (p, o) => `<span class="bar${o ? ' o' : ''}" aria-hidden="true"><i data-w="${Math.max(0, Math.min(100, p)).toFixed(1)}"></i></span>`;
const MONTH = () => `<div class="month"><button type="button" class="b ib" data-a="mo" data-v="-1" aria-label="${$t('Mês anterior')}">${ico('l')}</button><span class="dot">${mname(mo)}</span><button type="button" class="b ib" data-a="mo" data-v="1" aria-label="${$t('Próximo mês')}">${ico('r')}</button></div>`;
const due = (x, cur, dn) => { const ov = !x.ok && (mo < cur || (mo == cur && x.d < dn)), so = !x.ok && mo == cur && x.d - dn >= 0 && x.d - dn <= 3; return `<small class="${ov ? 'neg' : ''}">${x.ok ? $t('pago') : ov ? $t('atrasado, venceu dia ') + x.d : $t('vence dia ') + x.d + (so ? $t(', em breve') : '')}</small>`; };

function HOME(g) {
  const L = lim(g, mo), e = sm(g, mo, 'g'), i = sm(g, mo, 'r'), rest = L - e, u = L ? e / L : 0, st = !L ? 1 : u > 1 ? 4 : u > .9 ? 3 : u > .7 ? 2 : u > .4 ? 1 : 0,
    f = L ? Math.max(0, Math.min(1, rest / L)) : 0, cur = ym(), dn = +td().slice(8), dl = mo == cur ? dim(mo) - dn + 1 : mo < cur ? 0 : dim(mo),
    ov = g.cats.find(c => c.b && sm(g, mo, 'g', c.i) > c.b), [r0, r1] = Math.abs(rest).toFixed(2).split('.');
  const bills = fxm(g, mo).filter(x => !x.ok && x.t == 'g').map(x => ({ ...x, a: 'payFx' })).concat(dvm(g, mo).filter(x => !x.ok).map(x => ({ ...x, n: x.n + ' ' + x.i + '/' + x.p, a: 'payDv' }))).sort((a, b) => a.d - b.d),
    bt = bills.reduce((a, x) => a + x.v, 0), late = bills.filter(x => mo < cur || (mo == cur && x.d < dn)).length;
  let ring = ''; for (let k = 0; k < 48; k++) { const an = (135 + 270 * k / 47) * Math.PI / 180; ring += `<circle cx="${(150 + 125 * Math.cos(an)).toFixed(1)}" cy="${(150 + 125 * Math.sin(an)).toFixed(1)}" r="3.4" class="${k < Math.round(f * 48) ? (st >= 3 ? 'k2' : 'k1') : 'k0'}"/>`; }
  const status = ov && st < 3 ? $t('Orçamento de ') + E(ov.n) + $t(' estourado.') : L ? MS[st] : g.lp > 0 ? $t('Lance um ganho para liberar ') + g.lp + $t('% dele como limite.') : ''; // sem limite, o botão Definir limite já diz o que fazer
  const big = (+r0).toLocaleString(LOC), size = DISC ? '' : big.length > 8 ? ' xlong' : big.length > 6 ? ' long' : ''; // valor enorme: desce na escala em vez de quebrar
  const tile = (l, v, s) => { const n = NR(v); return `<button type="button" class="tile" data-a="sub" data-v="${s}"><span class="lbl">${l}</span><span class="dot tn${n.length > 9 ? ' long' : ''}">${n}</span></button>`; };
  const cs = g.cats.filter(c => c.t == 'g').map(c => [c, sm(g, mo, 'g', c.i)]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]), mx = cs[0]?.[1] || 1;
  const rec = g.tx.slice().sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id).slice(0, 5);
  const steps = [[L > 0 || g.lp > 0, $t('Definir quanto pode gastar no mês'), 'sheet', 'lim', $t('Definir')], [g.tx.length > 0, $t('Registrar o primeiro gasto ou ganho'), 'sheet', 'tx', $t('Lançar')], [g.tx.some(x => x.im), $t('Importar um extrato do banco'), 'file'], [g.fx.length > 0, $t('Cadastrar uma conta fixa, como aluguel'), 'sub', 'fix', $t('Cadastrar')]];
  const first = !L || !g.tx.length, more = (k, s) => `<button type="button" class="b ghost sm" data-a="sub" data-v="${s}">${k}</button>`;
  const gl = L ? $t('Pode gastar') + ' ' + (rest < 0 ? $t('menos ') : '') + M(Math.abs(rest)) + $t(' de ') + M(L) + '. ' : '';
  return `<div class="home"><div class="col home-main"><div class="home-top">${MONTH()}${btn(ico(DISC ? 'eyeoff' : 'eye'), 'disc', '', 'ib', `aria-pressed="${DISC}" aria-label="${$t(DISC ? 'Mostrar valores' : 'Esconder valores')}"`)}</div>
  <section class="hero">
    <button type="button" class="gauge" data-a="sheet" data-v="lim" aria-label="${gl}${$t(L ? 'Ajustar limite' : 'Definir limite')}"><svg viewBox="0 0 300 270" aria-hidden="true">${ring}${cat(st)}</svg></button>
    <p class="lbl">${$t('Pode gastar')}</p>
    ${!L ? `<p class="hero-n dot home-off">R$ <small>—</small></p>` : DISC ? `<p class="hero-n dot ${rest < 0 ? 'neg' : ''}">${M(rest)}</p>` : `<p class="hero-n dot${size} ${rest < 0 ? 'neg' : ''}" id="amt" data-v="${rest}"><span>${rest < 0 ? '−' : ''}R$ ${big}</span><small>${DEC}${r1}</small></p>`}
    ${L ? `<p class="sub">${Math.round(u * 100) + $t('% usado de ') + M(L) + (g.lp > 0 ? ' (' + g.lp + $t('% dos ganhos') + ')' : '')}</p>` : ''}
    ${L && mo >= cur ? `<p class="sub">${rest > 0 && dl ? M(rest / dl) + $t(' por dia, ') : ''}${dl == 1 ? $t('último dia do mês') : $t('faltam ') + dl + $t(' dias')}</p>` : ''}
    ${st >= 3 || ov ? `<p class="status neg alarm">${ico('alert')}${status}</p>` : status ? `<p class="status">${status}</p>` : ''}
    ${!L ? btn($t('Definir limite'), 'sheet', 'lim', 'pri') : ''}
  </section>
  ${first ? '' : `<section class="tiles" aria-label="${$t('Resumo do mês em reais')}">${tile($t('Ganhos'), i, 'mes')}${tile($t('Gastos'), e, 'mes')}</section>`}
  </div><div class="col">
  ${first ? sec($t('Primeiros passos'), `<ul class="ls home-steps">${steps.map(([d, t, a, v, k]) => `<li class="li"><span class="${d ? 'done' : ''}">${d ? ico('ok') : ''}${t}</span>${d || v == 'lim' ? '' : a == 'file' ? fileBtn('sm ghost') : btn(k, a, v, 'sm ghost')}</li>`).join('')}</ul>`) : ''}
  ${bills.length ? sec($t('Contas a pagar'), `<ul class="ls home-bills">${bills.slice(0, 3).map(x => `<li class="li hb"><span class="hb-n">${E(x.n)}</span><span class="num hb-v">${M(x.v)}</span><span class="hb-s">${due(x, cur, dn)}</span><span class="hb-p">${payBtn(x, x.a, 1)}</span></li>`).join('')}</ul>${bills.length > 3 ? `<p class="home-more">${more($t('Ver todas') + ' (' + bills.length + ')', 'fix')}</p>` : ''}`, `<span class="num ${late ? 'neg' : 'sub'}">${M(bt)}${$t(' a pagar')}${late ? ', ' + late + $t(late > 1 ? ' atrasadas' : ' atrasada') : ''}</span>`) : ''}
  ${cs.length ? sec($t('Gastos por categoria'), `<ul class="ls">${cs.slice(0, 5).map(([c, v]) => `<li class="li col2"><span>${E(c.n)}</span><span class="num ${c.b && v > c.b ? 'neg' : ''}">${M(v)}${c.b ? $t(' de ') + M(c.b) : ''}</span>${bar(v / (c.b || mx) * 100, c.b && v > c.b)}</li>`).join('')}</ul>`) : ''}
  ${rec.length ? sec($t('Últimos lançamentos'), `<ul class="ls home-rec">${rec.map(TX(g)).join('')}</ul>`, more($t('Ver todos'), 'mes')) : first ? '' : sec($t('Últimos lançamentos'), empty($t('Toque em + para registrar o primeiro lançamento.')))}
  <form class="term" data-f="cmd" autocomplete="off"><label><span aria-hidden="true">&gt;</span><input name="q" autocapitalize="off" spellcheck="false" placeholder="${$t('digite ajuda para listar comandos')}" aria-label="${$t('Linha de comando')}"></label><p class="hint" id="hn"></p>${term ? `<pre>${E(term)}</pre>` : ''}</form>
  </div></div>`;
}
/* ---------- gastos: lançamentos, fixos, dívidas, metas e comparar ---------- */
const dshort = d => new Date(d + 'T12:00').toLocaleDateString(LOC, { day: '2-digit', month: '2-digit' });
const sinal = n => n < 0 ? '−' : '+';
const mkBar = (v, a, o) => a > 0 ? bar(v / a * 100, o) : '';
const add = (label, k) => `<button type="button" class="b" data-a="sheet" data-v="${k}">${ico('plus')}${label}</button>`; // ação de criar do cabeçalho: sempre igual nas quatro abas
const isLate = x => !x.ok && (mo < ym() || (mo == ym() && x.d < +td().slice(8))); // só o Pagar atrasado é sólido
const sum = (l, r = '') => `<div class="sum"><p>${l}</p>${r}</div>`;
// linha de lançamento: data | descrição e categoria | valor (sinal explícito; vermelho só em alarme)
const TX = g => x => { const c = g.cats.find(c => c.i == x.c), cn = E(c ? c.n : $t('Sem categoria')), neg = (x.t == 'g') == (x.v > 0);
  return `<li class="li tx"><button type="button" class="tx-b" data-a="editTx" data-v="${x.id}"><time class="tx-d" datetime="${E(x.date)}">${dshort(x.date)}</time><span class="tx-m">${x.d ? E(x.d) + '<small>' + cn + '</small>' : cn}</span><span class="num tx-v ${neg ? '' : 'pos'}">${neg ? '−' : '+'}${M(Math.abs(x.v))}</span></button></li>`; };
// linha de conta fixa ou parcela: data | nome | valor, e embaixo situação e ação (Pagar ou Desfazer)
const bill = (x, name, val, actions) => `<li class="li bill${x.ok ? ' ok' : ''}"><time class="tx-d">${dshort(dd(mo, x.d))}</time><span class="tx-m">${name}</span><span class="num tx-v">${val}</span><div class="bill-s">${due(x, ym(), +td().slice(8))}<span class="end">${actions}</span></div></li>`;

function GASTOS(g) {
  const seg = `<div class="seg" role="tablist" aria-label="${$t('Gastos')}">${[['mes', $t('Mês')], ['fix', $t('Fixos')], ['dv', $t('Dívidas')], ['met', $t('Metas')]].map(([k, n]) => `<button type="button" role="tab" aria-selected="${view.s == k}" data-a="sub" data-v="${k}">${n}</button>`).join('')}</div>${view.s == 'met' ? '' : MONTH()}${({ mes: !g.tx.some(x => x.date.startsWith(mo)), fix: !fxm(g, mo).length, dv: !g.dv.length, met: !g.mt.length })[view.s] ? `<p class="desc">${DS[view.s]}</p>` : ''}`; // a descrição só ensina no estado vazio; as abas ficam sempre no topo, na mesma posição
  return seg + ({ mes: MES, fix: FX, dv: DV, met: MT })[view.s](g);
}
const dlong = d => new Date(d + 'T12:00').toLocaleDateString(LOC, { day: 'numeric', month: 'long' });
function CAL(g) { // calendário do mês: 4 tamanhos de ponto pela posição do dia entre os dias com gasto (um valor alto não achata os outros)
  const v = Array.from({ length: dim(mo) }, (_, i) => g.tx.reduce((a, x) => x.t == 'g' && x.date == dd(mo, i + 1) ? a + x.v : a, 0)), spent = v.filter(q => q > 0),
    first = new Date(+mo.slice(0, 4), +mo.slice(5) - 1, 1).getDay(), today = td(),
    tab = gday.startsWith(mo) ? gday : today.startsWith(mo) ? today : dd(mo, 1); // uma só parada de Tab; as setas andam pelos dias
  const wd = Array.from({ length: 7 }, (_, i) => `<span aria-hidden="true">${new Date(2023, 0, 1 + i).toLocaleDateString(LOC, { weekday: 'narrow' })}</span>`).join(''); // 1/1/2023 foi um domingo
  return `<div class="gas-cal" role="group" aria-label="${$t('Dias do mês')}">${wd}${'<span></span>'.repeat(first)}${v.map((q, i) => { const d = dd(mo, i + 1);
    return `<button type="button" data-a="gday" data-v="${d}" tabindex="${d == tab ? 0 : -1}" aria-pressed="${d == gday}"${d == today ? ' aria-current="date"' : ''} aria-label="${dlong(d)}, ${M(q)}"><span>${i + 1}</span><i${q > 0 ? ` class="l${Math.ceil(spent.filter(x => x <= q).length / spent.length * 4)}"` : ''}></i></button>`; }).join('')}</div>`;
}
function MES(g) {
  const day = gday.startsWith(mo) ? gday : '', ts = g.tx.filter(x => x.date.startsWith(day || mo)).sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id), tot = t => ts.reduce((a, x) => x.t == t ? a + x.v : a, 0), i = tot('r'), e = tot('g'),
    cats = g.cats.slice().sort((a, b) => (a.t == 'g' ? 0 : 1) - (b.t == 'g' ? 0 : 1)).map(c => { const v = sm(g, mo, c.t, c.i), o = c.b && v > c.b;
      return `<li class="li bud"><span>${E(c.n)} <small>${c.t == 'g' ? $t('gasto') : $t('ganho')}</small></span><span class="end">${xbtn('delCat', c.i, c.n)}</span><span class="num bud-v ${o ? 'neg' : ''}">${M(v)}${c.b ? `<small> ${$t('de')} ${M(c.b)}</small>` : ''}</span>${mkBar(v, c.b, o)}${o ? `<small class="neg">${$t('acima em ')}${M(v - c.b)}</small>` : ''}</li>`; }).join('');
  return CAL(g) + sec($t('Lançamentos'),
      sum(day ? `<span role="status">${dlong(day)}: ${$t('gastos')} <b class="num">${M(e)}</b>${i ? `, ${$t('Ganhos').toLowerCase()} <b class="num">${M(i)}</b>` : ''}</span>` : ts.length ? `${$t('Ganhos')} <b class="num">${M(i)}</b>, ${$t('gastos')} <b class="num">${M(e)}</b>` : '', fileBtn('sm ghost'))
      + (ts.length ? `<ul class="ls">${ts.map(TX(g)).join('')}</ul>` : empty(day ? $t('Nenhum lançamento em ') + dlong(day) + '.' : $t('Nenhum lançamento em ') + mname(mo) + $t('. Toque em + para registrar um gasto ou ganho, ou importe o extrato do banco.'))))
    + sec($t('Categorias e orçamentos'), (g.cats.some(c => c.b) ? '' : `<p class="empty">${$t('Defina quanto quer gastar em cada categoria. A barra mostra o quanto já foi usado e fica vermelha ao passar.')}</p>`) + `<ul class="ls">${cats}</ul>`,
      `<span class="row">${btn($t('Orçamento'), 'sheet', 'bud')}${btn(ico('plus') + $t('Nova categoria'), 'sheet', 'cat')}</span>`);
}
function FX(g) {
  const l = fxm(g, mo).sort((a, b) => a.d - b.d), cur = ym(), dn = +td().slice(8), pe = l.filter(f => !f.ok && f.t == 'g').reduce((a, f) => a + f.v, 0),
    late = l.filter(isLate).length;
  return sec($t('Fixos do mês'),
    (l.length ? sum(`${$t('A pagar ')}<b class="num">${M(pe)}</b>${late ? `, <span class="neg">${late}${$t(late == 1 ? ' atrasada' : ' atrasadas')}</span>` : ''}`) + `<ul class="ls">${l.map(f => bill(f, E(f.n), `${f.t == 'g' ? '−' : '+'}${M(f.v)}`,
      payBtn(f, 'payFx', !isLate(f), f.t != 'g') + xbtn('delFx', f.id, f.n))).join('')}</ul>`
      : empty($t('Nenhuma conta fixa. Cadastre aluguel, internet ou outra conta que vence todo mês, e o app mostra o que falta pagar. Toque em Nova conta fixa.'))), add($t('Nova conta fixa'), 'nfx'));
}
function DV(g) {
  const l = dvm(g, mo).sort((a, b) => a.d - b.d), cur = ym(), dn = +td().slice(8), pe = l.filter(x => !x.ok).reduce((a, x) => a + x.v, 0), tot = g.dv.reduce((a, x) => a + Math.max(0, x.tot - dvs(g, x).s), 0),
    late = l.filter(isLate).length;
  return sec($t('Parcelas do mês'),
    (l.length ? sum(`${$t('A pagar ')}<b class="num">${M(pe)}</b>${late ? `, <span class="neg">${late}${$t(late == 1 ? ' atrasada' : ' atrasadas')}</span>` : ''}`) + `<ul class="ls">${l.map(x => bill(x, `${E(x.n)} <small>${$t('parcela ')}${x.i}/${x.p}</small>`, `−${M(x.v)}`,
      payBtn(x, 'payDv', !isLate(x)))).join('')}</ul>`
      : empty($t('Nenhuma parcela vence neste mês. Para parcelar uma compra, toque em Nova dívida.'))), add($t('Nova dívida'), 'ndv'))
    + sec($t('Dívidas'), g.dv.length ? `${sum(`${$t('Restam ')}<b class="num">${M(tot)}</b>`)}<ul class="ls">${g.dv.map(x => { const s = dvs(g, x), rest = Math.max(0, x.tot - s.s), op = Math.max(0, Math.min(x.p, diff(x.s, cur) + (x.d < dn ? 1 : 0)) - s.k); return `<li class="li bud"><span>${E(x.n)}</span><span class="end">${xbtn('delDv', x.id, x.n)}</span><span class="num bud-v">${$t('restam ')}${M(rest)}</span>${bar(s.k / x.p * 100)}<small>${s.k}${$t(' de ')}${x.p}${$t(' parcelas pagas')}${op > 0 ? `, <span class="neg">${op}${$t(op == 1 ? ' vencida sem pagar' : ' vencidas sem pagar')}</span>` : ''}</small><form class="inline" data-f="somar"><input type="hidden" name="id" value="${x.id}"><label class="f"><span>${$t('Acrescentar à dívida (R$)')}</span><input name="v" inputmode="decimal" autocomplete="off" aria-label="${$t('Valor a acrescentar em ')}${E(x.n)}"></label><button class="b">${$t('Acrescentar')}</button>${err}</form></li>`; }).join('')}</ul>` : empty($t('Nenhuma dívida cadastrada.')));
}
function MT(g) {
  const cur = ym();
  return sec($t('Metas'), g.mt.length ? `<ul class="ls">${g.mt.map(m => { const n = m.p ? diff(cur, m.p) : 0, hit = m.u >= m.a, pc = Math.min(100, Math.floor(m.u / m.a * 100)),
      tx = hit ? `<b>${ico('ok')}${$t('Meta batida')}</b>` : m.p ? (n > 0 ? $t('guarde ') + M((m.a - m.u) / n) + $t(' por mês até ') + `<span class="nw">${lb(m.p)}</span>` : $t('prazo vencido, faltam ') + M(m.a - m.u)) : $t('faltam ') + M(m.a - m.u);
      return `<li class="li bud"><span>${E(m.n)}</span><span class="end">${xbtn('delMeta', m.id, m.n)}</span><span class="num bud-v">${M(m.u)}<small> ${$t('de')} ${M(m.a)}</small></span>${bar(m.u / m.a * 100)}<small class="gas-mt">${pc}%, ${tx}</small><button type="button" class="b gas-open" data-a="mtopen" data-v="${m.id}" aria-expanded="${mtOpen == m.id}" aria-label="${$t('Guardar ou retirar em ')}${E(m.n)}">${$t('Guardar ou retirar')}</button>${mtOpen != m.id ? '' : `<form class="inline" data-f="guardar"><input type="hidden" name="id" value="${m.id}"><input type="hidden" name="op" value="g"><label class="f"><span>${$t('Valor (R$)')}</span><input name="v" inputmode="decimal" autocomplete="off" aria-label="${$t('Valor em ')}${E(m.n)}"></label><button type="button" class="b" data-a="meta" data-v="g" aria-label="${$t('Guardar em ')}${E(m.n)}">${$t('Guardar')}</button><button type="button" class="b" data-a="meta" data-v="w" aria-label="${$t('Retirar de ')}${E(m.n)}">${$t('Retirar')}</button>${err}</form>`}</li>`; }).join('')}</ul>`
    : empty($t('Nenhuma meta. Defina quanto quer juntar e até quando, e o app mostra quanto guardar por mês. Toque em Nova meta.')), add($t('Nova meta'), 'nmt'));
}
const upto = (g, n) => ({ ...g, tx: g.tx.filter(x => +x.date.slice(8) <= n) }); // só os dias 1 a n de cada mês
function trend(g) { // 6 meses em colunas de pontos, base zero; o mês escolhido em destaque
  const l = [5, 4, 3, 2, 1, 0].map(k => { const m = sh(mo, -k); return [m, sm(g, m, 'g')]; }), mx = Math.max(1, ...l.map(x => x[1]));
  return sec($t('Gastos em 6 meses, em R$'), `<div class="gas-tr-w"><div class="gas-tr" role="img" aria-label="${$t('Gastos por mês: ')}${l.map(([m, v]) => mname(m) + ' ' + M(v)).join(', ')}">${l.map(([m, v]) => { const h = v > 0 ? Math.max(1, Math.round(v / mx * 8)) : 0, n = DISC ? '••••' : NR(Math.round(v)).split(DEC)[0]; // sem centavos: não cabem na coluna; o resumo e as tabelas têm o valor exato
    return `<div class="${m == mo ? 'cur' : ''}"><svg viewBox="0 0 30 80" aria-hidden="true">${Array.from({ length: h * 3 }, (_, i) => `<circle cx="${i % 3 * 10 + 5}" cy="${75 - (i / 3 | 0) * 10}" r="3.6"/>`).join('')}</svg><span>${mshort(m)}</span><span class="num">${n}</span></div>`; }).join('')}</div></div>${mo == ym() ? `<p class="desc">${$t('O mês atual ainda está em andamento.')}</p>` : ''}`);
}
function CMP(g0) {
  const now = mo == ym(), n = +td().slice(8), part = now && !cmpFull, g = part ? upto(g0, n) : g0;
  const p = sh(mo, -1), L = lim(g0, mo), rows = g.cats.map(c => [c.n, c.t, sm(g, p, c.t, c.i), sm(g, mo, c.t, c.i), c]).filter(r => r[2] || r[3]), gp = sm(g, p, 'g'), gc = sm(g, mo, 'g'), rp = sm(g, p, 'r'), rc = sm(g, mo, 'r'),
    d = gc - gp, dr = rc - rp, more = v => (v > 0 ? $t('a mais') : $t('a menos')), pct = (a, b) => a ? Math.round(Math.abs(b - a) / a * 100) + '%' : '',
    gx = rows.filter(r => r[1] == 'g').map(r => [r[0], r[3] - r[2]]).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))[0],
    // regra de cor única: vermelho só para gasto que subiu E passou do orçamento (da categoria; no total, do limite do mês)
    dl = (v, bad) => `<td class="${bad ? 'neg' : ''}">${v ? sinal(v) + NR(Math.abs(v)) : NR(0)}</td>`,
    tr = (r, b, bad) => `<tr class="${b ? 'tot' : ''}"><th scope="row">${E(r[0])}</th><td>${NR(r[2])}</td><td>${NR(r[3])}</td>${dl(r[3] - r[2], bad)}</tr>`,
    blk = (t, title, tp, tc, note) => { const rs = rows.filter(r => r[1] == t); if (!rs.length && !tp && !tc) return '';
      return sec(title, `<div class="tbl"><table><thead><tr><th scope="col">${$t('Em R$')}</th><th scope="col">${mshort(p)}</th><th scope="col">${mshort(mo)}</th><th scope="col">${$t('Dif.')}</th></tr></thead><tbody>${tr([$t('Total'), t, tp, tc], 1, t == 'g' && L > 0 && tc > L && tc > tp)}${rs.map(r => tr(r, 0, t == 'g' && r[4].b > 0 && r[3] > r[4].b && r[3] > r[2])).join('')}</tbody></table></div>${note || ''}`); };
  if (!g0.tx.some(x => x.date.startsWith(mo) || x.date.startsWith(p))) return MONTH() + sec($t('Comparar com o mês anterior'), empty($t('Sem lançamentos em ') + mname(p) + $t(' nem em ') + mname(mo) + $t('. Registre gastos e ganhos e volte aqui para ver o que mudou.')));
  const lines = [gx && gx[1] ? `${$t('Maior mudança: ')}${E(gx[0])}, ${M(Math.abs(gx[1]))} ${more(gx[1])}` : '', dr ? `${$t('Ganhos: ')}${M(Math.abs(dr))} ${more(dr)} ${$t('que em ')}${mname(p)}` : `${$t('Ganhos iguais a ')}${mname(p)}`].filter(Boolean);
  const per = now ? `<div class="seg lg gas-per" role="group" aria-label="${$t('Período da comparação')}">${[['d', $t('Até dia ') + n], ['m', $t('Mês inteiro')]].map(([k, t]) => `<button type="button" data-a="cmpm" data-v="${k}" aria-pressed="${(k == 'm') == cmpFull}">${t}</button>`).join('')}</div>` : '';
  return MONTH() + per + sec(cap(mname(mo)) + $t(' contra ') + mname(p) + (!now ? '' : part ? $t(', até dia ') + n : $t(', mês inteiro')), `<div class="cmp-h"><p class="lbl">${$t('Gastos')}</p><p class="dot cmp-n${M(Math.abs(d)).length > 13 ? ' long' : ''}">${d ? sinal(d) : ''}${M(Math.abs(d))}</p><p class="sub">${d ? (gp ? pct(gp, gc) + ' ' + more(d) : $t('sem gastos no mês anterior')) : $t('iguais ao mês anterior')}</p><ul class="cmp-l">${lines.map(x => `<li>${x}</li>`).join('')}</ul></div>`) + trend(g0)
    + blk('g', $t('Gastos'), gp, gc, `<p class="desc">${$t('Vermelho: gasto que subiu e passou do orçamento.')}</p>`) + blk('r', $t('Ganhos'), rp, rc);
}
function PRF(g) {
  const th = document.documentElement.dataset.theme || '', row = (t, d, a, v = '') => `<button type="button" class="prf-act" data-a="${a}" data-v="${E(v)}"><span>${t}<small class="desc">${d}</small></span>${ico('r')}</button>`;
  return `<div class="prf"><div class="me">${MARK}<div><p class="dot me-n">${E(U)}</p><p class="desc">${$t('Dados cifrados neste aparelho. O app não usa internet.')}</p></div></div>`
    + sec($t('Grupos'), `<ul class="ls">${V.groups.map(x => `<li class="li"><span>${E(x.n)}<br><small>${x.tx.length}${$t(' lançamentos')}</small></span><span class="end">${g && x.id == g.id ? `<span class="pill">${$t('Ativo')}</span>` : btn($t('Abrir'), 'pick', x.id, 'sm')}${V.groups.length > 1 ? xbtn('delG', x.id, x.n) : ''}</span></li>`).join('') || empty($t('Nenhum grupo.'))}</ul>`, sheetBtn($t('Novo'), 'ng'))
    + sec($t('Dados'), `${row($t('Fazer backup'), $t('Seus dados só existem neste aparelho. Gera um texto cifrado para você guardar em outro lugar.'), 'sheet', 'bak')}${row($t('Restaurar backup'), $t('Substitui os grupos atuais. Dá para desfazer logo depois.'), 'sheet', 'res')}`)
    + (window.NofinBridge ? sec($t('Widgets'), `<button type="button" class="prf-act" role="switch" aria-checked="${!!V.wg}" data-a="wg"><span>${$t('Mostrar resumo nos widgets')}<small class="desc">${$t('Os widgets mostram quanto pode gastar e as próximas contas na tela inicial, mesmo com o app bloqueado. O + do widget lança um gasto. Na virada do mês, abra o app para atualizar.')}</small></span><i class="sw" aria-hidden="true"></i></button>`) : '')
    + sec($t('Preferências'), `<button type="button" class="prf-act" role="switch" aria-checked="${DISC}" data-a="disc"><span>${$t('Esconder valores')}<small class="desc">${$t('Os valores aparecem como R$ •••• na tela e nos widgets.')}</small></span><i class="sw" aria-hidden="true"></i></button>
      <div class="prf-pref"><span class="prf-l" id="pl">${$t('Idioma')}</span><div class="seg lg" role="group" aria-labelledby="pl">${LANGS.map(([k, n, l]) => `<button type="button" data-a="lang" data-v="${k}" lang="${l}" aria-pressed="${k == LANG}">${n}</button>`).join('')}</div><p class="desc">${$t('O app reinicia ao trocar o idioma.')}</p></div>
      <div class="prf-pref"><span class="prf-l" id="pt">${$t('Tema')}</span><div class="seg lg" role="group" aria-labelledby="pt">${[['', $t('Sistema')], ['light', $t('Claro')], ['dark', $t('Escuro')]].map(([k, n]) => `<button type="button" data-a="theme" data-v="${k}" aria-pressed="${k == th}">${n}</button>`).join('')}</div></div>`)
    + sec($t('Segurança'), `${row($t('Bloquear agora'), $t('O app também se bloqueia sozinho após 5 minutos sem uso.'), 'lock')}${row($t('Trocar senha'), $t('Pede a senha atual.'), 'sheet', 'pw')}${row($t('Gerar novo código de recuperação'), $t('Pede a senha atual. O código antigo deixa de funcionar.'), 'sheet', 'nrc')}`) + `</div>`;
}
const LANGS = [['pt', 'Português (Brasil)', 'pt-BR'], ['en', 'English', 'en']];
const OTHER = () => LANGS.find(l => l[0] != LANG);
const EYE = `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${P.eyeoff}</svg>`;
function LOGIN() {
  if (mode == 'lang') return `<main class="login lang">${MARK}<h1 class="dot brand">NØ<b>·</b>FIN</h1><h2 class="lead">Escolha o idioma<br><span>Choose your language</span></h2>${LANGS.map(([k, n, l]) => btn(n, 'lang', k, 'wide' + (k == LANG ? ' pri' : ''), `lang="${l}"`)).join('')}<p class="desc">Você pode mudar depois, em Perfil.<br>You can change it later, in Profile.</p></main>`;
  const first = !Object.keys(AC()).length, o = OTHER();
  const t = { in: [$t('Entrar'), 'login', $t('Abrindo o cofre…'), $t('Entrar na sua conta')], up: [$t('Criar conta'), 'register', $t('Criando o cofre…'), $t('Criar sua conta')], reset: [$t('Trocar senha'), 'reset', $t('Abrindo o cofre…'), $t('Trocar a senha com o código de recuperação')] }[mode];
  const pw = (id, label, extra) => `<label class="f"><span>${label}</span><span class="pw"><input name="p" type="password" required${id ? ` aria-describedby="${id}"` : ''} ${extra}>${btn(EYE, 'peek', '', 'ib', `aria-label="${$t('Mostrar senha')}" aria-pressed="false"`)}</span></label>`;
  return `<main class="login"><header class="lg-h">${MARK}<h1 class="dot brand">NØ<b>·</b>FIN</h1></header>
  <h2 class="lead">${t[3]}</h2>${mode == 'in' ? '' : `<p class="desc">${mode == 'up' ? $t('Seus dados ficam cifrados neste aparelho, sem internet e sem conta na nuvem.') : $t('Use o código que você anotou ao criar a conta.')}</p>`}
  <form class="form" data-f="${t[1]}" data-busy="${t[2]}" novalidate>
  <label class="f"><span>${$t('Usuário')}</span><input name="u" required autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="next" autocomplete="username"${mode == 'up' ? ' aria-describedby="h-u"' : ''} value="${E(U)}"></label>
  ${mode == 'up' ? `<p class="desc" id="h-u">${$t('2 a 24 caracteres: a-z, 0-9, . - _')}</p>` : ''}
  ${mode == 'reset' ? `<label class="f"><span>${$t('Código de recuperação')}</span><input name="rc" required autocapitalize="characters" autocorrect="off" spellcheck="false" enterkeyhint="next" autocomplete="off" placeholder="XXXX-XXXX-XXXX"></label>` : ''}
  ${pw(mode == 'in' ? '' : 'h-p', mode == 'reset' ? $t('Nova senha') : $t('Senha'), `enterkeyhint="go" ${mode == 'in' ? 'autocomplete="current-password"' : 'minlength="8" autocomplete="new-password"'}`)}
  ${mode == 'in' ? '' : `<p class="desc" id="h-p">${$t('Pelo menos 8 caracteres.')}</p>`}
  ${err}<button class="b pri wide">${t[0]}</button></form>
  <div class="row">${mode == 'in' ? btn($t('Criar conta'), 'mode', 'up', 'ghost') + btn($t('Esqueci minha senha'), 'mode', 'reset', 'ghost') : first && mode == 'up' ? '' : btn(mode == 'up' ? $t('Já tenho conta') : $t('Voltar para entrar'), 'mode', 'in', 'ghost')}${btn(o[1], 'lang', o[0], 'ghost', `lang="${o[2]}"`)}</div></main>`;
}
function fcheck(d, up) { // valida antes de gastar a derivação da chave; devolve [mensagem, campo] (padrão das folhas) ou nada
  if (!nz(d.u).trim()) return [$t('Informe o usuário.'), 'u'];
  if ('rc' in d && !nz(d.rc).trim()) return [$t('Informe o código de recuperação.'), 'rc'];
  if (!d.p) return [$t('Informe a senha.'), 'p'];
  if (up && d.p.length < 8) return [$t('Use pelo menos 8 caracteres. Faltam ') + (8 - d.p.length) + '.', 'p'];
}

/* ---------- folhas (dialog nativo) ---------- */
const frm = (f, body, label, x = '', back) => `<form class="form" data-f="${f}" novalidate ${x}>${body}${foot(label, back)}</form>`;
const SHEETS = {
  // todos seguem o mesmo molde: título, campos com rótulo, rodapé com Cancelar e uma ação principal; novalidate: os erros aparecem junto do formulário (o WebView não mostra balões)
  tx: (g, o = {}) => { const x = o.x, r = o.dr || {}, t = r.t || x?.t || 'g', v = r.v ?? (x ? x.v.toFixed(2).replace('.', DEC) : ''), // com x, é a edição de um lançamento salvo
    hide = DISC && !!v && (r.v == null || !!r.hid), ph = $t('0,00'); if (hide) held = { v, p: ph };
    return frm('addTx', `<h2>${x ? $t('Editar lançamento') : $t('Novo lançamento')}</h2>${x ? `<input type="hidden" name="id" value="${x.id}">` : ''}${segR('t', { legend: $t('Tipo'), l: [['g', $t('Gasto')], ['r', $t('Ganho')]] }, t)}
    ${vfld($t('Valor (R$)'), v, hide, ph, `inputmode="decimal" autocomplete="off" ${x ? '' : 'autofocus'}`, ' amt')}<p class="err" role="alert"></p>${x ? '' : `<div class="rep">${repChips(g, t)}</div>`}${catChips(g, t, r.c ?? (x && x.t == t ? x.c : lastCat(g, t)), true)}
    <div class="grid2">${fld('d', $t('Descrição'), `maxlength="60" autocomplete="off" placeholder="${$t('opcional')}" value="${E(r.d ?? x?.d ?? '')}"`)}${fld('date', $t('Data'), `type="date" required value="${E(r.date || x?.date || td())}"`)}</div>${x ? btn($t('Excluir lançamento'), 'delTx', x.id, 'wide') : ''}`, x ? $t('Salvar alterações') : t == 'r' ? $t('Salvar ganho') : $t('Salvar gasto')); },
  lim: g => { const v = (g.lp > 0 ? g.lp : g.lim) || '', hide = DISC && !(g.lp > 0) && !!v, ph = g.lp > 0 ? '70' : '1000'; if (hide) held = { v: String(v), m: 'v', p: ph }; // porcentagem não é valor em reais
    return frm('setLim', `<h2>${$t('Quanto pode gastar')}</h2>${segR('m', { legend: $t('Tipo de limite'), l: [['v', $t('Valor fixo')], ['p', $t('% dos ganhos')]] }, g.lp > 0 ? 'p' : 'v')}
    ${vfld(g.lp > 0 ? $t('Porcentagem dos ganhos (%)') : $t('Valor por mês (R$)'), v, hide, ph, 'inputmode="decimal" required autofocus autocomplete="off"')}<p class="desc">${$t('Com % dos ganhos, cada ganho lançado no mês aumenta o limite.')}</p>`, $t('Definir limite')); },
  bud: g => frm('setBud', `<h2>${$t('Orçamento do mês')}</h2>${catChips(g, 'g')}${fld('v', $t('Orçamento do mês (R$)'), `inputmode="decimal" required autofocus autocomplete="off" placeholder="300"`)}`, $t('Definir orçamento')),
  cat: (g, o = {}) => frm('addCat', `<h2>${$t('Nova categoria')}</h2>${fld('n', $t('Nome'), `required autofocus maxlength="40" placeholder="${$t('Farmácia')}"`)}${segR('t', { legend: $t('Tipo'), l: [['g', $t('Gasto')], ['r', $t('Ganho')]] }, o.t || 'g')}`, $t('Criar categoria'), '', o.from),
  nfx: g => frm('addFx', `<h2>${$t('Nova conta fixa')}</h2>${fld('n', $t('Nome'), `required autofocus maxlength="40" placeholder="${$t('Aluguel')}"`)}<div class="grid2">${fld('v', $t('Valor (R$)'), `inputmode="decimal" required placeholder="1200"`)}${fld('d', $t('Dia do vencimento'), `inputmode="numeric" required placeholder="5"`)}</div>${catSel(g)}`, $t('Criar conta fixa')),
  ndv: g => frm('addDv', `<h2>${$t('Nova dívida')}</h2>${fld('n', $t('Nome'), `required autofocus maxlength="40" placeholder="${$t('Notebook')}"`)}<div class="grid2">${fld('tot', $t('Valor total (R$)'), `inputmode="decimal" required placeholder="1200"`)}${fld('p', $t('Parcelas'), `inputmode="numeric" placeholder="${$t('1 = pagamento único')}"`)}</div>${fld('d', $t('Dia do vencimento'), `inputmode="numeric" required placeholder="10"`)}${catSel(g, 'g')}`, $t('Criar dívida')),
  nmt: () => frm('addMeta', `<h2>${$t('Nova meta')}</h2>${fld('n', $t('Nome'), `required autofocus maxlength="40" placeholder="${$t('Viagem')}"`)}<div class="grid2">${fld('a', $t('Valor alvo (R$)'), `inputmode="decimal" required placeholder="3000"`)}${fld('u', $t('Já guardado (opcional)'), `inputmode="decimal" placeholder="0"`)}</div>${fld('p', $t('Prazo (opcional)'), 'type="month"')}`, $t('Criar meta')),
  ng: () => frm('addG', `<h2>${$t('Novo grupo')}</h2>${fld('n', $t('Nome'), `required autofocus maxlength="40" placeholder="${$t('Casa')}"`)}`, $t('Criar grupo')),
  pw: () => frm('chpw', `<h2>${$t('Trocar senha')}</h2>${fld('cur', $t('Senha atual'), 'type="password" required autofocus autocomplete="current-password"')}${fld('np', $t('Nova senha'), 'type="password" required minlength="8" autocomplete="new-password"')}<p class="desc">${$t('Use pelo menos 8 caracteres.')}</p>`, $t('Trocar senha')),
  nrc: () => frm('newrc', `<h2>${$t('Gerar novo código de recuperação')}</h2>${fld('cur', $t('Senha atual'), 'type="password" required autofocus autocomplete="current-password"')}<p class="desc">${$t('O código antigo deixa de funcionar.')}</p>`, $t('Gerar código')),
  rc: () => `<h2>${$t('Guarde seu código de recuperação')}</h2><p class="dot code" id="rcv">${E(out.rc)}</p><p class="desc">${out.fresh ? $t('Este é o seu novo código. O anterior deixou de valer.') + ' ' : ''}${$t('Se você esquecer a senha, só este código recupera seus dados. Guarde em papel ou num gerenciador de senhas. Ele não aparece de novo.')}</p>${out.weak ? `<p class="desc neg">${$t('Sua senha tem menos de 8 caracteres. Troque em Perfil, Segurança.')}</p>` : ''}<div class="foot"><div class="foot-b eq">${btn($t('Copiar código'), 'copyrc')}${btn($t('Anotei o código'), 'rcok', '', 'pri')}</div></div>`,
  out: () => `<h2>${E(out.title)}</h2><label class="f"><span>${$t('Texto cifrado')}</span><textarea readonly rows="6">${E(out.text)}</textarea></label><p class="desc">${E(out.note)}</p><div class="foot"><div class="foot-b">${btn($t('Fechar'), 'close')}${btn($t('Copiar texto'), 'copy', '', 'pri')}</div></div>`,
  bak: () => frm('bak', `<h2>${$t('Fazer backup')}</h2>${fld('p', $t('Senha do backup'), 'type="password" required minlength="8" autofocus autocomplete="new-password"')}<p class="desc">${$t('Pode ser diferente da senha da conta. Sem ela, o backup não abre.')}</p>`, $t('Gerar backup'), `data-busy="${$t('Cifrando…')}"`),
  res: () => frm('res', `<h2>${$t('Restaurar backup')}</h2><label class="f"><span>${$t('Texto do backup')}</span><textarea name="x" rows="5" required autofocus autocapitalize="off" spellcheck="false"></textarea></label>${fld('p', $t('Senha do backup'), 'type="password" required autocomplete="off"')}<p class="desc">${$t('Os grupos atuais são substituídos. Você pode desfazer logo depois.')}</p>`, $t('Restaurar'), `data-busy="${$t('Abrindo…')}"`),
};
function openSheet(k, o) { sheet = k; sheetO = o; held = null; const d = $('#dlg'); d.innerHTML = SHEETS[k](V && G(), o); if (!d.open) { history.pushState({ ...view, sh: 1 }, ''); d.showModal(); } const h = $('h2', d); if (h) { h.id = 'dlg-t'; d.setAttribute('aria-labelledby', 'dlg-t'); } $('[autofocus]', d)?.focus(); }

/* ---------- ações ---------- */
let tt = null, tk;
function paintToast() { const el = $('#toast'); el.innerHTML = tt ? `<span>${E(DISC ? tt.t.replace(/R\$\s?-?\d(?:[\d.,]*\d)?/g, MASK) : tt.t)}</span>${tt.snap ? btn($t('Desfazer'), 'undo') : ''}` : ''; el.hidden = !tt; }
function toast(t, snap) { tt = { t, snap }; clearTimeout(tk); tk = setTimeout(() => { tt = null; paintToast(); }, 6000); paintToast(); }
// muda os dados, salva e redesenha; com rótulo, oferece Desfazer (outra mudança cancela o Desfazer anterior)
function ch(f, label) { const snap = label && JSON.stringify(V.groups), had = gday && new Set(G().tx.map(x => x.id + x.date)); f(); save();
  if (had && G().tx.some(x => !had.has(x.id + x.date) && x.date != gday)) gday = ''; // lançamento novo noutro dia: o filtro o esconderia
  if (label) toast(label, snap); else if (tt?.snap) { tt = null; paintToast(); } R(); }
const nav = p => { Object.assign(view, p); history.pushState({ ...view }, ''); R(); };
const findG = id => V.groups.find(x => x.id == id);
const A = {
  go: v => nav({ t: v }), sub: v => nav({ t: 'gastos', s: v }), mo: v => { mo = sh(mo, +v); R(); },
  sheet: v => openSheet(v), editTx: v => { const x = G().tx.find(t => t.id == v); if (x) openSheet('tx', { x }); }, newcat: (v, b) => { const dr = Object.fromEntries(new FormData(b.closest('form'))); if (held && !dr.v) Object.assign(dr, { v: held.v, hid: 1 }); openSheet('cat', { t: dr.t, from: { x: sheetO?.x, dr } }); }, back: () => openSheet('tx', sheetO.from),
  rcok: (v, b) => { if (!b.dataset.arm) { b.dataset.arm = 1; b.textContent = $t('Toque de novo para confirmar: ele não aparece de novo'); b.closest('.foot-b').classList.add('arm'); } else $('#dlg').close(); },
  meta: (v, b) => { const f = b.closest('form'); f.elements.op.value = v; f.requestSubmit(); f.elements.op.value = 'g'; },
  close: () => $('#dlg').close(), mode: v => { mode = v; R(); },
  peek: (v, b) => { const i = b.previousElementSibling, on = i.type == 'password'; i.type = on ? 'text' : 'password'; b.setAttribute('aria-pressed', on); },
  undo: () => { if (!tt?.snap) return; V.groups = JSON.parse(tt.snap); tt = null; paintToast(); save(); R(); },
  theme: n => { const r = document.documentElement; n ? r.dataset.theme = n : delete r.dataset.theme; localStorage.setItem('nofin:theme', n); R(); },
  lock: () => lock(),
  disc: () => { DISC = !DISC; localStorage.setItem('nofin:disc', DISC ? '1' : '0'); term = ''; paintToast(); R(); $('[data-a=disc]')?.focus(); }, // a saída do terminal guarda valores já formatados
  show: (v, b) => { const i = b.previousElementSibling; if (!held) return; i.value = held.v; unhide(i); i.focus(); },
  rep: v => { const x = G().tx.find(t => t.id == v), f = $('#dlg form'); if (!x || !f) return; const i = f.elements.v;
    const val = x.v.toFixed(2).replace('.', DEC); i.value = DISC ? '' : val; i.dispatchEvent(new Event('input', { bubbles: true })); // limpa o erro do campo
    if (DISC) { held = { v: val, p: $t('0,00') }; i.placeholder = MASK; if (!i.parentNode.querySelector('[data-a=show]')) i.insertAdjacentHTML('afterend', showBtn()); }
    f.elements.d.value = x.d || ''; const c = f.querySelector(`[name=c][value="${x.c}"]`); if (c) c.checked = true; },
  lang: async v => { if (v != LANG) { await q; localStorage.setItem('nofin:lang', v); sessionStorage.setItem('nofin:nosplash', 1); return location.reload(); } localStorage.setItem('nofin:lang', v); mode = Object.keys(AC()).length ? 'in' : 'up'; R(); },
  pick: v => { V.gid = +v; save(); nav({ t: 'home' }); },
  delG: v => { const x = findG(v); if (V.groups.length < 2) return toast($t('Crie outro grupo antes de excluir o último.')); ch(() => { V.groups = V.groups.filter(g => g != x); if (V.gid == x.id) V.gid = null; }, $t('Grupo excluído')); },
  delTx: v => done(() => { const g = G(); g.tx = g.tx.filter(x => x.id != v); for (const book of [g.fp, g.dp]) for (const k in book) if (book[k] == v) delete book[k]; }, $t('Lançamento excluído')), // some do pagamento também, para a conta voltar a aparecer como pendente
  delCat: v => { const g = G(); if (g.tx.some(x => x.c == v) || g.fx.some(x => x.c == v) || g.dv.some(x => x.c == v)) return toast($t('Essa categoria tem lançamentos. Exclua-os antes.')); ch(() => g.cats = g.cats.filter(c => c.i != v), $t('Categoria excluída')); },
  delFx: v => ch(() => G().fx = G().fx.filter(x => x.id != v), $t('Conta fixa excluída')),
  delDv: v => ch(() => G().dv = G().dv.filter(x => x.id != v), $t('Dívida excluída')),
  delMeta: v => ch(() => G().mt = G().mt.filter(x => x.id != v), $t('Meta excluída')),
  payFx: v => pay(v, 'fx'), payDv: v => pay(v, 'dv'),
  gday: v => { gday = gday == v ? '' : v; R(); $(`[data-a=gday][data-v="${v}"]`)?.focus({ preventScroll: true }); },
  mtopen: v => { mtOpen = mtOpen == v ? 0 : +v; R(); $(mtOpen ? '[data-f=guardar] [name=v]' : `[data-a=mtopen][data-v="${v}"]`)?.focus(); },
  cmpm: v => { cmpFull = v == 'm'; R(); $(`[data-a=cmpm][data-v="${v}"]`)?.focus(); },
  ik: v => { const [i, k] = v.split(':'), x = imp.rows[+i], g = G(); if (x.k == k) return; x.k = k; imp.dirty = 1; imp.ask = 0; if (k != 'x' && g.cats.find(c => c.i == x.c)?.t != k) x.c = suggest(g, x.desc, k); R(); $(`[data-a=ik][data-v="${v}"]`)?.focus(); }, // R() refaz a tela: devolve o foco ao botão tocado
  fill: t => { const g = G(), c = +(imp.fc?.[t] ?? g.cats.find(x => x.t == t)?.i); if (!c) return; let n = 0; for (const x of imp.rows) if (x.k == t && x.c == null) { x.c = c; n++; } imp.dirty = 1; imp.ask = 0; R(); toast(n + ' ' + $t(n == 1 ? 'lançamento preenchido' : 'lançamentos preenchidos')); },
  iff: v => { imp.f = v; R(); $(`[data-a=iff][data-v="${v}"]`)?.focus(); },
  inv: () => { imp.inv = !imp.inv; imp.dirty = 1; imp.ask = 0; classify(G()); R(); $('[data-a=inv]')?.focus(); },
  impok: () => impApply(), impx: () => { if (imp.dirty && !imp.ask) { imp.ask = 1; R(); $('[data-a=impno]')?.focus(); return; } imp = null; nav({ t: 'gastos', s: 'mes' }); }, impno: () => { imp.ask = 0; R(); $('[data-a=impx]')?.focus(); },
  wg: () => { V.wg = !V.wg; save(); R(); },
  copyrc: () => { const no = () => toast($t('Selecione o código e copie manualmente.')), p = navigator.clipboard?.writeText(out.rc); p ? p.then(() => toast($t('Código copiado')), no) : no(); },
  copy: () => { const t = $('#dlg textarea'), no = () => toast($t('Selecione o texto e copie manualmente.')); t.select(); const p = navigator.clipboard?.writeText(t.value); p ? p.then(() => toast($t('Texto copiado')), no) : no(); },
};
// a linha recém-lançada entra com .arrive; o estado dura o bastante para o segundo desenho (popstate ao fechar a folha)
let fresh = null;
const arrive = id => { fresh = id; setTimeout(() => fresh = null, 400); };
function pay(id, kind) {
  const g = G(), l = kind == 'fx' ? fxm(g, mo) : dvm(g, mo), x = l.find(y => y.id == id); if (!x) return;
  if (!x.ok) haptic('pay'); // Início, Fixos e Parcelas; desfazer não vibra
  ch(() => { const book = kind == 'fx' ? g.fp : g.dp;
    if (x.ok) { g.tx = g.tx.filter(t => t.id != x.ok); delete book[x.k]; }
    else { const t = uid(); g.tx.push({ id: t, t: kind == 'fx' ? x.t : 'g', v: x.v, c: x.c, d: x.n + (kind == 'dv' ? ' ' + x.i + '/' + x.p : ''), date: dd(mo, x.d) }); book[x.k] = t; } },
  x.ok ? $t('Pagamento desfeito') : $t('Pago: ') + x.n);
}
const done = (f, label) => { $('#dlg').open && $('#dlg').close(); ch(f, label); };
const F = { // formulários: devolvem uma mensagem de erro, ou nada quando deu certo
  async login(d, f) { const c = fcheck(d); if (c) return c; const r = await login(nz(d.u).trim(), d.p); if (typeof r == 'string') return r; mode = 'in'; enter(r); },
  async register(d, f) { d.u = nz(d.u).trim().toLowerCase(); const c = fcheck(d, 1); if (c) return c; const r = await register(d.u, d.p); if (typeof r == 'string') return r; mode = 'in'; enter(r); },
  async reset(d, f) { const c = fcheck(d, 1); if (c) return c; const u = nz(d.u).trim(), r = await resetPw(u, d.rc, d.p); if (typeof r == 'string') return r; U = u; mode = 'in'; R(); out = { ...r, fresh: 1 }; openSheet('rc'); toast($t('Senha trocada. Entre com a nova senha.')); },
  addTx(d) { if (held && !d.v) d.v = held.v; const g = G(), x = d.id && g.tx.find(y => y.id == d.id), v = nm(d.v);
    if (isNaN(v)) return [$t('Informe o valor.'), 'v']; if (!(v > 0 || (x && x.v < 0 && v < 0))) return [$t('Informe um valor maior que zero.'), 'v'];
    if (!g.cats.some(c => c.i == d.c)) return [$t('Crie uma categoria antes.'), 'c']; if (!/^\d{4}-\d{2}-\d{2}$/.test(d.date)) return [$t('Informe a data.'), 'date'];
    const t = d.t == 'r' ? 'r' : 'g';
    haptic('ok');
    if (x) return done(() => { Object.assign(x, { t, v, c: +d.c, d: d.d.trim(), date: d.date }); mo = d.date.slice(0, 7); }, $t('Lançamento atualizado'));
    const id = uid(); arrive(id);
    done(() => { g.tx.push({ id, t, v, c: +d.c, d: d.d.trim(), date: d.date }); mo = d.date.slice(0, 7); }, (t == 'r' ? $t('Ganho') : $t('Gasto')) + $t(' de ') + M(v) + $t(' registrado')); },
  setLim(d) { if (held && !d.v && d.m == held.m) d.v = held.v; const v = nm(d.v), p = d.m == 'p'; if (!(v >= 0)) return [$t('Informe um número.'), 'v']; if (p && v > 100) return [$t('A porcentagem vai de 0 a 100.'), 'v']; done(() => { const g = G(); if (p) g.lp = v; else { g.lim = v; g.lp = 0; } }); },
  setBud(d) { const v = nm(d.v), c = G().cats.find(x => x.i == d.c); if (!c) return [$t('Escolha a categoria.'), 'c']; if (!(v >= 0)) return [$t('Informe o valor.'), 'v']; done(() => c.b = v); },
  addCat(d) { const n = d.n.trim(); if (!n) return [$t('Dê um nome.'), 'n']; if (G().cats.some(c => nz(c.n) == nz(n) && c.t == (d.t == 'r' ? 'r' : 'g'))) return [$t('Essa categoria já existe.'), 'n']; const c = { i: uid(), n, t: d.t == 'r' ? 'r' : 'g' }, bk = sheetO?.from; if (!bk) return done(() => G().cats.push(c)); ch(() => G().cats.push(c)); openSheet('tx', { x: bk.x, dr: { ...bk.dr, t: c.t, c: c.i } }); }, // veio da folha de lançar: volta a ela com a categoria nova marcada
  addFx(d) { const v = nm(d.v), day = +d.d, c = G().cats.find(x => x.i == d.c); if (!d.n.trim() || !(v > 0) || !dok(day) || !c) return [$t('Informe nome, valor e um dia de 1 a 31.'), !d.n.trim() ? 'n' : !(v > 0) ? 'v' : 'd']; done(() => G().fx.push({ id: uid(), n: d.n.trim(), v, d: day, c: c.i, t: c.t, s: mo })); },
  addDv(d) { const tot = nm(d.tot), p = d.p ? +d.p : 1, day = +d.d; if (!d.n.trim() || !(tot > 0) || !dok(day) || !(Number.isInteger(p) && p >= 1 && p <= 600)) return [$t('Informe nome, valor total, parcelas (1 a 600) e um dia de 1 a 31.'), !d.n.trim() ? 'n' : !(tot > 0) ? 'tot' : !(Number.isInteger(p) && p >= 1 && p <= 600) ? 'p' : 'd']; done(() => G().dv.push({ id: uid(), n: d.n.trim(), tot, v: +(tot / p).toFixed(2), p, d: day, c: +d.c, s: mo })); },
  somar(d) { const g = G(), x = g.dv.find(y => y.id == d.id), v = nm(d.v); if (!x || !(v > 0)) return $t('Informe um valor maior que zero.'); ch(() => bump(g, x, v), M(v) + $t(' acrescentado em ') + x.n); },
  addMeta(d) { const a = nm(d.a), u = Math.max(0, nm(d.u) || 0); if (!d.n.trim() || !(a > 0)) return [$t('Informe nome e valor alvo.'), !d.n.trim() ? 'n' : 'a']; done(() => G().mt.push({ id: uid(), n: d.n.trim(), a, u, p: d.p || '' })); },
  guardar(d) { const m = G().mt.find(x => x.id == d.id), a = nm(d.v), v = d.op == 'w' ? -a : a; if (!m || !(a > 0)) return $t('Informe um valor maior que zero.'); mtOpen = 0; ch(() => m.u = Math.max(0, m.u + v)); $(`[data-a=mtopen][data-v="${m.id}"]`)?.focus(); if (v > 0 && m.u >= m.a) { haptic('ok'); toast($t('Meta batida') + ': ' + m.n); } },
  addG(d) { const n = d.n.trim(); if (!n) return [$t('Dê um nome.'), 'n']; done(() => { const x = newGroup(n); V.groups.push(x); V.gid = x.id; }); },
  async chpw(d) { if (!d.cur) return [$t('Informe a senha atual.'), 'cur']; if (d.np.length < 8) return [$t('A nova senha precisa de pelo menos 8 caracteres.'), 'np']; await rewrap(d.cur, d.np); $('#dlg').close(); toast($t('Senha trocada.')); R(); },
  async newrc(d) { if (!d.cur) return [$t('Informe a senha atual.'), 'cur']; const rc = rcode(); await rewrap(d.cur, null, rc); out = { rc }; R(); openSheet('rc'); },
  async bak(d) { if (d.p.length < 8) return [$t('Use pelo menos 8 caracteres.'), 'p']; out = { title: $t('Backup pronto'), text: await seal({ groups: V.groups }, d.p), note: $t('Guarde este texto num lugar seguro, fora do aparelho. Para restaurar, use Restaurar backup e a senha que você escolheu.') }; openSheet('out'); },
  async res(d) { let o; try { o = await unseal(d.x, d.p); } catch { return $t('Texto ou senha incorretos.'); } const gs = Array.isArray(o?.groups) ? o.groups.map(okGroup) : []; if (!gs.length || gs.some(x => !x)) return $t('Esse backup não é válido.');
    done(() => { V.groups = gs; V.gid = gs[0].id; }, $t('Backup restaurado')); },
  cmd(d) { const line = d.q.trim(); focusCmd = true; if (!line) return R(); const w = line.split(/\s+/), c0 = nz(w.shift()), c = ALIAS[c0] || c0; let o; try { o = run(G(), c, w); } catch { o = $t('Erro no comando. Digite ajuda.'); } term = '> ' + (DISC ? line.replace(/(?<!(?:dia|day) |x|\d)\d[\d.,]*(?![\d%])/gi, '••••') : line) + '\n' + o; save(); R(); },
};
function enter(r) { R(); history.replaceState({ ...view }, ''); poke(); if (r?.rc) { out = r; openSheet('rc'); } else globalThis.nofinAct(); }
function run(g, c, w) {
  const T = { gasto: 'g', g: 'g', ganho: 'r', receita: 'r', r: 'r' };
  if (T[c]) { const v = nm(w.shift()); if (!(v > 0)) return us(c); const k = fcat(g, T[c], w); if (!k) return $t('Crie uma categoria desse tipo antes.'); g.tx.push({ id: uid(), t: T[c], v, c: k.i, d: w.filter(x => x[0] != '#').join(' '), date: td() }); mo = ym(); return (T[c] == 'g' ? $t('gasto') : $t('ganho')) + $t(' de ') + M(v) + $t(' em ') + k.n; }
  if (c == 'limite') { const p = /%$/.test(w[0] || ''), v = nm(w[0]); if (!(v >= 0) || p && v > 100) return us('limite'); if (p) g.lp = v; else { g.lim = v; g.lp = 0; } return p ? $t('limite: ') + v + $t('% dos ganhos') : $t('limite mensal: ') + M(v); }
  if (c == 'orcamento' || c == 'orc') { const v = nm(w.pop()), k = g.cats.find(x => x.t == 'g' && nz(x.n).startsWith(nz(w.join(' ')))); if (!k || !(v >= 0)) return us('orc'); k.b = v; return $t('orçamento de ') + k.n + ': ' + M(v); }
  if (c == 'fixo') { const v = nm(w.shift()), i = w.findIndex(x => /^(dia|day)$/.test(nz(x))), d = +w[i + 1], n = w.slice(0, i < 0 ? w.length : i).filter(x => x[0] != '#').join(' '), k = fcat(g, 'g', w); if (!(v > 0) || !n || !dok(d) || !k) return us('fixo'); g.fx.push({ id: uid(), n, v, d, c: k.i, t: 'g', s: mo }); return $t('fixo criado: ') + n + $t(', dia ') + d + ', ' + M(v); }
  if (c == 'divida') { const tot = nm(w.shift()), i = w.findIndex(x => /^(dia|day)$/.test(nz(x))), d = +w[i + 1], px = w.find(x => /^x\d+$/i.test(x)), p = px ? +px.slice(1) : 1, n = w.slice(0, i < 0 ? w.length : i).filter(x => x != px && x[0] != '#').join(' '), k = fcat(g, 'g', w); if (!(tot > 0) || !n || !dok(d) || !k || !(Number.isInteger(p) && p >= 1 && p <= 600)) return us('divida'); g.dv.push({ id: uid(), n, tot, v: +(tot / p).toFixed(2), p, d, c: k.i, s: mo }); return $t('dívida criada: ') + n + ', ' + p + $t('x de ') + M(tot / p); }
  if (c == 'pagar') { const qy = nz(w.join(' ')), f = qy && fxm(g, mo).find(x => nz(x.n).startsWith(qy) && !x.ok), x = !f && qy && dvm(g, mo).find(y => nz(y.n).startsWith(qy) && !y.ok); if (!f && !x) return $t('Nenhuma conta ou parcela pendente com esse nome.'); const t = uid(), o = f || x; g.tx.push({ id: t, t: f ? f.t : 'g', v: o.v, c: o.c, d: o.n + (x ? ' ' + x.i + '/' + x.p : ''), date: dd(mo, o.d) }); (f ? g.fp : g.dp)[o.k] = t; return $t('pago: ') + o.n + ', ' + M(o.v); }
  if (c == 'meta') { const a = nm(w.pop()), n = w.join(' '); if (!n || !(a > 0)) return us('meta'); g.mt.push({ id: uid(), n, a, u: 0, p: '' }); return $t('meta criada: ') + n + $t(', alvo ') + M(a); }
  if (c == 'guardar') { const v = nm(w.pop()), qy = nz(w.join(' ')), m = qy && g.mt.find(x => nz(x.n).startsWith(qy)); if (!m || isNaN(v)) return us('guardar'); m.u = Math.max(0, m.u + v); return m.n + ': ' + M(m.u) + $t(' de ') + M(m.a); }
  if (c == 'somar') { const v = nm(w.pop()), qy = nz(w.join(' ')), x = qy && g.dv.find(y => nz(y.n).startsWith(qy)); if (!x || !(v > 0)) return us('somar'); bump(g, x, v); return x.n + $t(': total ') + M(x.tot) + $t(', parcela de ') + M(x.v); }
  if (c == 'saldo') { const i = sm(g, mo, 'r'), e = sm(g, mo, 'g'); return $t('ganhos ') + M(i) + $t('\ngastos ') + M(e) + $t('\nsaldo ') + M(i - e); }
  if (c == 'ajuda') return SY.map(x => x[1]).join('\n');
  return $t('Comando desconhecido. Digite ajuda.');
}

/* ---------- importar extrato (OFX ou CSV, lido no aparelho) ---------- */
let imp = null;
const DEF = [['alimentacao', 'food'], ['moradia', 'housing'], ['transporte', 'transport'], ['lazer', 'leisure'], ['salario', 'salary']];
const sgn = x => imp.inv ? -x.amt : x.amt; // + entrou dinheiro, − saiu
function suggest(g, desc, t) {
  const pool = g.cats.filter(c => c.t == t), l = g.lr[IMP.key(desc)], r = IMP.rule(desc);
  return (pool.find(c => c.i == l) || (r >= 0 && pool.find(c => DEF[r].includes(nz(c.n)))) || {}).i; // sem regra e sem aprendizagem: fica sem categoria (undefined)
}
function classify(g) { // sugere Gasto, Ganho ou Ignorar; acha duplicados e contas fixas pagas
  const seen = new Set(g.tx.map(t => t.im).filter(Boolean)), claimed = new Set();
  for (const x of imp.rows) {
    const s = sgn(x); let [k, why] = IMP.kind(x.desc, s);
    if (seen.has(x.im)) { k = 'x'; why = 'dup'; }
    Object.assign(x, { k, why0: why, fx: null });
    const f = k == 'g' && s < 0 && fxm(g, x.date.slice(0, 7)).find(f => !f.ok && f.t == 'g' && !claimed.has(f.k) && Math.abs(f.v + s) <= f.v * .01 + .01 && Math.abs(f.d - +x.date.slice(8)) <= 5);
    if (f) { claimed.add(f.k); Object.assign(x, { fx: f.k, fxn: f.n, c: f.c }); } else x.c = suggest(g, x.desc, k == 'x' ? (s < 0 ? 'g' : 'r') : k);
    x.att = whyOf(x) || (nc(x) ? 'nc' : ''); // motivo inicial, fixo: o filtro "só atenção" não esconde a linha que a pessoa acabou de corrigir
  }
}
const nc = x => x.k != 'x' && x.c == null; // linha a importar ainda sem categoria
const whyOf = x => x.k == 'x' ? x.why0 : x.fx && x.k == 'g' ? 'fx' : (x.k == 'g') == (sgn(x) > 0) ? (x.k == 'g' ? 'refund' : 'rneg') : '';
const WHY = () => ({ dup: $t('Já importado antes. Ignorado para não duplicar.'), skip: $t('Parece transferência ou pagamento de fatura. Ignorado.'), refund: $t('Estorno: abate dos gastos.'), rneg: $t('Saída marcada como ganho: abate dos ganhos.') });
const ATT = [['skip', 'ignorada: transferência ou fatura', 'ignoradas: transferência ou fatura'], ['dup', 'já importada antes', 'já importadas antes'], ['refund', 'estorno, abate dos gastos', 'estornos, abatem dos gastos'], ['fx', 'paga uma conta fixa', 'pagam contas fixas'], ['rneg', 'saída marcada como ganho', 'saídas marcadas como ganho'], ['nc', 'sem categoria', 'sem categoria']];
async function readImport(file) {
  if (!file) return; if (file.size > 5e6) return haptic('err'), toast($t('Arquivo acima de 5 MB. Exporte um período menor e tente de novo.'));
  let r; try { r = IMP.read(IMP.text(await file.arrayBuffer())); } catch { return haptic('err'), toast($t('Não consegui ler. Exporte o extrato em OFX ou CSV e tente de novo.')); }
  if (!r.rows.length) return haptic('err'), toast($t('Não achei lançamentos. Use um extrato em OFX ou CSV com data e valor.'));
  const cnt = {};
  imp = { name: file.name, inv: r.inv, f: 'all', rows: r.rows.sort((a, b) => a.date.localeCompare(b.date)).map(x => { const h = 'h:' + x.date + '|' + x.amt + '|' + nz(x.desc).slice(0, 40); cnt[h] = (cnt[h] || 0) + 1; return { ...x, im: x.id ? 'o:' + x.id : h + '#' + cnt[h] }; }) };
  classify(G()); nav({ t: 'import' }); scrollTo(0, 0);
}
function impRow(g, x, i, W) {
  const s = sgn(x), w = whyOf(x), n = E(x.desc || '—'), d = new Date(x.date + 'T12:00').toLocaleDateString(LOC, { day: '2-digit', month: '2-digit' });
  return `<li class="li imp${x.k == 'x' ? ' off' : ''}${x.att ? ' att' : ''}"><span class="imp-d"><small>${d}</small><br>${n}${w ? `<br><small class="tag">${w == 'fx' ? $t('Paga a conta fixa ') + E(x.fxn) + '.' : W[w]}</small>` : ''}${nc(x) ? `<br><small class="tag">${$t('Sem categoria. Escolha uma.')}</small>` : ''}</span><span class="num ${s > 0 ? 'pos' : ''}">${s < 0 ? '−' : '+'}${M(Math.abs(s))}</span>`
    + `<div class="imp-ctl"><div class="seg sm" role="group" aria-label="${$t('Tipo')}: ${n}">${[['g', $t('Gasto')], ['r', $t('Ganho')], ['x', $t('Ignorar')]].map(([k, l]) => `<button type="button" data-a="ik" data-v="${i}:${k}" aria-pressed="${x.k == k}">${l}</button>`).join('')}</div>${x.k != 'x' ? `<select data-ic="${i}" aria-label="${$t('Categoria')}: ${n}">${x.c == null ? `<option value="" selected>${$t('Escolher categoria')}</option>` : ''}${catOpts(g, x.k, x.c)}</select>` : ''}</div></li>`;
}
function IMPV(g) {
  const on = imp.rows.filter(x => x.k != 'x'), mon = {}, att = imp.rows.filter(x => x.att), W = WHY(), no = on.filter(nc), attN = ATT.map(([k, a, b]) => [k == 'nc' ? no.length : att.filter(x => x.att == k).length, a, b]), fillT = ['g', 'r'].map(t => [t, no.filter(x => x.k == t).length]).filter(([, n]) => n);
  for (const x of on) { const o = mon[x.date.slice(0, 7)] ||= { g: 0, r: 0 }; o[x.k] += x.k == 'g' ? -sgn(x) : sgn(x); }
  const ms = Object.keys(mon).sort(), tg = ms.reduce((a, m) => a + mon[m].g, 0), tr = ms.reduce((a, m) => a + mon[m].r, 0), f = imp.f == 'att' && att.length ? 'att' : 'all';
  const rng = ms.length ? lb(ms[0]) + (ms.length > 1 ? $t(' a ') + lb(ms.at(-1)) : '') : '—';
  const vis = imp.rows.map((x, i) => [x, i]).filter(([x]) => f == 'all' || x.att), multi = new Set(vis.map(([x]) => x.date.slice(0, 7))).size > 1; let cur = '';
  const list = vis.map(([x, i]) => { const m = x.date.slice(0, 7); let h = ''; if (multi && m != cur) { cur = m; h = `<li class="imp-mes"><h3>${mname(m, { month: 'long', year: 'numeric' })}</h3><small>${vis.filter(([y]) => y.date.startsWith(m)).length}${$t(vis.filter(([y]) => y.date.startsWith(m)).length == 1 ? ' lançamento' : ' lançamentos')}</small></li>`; } return h + impRow(g, x, i, W); }).join('');
  return `<div class="imp-w"><div class="imp-h"><h1 class="dot">${$t('Conferir importação')}</h1><p class="desc">${E(imp.name)}</p></div>`
    + sec(on.length + $t(' de ') + imp.rows.length + $t(' lançamentos serão importados'),
      `<dl class="imp-tot"><div><dt>${$t('Gastos')}</dt><dd class="dot">${M(tg)}</dd></div><div><dt>${$t('Ganhos')}</dt><dd class="dot">${M(tr)}</dd></div></dl>${ms.length == 1 ? `<p class="desc">${$t('Período: ')}${rng}</p>` : ''}`
      + (ms.length > 1 ? `<div class="tbl"><table><thead><tr><th scope="col">${$t('Por mês, em R$')}</th><th scope="col">${$t('Ganhos')}</th><th scope="col">${$t('Gastos')}</th></tr></thead><tbody>${ms.map(m => `<tr><th scope="row">${lb(m)}</th><td>${NR(mon[m].r)}</td><td>${NR(mon[m].g)}</td></tr>`).join('')}</tbody></table></div>` : '')
      + `<div class="imp-sg"><p class="desc">${imp.inv ? $t('Sinais invertidos: positivo no arquivo conta como gasto.') : $t('Os gastos vieram como ganhos? Toque em Inverter sinais.')}</p>${btn($t('Inverter sinais'), 'inv', '', 'sm', `aria-pressed="${imp.inv}"`)}</div>`)
    + (attN.some(([n]) => n) ? sec($t('Precisa de atenção'), `<ul class="imp-att">${attN.filter(([n]) => n).map(([n, a, b]) => `<li><b class="dot">${n}</b> ${$t(n == 1 ? a : b)}</li>`).join('')}</ul>`) : '')
    + (fillT.length ? sec($t('Sem categoria'), fillT.map(([t, n]) => `<div class="imp-fill"><label class="f"><span>${$t('Preencher ')}${n} ${$t(t == 'g' ? (n == 1 ? 'gasto' : 'gastos') : (n == 1 ? 'ganho' : 'ganhos'))}${$t(' sem categoria com')}</span><select data-fc="${t}">${catOpts(g, t, imp.fc?.[t] ?? g.cats.find(c => c.t == t)?.i)}</select></label>${btn($t('Preencher'), 'fill', t, 'sm')}</div>`).join('')) : '')
    + sec($t('Lançamentos'), `<p class="desc imp-help">${$t('Toque em Gasto, Ganho ou Ignorar para corrigir a linha.')}</p>` + `<ul class="ls">${list}</ul>`,
      att.length ? `<div class="seg sm" role="group" aria-label="${$t('Mostrar')}">${[['all', $t('Todas ') + imp.rows.length], ['att', $t('Só atenção ') + att.length]].map(([k, l]) => `<button type="button" data-a="iff" data-v="${k}" aria-pressed="${f == k}">${l}</button>`).join('')}</div>` : '')
    + `</div><div class="impbar">${imp.ask ? `<p class="imp-q" role="alert">${$t('Descartar as correções que você fez?')}</p>${btn($t('Voltar à conferência'), 'impno')}${btn($t('Descartar e sair'), 'impx', '', 'pri')}` : (no.length ? `<p class="imp-nc" id="imp-nc">${no.length} ${$t(no.length == 1 ? 'lançamento sem categoria' : 'lançamentos sem categoria')}</p>` : '') + btn($t('Cancelar'), 'impx') + btn(on.length ? $t('Importar ') + on.length + `<span class="imp-l">${$t(on.length == 1 ? ' lançamento' : ' lançamentos')}</span>` : $t('Nada para importar'), 'impok', '', 'pri', on.length && !no.length ? '' : 'disabled aria-describedby="imp-nc"')}</div>`;
}
function impApply() {
  const g = G(), on = imp.rows.filter(x => x.k != 'x'); if (!on.length) return haptic('err'), toast($t('Nada para importar. Todos estão marcados como Ignorar.'));
  if (on.some(nc)) return haptic('err'), toast($t('Escolha a categoria dos lançamentos sem categoria.'));
  ch(() => {
    for (const x of on) {
      const id = uid(); g.tx.push({ id, t: x.k, v: +(x.k == 'g' ? -sgn(x) : sgn(x)).toFixed(2), c: x.c, d: x.desc.slice(0, 60), date: x.date, im: x.im });
      if (x.fx && x.k == 'g') g.fp[x.fx] = id;
      const k = IMP.key(x.desc); if (k && x.c) g.lr[k] = x.c; // lembra a categoria para a próxima importação
    }
    mo = on[on.length - 1].date.slice(0, 7); imp = null; view = { t: 'gastos', s: 'mes' }; history.pushState({ ...view }, '');
  }, on.length + $t(' lançamentos importados'));
  haptic('ok');
}
/* ---------- widgets da tela inicial (só no APK, só com a opção ligada) ---------- */
let wk;
Object.assign(EN, {/* widget */ 'dias': 'days', 'sem limite': 'no limit', '/dia': '/day', 'Abra o app': 'Open the app', 'Livre': 'Free'}); // fica aqui, e não na linha 8, para não dar conflito com as outras áreas
function wpush() {
  clearTimeout(wk); wk = setTimeout(() => {
    const nb = window.NofinBridge; if (!nb || !V) return; if (!V.wg) return nb.update('');
    const g = G(), m = ym(), L = lim(g, m), rest = L - sm(g, m, 'g'), u = L ? 1 - rest / L : 0, st = !L ? 1 : u > 1 ? 4 : u > .9 ? 3 : u > .7 ? 2 : u > .4 ? 1 : 0, dn = +td().slice(8), dl = dim(m) - dn + 1;
    const bills = fxm(g, m).filter(f => !f.ok && f.t == 'g').concat(dvm(g, m).filter(x => !x.ok)).sort((a, b) => a.d - b.d).slice(0, 5)
      .map(b => ({ d: String(b.d).padStart(2, '0'), n: b.n + (b.p ? ' ' + b.i + '/' + b.p : ''), v: M(b.v), late: b.d < dn }));
    nb.update(JSON.stringify({ m, lbl: $t('Pode gastar'), ls: $t('Livre'), disc: DISC, val: L ? DISC ? MASK : (rest < 0 ? '−' : '') + 'R$ ' + Math.round(Math.abs(rest)).toLocaleString(LOC) : '—', cur: L ? 'R$' : '', num: L ? DISC ? '••••' : (rest < 0 ? '−' : '') + Math.round(Math.abs(rest)).toLocaleString(LOC) : '—', neg: !DISC && rest < 0, f: L ? Math.max(0, Math.min(1, rest / L)) : 0, st,
      sub: L ? dl + $t(' dias restantes') : $t('sem limite definido'), ss: L ? dl + ' ' + $t('dias') : $t('sem limite'), day: L && rest > 0 ? M(rest / dl) + $t(' por dia') : '', ds: L && rest > 0 ? M(rest / dl) + $t('/dia') : '', bl: $t('Próximas contas'), none: $t('Nenhuma conta pendente'), stale: $t('Abra o app para atualizar'), sts: $t('Abra o app'), bills }));
  }, 300);
}
globalThis.nofinAct = () => { const a = globalThis.nofinPending; if (a && K && V) { globalThis.nofinPending = null; if (a == 'tx') openSheet('tx'); } }; // atalho "+" do widget
/* ---------- render ---------- */
const NAV = [['home', $t('Início'), 'home'], ['gastos', $t('Gastos'), 'list'], ['comparar', $t('Comparar'), 'cmp'], ['perfil', $t('Perfil'), 'user']];
let lastView = '';
function R() {
  const a = $('#app');
  if (!K) { lr = null; a.innerHTML = LOGIN(); a.className = 'in'; $('#bg').hidden = true; return; }
  const g = G(); if (!g) view.t = 'perfil'; if (view.t == 'import' && !imp) view = { t: 'gastos', s: 'mes' };
  const fab = view.t != 'import' && !(view.t == 'home' && g && !lim(g, mo)), // sem limite definido, a ação principal do Início é Definir limite
    key = view.t + view.s + mo, h = ({ home: HOME, gastos: GASTOS, comparar: CMP, perfil: PRF, import: IMPV })[view.t](g);
  a.innerHTML = `<div class="top" aria-hidden="true"></div>
  <main class="pg">${h}</main>
  <nav class="nav${fab ? '' : ' nofab'}" aria-label="${$t('Principal')}">${!fab ? '' : btn(ico('plus') + `<span>${$t('Lançar')}</span>`, 'sheet', 'tx', 'fab', `aria-label="${$t('Lançar gasto ou ganho')}"`)}${NAV.map(([k, n, i]) => `<button type="button" data-a="go" data-v="${k}" ${view.t == k ? 'aria-current="page"' : ''}>${ico(i)}<span>${n}</span></button>`).join('')}</nav>`;
  a.className = key != lastView ? 'in' : ''; lastView = key;
  a.querySelectorAll('[data-w]').forEach(e => e.style.width = e.dataset.w + '%'); // CSSOM: permitido pela CSP, ao contrário de style="" no HTML
  if (focusCmd) { focusCmd = false; $('[name=q]', a)?.focus(); }
  if (fresh) a.querySelectorAll(`[data-a=editTx][data-v="${fresh}"]`).forEach(e => e.closest('li').classList.add('arrive'));
  count(); bg(g); wpush();
}
function count() { // anima o "Pode gastar" quando o valor muda
  const e = $('#amt'); if (!e) { lr = null; return; } const v = +e.dataset.v, f0 = lr; lr = v;
  if (f0 == null || f0 == v || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const t0 = performance.now(), big = e.firstElementChild, small = e.lastElementChild;
  const f = t => { const p = Math.min(1, (t - t0) / 300), x = f0 + (v - f0) * (1 - (1 - p) ** 3), [a, b] = Math.abs(x).toFixed(2).split('.'); big.textContent = (x < 0 ? '−' : '') + 'R$ ' + (+a).toLocaleString(LOC); small.textContent = DEC + b; if (p < 1) requestAnimationFrame(f); };
  requestAnimationFrame(f);
}
function bg(g) { // horizonte de pontos: gastos dos últimos meses (o atual em destaque)
  const c = $('#bg'); c.hidden = false; const r = devicePixelRatio || 1, w = innerWidth, H = innerHeight, x = c.getContext('2d');
  c.width = w * r; c.height = H * r; x.scale(r, r); x.fillStyle = getComputedStyle(document.body).color;
  const cb = Math.max(0, ...[...document.querySelectorAll('.pg > *')].map(k => k.getBoundingClientRect().bottom)) + scrollY + 8; // o horizonte só aparece abaixo do conteúdo
  const S = 16, cols = Math.floor(w / S), n = cols < 30 ? 6 : 12, v = []; for (let k = n - 1; k >= 0; k--) v.push(g ? sm(g, sh(mo, -k), 'g') : 0);
  const mx = Math.max(1, ...v), bw = Math.max(1, Math.floor(cols / n) - 1), rows = Math.max(3, Math.floor(H * .3 / S)), nh = w < 900 && $('.nav')?.offsetHeight || 0, base = Math.floor((H - nh - 8) / S) - (nh ? 1 : 0), off = Math.max(0, Math.floor((cols - n * (bw + 1)) / 2));
  v.forEach((q, i) => { const h = q ? Math.max(1, Math.round(q / mx * rows)) : 0, cur = i == n - 1; for (let u = 0; u < bw; u++) for (let k = 0; k < h; k++) { if (8 + (base - k) * S - 3 < cb) break; x.globalAlpha = (cur ? .5 : .12) * (1 - k / (rows + 3)); x.beginPath(); x.arc((off + i * (bw + 1) + u) * S + S / 2, 8 + (base - k) * S, 2.1, 0, 6.2832); x.fill(); } });
}

/* ---------- início ---------- */
let idle, hid = 0;
const poke = () => { clearTimeout(idle); if (K) idle = setTimeout(lock, 5 * 60e3); };
function splash() { // abertura no estilo da referência: o Ø surge, ecos do anel se espalham para cima e para baixo, o nome sai do desfoque
  if (sessionStorage.getItem('nofin:nosplash')) return sessionStorage.removeItem('nofin:nosplash');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const ring = `<svg class="mark ghost" viewBox="0 0 90 90" aria-hidden="true">${MARKP.map((row, r) => [...row].map((ch, c) => ch == '#' && r + c != 8 ? `<circle cx="${c * 10 + 5}" cy="${r * 10 + 5}" r="3.6" class="k1"/>` : '').join('')).join('')}</svg>`;
  const el = document.createElement('div'); el.id = 'spl'; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `<div class="stage">${ring.repeat(4)}${MARK}</div><p class="dot w"><span class="p">&gt;</span><span class="tx"></span><i class="cur"></i></p>`;
  el.querySelectorAll('.ghost').forEach((g, i) => { g.style.setProperty('--y', ['-70%', '70%', '-140%', '140%'][i]); g.style.animationDelay = 380 + (i >> 1) * 140 + 'ms'; });
  const tx = el.querySelector('.tx'); [...'NØ·FIN'].forEach((ch, i) => setTimeout(() => tx.insertAdjacentHTML('beforeend', ch == '·' ? '<b>·</b>' : ch), 1300 + i * 110)); // digitado como num terminal
  document.body.append(el);
  const out = () => { if (el.classList.contains('out')) return; el.classList.add('out'); setTimeout(() => el.remove(), 450); };
  el.addEventListener('click', out); addEventListener('keydown', out, { once: true }); setTimeout(out, 2900);
}
function init() {
  document.documentElement.lang = LANG == 'en' ? 'en' : 'pt-BR';
  if (!Object.keys(AC()).length) mode = localStorage.getItem('nofin:lang') ? 'up' : 'lang'; // primeira vez: idioma, depois criar conta
  const th = localStorage.getItem('nofin:theme'); if (th) document.documentElement.dataset.theme = th;
  if (!window.crypto?.subtle) { $('#app').innerHTML = `<p class="login desc">${$t('Este aparelho não oferece a criptografia que o NØ·FIN precisa. Atualize o Android System WebView.')}</p>`; return; }
  document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && A[b.dataset.a]) A[b.dataset.a](b.dataset.v, b); });
  document.addEventListener('submit', async e => {
    e.preventDefault(); const f = e.target, h = F[f.dataset.f]; if (!h) return;
    const b = $('button:not([type=button])', f), label = b?.textContent, er = [...f.querySelectorAll('.err')].at(-1);
    if (b) { b.disabled = true; if (f.dataset.busy) b.textContent = f.dataset.busy; }
    try { const r = await h(Object.fromEntries(new FormData(f)), f); if (r && er?.isConnected) { const [m, n] = [].concat(r), i = n && f.querySelector(`[name="${n}"]`), fe = i?.closest('.f')?.nextElementSibling; (fe?.classList.contains('err') ? fe : er).textContent = m; haptic('err'); if (i) { i.setAttribute('aria-invalid', 'true'); i.focus(); } } }
    catch (x) { haptic('err'); if (er?.isConnected) er.textContent = typeof x == 'string' ? x : $t('Algo deu errado. Tente de novo.'); }
    finally { if (b?.isConnected) { b.disabled = false; b.textContent = label; } }
  });
  document.addEventListener('input', e => { if (held && e.target.name == 'v' && e.target.value && e.target.form?.querySelector('[data-a=show]:not([hidden])')) unhide(e.target); // digitou: vale o que foi digitado
    if (e.target.getAttribute?.('aria-invalid')) { e.target.removeAttribute('aria-invalid'); e.target.form?.querySelectorAll('.err').forEach(x => x.textContent = ''); } if (e.target.name == 'q') { const w = nz(e.target.value.trim().split(/\s+/)[0] || ''), m = w ? SY.filter(([k]) => k.some(x => x == w || (w.length > 1 && x.startsWith(w)))).map(x => x[1]) : []; $('#hn').textContent = !w ? '' : m.length ? m.join('\n') : $t('comandos: ') + SY.map(x => x[1].split(' ')[0]).join(', '); bg(G()); } }); // a dica cresce: o horizonte recua
  document.addEventListener('change', e => { if (e.target.matches?.('[data-imp]')) { readImport(e.target.files[0]); e.target.value = ''; return; } if (e.target.dataset?.ic != null && imp) { imp.rows[+e.target.dataset.ic].c = e.target.value ? +e.target.value : undefined; imp.dirty = 1; imp.ask = 0; if (e.target.value) { const i = e.target.dataset.ic; R(); $(`[data-ic="${i}"]`)?.focus(); } return; } if (e.target.dataset?.fc && imp) { (imp.fc ||= {})[e.target.dataset.fc] = +e.target.value; return; } const f = e.target.form, n = e.target.name; if (n == 't' && f?.dataset.f == 'addTx') { const g = G(), t = e.target.value; const x = sheetO?.x; $('.chips', f).outerHTML = catChips(g, t, x && x.t == t ? x.c : lastCat(g, t), true); if (!x) $('.rep', f).innerHTML = repChips(g, t); if (!x) $('.foot .pri', f).textContent = t == 'r' ? $t('Salvar ganho') : $t('Salvar gasto'); } if (n == 'm' && f?.dataset.f == 'setLim') { const p = e.target.value == 'p', i = $('[name=v]', f); i.closest('.f').firstElementChild.textContent = p ? $t('Porcentagem dos ganhos (%)') : $t('Valor por mês (R$)'); i.placeholder = p ? '70' : '1000'; if (held) { const on = e.target.value == held.m; held.p = i.placeholder; if (on) i.placeholder = MASK; $('[data-a=show]', f).hidden = !on; } } });
  document.addEventListener('keydown', e => { const b = e.target.closest?.('[data-a=gday]'), s = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7, Home: -31, End: 31 }[e.key]; if (!b || !s || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault(); const l = [...b.parentNode.querySelectorAll('[data-a=gday]')], i = l.indexOf(b); (Math.abs(s) == 31 ? l[s < 0 ? 0 : l.length - 1] : l[i + s])?.focus(); });
  document.addEventListener('focusin', e => { const b = e.target.closest?.('[data-a=gday]'); if (b) b.parentNode.querySelectorAll('[data-a=gday]').forEach(x => x.tabIndex = x == b ? 0 : -1); });
  document.addEventListener('pointerdown', e => { if (e.target.closest?.('[data-a=impok]:disabled')) haptic('err'); }); // botão desabilitado não gera click
  const dlg = $('#dlg');
  dlg.addEventListener('close', () => { sheet = null; out = null; if (history.state?.sh) history.back(); });
  addEventListener('popstate', e => { if (dlg.open) return dlg.close(); if (e.state && K) { view = { t: e.state.t, s: e.state.s }; R(); } });
  ['pointerdown', 'keydown'].forEach(t => addEventListener(t, poke, { passive: true }));
  document.addEventListener('visibilitychange', () => { if (document.hidden) hid = Date.now(); else if (K && Date.now() - hid > 60e3) lock(); });
  addEventListener('resize', () => K && bg(G())); document.fonts?.ready.then(() => K && bg(G()));
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => K && bg(G()));
  history.replaceState({ ...view }, ''); R(); splash();
}
if (typeof document != 'undefined' && document.body) init();
