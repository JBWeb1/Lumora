// Interface languages. The main screens, buttons and menus are translated; answers,
// analysis explanations and lessons are still written in English.
//
// Each language lists its translations in the same order as KEYS. A translation is matched
// against a whole piece of text (a button label, a heading), never part of a sentence.
// Translations were written for this app and are open to corrections from native speakers.

export const LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Español' },
  { code: 'fr', name: 'Français' },
  { code: 'pt', name: 'Português' },
  { code: 'af', name: 'Afrikaans' },
  { code: 'zu', name: 'isiZulu' },
];

export const KEYS = [
  // tabs
  'Overview', 'Analyses', 'Table', 'Chart', 'Summarize', 'Clean', 'Report', 'Learn',
  // toolbar
  'Open file', '⇩ Save project', 'Search', 'Learn mode',
  // home
  'Understand your data ', 'in seconds',
  'Lumora reads your spreadsheet, explains what is inside in plain English, and helps you build the right chart, even if you have never studied statistics.',
  'Drop a file here, or click to choose',
  'Excel, CSV, TSV or JSON. Your data stays on your computer and is never uploaded.',
  '🔗 Or open data from a web link (Google Sheets, CSV)',
  'Continue where you left off',
  '💾 Back up all my work',
  'No data yet? Collect your own',
  'Make a custom form (survey, sign-up sheet, stock count, expense log), fill it in or share a link, and analyse the answers here.',
  'Open the form maker',
  'Or start with practice data',
  'Learn data analysis step by step',
  'Try it →',
  'Load', 'Explore', 'Answer',
  'Drop in a file. Lumora detects numbers, dates and categories for you.',
  'Get automatic insights, column profiles and a searchable table.',
  'Fix duplicates and missing values, and add calculated columns, with undo.',
  'Filter, group, chart and test whether differences are real, then export.',
  // overview
  'Ask', '✍ Describe this data in words', '🎯 Set a goal', '📖 Data dictionary', 'Details', 'Rows', 'Columns',
  'Review and fix',
  // analyses
  'What do you want to find out?', '← All questions',
  'Why did it change?', 'How do two groups differ?', 'What affects a number?', 'What makes up most of the total?',
  'Were there any unusual days?', 'Is it growing, and when is it busiest?', 'What if something changes?', 'Are there natural groups?',
  'Does one thing affect another later?', 'Do people come back?', 'Where do people drop off?', 'Are we on target?',
  'Did a change work?', 'How much data do I need?', 'What are people saying?',
  // dialogs and common buttons
  'Save', 'Cancel', 'Download', 'Open', 'Close', 'Restore', 'Delete',
  'Display and accessibility', 'Larger text', 'High contrast', 'Less motion', 'Language', 'Take the tour again',
  'Save project file', 'Protect with a password', 'Back up all my work', 'Download backup',
  'Next →', 'Skip', 'Done', 'Dark mode',
];

const T = {
  es: [
    'Resumen', 'Análisis', 'Tabla', 'Gráfico', 'Resumir', 'Limpiar', 'Informe', 'Aprender',
    'Abrir archivo', '⇩ Guardar proyecto', 'Buscar', 'Modo aprendizaje',
    'Entiende tus datos ', 'en segundos',
    'Lumora lee tu hoja de cálculo, explica lo que contiene en lenguaje sencillo y te ayuda a crear el gráfico adecuado, aunque nunca hayas estudiado estadística.',
    'Suelta un archivo aquí o haz clic para elegirlo',
    'Excel, CSV, TSV o JSON. Tus datos se quedan en tu equipo y nunca se suben.',
    '🔗 O abre datos desde un enlace web (Google Sheets, CSV)',
    'Continúa donde lo dejaste',
    '💾 Copia de seguridad de todo mi trabajo',
    '¿Aún no tienes datos? Recoge los tuyos',
    'Crea un formulario a medida (encuesta, lista de inscripción, inventario, gastos), rellénalo o comparte un enlace, y analiza las respuestas aquí.',
    'Abrir el creador de formularios',
    'O empieza con datos de práctica',
    'Aprende análisis de datos paso a paso',
    'Pruébalo →',
    'Cargar', 'Explorar', 'Responder',
    'Suelta un archivo. Lumora detecta números, fechas y categorías por ti.',
    'Obtén ideas automáticas, perfiles de columnas y una tabla con búsqueda.',
    'Corrige duplicados y valores vacíos, y añade columnas calculadas, con deshacer.',
    'Filtra, agrupa, grafica y comprueba si las diferencias son reales; luego exporta.',
    'Preguntar', '✍ Describir estos datos con palabras', '🎯 Fijar una meta', '📖 Diccionario de datos', 'Detalles', 'Filas', 'Columnas',
    'Revisar y corregir',
    '¿Qué quieres averiguar?', '← Todas las preguntas',
    '¿Por qué cambió?', '¿En qué se diferencian dos grupos?', '¿Qué influye en un número?', '¿Qué forma la mayor parte del total?',
    '¿Hubo días inusuales?', '¿Está creciendo y cuándo hay más actividad?', '¿Y si algo cambia?', '¿Hay grupos naturales?',
    '¿Una cosa afecta a otra más tarde?', '¿La gente vuelve?', '¿Dónde abandona la gente?', '¿Vamos según lo previsto?',
    '¿Funcionó un cambio?', '¿Cuántos datos necesito?', '¿Qué dice la gente?',
    'Guardar', 'Cancelar', 'Descargar', 'Abrir', 'Cerrar', 'Restaurar', 'Eliminar',
    'Pantalla y accesibilidad', 'Texto más grande', 'Alto contraste', 'Menos movimiento', 'Idioma', 'Repetir la visita guiada',
    'Guardar archivo del proyecto', 'Proteger con contraseña', 'Copia de seguridad de todo mi trabajo', 'Descargar copia',
    'Siguiente →', 'Omitir', 'Listo', 'Modo oscuro',
  ],
  fr: [
    'Aperçu', 'Analyses', 'Tableau', 'Graphique', 'Résumer', 'Nettoyer', 'Rapport', 'Apprendre',
    'Ouvrir un fichier', '⇩ Enregistrer le projet', 'Rechercher', 'Mode apprentissage',
    'Comprenez vos données ', 'en quelques secondes',
    'Lumora lit votre tableur, explique son contenu en langage simple et vous aide à créer le bon graphique, même sans connaissances en statistiques.',
    'Déposez un fichier ici ou cliquez pour choisir',
    'Excel, CSV, TSV ou JSON. Vos données restent sur votre ordinateur et ne sont jamais envoyées.',
    '🔗 Ou ouvrez des données depuis un lien web (Google Sheets, CSV)',
    'Reprendre là où vous vous êtes arrêté',
    '💾 Sauvegarder tout mon travail',
    'Pas encore de données ? Collectez les vôtres',
    'Créez un formulaire sur mesure (sondage, inscription, inventaire, notes de frais), remplissez-le ou partagez un lien, puis analysez les réponses ici.',
    'Ouvrir le créateur de formulaires',
    'Ou commencez avec des données d’exemple',
    'Apprenez l’analyse de données pas à pas',
    'Essayer →',
    'Charger', 'Explorer', 'Répondre',
    'Déposez un fichier. Lumora détecte pour vous les nombres, les dates et les catégories.',
    'Obtenez des constats automatiques, le profil des colonnes et un tableau consultable.',
    'Corrigez les doublons et les valeurs manquantes, ajoutez des colonnes calculées, avec annulation.',
    'Filtrez, regroupez, tracez et vérifiez si les différences sont réelles, puis exportez.',
    'Demander', '✍ Décrire ces données en mots', '🎯 Fixer un objectif', '📖 Dictionnaire de données', 'Détails', 'Lignes', 'Colonnes',
    'Vérifier et corriger',
    'Que voulez-vous savoir ?', '← Toutes les questions',
    'Pourquoi cela a-t-il changé ?', 'En quoi deux groupes diffèrent-ils ?', 'Qu’est-ce qui influence un nombre ?', 'Qu’est-ce qui fait l’essentiel du total ?',
    'Y a-t-il eu des jours inhabituels ?', 'Est-ce en croissance, et quand est-ce le plus chargé ?', 'Et si quelque chose change ?', 'Y a-t-il des groupes naturels ?',
    'Une chose en influence-t-elle une autre plus tard ?', 'Les gens reviennent-ils ?', 'Où les gens abandonnent-ils ?', 'Sommes-nous dans les objectifs ?',
    'Un changement a-t-il marché ?', 'De combien de données ai-je besoin ?', 'Que disent les gens ?',
    'Enregistrer', 'Annuler', 'Télécharger', 'Ouvrir', 'Fermer', 'Restaurer', 'Supprimer',
    'Affichage et accessibilité', 'Texte plus grand', 'Contraste élevé', 'Moins d’animations', 'Langue', 'Refaire la visite guidée',
    'Enregistrer le fichier du projet', 'Protéger par un mot de passe', 'Sauvegarder tout mon travail', 'Télécharger la sauvegarde',
    'Suivant →', 'Passer', 'Terminé', 'Mode sombre',
  ],
  pt: [
    'Visão geral', 'Análises', 'Tabela', 'Gráfico', 'Resumir', 'Limpar', 'Relatório', 'Aprender',
    'Abrir ficheiro', '⇩ Guardar projeto', 'Pesquisar', 'Modo aprender',
    'Entenda os seus dados ', 'em segundos',
    'O Lumora lê a sua folha de cálculo, explica o que contém em linguagem simples e ajuda a criar o gráfico certo, mesmo que nunca tenha estudado estatística.',
    'Largue um ficheiro aqui ou clique para escolher',
    'Excel, CSV, TSV ou JSON. Os seus dados ficam no seu computador e nunca são enviados.',
    '🔗 Ou abra dados a partir de um link (Google Sheets, CSV)',
    'Continue de onde parou',
    '💾 Fazer cópia de segurança de tudo',
    'Ainda sem dados? Recolha os seus',
    'Crie um formulário à medida (inquérito, inscrições, inventário, despesas), preencha-o ou partilhe um link, e analise as respostas aqui.',
    'Abrir o criador de formulários',
    'Ou comece com dados de prática',
    'Aprenda análise de dados passo a passo',
    'Experimentar →',
    'Carregar', 'Explorar', 'Responder',
    'Largue um ficheiro. O Lumora deteta números, datas e categorias por si.',
    'Obtenha conclusões automáticas, perfis das colunas e uma tabela pesquisável.',
    'Corrija duplicados e valores em falta, e adicione colunas calculadas, com anular.',
    'Filtre, agrupe, faça gráficos e teste se as diferenças são reais; depois exporte.',
    'Perguntar', '✍ Descrever estes dados por palavras', '🎯 Definir uma meta', '📖 Dicionário de dados', 'Detalhes', 'Linhas', 'Colunas',
    'Rever e corrigir',
    'O que quer descobrir?', '← Todas as perguntas',
    'Porque mudou?', 'Em que diferem dois grupos?', 'O que afeta um número?', 'O que forma a maior parte do total?',
    'Houve dias fora do normal?', 'Está a crescer, e quando há mais movimento?', 'E se algo mudar?', 'Há grupos naturais?',
    'Uma coisa afeta outra mais tarde?', 'As pessoas voltam?', 'Onde é que as pessoas desistem?', 'Estamos dentro da meta?',
    'Uma mudança resultou?', 'De quantos dados preciso?', 'O que dizem as pessoas?',
    'Guardar', 'Cancelar', 'Transferir', 'Abrir', 'Fechar', 'Restaurar', 'Eliminar',
    'Ecrã e acessibilidade', 'Texto maior', 'Alto contraste', 'Menos animação', 'Idioma', 'Repetir a visita guiada',
    'Guardar ficheiro do projeto', 'Proteger com palavra-passe', 'Fazer cópia de segurança de tudo', 'Transferir cópia',
    'Seguinte →', 'Saltar', 'Concluído', 'Modo escuro',
  ],
  af: [
    'Oorsig', 'Ontledings', 'Tabel', 'Grafiek', 'Opsom', 'Skoonmaak', 'Verslag', 'Leer',
    'Maak lêer oop', '⇩ Stoor projek', 'Soek', 'Leermodus',
    'Verstaan jou data ', 'in sekondes',
    'Lumora lees jou sigblad, verduidelik in gewone taal wat daarin is, en help jou om die regte grafiek te maak, al het jy nog nooit statistiek geleer nie.',
    'Los ’n lêer hier, of klik om te kies',
    'Excel, CSV, TSV of JSON. Jou data bly op jou rekenaar en word nooit opgelaai nie.',
    '🔗 Of maak data oop vanaf ’n webskakel (Google Sheets, CSV)',
    'Gaan voort waar jy opgehou het',
    '💾 Maak ’n rugsteun van al my werk',
    'Nog geen data nie? Versamel jou eie',
    'Maak ’n pasgemaakte vorm (opname, inskrywingslys, voorraadtelling, uitgawes), vul dit in of deel ’n skakel, en ontleed die antwoorde hier.',
    'Maak die vormmaker oop',
    'Of begin met oefendata',
    'Leer data-ontleding stap vir stap',
    'Probeer dit →',
    'Laai', 'Verken', 'Antwoord',
    'Los ’n lêer. Lumora herken getalle, datums en kategorieë vir jou.',
    'Kry outomatiese insigte, kolomprofiele en ’n deursoekbare tabel.',
    'Herstel duplikate en ontbrekende waardes, en voeg berekende kolomme by, met ontdoen.',
    'Filtreer, groepeer, teken grafieke en toets of verskille eg is, en voer dan uit.',
    'Vra', '✍ Beskryf hierdie data in woorde', '🎯 Stel ’n doelwit', '📖 Datawoordeboek', 'Besonderhede', 'Rye', 'Kolomme',
    'Hersien en herstel',
    'Wat wil jy uitvind?', '← Alle vrae',
    'Hoekom het dit verander?', 'Hoe verskil twee groepe?', 'Wat beïnvloed ’n getal?', 'Wat maak die meeste van die totaal uit?',
    'Was daar ongewone dae?', 'Groei dit, en wanneer is dit die besigste?', 'Wat as iets verander?', 'Is daar natuurlike groepe?',
    'Beïnvloed een ding ’n ander later?', 'Kom mense terug?', 'Waar haak mense af?', 'Is ons op koers?',
    'Het ’n verandering gewerk?', 'Hoeveel data het ek nodig?', 'Wat sê mense?',
    'Stoor', 'Kanselleer', 'Laai af', 'Maak oop', 'Maak toe', 'Herstel', 'Skrap',
    'Vertoon en toeganklikheid', 'Groter teks', 'Hoë kontras', 'Minder beweging', 'Taal', 'Doen die toer weer',
    'Stoor projeklêer', 'Beskerm met ’n wagwoord', 'Maak ’n rugsteun van al my werk', 'Laai rugsteun af',
    'Volgende →', 'Slaan oor', 'Klaar', 'Donker modus',
  ],
  zu: [
    'Ukubuka konke', 'Ukuhlaziya', 'Ithebula', 'Ishadi', 'Fingqa', 'Hlanza', 'Umbiko', 'Funda',
    'Vula ifayela', '⇩ Londoloza iphrojekthi', 'Sesha', 'Imodi yokufunda',
    'Qonda idatha yakho ', 'ngemizuzwana',
    'I-Lumora ifunda i-spreadsheet yakho, ichaze okuqukethwe ngolimi olulula, futhi ikusize wakhe ishadi elifanele, noma ungakaze ufunde izibalo.',
    'Faka ifayela lapha, noma uchofoze ukuze ukhethe',
    'I-Excel, CSV, TSV noma JSON. Idatha yakho ihlala kukhompyutha yakho futhi ayilayishwa ndawo.',
    '🔗 Noma vula idatha kusixhumanisi sewebhu (Google Sheets, CSV)',
    'Qhubeka lapho ugcine khona',
    '💾 Londoloza ikhophi yawo wonke umsebenzi wami',
    'Awukabi nayo idatha? Qoqa eyakho',
    'Yenza ifomu lakho (inhlolovo, uhlu lokubhalisa, ukubala isitoko, izindleko), ugcwalise noma wabelane ngesixhumanisi, bese uhlaziya izimpendulo lapha.',
    'Vula umenzi wamafomu',
    'Noma uqale ngedatha yokuzijwayeza',
    'Funda ukuhlaziya idatha isinyathelo ngesinyathelo',
    'Zama →',
    'Layisha', 'Hlola', 'Phendula',
    'Faka ifayela. I-Lumora ithola izinombolo, izinsuku nezigaba esikhundleni sakho.',
    'Thola imibono ezenzakalelayo, imininingwane yamakholomu nethebula elisesheka.',
    'Lungisa okuphindiwe namanani angekho, wengeze amakholomu abaliwe, ungakwazi ukuhlehlisa.',
    'Hlunga, qoqa, dweba amashadi futhi uhlole ukuthi umehluko ungokoqobo yini, bese uthumela ngaphandle.',
    'Buza', '✍ Chaza le datha ngamagama', '🎯 Setha umgomo', '📖 Isichazamazwi sedatha', 'Imininingwane', 'Imigqa', 'Amakholomu',
    'Buyekeza ulungise',
    'Ufuna ukuthola ini?', '← Yonke imibuzo',
    'Kungani kushintshile?', 'Ahluke kanjani amaqembu amabili?', 'Yini ethinta inombolo?', 'Yini eyakha ingxenye enkulu yesamba?',
    'Ingabe kube nezinsuku ezingavamile?', 'Ingabe kuyakhula, futhi kuba matasa nini kakhulu?', 'Kuthiwani uma kukhona okushintshayo?', 'Ingabe akhona amaqembu emvelo?',
    'Ingabe into eyodwa ithinta enye kamuva?', 'Ingabe abantu bayabuya?', 'Abantu bayeka kuphi?', 'Ingabe sisendleleni eya emgomweni?',
    'Ingabe ushintsho lusebenzile?', 'Ngidinga idatha engakanani?', 'Abantu bathini?',
    'Londoloza', 'Khansela', 'Dawuniloda', 'Vula', 'Vala', 'Buyisela', 'Susa',
    'Isibonisi nokufinyeleleka', 'Umbhalo omkhulu', 'Umehluko ophezulu', 'Ukunyakaza okuncane', 'Ulimi', 'Phinda uhambo lokuqondisa',
    'Londoloza ifayela lephrojekthi', 'Vikela ngephasiwedi', 'Londoloza ikhophi yawo wonke umsebenzi wami', 'Dawuniloda ikhophi',
    'Okulandelayo →', 'Yeqa', 'Kwenziwe', 'Imodi emnyama',
  ],
};

const MAPS = Object.fromEntries(Object.entries(T).map(([code, list]) => [code, new Map(KEYS.map((k, i) => [k, list[i]]))]));

export const translations = (code) => T[code];

/** A translate function for a language: whole-text matches only; anything unknown stays English. */
export function translator(code) {
  const map = MAPS[code];
  if (!map) return (s) => s;
  return (s) => {
    if (typeof s !== 'string') return s;
    const trimmed = s.trim();
    const hit = map.get(s) ?? map.get(trimmed);
    if (hit == null) return s;
    return map.has(s) ? hit : s.replace(trimmed, hit.trim());
  };
}

/** Pick a supported language from the browser's preferences, e.g. ['af-ZA', 'en']. */
export function pickLanguage(preferred = []) {
  for (const tag of preferred) {
    const base = String(tag).toLowerCase().split('-')[0];
    if (LANGUAGES.some((l) => l.code === base)) return base;
  }
  return 'en';
}
