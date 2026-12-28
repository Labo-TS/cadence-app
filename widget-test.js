// Test widget semaine (fausses séances)
// Valeurs : "rien", "prevu", "muscu", "course", "deux"
const SEMAINE = ["muscu", "course", "prevu", "rien", "deux", "prevu", "rien"];
const JOURS = ["L", "M", "M", "J", "V", "S", "D"];

const NOIR = new Color("#0B0D0C");
const GRIS = new Color("#2B302D");
const TEXTE = new Color("#A3ABA6");
const VERT = new Color("#2ECC71");
const TURQUOISE = new Color("#22C7D6");

const petit = config.widgetFamily === "small";
const cote = petit ? 15 : 34;
const ecart = petit ? 4 : 8;

function forme(ctx, x, l, couleur) {
  const p = new Path();
  p.addRoundedRect(new Rect(x, 0, l, cote), cote * 0.22, cote * 0.22);
  ctx.addPath(p);
  ctx.setFillColor(couleur);
  ctx.fillPath();
}

function carre(etat) {
  const ctx = new DrawContext();
  ctx.size = new Size(cote, cote);
  ctx.opaque = false;
  ctx.respectScreenScale = true;
  if (etat === "deux") {
    const moitie = cote / 2 - 1;
    forme(ctx, 0, moitie, VERT);
    forme(ctx, cote - moitie, moitie, TURQUOISE);
  } else if (etat === "prevu") {
    const t = petit ? 2 : 3;
    const p = new Path();
    p.addRoundedRect(new Rect(t / 2, t / 2, cote - t, cote - t), cote * 0.2, cote * 0.2);
    ctx.addPath(p);
    ctx.setStrokeColor(VERT);
    ctx.setLineWidth(t);
    ctx.strokePath();
  } else {
    forme(ctx, 0, cote, etat === "muscu" ? VERT : etat === "course" ? TURQUOISE : GRIS);
  }
  return ctx.getImage();
}

const w = new ListWidget();
w.backgroundColor = NOIR;
w.setPadding(12, 12, 12, 12);

const titre = w.addText("Ma semaine");
titre.font = Font.semiboldSystemFont(petit ? 14 : 16);
titre.textColor = Color.white();
w.addSpacer();

const ligne = w.addStack();
ligne.spacing = ecart;
const aujourdhui = (new Date().getDay() + 6) % 7;
SEMAINE.forEach((etat, i) => {
  const col = ligne.addStack();
  col.layoutVertically();
  col.spacing = 5;
  const img = col.addImage(carre(etat));
  img.imageSize = new Size(cote, cote);
  const rang = col.addStack();
  rang.size = new Size(cote, petit ? 13 : 16);
  rang.centerAlignContent();
  const j = rang.addText(JOURS[i]);
  j.font = i === aujourdhui ? Font.boldSystemFont(petit ? 10 : 12) : Font.systemFont(petit ? 10 : 12);
  j.textColor = i === aujourdhui ? Color.white() : TEXTE;
});

w.addSpacer();
const f = new DateFormatter();
f.dateFormat = "HH:mm";
const maj = w.addText("Mis à jour à " + f.string(new Date()));
maj.font = Font.systemFont(10);
maj.textColor = TEXTE;
w.refreshAfterDate = new Date(Date.now() + 15 * 60 * 1000);

Script.setWidget(w);
if (!config.runsInWidget) await w.presentMedium();
Script.complete();
