# NØ·FIN

An offline money tracker with a Nothing-inspired look. Log what you earn and spend, set how much you can spend each month, and follow it all on a dot-matrix ring with a cat that reacts to your spending.

The app never uses the internet. Everything stays on your device, encrypted with your password. Available in English and Brazilian Portuguese.

## Install

**Android (APK):** download the `.apk` from the [latest release](https://github.com/isaaczidany/nofin/releases/latest) and open it on your phone. If Android asks, allow installing apps from this source.

**Android or desktop, in the browser:** open [isaaczidany.github.io/nofin](https://isaaczidany.github.io/nofin/) in Chrome or Edge and choose "Install app" (on Android it's in the ⋮ menu). After the first visit, it opens without internet.

Each install keeps its own data. The APK and the browser app don't share data.

## First use

When it opens, the app plays a short logo animation (tap to skip). The first time, pick a language: Portuguese (Brazil) or English. You can change it later in **Profile, Language**.

1. **Create an account:** tap "Create account" and choose a username and a password of at least 8 characters.
2. **Write down the recovery code** shown next, in the format `XXXX-XXXX-XXXX`. Keep it on paper or in a password manager. It's the only way in if you forget your password, and it won't be shown again.
3. **Set the monthly limit:** tap the ring or "Set limit". It can be a fixed amount, like R$1,500, or a percentage of income, like 70%. With a percentage, each income you log raises the limit.
4. **Log your first entry** with the **+** button.

## How to use

### Home

The big number is how much you have **left to spend** this month. The ring empties as you spend, and the cat changes mood:

| Share of the limit spent | Cat |
|---|---|
| up to 40% | happy |
| 40% to 70% | calm |
| 70% to 90% | watching, sweating |
| 90% to 100% | nervous, shaking, in red |
| over 100% | fainted |

Below the ring are the **Income**, **Expenses**, **Bills due** and **Installments due** tiles. Tapping a tile opens the matching tab. Further down are spending by category, the latest entries and the command line. The arrows next to the month name change the month shown.

### Add

The **+** button opens a new entry. Choose Expense or Income, type the amount (`1,500.50` or `32.5`), the category, the date and, optionally, a description.

### Expenses

- **Month:** all of this month's entries and the categories. Each expense category can have a budget, and its bar turns red when you go over it.
- **Bills:** bills that repeat every month, like rent and internet. Each one shows its due date, warns when it's close or overdue, and has a **Pay** button that logs the expense on the due date.
- **Debts:** installment purchases or money you owe. Enter the total and the number of installments, each due on a day of the month. **Add** puts an extra amount on the debt, and the remaining installments adjust.
- **Goals:** how much you want to save, and by when. With a deadline, the app shows how much to save per month.

### Import a bank statement

Most banks export statements as OFX or CSV. Tap **Import statement** (in Expenses, Month, or in Profile, Data) and pick the file. It's read on the device and never leaves it.

Before anything is saved, a review screen lists every line with its date, amount and a suggested category, plus totals by month:

- **Expense or income** comes from the sign of each amount. Tap **Expense**, **Income** or **Skip** on any line to fix it.
- **Skipped by default:** card bill payments, transfers between your own accounts, investments and redemptions, and anything already imported (re-importing the same file never duplicates).
- **Refunds** count as negative expenses, so they lower what you spent instead of inflating your income.
- **Recurring bills:** a line that matches a bill (same amount, within 5 days of the due date) marks that bill as paid.
- **Past months** just work: each entry goes into the month of its date, and the limit, charts and comparison for that month update.
- **Card statements in CSV** often list purchases as positive numbers. If expenses show up as income, tap **Flip signs**.
- **Categories:** when you change one, the app remembers it for that merchant next time.

**Import** saves everything at once, and **Undo** reverts the whole import.

### Home screen widget (APK)

Long-press the home screen, choose Widgets and add NØ·FIN. It resizes from 1×1 to 6×4 and composes itself for each size, without cutting or overlapping anything: the amount left to spend is always the hero, then days left and the daily amount, then the dot ring with the cat and a **+** button to add an entry (top-right corner), then upcoming bills. On Android 12 and later it follows the system corner radius and shows a live preview in the widget picker. If the month has changed and the app has not run yet, it asks you to open the app instead of showing last month's number.

The widget stays empty until you turn on **Profile, Widgets, Summary in widgets**, because the home screen shows it even while the app is locked. Turning it off erases the summary from the widget.

### Compare

Shows this month next to the previous one, by category, with the change as a percentage.

### Profile

- **Language:** English or Portuguese. The app restarts when you switch.
- **Theme:** system, light or dark.
- **Lock now.** The app also locks itself after 5 minutes of inactivity.
- **Groups:** separate trackers, for example Home and Work. The active group is marked in this list.
- **Security:** change your password and generate a new recovery code.
- **Data:** import a statement, create and restore backups.

Made a mistake? Deleting and paying show an **Undo** notice for 6 seconds.

### Command line

At the bottom of the home screen, type a command and press Enter. As you start typing, the command's format appears below. `help` lists them all.

| Command | Portuguese | Example |
|---|---|---|
| `spend [amount] [name] #category` | `gasto` | `spend 32 lunch #food` |
| `earn [amount] [name] #category` | `ganho` | `earn 3000 salary` |
| `limit [amount or %]` | `limite` | `limit 1500` or `limit 70%` |
| `budget [category] [amount]` | `orc` | `budget leisure 300` |
| `bill [amount] [name] day [day] #category` | `fixo` (`dia`) | `bill 1200 rent day 5 #housing` |
| `debt [total] [name] x[installments] day [day]` | `divida` | `debt 1200 laptop x6 day 10` |
| `pay [name]` | `pagar` | `pay rent` |
| `add [debt] [amount]` | `somar` | `add laptop 120` |
| `goal [name] [amount]` | `meta` | `goal trip 3000` |
| `save [goal] [amount]` | `guardar` | `save trip 200` |
| `balance` | `saldo` | `balance` |

Commands work in both languages, whichever language you picked.

Without `#`, the category is picked from a word in the description, or falls back to the first one of that type. Expenses and income are logged with today's date.

## Backup and switching phones

Since there's no internet, your data only exists on the device. If you lose or reset your phone without a backup, the data is gone.

1. In **Profile, Backup, Make backup**, choose a password for the backup.
2. Copy the generated text and keep it off the phone, for example in an email to yourself or a file on your computer. The text is encrypted: without the backup password, it won't open.
3. On the new phone, create an account and use **Restore backup** with the text and the password.

## Forgot your password

On the sign-in screen, tap **I forgot my password** and enter your username, recovery code and a new password. Your data stays intact. Afterwards the app shows a new code, because the old one stops working.

Without the password and the code, there's no way to open the data. Not even the app's author can.

## Security

- **Encryption:** data is encrypted with AES-256-GCM. The key is random and protected by your password (PBKDF2-SHA256, 600,000 iterations) and by the recovery code. The password is never stored.
- **Wrong attempts:** after 5, the app waits 30 seconds, and the wait doubles with each new wrong attempt.
- **APK:** asks for no internet permission, blocks screenshots and the recent-apps preview, and turns off Android's automatic backup.
- **Page:** a Content Security Policy blocks loading anything from outside. All typed text is escaped.

Found a vulnerability? Open an issue without details and ask for a private contact.

## For developers

- **No build step:** the app is plain HTML, CSS and JavaScript in `www/`, with no framework and no dependencies. To run it, serve the folder with any local server, for example `python3 -m http.server -d www`, and open `http://localhost:8000`.
- **Tests:** `node test.mjs` (Node 20 or later).

| Folder or file | What it is |
|---|---|
| `www/` | the whole app; English strings live in the `EN` dictionary in `app.js`, and `imp.js` reads OFX and CSV |
| `android/` | a WebView that opens `www/`, plus the resizable home screen widget, with no extra libraries |
| `test.mjs` | tests for the money logic and the vault |
| `DESIGN.md` | design principles, brand and tokens (in Portuguese) |
| `.github/workflows/build.yml` | tests, builds the APK and publishes the site |

**Publish a version:** on GitHub, go to Releases, Draft a new release, create a tag (for example `v1.0.0`) and publish. From a terminal, `git tag v1.0.0 && git push --tags` does the same. The workflow runs the tests, builds the APK and attaches it to the release within a few minutes. Every push to `main` deploys the web app to GitHub Pages.

**Turn on GitHub Pages:** once, in Settings, Pages, Source, choose **GitHub Actions**.

**Sign the production APK:** without a key, the workflow builds a debug APK, which installs fine but isn't ideal for distribution.
1. Create the key once: `keytool -genkeypair -v -keystore nofin.jks -alias nofin -keyalg RSA -keysize 4096 -validity 10000`.
2. In Settings, Secrets and variables, Actions, add `KS_B64` (the output of `base64 -w0 nofin.jks`), `KS_PASS` and `KS_ALIAS`.
3. Keep the `.jks` outside the repository. Without it, you can't publish app updates.

## License

Code under the MIT License. The Doto and Space Mono fonts are under the SIL Open Font License 1.1.
