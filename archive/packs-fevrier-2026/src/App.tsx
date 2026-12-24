import "./App.css";

type Tone = "gold" | "blue" | "gray";

type Pack = {
  tag?: { text: string; tone: Tone };
  name: string;
  subtitle: string;
  price: string;
  commitment: string;
  setup: string;
  includes: { text: string; strong?: boolean }[];
  delivery: string[];
  bestFor: string[];
};

const packs: Pack[] = [
  {
    name: "Lancement Visibilité",
    subtitle: "Démarrer proprement, tester le message, générer les premiers prospects.",
    price: "300 € / mois",
    commitment: "Engagement 3 mois minimum",
    setup: "Mise en place : 7–10 jours",
    tag: { text: "Départ", tone: "blue" },
    includes: [
      { text: "Audit rapide marque + offre + objectifs", strong: true },
      { text: "Stratégie publicitaire (cible, angles, KPIs)" },
      { text: "Mise en place tracking (Pixel Meta + events de base)", strong: true },
      { text: "Tunnel simple (1 page + redirection)" },
      { text: "Meta Ads : création + gestion des campagnes" },
      { text: "Création : 1–2 visuels/vidéos publicitaires" },
      { text: "Optimisation continue (ajustements hebdo)" },
      { text: "Reporting mensuel simple" },
    ],
    delivery: ["Optimisation : continue", "Reporting : mensuel"],
    bestFor: [
      "Boutique / marque textile chic qui débute la pub",
      "Objectif : premières demandes + validation de l’offre",
    ],
  },
  {
    name: "Acquisition Structurée",
    subtitle: "Leads + retargeting + Google : structurer un système d’acquisition.",
    price: "450 € / mois",
    commitment: "Engagement 3 mois minimum",
    setup: "Mise en place : 7–10 jours",
    tag: { text: "Recommandé", tone: "gold" },
    includes: [
      { text: "Tout le pack Lancement Visibilité", strong: true },
      { text: "Tunnel avancé : lead magnet + retargeting", strong: true },
      { text: "Meta Ads (FB/IG) + Google Ads (Search ou Local)" },
      { text: "Création : 3–4 visuels/vidéos publicitaires" },
      { text: "Tracking boutique : codes promo + suivi ventes", strong: true },
      { text: "1 call stratégique / mois" },
      { text: "Reporting mensuel détaillé" },
    ],
    delivery: ["Optimisation : continue", "Reporting : mensuel détaillé"],
    bestFor: [
      "Marque avec besoin régulier de leads qualifiés",
      "Objectif : stabiliser CPL + augmenter volume",
    ],
  },
  {
    name: "Croissance & Conversion",
    subtitle: "Système complet Conscience → Engagement → Conversion pour maximiser les ventes.",
    price: "600 € / mois",
    commitment: "Engagement 3 mois minimum",
    setup: "Mise en place : 7–10 jours",
    tag: { text: "Premium", tone: "gray" },
    includes: [
      { text: "Tout le pack Acquisition Structurée", strong: true },
      { text: "Stratégie complète A→Z (3 phases)", strong: true },
      { text: "Tunnel conversion (offre/RDV/achat) + optimisations" },
      { text: "Meta Ads + Google Ads (structuration + tests)" },
      { text: "Création : 5+ visuels/vidéos publicitaires" },
      { text: "Tracking avancé : pixels + codes + analyse ventes réelles", strong: true },
      { text: "2 calls stratégiques / mois" },
      { text: "Reco business (offre, messages, angles)" },
    ],
    delivery: ["Optimisation : continue", "Reporting : mensuel + analyse stratégique"],
    bestFor: [
      "Boutique / marque ambitieuse (physique + e-commerce)",
      "Objectif : ROI + croissance stable",
    ],
  },
];

function Pill({ tone, text }: { tone: Tone; text: string }) {
  return <span className={`pill ${tone}`}>{text}</span>;
}

export default function App() {
  return (
    <div className="container">
      <div className="topbar">
        <div>
          <h1 className="h1">Offres de Service</h1>
          <div className="sub">
            Trafic payant + tunnel + stratégie • Textile chic (boutiques + e-commerce)
          </div>
        </div>

        <div className="badge">
          <span className="badgeIcon">
            <span>📅</span>
          </span>
          <span>Mise à jour : Février 2026</span>
        </div>
      </div>

      <div className="hr" />

      <div className="row">
        <div className="card info">
          <div className="cardPad">
            <div className="infoLabel">Agence</div>
            <div className="infoValue">Eleganza Media</div>
          </div>
        </div>

        <div className="card info">
          <div className="cardPad">
            <div className="infoLabel">Secteur</div>
            <div className="infoValue">Textile chic (robes, costumes, chemises)</div>
          </div>
        </div>

        <div className="card info">
          <div className="cardPad">
            <div className="infoLabel">Type d’offre</div>
            <div className="infoValue">Accompagnement global</div>
          </div>
        </div>
      </div>

      <div className="section">Packs</div>

      <div className="packsGrid">
        {packs.map((p) => (
          <div key={p.name} className="card">
            <div className="cardPad">
              <div className="packTop">
                <div>
                  <h3 className="packName">{p.name}</h3>
                  <div className="packSub">{p.subtitle}</div>
                </div>
                {p.tag ? <Pill tone={p.tag.tone} text={p.tag.text} /> : null}
              </div>

              <div className="priceBox">
                <div className="priceRow">
                  <div>
                    <div className="price">{p.price}</div>
                    <div className="commit">{p.commitment}</div>
                  </div>
                  <div className="setup">{p.setup}</div>
                </div>
              </div>

              <div className="listTitle">Inclus</div>
              <ul className="list">
                {p.includes.map((it, idx) => (
                  <li key={idx} className={`li ${it.strong ? "liStrong" : ""}`}>
                    <span className="check">✓</span>
                    <span className="liText">{it.text}</span>
                  </li>
                ))}
              </ul>

              <div className="listTitle">Livraison & suivi</div>
              <ul className="list">
                {p.delivery.map((t, idx) => (
                  <li key={idx} className="li">
                    <span className="check">✓</span>
                    <span className="liText">{t}</span>
                  </li>
                ))}
              </ul>

              <div className="listTitle">Idéal pour</div>
              <ul className="list">
                {p.bestFor.map((t, idx) => (
                  <li key={idx} className="li">
                    <span className="check">✓</span>
                    <span className="liText">{t}</span>
                  </li>
                ))}
              </ul>

              <div className="note">*Budget publicitaire non inclus</div>
            </div>
          </div>
        ))}
      </div>

      <div className="goalCard">
        <div className="cardPad">
          <div className="section" style={{ marginTop: 0 }}>
            Notes importantes
          </div>
          <div className="sub" style={{ marginTop: 10 }}>
            • Les résultats dépendent du budget pub, de l’offre, de la saisonnalité et du marché.
            <br />
            • Point de départ recommandé : 10–30 € / jour (à adapter selon objectifs).
            <br />
            • Options possibles : shooting créa, UGC, email/SMS, SEO local, optimisation landing page.
          </div>
        </div>
      </div>
    </div>
  );
}
