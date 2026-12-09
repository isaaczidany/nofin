# NØ·FIN

Controle financeiro offline, no visual da Nothing. Você registra o que ganha e gasta, define quanto pode gastar no mês e acompanha tudo num anel de pontos com um gato que reage aos seus gastos.

O app não usa internet. Tudo fica no seu aparelho, cifrado com a sua senha. Disponível em português e inglês.

## Instalar

**Android (APK):** baixe o arquivo `.apk` da [versão mais recente](https://github.com/isaaczidany/nofin/releases/latest) e abra no celular. Se o Android perguntar, permita instalar apps desta fonte.

**Android ou PC, pelo navegador:** abra [isaaczidany.github.io/nofin](https://isaaczidany.github.io/nofin/) no Chrome ou no Edge e toque em "Instalar app" (no Android fica no menu ⋮). Depois da primeira visita, ele abre sem internet.

Os dados de cada instalação ficam só nela. O APK e o app do navegador não compartilham dados entre si.

## Primeiro uso

Ao abrir, o app mostra uma animação com a logo (toque para pular). Na primeira vez, escolha o idioma: português (Brasil) ou inglês. Dá para trocar depois em **Perfil, Idioma**.

1. **Crie uma conta:** toque em "Criar conta" e escolha um usuário e uma senha com pelo menos 8 caracteres.
2. **Anote o código de recuperação** que aparece em seguida, no formato `XXXX-XXXX-XXXX`. Guarde em papel ou num gerenciador de senhas. Ele é a única forma de entrar se você esquecer a senha, e não aparece de novo.
3. **Defina o limite do mês:** toque no anel ou em "Definir limite". Pode ser um valor fixo, como R$ 1.500, ou uma porcentagem dos ganhos, como 70%. Na porcentagem, cada ganho lançado aumenta o limite.
4. **Registre o primeiro lançamento** no botão **+**.

## Como usar

### Início

O número grande é quanto você ainda **pode gastar** no mês. O anel esvazia conforme você gasta, e o gato muda de humor:

| Parte do limite já gasta | Gato |
|---|---|
| até 40% | feliz |
| 40% a 70% | calmo |
| 70% a 90% | de olho, suando |
| 90% a 100% | nervoso, tremendo, em vermelho |
| acima de 100% | desmaiado |

Abaixo do anel ficam os blocos de **Ganhos**, **Gastos**, **Fixos a pagar** e **Parcelas a pagar**. Tocar num bloco leva à aba correspondente. Mais abaixo estão os gastos por categoria, os últimos lançamentos e a linha de comando. As setas ao lado do nome do mês mudam o mês exibido.

### Lançar

O botão **+** abre o lançamento. Escolha Gasto ou Ganho, digite o valor (vale `1.500,50` ou `32.5`), a categoria, a data e, se quiser, uma descrição.

### Gastos

- **Mês:** todos os lançamentos do mês e as categorias. Em cada categoria de gasto dá para definir um orçamento. A barra fica vermelha quando passa dele.
- **Fixos:** contas que se repetem todo mês, como aluguel e internet. Cada uma mostra o vencimento, avisa quando está perto ou atrasada, e tem o botão **Pagar**, que cria o gasto na data do vencimento.
- **Dívidas:** compras parceladas ou valores que você deve. Informe o total e o número de parcelas. Cada parcela vence num dia do mês. Em **Somar** você acrescenta um valor à dívida, e as parcelas que faltam se ajustam.
- **Metas:** quanto você quer juntar e até quando. Com prazo, o app mostra quanto guardar por mês.

### Comparar

Mostra o mês atual ao lado do anterior, por categoria, com a variação em porcentagem.

### Perfil

- **Idioma:** português ou inglês. O app reinicia ao trocar.
- **Tema:** do sistema, claro ou escuro.
- **Bloquear agora.** O app também se bloqueia sozinho depois de 5 minutos sem uso.
- **Grupos:** controles separados, por exemplo Casa e Trabalho. O grupo ativo aparece no topo da tela.
- **Segurança:** trocar a senha e gerar um novo código de recuperação.
- **Backup:** fazer e restaurar backup.

Errou alguma coisa? Excluir e pagar mostram um aviso com **Desfazer** por 6 segundos.

### Linha de comando

No fim da tela inicial, digite um comando e tecle Enter. Ao começar a digitar, o formato do comando aparece embaixo. `ajuda` lista todos.

| Comando | Em inglês | Exemplo |
|---|---|---|
| `gasto [valor] [nome] #categoria` | `spend` | `gasto 32 almoço #alimentação` |
| `ganho [valor] [nome] #categoria` | `earn` | `ganho 3000 salário` |
| `limite [valor ou %]` | `limit` | `limite 1500` ou `limite 70%` |
| `orc [categoria] [valor]` | `budget` | `orc lazer 300` |
| `fixo [valor] [nome] dia [dia] #categoria` | `bill` (`day`) | `fixo 1200 aluguel dia 5 #moradia` |
| `divida [total] [nome] x[parcelas] dia [dia]` | `debt` | `divida 1200 notebook x6 dia 10` |
| `pagar [nome]` | `pay` | `pagar aluguel` |
| `somar [dívida] [valor]` | `add` | `somar notebook 120` |
| `meta [nome] [valor]` | `goal` | `meta viagem 3000` |
| `guardar [meta] [valor]` | `save` | `guardar viagem 200` |
| `saldo` | `balance` | `saldo` |

Os comandos funcionam nos dois idiomas, qualquer que seja o idioma escolhido.

Sem `#`, a categoria é escolhida por uma palavra da descrição, ou fica a primeira do tipo. Gastos e ganhos entram com a data de hoje.

## Backup e troca de celular

Como não há internet, os dados só existem no aparelho. Se você perder ou formatar o celular sem backup, perde os dados.

1. Em **Perfil, Backup, Fazer backup**, escolha uma senha para o backup.
2. Copie o texto gerado e guarde fora do celular, por exemplo num e-mail para você mesmo ou num arquivo no computador. O texto é cifrado: sem a senha do backup, ele não abre.
3. No celular novo, crie uma conta e use **Restaurar backup** com o texto e a senha.

## Esqueci a senha

Na tela de entrada, toque em **Esqueci minha senha** e informe o usuário, o código de recuperação e uma senha nova. Seus dados continuam lá. Depois disso, o app mostra um código novo, porque o antigo deixa de valer.

Sem a senha e sem o código, não há como abrir os dados. Nem quem fez o app consegue.

## Segurança

- **Cifra:** os dados ficam cifrados com AES-256-GCM. A chave é aleatória e protegida pela senha (PBKDF2-SHA256, 600 mil iterações) e pelo código de recuperação. A senha nunca é gravada.
- **Tentativas erradas:** depois de 5, o app espera 30 segundos, e a espera dobra a cada nova tentativa.
- **APK:** não pede permissão de internet, bloqueia captura de tela e a prévia nos apps recentes, e desliga o backup automático do Android.
- **Página:** uma política de segurança (CSP) impede carregar qualquer coisa de fora. Todo texto digitado é escapado.

Achou uma falha? Abra uma issue sem detalhes e peça um contato privado.

## Para desenvolvedores

- **Sem build:** o app é HTML, CSS e JavaScript puros em `www/`, sem framework e sem dependências. Para rodar, sirva a pasta com qualquer servidor local, por exemplo `python3 -m http.server -d www`, e abra `http://localhost:8000`.
- **Testes:** `node test.mjs` (Node 20 ou superior).

| Pasta ou arquivo | O que é |
|---|---|
| `www/` | o app inteiro; os textos em inglês ficam no dicionário `EN` do `app.js` |
| `android/` | uma WebView que abre `www/`, sem bibliotecas extras |
| `test.mjs` | testes das contas e do cofre |
| `DESIGN.md` | princípios, marca e tokens de design |
| `.github/workflows/build.yml` | testa, gera o APK e publica o site |

**Publicar uma versão:** no GitHub, em Releases, Draft a new release, crie a tag (por exemplo `v1.0.0`) e publique. Pelo terminal, `git tag v1.0.0 && git push --tags` faz o mesmo. O workflow roda os testes, gera o APK e anexa à Release em poucos minutos. A cada push na `main`, o app web vai para o GitHub Pages.

**Ativar o GitHub Pages:** uma vez só, em Settings, Pages, Source, escolha **GitHub Actions**.

**Assinar o APK de produção:** sem chave, o workflow gera um APK de depuração, que instala normalmente mas não é o ideal para distribuir.
1. Crie a chave uma vez: `keytool -genkeypair -v -keystore nofin.jks -alias nofin -keyalg RSA -keysize 4096 -validity 10000`.
2. Em Settings, Secrets and variables, Actions, cadastre `KS_B64` (o resultado de `base64 -w0 nofin.jks`), `KS_PASS` e `KS_ALIAS`.
3. Guarde o `.jks` fora do repositório. Sem ele, você não consegue publicar atualizações do app.

## Licença

Código sob a licença MIT. As fontes Doto e Space Mono estão sob a SIL Open Font License 1.1.
