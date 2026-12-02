// The app version. Bump it (together with package.json, sw.js and the changelog)
// for every release: that change is what tells installed copies to update.
// `npm test` fails if the four ever disagree.
export const VERSION = '1.7.0';

/** User-facing release notes, newest first. Shown in "What's new". */
export const CHANGELOG = [
  {
    version: '1.7.0',
    date: '2026-12-02',
    items: [
      'Phones: the top bar fits on one line, so more of your data shows. Learn mode and dark mode are under Aa.',
      'Phones: the data health message no longer squeezes into a narrow column.',
      'Ready for Google Play: store listing, graphics, privacy policy, and a Play bundle (.aab) built with your signing key.',
    ],
  },
  {
    version: '1.6.0',
    date: '2026-12-02',
    items: [
      'Languages: Español, Français, Português, Afrikaans and isiZulu. Lumora picks your browser’s language; change it under Aa (display settings). Menus, buttons and headings are translated; answers and lessons are still in English for now.',
      'Phones: the Aa button (display, language, dark mode) now shows on small screens.',
    ],
  },
  {
    version: '1.5.0',
    date: '2026-12-02',
    items: [
      'Password-protect a project file: tick “Protect with a password” when saving. The file is locked with strong encryption (AES-256) and can’t be read without the password.',
      'Data dictionary: write what each column means, its unit and where it came from. Notes show on the Overview and when you point at a column; download the dictionary as CSV.',
      'Back up all your work (every project and form, with answers) into one file, password-protected if you like. Drop the file into Lumora on any computer to restore.',
      'Fix: opening a project from “Continue where you left off” could say the file was damaged.',
    ],
  },
  {
    version: '1.4.0',
    date: '2026-12-02',
    items: [
      'Share a dashboard as a link: data, charts, goals and comments travel inside the link, so nothing is uploaded. Whoever opens it gets their own copy.',
      'Comments on report and dashboard items, for feedback from a manager or client.',
      'Forms: answers can go straight into a Google Sheet you own (no answer codes to paste), with a one-click “Get answers” button. Photos go to your Google Drive.',
      'Forms: QR codes to print on posters and table cards, photo questions, questions that only appear after a certain answer, and a closing date.',
      'Fix: opening a shared link, and leaving a shared form, didn’t work since 1.1.',
    ],
  },
  {
    version: '1.3.0',
    date: '2026-12-01',
    items: [
      'Maps: a column of countries or US states becomes a shaded map, picked automatically. Names, short codes (ZA, KEN, TX) and nicknames (UK, USA) all work; anything not recognised is listed so you can fix it. Works offline.',
    ],
  },
  {
    version: '1.2.0',
    date: '2026-12-01',
    items: [
      'Goals: set a target like “revenue at least 30,000 a month” and see a green or red light on the Overview and dashboard. After refreshing data from a web link, Lumora tells you if a goal is missed.',
      'TV mode: the dashboard full screen, refreshing itself every few minutes, for a shop or office screen.',
      'Report templates: a monthly sales report, survey results, expense tracker or customer analysis built in one click from your columns.',
      'Compare two versions of a file: see which rows are new, removed or changed (Clean → Compare with another version).',
      'New questions: “Are we on target?” (actual vs budget or plan), “Did a change work?” (A/B tests) and “How much data do I need?”.',
      'Public holidays for South Africa, the US, UK, Australia and Canada are named on unusual days and the calendar chart.',
      'Fixes: the A/B answer showed “p = < 0.001”; a coding slip that could stop the app loading is now caught by a test.',
    ],
  },
  {
    version: '1.1.0',
    date: '2026-12-01',
    items: [
      'Ask deeper questions in the question box, like “why did revenue drop in September by promotion?” or “where do people drop off?”, and Lumora opens the right analysis with the right settings.',
      'Click any underlined number (averages, totals, summary cells) to see how it was worked out and which rows went into it.',
      'Undo and redo everything (filters, charts, summaries, report, cleaning) with ↶ ↷ or Ctrl+Z and Ctrl+Shift+Z.',
      'Fix a value by double-clicking a cell in the table. Each edit is a cleaning step you can undo.',
      'Speak your question with 🎤, and have answers and summaries read aloud.',
      'Display settings (Aa): larger text, high contrast and less motion. Charts work with the keyboard: Tab to a chart and use the arrow keys.',
      'A short first-time tour of the main features.',
    ],
  },
  {
    version: '1.0.0',
    date: '2026-10-27',
    items: [
      'Open data from a web link (a shared Google Sheet, a CSV on GitHub or an open-data site) and press ↻ Refresh any time to get the latest rows, with your cleaning steps and report applied again.',
      'European numbers like 1.234,50 and 12,5 € are read correctly.',
      'Reshape tables: turn columns such as Jan, Feb, Mar into rows (Month and Value), or spread rows back into columns.',
      'Your cleaning steps as a list you can copy, or as a Python (pandas) script that repeats them exactly.',
      'Comparisons warn when a difference reverses inside every subgroup (Simpson’s paradox).',
      'Practice challenges in the Learn tab: questions about the practice data, checked instantly, with hints.',
    ],
  },
  {
    version: '0.10.0',
    date: '2026-10-27',
    items: [
      'Dashboards: switch the Report tab to Dashboard to see everything you pinned as tiles, filter every tile with one click (e.g. Rainy: Yes), present it full screen, or save it as a web page anyone can open.',
      '“Describe this data in words”: Lumora writes a short plain-English summary of your data (quality, trend, latest change, what drives it). Add it to your report and edit it.',
      'New charts: one line per group, stacked bars (choose “Split bars by”), and a calendar heatmap of daily totals.',
      'Add notes to line charts, such as “new menu launched”, shown at that date.',
      '“Show the numbers” under every chart, for exact values and screen readers.',
      'Charts say the unit when your data has one, e.g. “sum of revenue ($)”.',
    ],
  },
  {
    version: '0.9.0',
    date: '2026-10-27',
    items: [
      'New Analyses tab: “What do you want to find out?” Pick a plain question and get a one-sentence answer, a chart and the details. Lumora only shows the questions that fit your data and chooses sensible settings for you.',
      'Twelve questions: why did it change, how do two groups differ, what affects a number, what makes up most of the total (80/20), unusual days, trend and busiest times, what-if sliders, natural groups, delayed effects, do people come back, where do people drop off, and what people are saying in written answers.',
      'Quick question buttons on the Overview, and every question is in Search (Ctrl+K). Pin any answer to your report; it stays live.',
      'Save natural groups as a new column, and jump from an unusual day straight to its rows.',
    ],
  },
  {
    version: '0.8.0',
    date: '2026-10-27',
    items: [
      'Form maker: design your own forms (short and long answers, numbers, dates, ratings, yes/no, one or several choices), start from five templates, and collect answers on this device or by sharing a link. No account or server: people send back a short answer code, which you import. Then analyse every answer in one click.',
      'Dates are read the same way for a whole column (31.12.2023 style dates no longer flip to month-first on 01.02.2024), and dates such as "Jan 5, 2023" no longer shift by a day in some time zones.',
      'Files saved by Excel on Windows (Windows-1252 or Unicode text) open with accents and £ signs intact.',
      'ZIP codes and long IDs keep their leading zeros and digits; accounting negatives like (1,234) are read as numbers.',
      'Sorting large tables is much faster, and number bar charts are in numeric order.',
      'CSV exports can no longer carry spreadsheet formulas from untrusted data.',
      'Opening a recipe or form file with "Open file" now works, and keyboard focus stays in place when the screen updates.',
    ],
  },
  {
    version: '0.7.0',
    date: '2026-10-16',
    items: [
      'Data health check: a score out of 100 and a list of problems (duplicates, inconsistent spelling, numbers stored as text, unreadable values, empty columns), each with a one-click fix, plus "Fix all safe problems".',
      'New cleaning tools: find and replace, split a column (e.g. "City, State"), group numbers into ranges or keep the top values plus "Other", pull out the month, weekday, quarter or year from a date, and remove duplicates by a chosen column.',
      'Cleaning recipes: Lumora remembers your cleaning steps and offers them when you open a file with the same columns, like next month’s export. Save a recipe to share it or apply it later.',
      'Remove any cleaning step from the history, not just the last one.',
      'Search everything with Ctrl+K (⌘K on Mac): jump to a tab, a column or an action by typing a few letters.',
      'Months, weekdays, quarters and ranges now appear in their natural order in summaries and charts.',
    ],
  },
  {
    version: '0.6.0',
    date: '2026-10-15',
    items: [
      'Lumora now comes as an app: an Android APK for phones and tablets, and installers for Windows, Mac and Linux. They work fully offline.',
      'In the Android app, exports open the share sheet so you can save files to your phone, Drive or email.',
    ],
  },
  {
    version: '0.5.0',
    date: '2026-10-13',
    items: [
      'Combine files: stack files with the same columns (e.g. monthly sales), or add columns from another file by matching a shared column. Drop several files at once to stack them.',
      'Two-way pivot tables: split any summary by a second column, e.g. weekday × month, with shading and totals.',
      'Forecasts on date charts: see the next weeks or months with a shaded likely range, and how accurate the forecast was on past data.',
      'Big files load in the background with a progress bar; files with millions of rows no longer freeze the page.',
      'Export to Excel: data, summaries, pivot tables and charts, with real editable Excel charts.',
    ],
  },
  {
    version: '0.4.0',
    date: '2026-10-10',
    items: [
      'Ask questions in plain English, like "which weekday has the most customers", and get an answer, a table and a chart.',
      'Key drivers: see which columns are most related to the one you care about, ranked and explained.',
      'Reports: pin charts, summaries and answers, add notes, then print or save as PDF.',
      'Your work saves automatically. Pick up where you left off from the start screen, or save a project file to share.',
      'Updating no longer closes your work: it reopens right after the update.',
    ],
  },
  {
    version: '0.3.0',
    date: '2026-10-10',
    items: [
      'Lumora now updates itself: new versions download in the background and install automatically.',
      'Works offline once loaded, and can be installed as an app on your computer or phone.',
      '"What\'s new" notes after each update, and a "Check for updates" button at the bottom of the page.',
    ],
  },
  {
    version: '0.2.1',
    date: '2026-10-10',
    items: ['New Lumora logo and navy, cyan and silver colors to match it.'],
  },
  {
    version: '0.2.0',
    date: '2026-10-09',
    items: [
      'Clean tab: remove duplicates, fix missing values and tidy text, with undo.',
      'Calculated columns using simple formulas.',
      '"Is this real, or just luck?": significance tests explained in plain English.',
      'Open Excel (.xlsx) files, color scatter plots by category, and download charts.',
    ],
  },
  {
    version: '0.1.0',
    date: '2026-10-09',
    items: ['First release: automatic insights, charts, filters, summaries and guided lessons.'],
  },
];
