/* Tunnel boutique, Eleganza Media. A coller dans Google Sheets > Extensions > Apps Script.
   Installer : 1) remplir REGLAGES  2) lancer installer()  3) Deployer > Application Web > acces "Tout le monde". */
const REGLAGES = {
  boutique: 'Boutique exemple',
  offre: 'Un essayage avec un conseiller et une cravate offerte pour tout costume acheté',
  adresse: '1 rue Exemple, 56000 Vannes',
  prefixe: 'ELG',
  finOffre: '2027-03-31',        // AAAA-MM-JJ
  rappelJours: 5,
  repondreA: ''                  // e-mail de la boutique
};
const COL = ['Date', 'Prénom', 'E-mail', 'Date du mariage', 'Code', 'Source', 'Accord rappel', 'Rappel envoyé', 'Venu le', 'Montant vendu'];

function feuille_() {
  const s = SpreadsheetApp.getActiveSpreadsheet();
  let f = s.getSheetByName('Codes');
  if (!f) { f = s.insertSheet('Codes'); f.appendRow(COL); f.setFrozenRows(1); }
  return f;
}
function installer() {
  feuille_();
  const s = SpreadsheetApp.getActiveSpreadsheet();
  if (!s.getSheetByName('Bilan')) {
    const b = s.insertSheet('Bilan');
    b.getRange('A1:A5').setValues([['Codes envoyés'], ['Clients venus'], ['Ventes'], ['Total vendu (€)'], ['Dépense publicité (€), à remplir']]);
    b.getRange('B1:B4').setFormulas([['=COUNTA(Codes!E2:E)'], ['=COUNTA(Codes!I2:I)'], ['=COUNTIF(Codes!J2:J;">0")'], ['=SUM(Codes!J2:J)']]);
  }
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'rappels').forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('rappels').timeBased().everyDays(1).atHour(10).create();
}
const net_ = (x, n) => String(x || '').replace(/[<>\r\n]/g, ' ').trim().slice(0, n).replace(/^[=+\-@]+/, '');
const rep_ = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
const jour_ = d => Utilities.formatDate(d, 'Europe/Paris', 'yyyy-MM-dd');
const env_ = (a, sujet, texte) => {
  const o = { name: REGLAGES.boutique }; if (REGLAGES.repondreA) o.replyTo = REGLAGES.repondreA;
  MailApp.sendEmail(a, sujet, texte, o);
};

function doPost(e) {
  let d; try { d = JSON.parse(e.postData.contents); } catch (x) { return rep_({ ok: false, erreur: 'Demande illisible.' }); }
  if (d.site) return rep_({ ok: true, code: '' });            // piège à robots
  const prenom = net_(d.prenom, 40), mail = net_(d.mail, 120).toLowerCase();
  if (!prenom || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail)) return rep_({ ok: false, erreur: 'Vérifiez le prénom et l\'e-mail.' });
  if (jour_(new Date()) > REGLAGES.finOffre) return rep_({ ok: false, erreur: 'Cette offre est terminée.' });
  const v = LockService.getScriptLock(); v.waitLock(15000);
  let code;
  try {
    const f = feuille_(), L = f.getDataRange().getValues().slice(1), deja = L.find(r => r[2] === mail);
    if (deja) return rep_({ ok: true, code: deja[4], deja: true });
    const pris = new Set(L.map(r => r[4])), A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    do { code = REGLAGES.prefixe + '-' + Array.from({ length: 4 }, () => A[Math.floor(Math.random() * A.length)]).join(''); } while (pris.has(code));
    f.appendRow([new Date(), prenom, mail, net_(d.mariage, 10), code, net_(d.source, 60), d.accord === true ? 'oui' : 'non', '', '', '']);
  } finally { v.releaseLock(); }
  let envoye = true;
  try { env_(mail, 'Votre invitation, code ' + code, 'Bonjour ' + prenom + ',\n\nVotre code : ' + code + '\n' + REGLAGES.offre + '.\n\nMontrez ce message en boutique avant le ' + REGLAGES.finOffre.split('-').reverse().join('/') + '.\n' + REGLAGES.boutique + ', ' + REGLAGES.adresse + '\n\nPour faire effacer vos données, répondez à ce message.'); }
  catch (x) { envoye = false; }
  return rep_({ ok: true, code: code, envoye: envoye });
}

/* Chaque jour a 10 h : un seul rappel, seulement avec accord, jamais a quelqu'un deja venu. */
function rappels() {
  if (jour_(new Date()) > REGLAGES.finOffre) return;
  const f = feuille_(), L = f.getDataRange().getValues();
  for (let i = 1; i < L.length && MailApp.getRemainingDailyQuota() > 5; i++) {
    const r = L[i], age = (Date.now() - new Date(r[0]).getTime()) / 864e5;
    if (r[6] !== 'oui' || r[7] || r[8] || age < REGLAGES.rappelJours) continue;
    f.getRange(i + 1, 8).setValue(new Date());
    env_(r[2], 'Votre code ' + r[4] + ' est toujours valable', 'Bonjour ' + r[1] + ',\n\nVotre code ' + r[4] + ' est valable jusqu\'au ' + REGLAGES.finOffre.split('-').reverse().join('/') + '.\n' + REGLAGES.offre + '.\n\n' + REGLAGES.boutique + ', ' + REGLAGES.adresse + '\n\nC\'est le seul rappel. Pour faire effacer vos données, répondez à ce message.');
  }
}
/* A lancer a la fin : efface les personnes de plus de 12 mois. */
function nettoyer() {
  const f = feuille_(), L = f.getDataRange().getValues();
  for (let i = L.length - 1; i > 0; i--) if (Date.now() - new Date(L[i][0]).getTime() > 365 * 864e5) f.deleteRow(i + 1);
}
