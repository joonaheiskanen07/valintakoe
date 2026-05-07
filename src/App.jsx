import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Clock, Flag, Home, Save, Calculator, FileText, CheckCircle2, AlertTriangle, ChevronLeft, ChevronRight, Search, RotateCcw } from "lucide-react";
function Button({ children, className = "", variant = "default", disabled = false, onClick, type = "button", ...props }) {
  const base = "inline-flex items-center justify-center px-4 py-2 text-sm font-medium transition disabled:opacity-50 disabled:cursor-not-allowed";
  const styles =
    variant === "outline"
      ? "border border-slate-300 bg-white text-slate-900 hover:bg-slate-50"
      : variant === "ghost"
        ? "bg-transparent text-slate-700 hover:bg-slate-100"
        : "bg-slate-900 text-white hover:bg-slate-800";

  return (
    <button
      type={type}
      className={`${base} ${styles} ${className}`}
      disabled={disabled}
      onClick={onClick}
      {...props}
    >
      {children}
    </button>
  );
}

function Card({ children, className = "", ...props }) {
  return (
    <div className={`border bg-white ${className}`} {...props}>
      {children}
    </div>
  );
}

function CardContent({ children, className = "", ...props }) {
  return (
    <div className={className} {...props}>
      {children}
    </div>
  );
}

/**
 * Lääkiksen pääsykoeharjoittelualusta
 * ------------------------------------------------------------
 * Käyttö VSCodessa:
 * 1) npm create vite@latest laakis-harjoitus -- --template react
 * 2) cd laakis-harjoitus
 * 3) npm install
 * 4) npm install framer-motion lucide-react
 * 5) Jos shadcn/ui ei ole asennettu, korvaa Button ja Card tavallisilla <button>/<div>-elementeillä
 *    tai asenna shadcn: npx shadcn@latest init && npx shadcn@latest add button card
 * 6) Korvaa src/App.jsx tämän tiedoston sisällöllä.
 * 7) npm run dev
 *
 * Lisää vanhat kokeet:
 * - Luo uusia olioita EXAMS-taulukkoon.
 * - Monivalinnan correctIndex on 0-pohjainen indeksi choices-listassa.
 * - Tekstitehtävissä arviointi on manuaalista; alustassa on tallennus ja merkkiraja.
 */

function GlobalStyles() {
  return (
    <style>{`
      * { box-sizing: border-box; }
      body { margin: 0; font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; background: #eef2f7; color: #0f172a; }
      button, input, textarea { font: inherit; }
      button { cursor: pointer; }
      button:disabled { cursor: not-allowed; opacity: 0.55; }
      a { color: inherit; text-decoration: none; }

      .min-h-screen { min-height: 100vh; }
      .bg-slate-100 { background: #eef2f7; }
      .bg-white, .bg-white\/95 { background: rgba(255, 255, 255, 0.96); }
      .bg-slate-50 { background: #f8fafc; }
      .bg-slate-900 { background: #0f172a; }
      .bg-green-50 { background: #ecfdf5; }
      .bg-green-100 { background: #dcfce7; }
      .bg-yellow-100 { background: #fef3c7; }
      .bg-red-50 { background: #fef2f2; }
      .text-white { color: #ffffff; }
      h1, h2, h3, h4, h5, h6, .font-bold, .font-semibold, .font-medium { color: inherit; }
      .bg-slate-900, .bg-slate-900 *, .bg-slate-900 strong { color: #ffffff; }
      aside .font-semibold, aside .font-bold, aside .font-medium { color: #0f172a; }
      aside button:not(.bg-slate-900):not(.text-white), aside button:not(.bg-slate-900):not(.text-white) span, aside button:not(.bg-slate-900):not(.text-white) div, aside button:not(.bg-slate-900):not(.text-white) p { color: #0f172a; }
      aside button.bg-slate-900, aside button.bg-slate-900 *, aside button.text-white, aside button.text-white * { color: #ffffff; }
      .material-panel { max-height: 62vh; overflow: auto; }
      .material-card { background: #ffffff; border: 1px solid #dbe4f0; border-radius: 16px; padding: 14px; }
      .material-card h4 { margin: 0 0 8px 0; font-size: 15px; }
      .material-card p { margin: 6px 0; }
      .material-card ul { margin: 8px 0 0 18px; padding: 0; }
      .material-card li { margin: 5px 0; }
      .material-table { width: 100%; border-collapse: collapse; font-size: 13px; margin-top: 8px; }
      .material-table th, .material-table td { border: 1px solid #dbe4f0; padding: 7px; text-align: left; vertical-align: top; }
      .material-table th { background: #f1f5f9; font-weight: 700; }
      .material-note { background: #f8fafc; border-left: 4px solid #0f172a; padding: 10px 12px; border-radius: 10px; }
      .modal-backdrop { position: fixed; inset: 0; z-index: 80; background: rgba(15, 23, 42, 0.45); display: flex; align-items: center; justify-content: center; padding: 24px; }
      .modal-box { width: min(980px, 96vw); max-height: 90vh; overflow: auto; background: white; border-radius: 22px; box-shadow: 0 24px 70px rgba(15, 23, 42, 0.25); }
      .figure-stack { display: grid; gap: 14px; }
      .figure-card { border: 1px solid #dbe4f0; border-radius: 18px; background: #ffffff; overflow: hidden; box-shadow: 0 8px 24px rgba(15, 23, 42, 0.05); }
      .figure-card img { display: block; width: 100%; height: auto; max-height: none; object-fit: contain; background: #ffffff; }
      .figure-card.figure-compact img { max-height: none; object-fit: contain; }
      .figure-card.figure-tall img { max-height: none; object-fit: contain; }
      .figure-card a { display: block; }
      .figure-caption { padding: 8px 12px; font-size: 12px; color: #64748b; background: #f8fafc; border-bottom: 1px solid #e2e8f0; }
      .figure-error { padding: 16px; background: #fef2f2; color: #991b1b; font-size: 13px; line-height: 1.45; }
      .figure-error code { display: block; margin-top: 8px; padding: 8px; border-radius: 10px; background: #ffffff; color: #7f1d1d; overflow-wrap: anywhere; }
      .answer-panel-title { border-left: 4px solid #0f172a; padding-left: 10px; }
      .subquestion-card { border: 1px solid #e2e8f0; border-radius: 18px; padding: 16px; background: #ffffff; }
      .subquestion-label { font-weight: 750; color: #0f172a; margin-bottom: 8px; }
      .subquestion-prompt { color: #334155; font-size: 14px; line-height: 1.5; margin-bottom: 10px; white-space: pre-wrap; }
      .text-slate-900 { color: #0f172a; }
      .text-slate-800 { color: #1e293b; }
      .text-slate-700 { color: #334155; }
      .text-slate-600 { color: #475569; }
      .text-slate-500 { color: #64748b; }
      .text-green-700 { color: #15803d; }
      .text-green-900 { color: #14532d; }
      .text-yellow-700 { color: #a16207; }
      .text-red-700, .text-red-800 { color: #b91c1c; }
      .border { border: 1px solid #e2e8f0; }
      .border-b { border-bottom: 1px solid #e2e8f0; }
      .border-t { border-top: 1px solid #e2e8f0; }
      .border-slate-900 { border-color: #0f172a; }
      .border-slate-300 { border-color: #cbd5e1; }
      .border-green-500 { border-color: #22c55e; }
      .border-green-200 { border-color: #bbf7d0; }
      .border-red-200, .border-red-300 { border-color: #fecaca; }
      .rounded-xl { border-radius: 14px; }
      .rounded-2xl { border-radius: 20px; }
      .shadow-sm { box-shadow: 0 8px 24px rgba(15, 23, 42, 0.06); }
      .sticky { position: sticky; }
      .top-0 { top: 0; }
      .z-30 { z-index: 30; }
      .backdrop-blur { backdrop-filter: blur(10px); }
      .mx-auto { margin-left: auto; margin-right: auto; }
      .max-w-7xl { max-width: 1280px; }
      .grid { display: grid; }
      .flex { display: flex; }
      .block { display: block; }
      .inline-flex { display: inline-flex; }
      .items-center { align-items: center; }
      .items-start { align-items: flex-start; }
      .justify-between { justify-content: space-between; }
      .justify-center { justify-content: center; }
      .flex-wrap { flex-wrap: wrap; }
      .gap-1 { gap: 4px; }
      .gap-2 { gap: 8px; }
      .gap-3 { gap: 12px; }
      .gap-4 { gap: 16px; }
      .gap-5 { gap: 20px; }
      .space-y-2 > * + * { margin-top: 8px; }
      .space-y-3 > * + * { margin-top: 12px; }
      .space-y-4 > * + * { margin-top: 16px; }
      .space-y-5 > * + * { margin-top: 20px; }
      .p-2 { padding: 8px; }
      .p-3 { padding: 12px; }
      .p-4 { padding: 16px; }
      .p-6 { padding: 24px; }
      .p-8 { padding: 32px; }
      .px-2 { padding-left: 8px; padding-right: 8px; }
      .px-3 { padding-left: 12px; padding-right: 12px; }
      .px-4 { padding-left: 16px; padding-right: 16px; }
      .py-0\\.5 { padding-top: 2px; padding-bottom: 2px; }
      .py-2 { padding-top: 8px; padding-bottom: 8px; }
      .py-3 { padding-top: 12px; padding-bottom: 12px; }
      .py-4 { padding-top: 16px; padding-bottom: 16px; }
      .pb-4 { padding-bottom: 16px; }
      .pt-4 { padding-top: 16px; }
      .pr-1 { padding-right: 4px; }
      .mt-0\\.5 { margin-top: 2px; }
      .mt-1 { margin-top: 4px; }
      .mb-1 { margin-bottom: 4px; }
      .mb-3 { margin-bottom: 12px; }
      .mr-2 { margin-right: 8px; }
      .ml-2 { margin-left: 8px; }
      .ml-auto { margin-left: auto; }
      .w-full { width: 100%; }
      .h-4 { height: 16px; }
      .w-4 { width: 16px; }
      .h-5 { height: 20px; }
      .w-5 { width: 20px; }
      .min-h-8 { min-height: 32px; }
      .min-h-\[260px\] { min-height: 260px; }
      .max-h-\[420px\] { max-height: 420px; }
      .overflow-auto { overflow: auto; }
      .font-semibold { font-weight: 650; }
      .font-bold { font-weight: 750; }
      .font-medium { font-weight: 550; }
      .font-mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
      .text-xs { font-size: 12px; line-height: 1.35; }
      .text-sm { font-size: 14px; line-height: 1.45; }
      .text-lg { font-size: 18px; line-height: 1.3; }
      .text-2xl { font-size: 28px; line-height: 1.15; }
      .tracking-tight { letter-spacing: -0.02em; }
      .leading-relaxed { line-height: 1.65; }
      .text-left { text-align: left; }
      .transition { transition: 160ms ease; }
      .hover\:bg-slate-50:hover { background: #f8fafc; }
      .hover\:bg-slate-100:hover { background: #f1f5f9; }
      .hover\:bg-slate-800:hover { background: #1e293b; }
      .cursor-pointer { cursor: pointer; }
      .line-clamp-2 { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }

      header { box-shadow: 0 1px 0 rgba(15, 23, 42, 0.06); }
      main.max-w-7xl { grid-template-columns: 300px minmax(0, 1fr) 280px; align-items: start; }
      input, textarea { border: 1px solid #cbd5e1; outline: none; background: #ffffff; color: #0f172a; caret-color: #0f172a; }
      input::placeholder, textarea::placeholder { color: #94a3b8; }
      input:focus, textarea:focus { border-color: #0f172a; box-shadow: 0 0 0 3px rgba(15, 23, 42, 0.08); }
      textarea { resize: vertical; }
      label input[type="radio"] { width: 18px; height: 18px; accent-color: #0f172a; }
      .rounded-full { border-radius: 999px; }

      @media (max-width: 1024px) {
        main.max-w-7xl { grid-template-columns: 1fr; }
        .lg\:grid-cols-\[300px_1fr_280px\] { grid-template-columns: 1fr; }
      }
      @media (min-width: 768px) {
        .md\:grid-cols-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
      }
    `}</style>
  );
}
const SECTION_SECONDS = 90 * 60; // 1,5 h / osa käyttäjän toiveen mukaan
const STORAGE_KEY = "laakis_harjoitus_v4";

const EXAMS = [
  {
    id: "laakis-2023-demo",
    title: "Lääketieteellisten alojen valintakoe 2023 – harjoitusdemo",
    description: "Rakenteeltaan Vallu-henkinen harjoitusympäristö: aloitussivu, tehtävälista, ajastin, vastausten tallennus, laskin ja tehtäväkohtainen eteneminen.",
    attachments: [
      { label: "Kaavaliite", url: "/kaavaliite.pdf" },
    ],
    materials: [
      {
        id: "B7",
        title: "B7-aineisto: tiivistetyt rakennekaavat ja ¹H-NMR",
        short: "Aineisto B7-tehtävän ratkaisemiseen: rakennekaavamerkinnät ja tavallisia ¹H-NMR-siirtymiä.",
        figures: [{ src: "/exam-figures-v4/b7-material.png", caption: "Liite 2 ja liite 3: tiivistetyt rakennekaavat ja ¹H-NMR-siirtymät", size: "tall" }],
        sections: [
          {
            heading: "Miten aineistoa käytetään?",
            paragraphs: [
              "B7-tehtävässä lähtöaineiden A ja B rakenteet päätellään synteesikaavion ja ¹H-NMR-spektrien avulla. Oikeassa kokeessa tämä aineisto oli tehtävän yhteydessä erillisenä liitteenä, ei koko koe-PDF:nä.",
              "Kirjoita rakennekaavat tiivistetyssä muodossa niin, että atomien sitoutumisjärjestys on pääteltävissä. Esimerkiksi CH3CH2OH on parempi kuin pelkkä summa- tai molekyylikaava.",
            ],
          },
          {
            heading: "Esimerkkejä tiivistetyistä rakennekaavoista",
            list: [
              "Etanoli: CH3CH2OH",
              "Etikkahappo: CH3COOH",
              "Asetoni: CH3COCH3",
              "Etyyliasetaatti: CH3COOCH2CH3",
              "Bentseenirengasta voidaan merkitä Ph- tai C6H5-ryhmänä, jos sitoutumiskohta on selvä.",
            ],
          },
          {
            heading: "¹H-NMR: tavallisia kemiallisia siirtymiä",
            table: {
              headers: ["Vety-ympäristö", "Tyypillinen δ / ppm", "Huomio"],
              rows: [
                ["Alkyyli, R–CH3 / R–CH2–", "noin 0,8–2,0", "Tavalliset hiilivetyketjun protonit"],
                ["C=C–H", "noin 4,5–6,5", "Alkeenin vety"],
                ["Aromaattinen Ar–H", "noin 6,5–8,5", "Bentseenirenkaan protonit"],
                ["R–CHO", "noin 9–10", "Aldehydin protoni"],
                ["O–H / N–H", "vaihteleva", "Leveä signaali, riippuu olosuhteista"],
                ["COOH", "noin 10–13", "Karboksyylihapon protoni"],
              ],
            },
          },
        ],
      },
      {
        id: "B8",
        title: "B8-aineisto: nukleiinihappojen tautomeria",
        short: "Aineisto B8-tehtävän ratkaisemiseen: DNA:n emäspariutuminen, keto-enoli- ja amino-iminotautomeria.",
        figures: [{ src: "/exam-figures-v4/b8-material-figure1.png", caption: "Liite 2: DNA:n emäspariutuminen ja tautomeerimuodot", size: "tall" }],
        sections: [
          {
            heading: "DNA:n säännöllinen rakenne",
            paragraphs: [
              "Nukleiinihappojen kaksoiskierteen juosteet pariutuvat emästen välityksellä. Säännöllisessä DNA:ssa vastinemäkset ovat samassa tasossa ja niiden välille muodostuu mahdollisimman monta vetysidosta.",
              "Deoksiriboosin ja emäksen välisten sidosten hiiliatomien etäisyyden vastinjuosteissa tulee olla noin 11 Å. Tämän vuoksi emäspari koostuu yhdestä puriinista ja yhdestä pyrimidiinistä.",
            ],
          },
          {
            heading: "Tavalliset emäsparit",
            list: [
              "Adeniini pariutuu tymiinin kanssa.",
              "Guaniini pariutuu sytosiinin kanssa.",
              "Stabiili pariutuminen edellyttää sopivaa vetysidosten luovuttajien ja vastaanottajien järjestystä.",
            ],
          },
          {
            heading: "Tautomeria",
            paragraphs: [
              "DNA:n emäkset esiintyvät yleensä keto- ja aminotautomeereina. Ne ovat fysiologisessa pH:ssa huomattavasti pysyvämpiä kuin enoli- ja iminomuodot.",
              "Tietyissä olosuhteissa emäkset voivat esiintyä poikkeavina tautomeereina. Jos tällainen muoto on riittävän pitkäikäinen, replikaatiossa voi syntyä epätyypillisiä emäspareja.",
            ],
          },
          {
            heading: "Ratkaisussa tarkistettavat ehdot",
            list: [
              "Onko pari puriini–pyrimidiini, ei puriini–puriini tai pyrimidiini–pyrimidiini?",
              "Säilyykö noin 11 Å etäisyys?",
              "Ovatko vetysidosten luovuttajat ja vastaanottajat vastakkain?",
              "Onko kyse tavallisesta vai harvinaisesta tautomeerista?",
            ],
          },
        ],
      },
    ],
    sections: [
      {
        id: "bio",
        letter: "A",
        name: "Biologia",
        points: 80,
        tasks: [
          {
            id: "A1",
            title: "Monivalintatehtäviä biologian eri osa-alueilta, osa I",
            points: 12,
            type: "multiGroup",
            scoring: { correct: 1, wrong: -0.25, blank: 0, minTask: 0 },
            intro: "Valitse kunkin kohdan parhaiten soveltuva vastausvaihtoehto.",
            questions: [
              { prompt: "Miten hiivat lisääntyvät?", choices: ["suvuttomasti kuroutumalla", "suvullisesti jakautumalla", "suvullisesti kaksineuvoisesti", "suvuttomasti monistumalla"], correctIndex: 0 },
              { prompt: "Eläimen tukiranka suojaa ja helpottaa sen liikkumista. Minkä eläinkunnan pääjakson eläimillä on ulkoinen tukiranka?", choices: ["piikkinahkaisten", "sienieläinten", "polttiaiseläinten", "rustokalojen"], correctIndex: 0 },
              { prompt: "Bakteerit ja arkeonit ovat mikrobeja. Mitä yhteistä niillä on?", choices: ["Niillä ei ole tumaa.", "Niiden genomissa on introneja.", "Ne kuuluvat samaan eliömaailman domeeniin.", "Ne lisääntyvät kuroutumalla."], correctIndex: 0 },
              { prompt: "Mitkä seuraavista eläimistä ovat säteittäissymmetrisiä?", choices: ["meduusat", "mustekalat", "simpukat", "hämähäkkieläimet"], correctIndex: 0 },
              { prompt: "Mitä yhteistä on eri sienilajeilla?", choices: ["kitiiniä sisältävä soluseinä", "lisääntyminen ainoastaan itiöiden avulla", "kalvojen muodostamien soluelinten puuttuminen", "monisoluisuus"], correctIndex: 0 },
              { prompt: "Reunavaikutus kuuluu ekosysteemien termistöön. Millä seuraavista alueista reunavaikutus on selvimmin nähtävissä?", choices: ["vuorovesirannikolla", "syvänmeren alueella", "korkealla vuoristossa", "aavikolla"], correctIndex: 0 },
              { prompt: "Eliöillä on eri ympäristötekijöiden vaihtelun suhteen erilainen sietokyky. Mitä saa aikaan minimitekijäksi määritelty ympäristötekijä?", choices: ["Se rajoittaa voimakkaimmin yksilön kasvua.", "Se lyhentää yksilön elinikää.", "Se johtaa yksilön optimaaliseen lisääntymiseen.", "Se parantaa pieninä pitoisuuksina yksilön kasvua."], correctIndex: 0 },
              { prompt: "Mihin ekosysteemipalveluiden ryhmään ravintoaineiden kierto kuuluu?", choices: ["ylläpitäviin palveluihin", "tuotantopalveluihin", "säätelypalveluihin", "energiapalveluihin"], correctIndex: 0 },
              { prompt: "Erään seepralajin kromosomiluku 2n on 32 ja hevosen kromosomiluku 2n on 64. Mitä seuraisi, jos nämä kaksi lajia risteytyisivät?", choices: ["Jälkeläinen olisi lisääntymiskyvytön, koska meioosin vähennysjako ei onnistu.", "Jälkeläinen olisi lisääntymiskykyinen, koska seepralajin kromosomiluku on puolet hevosen kromosomiluvusta.", "Jälkeläinen ei olisi elinkelpoinen, koska alkion mitoosi ei onnistu.", "Jälkeläinen olisi elinkelpoinen, koska sen 2n olisi normaali 64."], correctIndex: 0 },
              { prompt: "Sukusoluiksi kypsyvät solut jakautuvat meioottisesti. Missä meioosin vaiheessa vastinkromosomit konjugoituvat?", choices: ["vähennysjaon profaasissa", "vähennysjaon metafaasissa", "tasausjaon profaasissa", "tasausjaon metafaasissa"], correctIndex: 0 },
              { prompt: "Mitä tapahtuu naisen kehossa kuukautiskierron alussa?", choices: ["Kohdun limakalvo poistuu emättimen kautta.", "Luteinisoivan hormonin (LH) erityspiikki laukaisee munasolun irtoamisen.", "Keltarauhashormonin pitoisuus on korkeimmillaan.", "Kehon lämpötila on korkeampi kuin kierron lopussa."], correctIndex: 0 },
              { prompt: "Solukorvaushoidossa on hyödynnetty kantasoluja korjaamaan potilaan virheellisten solujen toimintaa. Mitä kantasolut ovat?", choices: ["pluripotentteja alkion soluja", "erikoistuneita kudossoluja", "erilaistuneita punasoluja", "virusvektoreilla infektoituja ihosoluja"], correctIndex: 0 },
            ],
          },
          {
            id: "A2",
            title: "Monivalintatehtäviä biologian eri osa-alueilta, osa II",
            points: 6,
            type: "multiGroup",
            scoring: { correct: 2, wrong: -0.5, blank: 0, minTask: 0 },
            intro: "Valitse kunkin kohdan parhaiten soveltuva vastausvaihtoehto.",
            questions: [
              {
                prompt: "Joidenkin kanarotujen ominaisuuksiin kuuluu lyhytjalkaisuus. Lyhytjalkaisuuden aiheuttaa letaalialleeli Cp, joka kaikissa lyhytjalkaisissa yksilöissä esiintyy heterotsygoottisena. Mikä on lyhytjalkaisten ja normaalijalkaisten poikasten fenotyyppijakauma, jos kaksi lyhytjalkaista yksilöä lisääntyy keskenään?",
                choices: ["2:1", "1:1", "3:1", "4:1"],
                correctIndex: 0,
              },
              {
                prompt: "Restriktioentsyymin (R) tunnistuskohta kohde-DNA:ssa kattaa 8 nukleotidia (5'-GTGGATCC-3'). Kohde-DNA katkeaa viivan osoittamasta kohdasta (5'-GATCCGT|GGATCCGTA-3') tuottaen viiden nukleotidin mittaisen yksijuosteisen pään. Mikä on katkaisukohtaan liitettävän sekvenssin nukleotidijärjestys 5' → 3'-suunnassa?",
                choices: ["GGATC", "CTAGG", "GATCC", "CCTAG"],
                correctIndex: 0,
              },
              {
                prompt: "Mikä on DNA:ssa olevien alueiden järjestys transkription mallijuosteessa 5’-päästä kohti 3’-päätä?",
                choices: ["koodaava alue, promoottori, tehostajajaksot", "promoottori, tehostajajaksot, koodaava alue", "tehostajajaksot, promoottori, koodaava alue", "tehostajajaksot, koodaava alue, promoottori"],
                correctIndex: 0,
              },
            ],
          },
          {
            id: "A3",
            title: "Munuaiset",
            points: 8,
            type: "multiGroup",
            scoring: { correct: 1, wrong: -0.25, blank: 0, minTask: 0 },
            intro: "Valitse kunkin kohdan parhaiten soveltuva vastausvaihtoehto.",
            questions: [
              { prompt: "Virtsan muodostus munuaisissa alkaa alkuvirtsan suodattumisella hiussuonikeräsiin tulevasta verestä. Sydän pumppaa levossa verenkiertoon noin 5 litraa verta minuutissa. Kuinka suuri osa tästä virtaa keskimäärin munuaisten kautta?", choices: ["1–3 %", "5–10 %", "10–15 %", "20–25 %", "30–35 %"], correctIndex: 3 },
              { prompt: "Alkuvirtsaa suodattuu jatkuvasti munuaisissa. Mikä osuus alkuvirtsasta keskimäärin eritetään virtsana ulos elimistöstä?", choices: ["n. 0,05 %", "n. 0,1 %", "n. 0,25 %", "n. 1 %", "n. 3 %"], correctIndex: 3 },
              { prompt: "Alkuvirtsan suodattuminen verestä tapahtuu tehokkaasti. Mihin tämä perustuu?", choices: ["hiussuonikeräsen korkeaan verenpaineeseen", "tuojavaltimon seinämässä oleviin aukkoihin", "hiussuonikeräsen aktiiviseen veden eritykseen", "hiussuonikeräsen korkeaan proteiinipitoisuuteen", "munuaistiehyen suureen veden läpäisevyyteen"], correctIndex: 0 },
              { prompt: "Munuaistiehyissä tapahtuu yhdisteiden takaisinimeytymistä ja eritystä. Mitä seuraavista aineista voidaan erittää virtsaan tiehyiden loppuosassa?", choices: ["elintarvikkeiden lisäaineita", "vapaita aminohappoja", "glukoosia", "albumiinia", "etanolia"], correctIndex: 0 },
              { prompt: "Munuaisten toimintaan vaikuttavat monet hormonit. Mikä lisämunuaiskuoren erittämä hormoni lisää kaliumin erittymistä virtsaan?", choices: ["aldosteroni", "erytropoietiini", "parathormoni", "kalsitoniini", "adrenaliini"], correctIndex: 0 },
              { prompt: "Virtsan määrään vaikuttaa nautitun nesteen määrä. Erittyvän veden määrää säätelee antidiureettinen hormoni. Mistä tätä hormonia eritetään?", choices: ["aivolisäkkeen takalohkosta", "aivolisäkkeen etulohkosta", "lisämunuaisen kuorikerroksesta", "lisämunuaisen ytimestä", "kilpirauhasesta"], correctIndex: 0 },
              { prompt: "Mikä munuaisten tuottama aine osallistuu verenpaineen säätelyyn?", choices: ["reniini", "adrenaliini", "noradrenaliini", "kortisoli", "somatotropiini"], correctIndex: 0 },
              { prompt: "Munuaiset osallistuvat myös elimistön happo-emästasapainon säätelyyn. Mitä seuraa, jos munuaiset eivät pysty poistamaan normaalisti vetyioneja?", choices: ["Hengitys kiihtyy.", "Veren pH-arvo nousee.", "Hiilidioksidin poisto hengityksen kautta vähenee.", "Virtsan pH-arvo laskee.", "Vetyionit reagoivat veden kanssa muodostaen vereen hiilihappoa."], correctIndex: 0 },
            ],
          },
          {
            id: "A4",
            title: "Kuuloaisti",
            points: 11,
            type: "essay",
            limit: 1500,
            subQuestions: [
              { id: "a", label: "a) Korvan osat 1–6", prompt: "Nimeä korvan osat 1–6. Kirjoita vastaukset muodossa: Osa 1 = ..., Osa 2 = ...", limit: 500 },
              { id: "b", label: "b) Äänen voimistuminen", prompt: "Mihin korvan rakenteisiin ja rakenneominaisuuksiin äänen voimistuminen perustuu korvassa?", limit: 300 },
              { id: "c", label: "c) 100 Hz:n ääni", prompt: "Missä korvan osassa aistitaan 100 Hz:n taajuiset äänet?", limit: 60 },
              { id: "d", label: "d) GJB2-mutaatio", prompt: "Millainen mutaatio geenissä on tapahtunut?", limit: 300 },
              { id: "e", label: "e) Periytymistapa", prompt: "Mikä on mutaation periytymistapa?", limit: 200 },
              { id: "f", label: "f) Proteiinin rakennetaso", prompt: "Missä konneksiiniproteiinin rakennetasoissa mutaatio ainakin aiheuttaa muutoksia?", limit: 200 },
            ],
            prompt: "Tehtävä sisältää korvan osien nimeämisen, äänen voimistumisen, 100 Hz:n taajuuden aistimisen sekä GJB2-geenin mutaation ja periytymisen tulkinnan. Kirjoita vastauksesi alakohdittain a–f.",
            modelAnswer: "a) Osa 1 simpukka, osa 2 kaarikäytävät, osa 3 vasara, osa 4 korvatorvi, osa 5 eteiskäytävä, osa 6 katekalvo. b) Ääniaallot voimistuvat, kun värähtely siirtyy kuuloluiden välityksellä tärykalvosta pinta-alaltaan sitä selvästi pienempään simpukan eteisikkunaan. c) 100 Hz:n äänet aistitaan sisäkorvan simpukan kärkipäässä. d) Kyseessä on yhden nukleotidin muutos, joka aiheuttaa aminohappomuutoksen. e) Periytymistapa on autosomaalinen resessiivinen. f) Muutoksia aiheutuu ainakin primääri- ja kvartaarirakenteessa.",
          },
          {
            id: "A5",
            title: "Maksan porttilaskimo",
            points: 4,
            type: "essay",
            limit: 400,
            prompt: "Miksi maksan porttilaskimo on erityisen tärkeä elimistön suoni?",
            modelAnswer: "Porttilaskimo tuo verta ruuansulatuskanavasta maksaan. Veren mukana maksaan tulee imeytyneitä ja pilkottuja ravintoaineita sekä myös haitallisia aineita jatkokäsittelyä varten.",
          },
          {
            id: "A6",
            title: "Ihmislajien evoluutio",
            points: 12,
            type: "essay",
            limit: 1800,
            subQuestions: [
              { id: "a", label: "a) Homo-suvun evoluutio", prompt: "Miten ja missä mainittujen ihmislajien eli Homo-suvun evoluutio on tapahtunut viimeisen 2 miljoonan vuoden aikana?", limit: 800 },
              { id: "b", label: "b) Riskihaplotyypin levinneisyys", prompt: "Mikä selittää riskihaplotyypin levinneisyyden erot nykyihmisen eri populaatioissa? Perustele Homo-suvun evoluutiohistorialla.", limit: 500 },
              { id: "c", label: "c) Geneettinen ero", prompt: "Mihin liittyy ihmisen ja suurten ihmisapinoiden merkittävin evoluutioon vaikuttanut geneettinen ero?", limit: 200 },
            ],
            prompt: "Vastaa alakohdittain: a) Miten ja missä mainittujen Homo-suvun ihmislajien evoluutio on tapahtunut viimeisen 2 miljoonan vuoden aikana? b) Mikä selittää riskihaplotyypin levinneisyyden erot nykyihmisen populaatioissa? c) Mihin liittyy ihmisen ja suurten ihmisapinoiden merkittävin evoluutioon vaikuttanut geneettinen ero?",
            modelAnswer: "a) Pystyihminen kehittyi Afrikassa noin 2 miljoonaa vuotta sitten. Pystyihmisestä kehittyi heidelberginihminen, josta kehittyi nykyihminen Afrikassa noin 200 000 vuotta sitten. Noin 1 miljoona vuotta sitten osa pystyihmisistä vaelsi Eurooppaan ja Aasiaan. Näistä pystyihmisistä kehittyi Euroopassa neandertalinihminen ja Aasiassa denisovanihminen. b) Neandertalin-, denisovan- ja nykyihmiset ovat risteytyneet Euroopassa ja Aasiassa, mutta eivät Afrikassa. Itäisen Aasian väestö on risteytynyt denisovanihmisen kanssa, jolloin riskihaplotyypin vaikutus on vähentynyt. c) Merkittävin ero liittyy kurkunpään rakenteeseen.",
          },
          {
            id: "A7",
            title: "Lihaksen toiminta",
            points: 15,
            type: "essay",
            limit: 2200,
            subQuestions: [
              { id: "a", label: "a) Välittäjäaine ja lihassolun aktivaatio", prompt: "Mitä välittäjäainetta vapautuu liikehermosolun päätelevyn synapsista? Miten hermoimpulssi aktivoi lihassoluja ennen lihaksen supistumista?", limit: 400 },
              { id: "b", label: "b) Energiavarasto", prompt: "Mistä lihakseen varastoituneesta polysakkaridista lihas saa energiaa toimintaansa?", limit: 100 },
              { id: "c", label: "c) Lyhytkestoinen kova rasitus", prompt: "Miksi lihas ei pysty hyödyntämään energiavarastojaan maksimaalisesti lyhytkestoisessa kovassa rasituksessa? Mitä yhdistettä lihakseen kertyy ja miten se jatkokäsitellään elimistössä?", limit: 700 },
              { id: "d", label: "d) Vastavaikuttajalihas", prompt: "Miksi luustolihakselle tarvitaan vastavaikuttajalihas?", limit: 400 },
              { id: "e", label: "e) Supistumiskäsky", prompt: "Mistä aivojen osasta ja minkä tyyppisen somaattisen hermon välityksellä tulee supistumiskäsky luustolihaksille?", limit: 400 },
              { id: "f", label: "f) Koukistusheijaste", prompt: "Miten käsivarren koukistusheijaste etenee kipuärsykkeen yhteydessä?", limit: 400 },
              { id: "g", label: "g) Ohutsuolen lihaskudos", prompt: "Minkä tyyppistä lihaskudosta on ohutsuolessa ja mikä on tämän lihaskudoksen tehtävä?", limit: 400 },
              { id: "h", label: "h) Munuaisen hormoni", prompt: "Mikä munuaisen erittämä hormoni parantaa pitkäkestoista lihassuoritusta ja millä mekanismilla tämä tapahtuu?", limit: 400 },
            ],
            prompt: "Vastaa alakohdittain a–h: välittäjäaine, lihassolun aktivaatio, energiavarasto, lyhytkestoinen rasitus, vastavaikuttajalihas, supistumiskäsky, koukistusheijaste, ohutsuolen lihaskudos sekä munuaisen erittämä hormoni pitkäkestoisessa suorituksessa.",
            modelAnswer: "a) Välittäjäaine on asetyylikoliini. Se aktivoi lihassolun solukalvon reseptorit, minkä seurauksena Na+-ionit ja myös Ca2+-ionit virtaavat solun sisään ja lihassoluun syntyy aktiopotentiaali. b) Lihas saa energiaa glykogeenista. c) Lyhytkestoisessa kovassa rasituksessa solut eivät ehdi saada tarpeeksi happea, joten soluhengitys tapahtuu anaerobisesti. Lihaksiin kertyy maitohappoa eli laktaattia, joka kulkeutuu veren mukana maksaan ja muutetaan glukoosiksi. d) Vastavaikuttajalihas tarvitaan, koska luustolihas pystyy aktiivisesti supistumaan mutta ei venymään. e) Supistumiskäsky tulee motoriselta eli liikeaivokuorelta motorista hermoa pitkin. f) Viesti kulkee lihaksesta tuntohermoa pitkin selkäytimeen ja välittyy siellä välihermosolujen kautta liikehermoon. g) Ohutsuolessa on sileää lihaskudosta, joka siirtää ruokasulaa eteenpäin ja sekoittaa sitä. h) Munuaisten erittämä erytropoietiini lisää punasolujen tuotantoa, jolloin veren hapenkuljetus tehostuu.",
          },
          {
            id: "A8",
            title: "Virukset ja geenitekniikka",
            points: 12,
            type: "essay",
            limit: 1800,
            subQuestions: [
              { id: "a", label: "a) Influenssaviruksen rakenteet", prompt: "Nimeä influenssaviruksen neljä rakennetta viruksen pinnalta sisäänpäin. Numeroi järjestys 1–4.", limit: 300 },
              { id: "b", label: "b) Virusvektorilla tehtävä geenihoito", prompt: "Mitä vaiheita potilaasta eristettyjen solujen muokkaamiseen virusvektoreilla liittyy?", limit: 500 },
              { id: "c", label: "c) Geeninsiirto eläinsoluihin", prompt: "Nimeä kolme menetelmää, joilla geeni voidaan siirtää eläinsoluihin. Mihin niiden toimintamekanismi perustuu?", limit: 800 },
            ],
            prompt: "Vastaa alakohdittain: a) Nimeä influenssaviruksen neljä rakennetta viruksen pinnalta sisäänpäin. b) Mitä vaiheita virusvektorilla toteutettavaan geenihoitoon liittyy? c) Nimeä kolme menetelmää, joilla geeni voidaan siirtää eläinsoluihin, ja kerro niiden toimintamekanismi.",
            modelAnswer: "a) 1. glykoproteiini tai pintaproteiini, 2. lipidivaippa, 3. nukleokapsidi tai kuori, 4. genomi, geenit tai perimä. b) Hoitogeeni liitetään osaksi virusvektorin genomia. Potilaasta otettuja soluja kasvatetaan soluviljelmissä. Solut infektoidaan virusvektorilla, jolloin hoitogeeni siirtyy osaksi solujen genomia. Solut siirretään takaisin potilaaseen, jolloin geeni alkaa tuottaa toiminnallista proteiinia. c) Kolme mahdollisista menetelmistä: elektroporaatio, jossa sähköpulssi tekee solukalvoon ja tumakoteloon reikiä; liposomi, joka sulautuu solukalvoon ja vapauttaa geenin soluun; virusvektori, joka kuljettaa siirtogeenin soluun; mikroinjektio suoraan eläimen munasolun tumaan.",
          },
        ],
      },
      {
        id: "chem",
        letter: "B",
        name: "Kemia",
        points: 80,
        tasks: [
          {
            id: "B1",
            title: "Monivalintatehtäviä kemian eri osa-alueilta",
            points: 10,
            type: "multiGroup",
            scoring: { correct: 2, wrong: -0.5, blank: 0, minTask: 0 },
            intro: "Valitse kunkin kohdan parhaiten soveltuva vastausvaihtoehto. Koejärjestelmän laskin ja kaavaliite ovat käytössä.",
            questions: [
              {
                prompt: "Diabetesta sairastavilla henkilöillä muodostuu ketoaineita, kun elimistö tuottaa energiaa hajottamalla rasvoja. Tässä prosessissa vereen muodostuu oksoniumioneja, jotka laskevat veren pH-arvoa normaalista arvosta (noin 7,35–7,45). Mikä seuraavista ioneista on tärkein veren oksoniumionien neutraloinnissa?",
                choices: ["HCO₃⁻", "CO₃²⁻", "PO₄³⁻", "H₂PO₄⁻", "Cl⁻", "SO₄²⁻", "HSO₄⁻", "Na⁺", "K⁺", "Ca²⁺", "Mg²⁺"],
                correctIndex: 0,
              },
              {
                prompt: "Oheisen kuvan sähkökemiallinen systeemi tuottaa sähkövirtaa kahden tunnin ajan. Tänä aikana sinkkielektrodin massa muuttuu 0,25 g. Kuinka paljon hopeaelektrodin massa tällöin muuttuu?",
                choices: ["0,82 g", "4,0 g", "0,41 g", "0,21 g", "0,30 g"],
                correctIndex: 0,
              },
              {
                prompt: "Kalsiumkarbonaatin hajoamisreaktion CaCO₃(s) → CaO(s) + CO₂(g) reaktioentalpia määritettiin seuraavien reaktioentalpioiden avulla: 2Ca(s) + 2C(s) + 3O₂(g) → 2CaCO₃(s), ΔH = –2 414 kJ/mol; C(s) + O₂(g) → CO₂(g), ΔH = –393,5 kJ/mol; 2Ca(s) + O₂(g) → 2CaO(s), ΔH = –1 270 kJ/mol. Laske kalsiumkarbonaatin hajoamisreaktion reaktioentalpia.",
                choices: ["+179 kJ/mol", "–2236 kJ/mol", "+357 kJ/mol", "+1449 kJ/mol", "–357 kJ/mol"],
                correctIndex: 0,
              },
              {
                prompt: "Vety- (0,440 mol) ja jodikaasua (0,220 mol) suljettiin astiaan, jonka tilavuus oli 100,0 ml. Astiassa tapahtui reaktio H₂(g) + I₂(g) ⇌ 2HI(g). Reaktioseos kuumennettiin 700,0 K:n lämpötilaan. Muodostuneen vetyjodidin pitoisuudeksi dynaamisessa tasapainotilassa määritettiin 2,16 mol/l. Laske reaktion tasapainovakio.",
                choices: ["1,25", "52,1", "0,482", "1,93", "208"],
                correctIndex: 0,
              },
              {
                prompt: "Kupari(II)kloridi muodostaa asetoniliuoksessa värillisiä kompleksiyhdisteitä, joissa voi olla sitoutuneena vettä, kloridi-ioneja tai molempia. Kompleksiyhdisteet ovat keskenään tasapainossa. Liuosten värit ovat: [CuCl₄]²⁻ oranssi, [CuCl₃(H₂O)]⁻ keltainen, CuCl₂(H₂O)₂ tummankeltainen, [CuCl(H₂O)₅]⁺ vihreä ja [Cu(H₂O)₆]²⁺ sininen. Mikä seuraavista havainnoista on mahdollinen?",
                choices: ["Hopeanitraatin lisäys muuttaa liuoksen värin keltaisesta vihreäksi.", "Veden lisäys muuttaa liuoksen värin tummankeltaisesta oranssiksi.", "Natriumkloridin lisäys muuttaa liuoksen värin oranssista siniseksi.", "Hopeakloridin lisäys muuttaa liuoksen värin tummankeltaisesta siniseksi.", "Kuparisulfaatin lisäys muuttaa liuoksen värin sinisestä keltaiseksi."],
                correctIndex: 0,
              },
            ],
          },
          {
            id: "B2",
            title: "Hemoglobiinin moolimassa",
            points: 5,
            type: "essay",
            limit: 1200,
            prompt: "Tehtävän B2 yhteenlaskettu enimmäispistemäärä on 5 pistettä ja vähimmäispistemäärä 0 pistettä. Koejärjestelmän laskin ja kaavaliite ovat käytössä.\n\nHemoglobiini koostuu neljästä alayksiköstä, joista kukin sisältää hemiryhmän. Hemiryhmä sisältää tetrapyrrolirenkaan, jonka keskelle on liittynyt rauta hapetusasteella 2. Hemoglobiini eristettiin 20 vapaaehtoisen verinäytteistä ja puhdistettiin kiteyttämällä. Hemoglobiinin rautapitoisuus määritettiin KMnO₄-titrauksella. Rautapitoisuudeksi saatiin 0,340 massaprosenttia. Laske tämän perusteella hemoglobiinin moolimassa.",
            modelAnswer: "Hemoglobiinissa on neljä rauta-atomia. m-%(Fe) = 4 · M(Fe) / M(hemoglobiini), joten M(hemoglobiini) = 4 · M(Fe) / m-%(Fe) = 4 · 55,85 g/mol / 0,00340 = 65 706 g/mol ≈ 65 700 g/mol.",
          },
          {
            id: "B3",
            title: "Närästyslääkkeen neutralointikyky",
            points: 9,
            type: "essay",
            limit: 1200,
            prompt: "Tehtävän B3 yhteenlaskettu enimmäispistemäärä on 9 pistettä ja vähimmäispistemäärä 0 pistettä. Koejärjestelmän laskin ja kaavaliite ovat käytössä.\n\nNärästyslääke sisältää antasideja, jotka neutraloivat mahahappoa eli maharauhasten katesolujen erittämää suolahappoa. Erään närästyslääkkeen imeskelytabletti sisältää 680 mg kalsiumkarbonaattia ja 80 mg magnesiumkarbonaattia. M(CaCO₃) = 100,09 g/mol ja M(MgCO₃) = 84,32 g/mol.\n\nKirjoita neutraloitumisreaktioiden tasapainotetut reaktioyhtälöt olomuotomerkintöineen. Kuinka monta milligrammaa suolahappoa voidaan neutraloida yhdellä tabletilla?",
            modelAnswer: "CaCO₃(aq) + 2HCl(aq) → CaCl₂(aq) + H₂O(l) + CO₂(g). MgCO₃(aq) + 2HCl(aq) → MgCl₂(aq) + H₂O(l) + CO₂(g). n(CaCO₃) = 0,680 g / 100,09 g/mol = 0,00679389 mol, joten n(HCl) = 0,01358778 mol. n(MgCO₃) = 0,080 g / 84,32 g/mol = 0,00094877 mol, joten n(HCl) = 0,00189753 mol. n(HCl) yhteensä = 0,0154853 mol. m(HCl) = 0,0154853 mol · 36,458 g/mol = 0,56456 g ≈ 560 mg.",
          },
          {
            id: "B4",
            title: "Entakaponin valmistus",
            points: 14,
            type: "essay",
            limit: 2200,
            subQuestions: [
              { id: "a", label: "a) Prosentuaalinen saanto", prompt: "Yhdisteen 3 valmistamiseen käytettiin 10,0 grammaa yhdistettä 1 ja 10,0 grammaa yhdistettä 2. Reaktiosta saatiin eristettyä 9,01 grammaa tuotetta 3. Laske reaktion prosentuaalinen saanto. (5 p.)", limit: 900 },
              { id: "b", label: "b) Funktionaalinen ryhmä R", prompt: "Mikä funktionaalinen ryhmä R on yhdisteessä 5? (3 p.)\n\nValitse parhaiten soveltuva vastausvaihtoehto ja kirjoita se vastauskenttään.\n\nVaihtoehdot:\n- aldehydiryhmä\n- ketoryhmä\n- primäärinen hydroksiryhmä (hydroksyyliryhmä)\n- sekundäärinen hydroksiryhmä (hydroksyyliryhmä)\n- esteriryhmä\n- karboksyyliryhmä\n- aminoryhmä\n- amidiryhmä", limit: 300 },
              { id: "c", label: "c) Vesiliuoksen pH ja puskuriluonne", prompt: "Tutkimuksessa valmistetaan vesiliuos, jossa on yhtä suuret ainemäärät yhdisteitä 2 ja 4. Yhdisteen 2 pKb-arvo on 3,00. (t = 25 °C)\n\nMikä seuraavista väittämistä on totta? (3 p.)\n\nValitse parhaiten soveltuva vastausvaihtoehto ja kirjoita se vastauskenttään.\n\nVaihtoehdot:\n- Liuoksen pH-arvo on 11, ja liuos toimii puskuriliuoksena.\n- Liuoksen pH-arvo on 7, ja liuos toimii puskuriliuoksena.\n- Liuoksen pH-arvo on 3, ja liuos toimii puskuriliuoksena.\n- Liuoksen pH-arvo on 11, mutta liuos ei toimi puskuriliuoksena.\n- Liuoksen pH-arvo on 7, mutta liuos ei toimi puskuriliuoksena.\n- Liuoksen pH-arvo on 3, mutta liuos ei toimi puskuriliuoksena.", limit: 500 },
              { id: "d", label: "d) Yhdisteen 4 massa", prompt: "Yhdiste 4 liuotetaan veteen mittapullossa niin, että liuoksen lopputilavuus on 0,050 litraa. Kuinka monta grammaa yhdistettä 4 tarvitaan, jotta muodostuneen liuoksen oksoniumionikonsentraatio on 2,5 · 10⁻⁶ mol/l? Yhdisteen 2 pKb-arvo on 3,00. (t = 25 °C) (3 p.)\n\nValitse parhaiten soveltuva vastausvaihtoehto ja kirjoita se vastauskenttään.\n\nVaihtoehdot:\n- 3,4 g\n- 1,4 g\n- 0,91 g\n- 2,3 g\n- 4,4 g\n- 1,8 g", limit: 500 },
            ],
            prompt: "Tehtävän B4 yhteenlaskettu enimmäispistemäärä on 14 pistettä ja vähimmäispistemäärä 0 pistettä. Koejärjestelmän laskin ja kaavaliite ovat käytössä.\n\nEntakaponi (6) on Parkinsonin taudin hoidossa käytetty lääkeaine. Oheisessa kaaviossa on esitetty synteesireitti entakaponin valmistamiseksi. Vaiheessa I valmistetaan ensin yhdiste 3, joka reagoi vaiheessa II yhdisteen 5 kanssa entakaponiksi (6). Vaiheen I reaktioyhtälö ei ole tasapainotettu.\n\nYhdisteiden moolimassoja:\nM(yhdiste 1) = 103,51 g/mol\nM(yhdiste 2) = 73,14 g/mol\nM(yhdiste 3) = 140,19 g/mol\nM(yhdiste 4) = 109,60 g/mol",
            modelAnswer: "a) n(yhdiste 1) = 10,0 g / 103,51 g/mol = 0,096609 mol ja n(yhdiste 2) = 10,0 g / 73,14 g/mol = 0,136724 mol. Vaiheessa I kuluu kaksinkertainen ainemäärä yhdistettä 2 yhdisteeseen 1 nähden, joten yhdiste 2 on rajoittava tekijä. n(yhdiste 3) = 1/2 · n(yhdiste 2) = 0,068362 mol. Teoreettinen saanto on 0,068362 mol · 140,19 g/mol = 9,58367 g. Saanto-% = 9,01 g / 9,58367 g = 0,94014 ≈ 94,0 %. b) Funktionaalinen ryhmä on aldehydiryhmä. c) Liuoksen pH-arvo on 11, ja liuos toimii puskuriliuoksena. d) Tarvittava massa on 3,4 g.",
          },
          {
            id: "B5",
            title: "Reaktiokinetiikka",
            points: 12,
            type: "essay",
            limit: 1800,
            subQuestions: [
              { id: "i", label: "i) Lähtöaineen A konsentraatiot", prompt: "Mikä oli lähtöaineen A konsentraatio kullakin mittausajanhetkellä?", limit: 900 },
              { id: "ii", label: "ii) Keskimääräinen reaktionopeus", prompt: "Mikä oli reaktion keskimääräinen nopeus aikavälillä 0,00–6,00 minuuttia? Ilmoita tulos yksikössä mol/(dm³ · s).", limit: 500 },
              { id: "iii", label: "iii) Hetkellinen reaktionopeus", prompt: "Mitä hetkelliselle reaktionopeudelle tapahtuu reaktion edetessä? Selitä havainto.", limit: 400 },
            ],
            prompt: "Tehtävän B5 yhteenlaskettu enimmäispistemäärä on 12 pistettä ja vähimmäispistemäärä 0 pistettä. Koejärjestelmän laskin ja kaavaliite ovat käytössä.\n\nYhdiste A reagoi vesiliuoksessa oheisen reaktioyhtälön mukaisesti tuotteeksi B ja typeksi. A:n vesiliuos, jonka konsentraatio oli 0,0650 mol/dm³, lämmitettiin reaktorissa 50 °C:een. Reaktiota seurattiin mittaamalla muodostuneen typpikaasun tilavuus ajan funktiona.\n\nMittausarvot:\naika / min | V(N₂(g)) / ml\n0,00 | 0,00\n6,00 | 17,7\n12,0 | 29,7\n24,0 | 42,6\n\"ääretön\" | 53,4\n\nKaasun paine ja lämpötila pysyivät reaktorissa samana koko mittauksen ajan. \"Äärettömän\" ajan kuluttua reaktorissa ei ollut jäljellä yhdistettä A.",
            modelAnswer: "i) Koska reaktio on lopussa äärettömän ajan kuluttua, muodostuneen N₂:n tilavuuden suhteesta 53,4 ml:aan saadaan etenemä. [A] = (1 − re) · 0,0650 mol/dm³. Ajanhetkillä 0,00 min, 6,00 min, 12,0 min, 24,0 min ja ääretön saadaan [A] = 0,0650; 0,0435; 0,0288; 0,0131; 0 mol/dm³. ii) v = −Δc/Δt = −(0,043455 − 0,0650) mol/dm³ / ((6,00 − 0) · 60 s) = 5,98 · 10^−5 mol/(dm³ · s). iii) Nopeus pienenee, koska lähtöaineen A määrä vähenee. Tällöin lähtöainemolekyylien törmäysten määrä aikayksikössä vähenee ja reaktionopeus pienenee.",
          },
          {
            id: "B6",
            title: "Oktapeptidin hydrolyysi",
            points: 6,
            type: "multiGroup",
            scoring: { correct: 1, wrong: -0.25, blank: 0, minTask: 0 },
            intro: "Valitse jokaisesta kohdasta parhaiten soveltuva aminohappo. Koejärjestelmän laskin ei ole tarpeen, mutta kaavaliite on käytössä.\n\nOktapeptidin kaikkien peptidisidosten hydrolyysi johtaa liuokseen, jossa on seuraavia aminohappoja: Ala, Asp, His, Leu, Lys, Phe, Tyr ja Ile. Päätyaminohappojen analyysi osoittaa, että vapaassa aminoryhmäpäässä on Ile ja vapaassa karboksyylihappopäässä His. Osittainen entsymaattinen hydrolyysi kymotrypsiinillä tuottaa kaksi tetrapeptidiä ja muita tuotteita. Kun toinen tetrapeptideistä hydrolysoidaan, liuoksessa havaitaan kolme eri dipeptidiä. Yksi dipeptideistä sisältää Ala- ja His-aminohapot, toinen Asp- ja Tyr-aminohapot, ja kolmas Asp- ja Ala-aminohapot. Osittainen hydrolyysi trypsiinillä pilkkoo oktapeptidin Lys:n jälkeisestä peptidisidoksesta tripeptidiksi ja pentapeptidiksi. Tripeptidin aminohapot ovat Leu, Lys ja Ile.\n\nMikä on oktapeptidin rakenne? Muodosta rakenne: Ile – #1# – #2# – #3# – #4# – #5# – #6# – His.",
            questions: [
              { prompt: "#1#", choices: ["Ala", "Asp", "His", "Leu", "Lys", "Phe", "Tyr", "Ile"], correctIndex: 3 },
              { prompt: "#2#", choices: ["Ala", "Asp", "His", "Leu", "Lys", "Phe", "Tyr", "Ile"], correctIndex: 4 },
              { prompt: "#3#", choices: ["Ala", "Asp", "His", "Leu", "Lys", "Phe", "Tyr", "Ile"], correctIndex: 5 },
              { prompt: "#4#", choices: ["Ala", "Asp", "His", "Leu", "Lys", "Phe", "Tyr", "Ile"], correctIndex: 6 },
              { prompt: "#5#", choices: ["Ala", "Asp", "His", "Leu", "Lys", "Phe", "Tyr", "Ile"], correctIndex: 1 },
              { prompt: "#6#", choices: ["Ala", "Asp", "His", "Leu", "Lys", "Phe", "Tyr", "Ile"], correctIndex: 0 },
            ],
          },
          {
            id: "B7",
            title: "Barbituurihapon lähtöaineet",
            points: 12,
            type: "essay",
            limit: 2000,
            prompt: "Tehtävän B7 yhteenlaskettu enimmäispistemäärä on 12 pistettä ja vähimmäispistemäärä 0 pistettä. Koejärjestelmän laskin, kaavaliite ja B7-aineisto ovat käytössä.\n\nAdolf von Baeyer syntetisoi vuonna 1864 barbituurihapon (C) kahdesta asyklisestä eli ei-rengasrakenteisesta lähtöaineesta A ja B, joiden ¹H-NMR-spektrit on esitetty synteesireaktion alapuolella. Barbituurihapon johdoksia on käytetty aiemmin rauhoittavina lääkeaineina ja unilääkkeinä.\n\nB7-aineistossa on esimerkkejä tiivistetyistä rakennekaavoista sekä ¹H-NMR-spektrien tavallisia kemiallisia siirtymiä.\n\nEsitä lähtöaineiden A ja B rakennekaavat tiivistetyssä muodossa niin, että atomien sitoutumisjärjestys on pääteltävissä rakenteesta. Kumpi esitetyistä ¹H-NMR-spektreistä on mitattu lähtöaineesta A ja kumpi lähtöaineesta B? Mistä vety-ytimistä spektrien piikit johtuvat?",
            modelAnswer: "Yhdisteet ovat urea ja malonihappo. Urea voidaan merkitä H₂NCONH₂, CO(NH₂)₂ tai H₂N-CO-NH₂. Malonihappo voidaan merkitä HOOCCH₂COOH, HO₂CCH₂CO₂H, CH₂(COOH)₂, CH₂(CO₂H)₂ tai HO-CO-CH₂-CO-OH. ¹H-NMR-spektri 1 vastaa ureaa: NH₂-piikki on 5,5 ppm ja rakenteessa ei ole muita vetyatomeja. ¹H-NMR-spektri 2 vastaa malonihappoa: CH₂-piikki on 3,4 ppm ja leveä karboksyylihapporyhmän OH-piikki on 11 ppm.",
          },
          {
            id: "B8",
            title: "Nukleiinihappojen keto-enoli- ja amino-iminotautomeria",
            points: 12,
            type: "multiGroup",
            scoring: { correct: 3, wrong: -0.5, blank: 0, minTask: 0 },
            intro: "Tehtävän B8 yhteenlaskettu enimmäispistemäärä on 12 pistettä ja vähimmäispistemäärä 0 pistettä. Koejärjestelmän laskin, kaavaliite ja B8-aineisto ovat käytössä.\n\nTutustu tehtävässä annettuun B8-aineistoon ja valitse alakohdissa a)–d) parhaiten soveltuva vastausvaihtoehto. Aineisto käsittelee DNA:n säännöllistä rakennetta, emäsparien geometriaa sekä keto-enoli- ja amino-iminotautomeriaa.\n\nKuvassa 2 on esitetty DNA:n teoreettisia emäspareja. Vertaa kuvan 2 emäspareja B8-aineiston kuvan 1A mukaiseen säännölliseen DNA:n rakenteeseen ja vastaa kysymyksiin a–c. Guaniinin ja tymiinin tavalliset tautomeerit eivät muodosta keskenään stabiilia DNA:n emäsparia. Kuvassa 3 on esitetty joitakin mahdollisia guaniinin ja tymiinin tautomeereja kysymystä d varten.\n\nYksittäisten kohtien pisteytys: oikea valinta = 3 p, väärä valinta = –0,5 p ja ei valintaa = 0 p.",
            questions: [
              { prompt: "a) Valitse emäspareista se, jossa esiintyy harvinainen iminotautomeeri ja joka sopii liitteen 2 kuvassa 1A esitettyyn DNA:n säännölliseen rakenteeseen. Iminoryhmä on tässä yhteydessä käsiteltävissä tautomeereissa renkaan ulkopuolella.", choices: ["I", "II", "III", "IV"], correctIndex: 1 },
              { prompt: "b) Mikä emäspareista on todennäköisin?", choices: ["I", "II", "III", "IV"], correctIndex: 3 },
              { prompt: "c) Mikä emäspareista on epätodennäköisin?", choices: ["I", "II", "III", "IV"], correctIndex: 0 },
              { prompt: "d) Valitse kuvasta 3 se yhdistelmä, joka muodostaa voimakkaimmin toisiinsa sitoutuneen emäsparin kuvan 1A mukaisessa säännöllisessä DNA-rakenteessa. Emästen välinen etäisyys, niiden sijainti toisiinsa nähden, sekä DNA-ketjun rakenne säilyvät kuvan 1A kaltaisena.", choices: ["I ja IV", "I ja II", "III ja II", "III ja IV"], correctIndex: 0 },
            ],
          },
        ],
      },
      {
        id: "phys",
        letter: "C",
        name: "Fysiikka",
        points: 80,
        tasks: [
          {
            id: "C1",
            title: "Monivalintoja fysiikan eri osa-alueilta, osa I",
            points: 19,
            type: "essay",
            limit: 3000,
            prompt: "C1 on vuoden 2023 kokeessa 19-kohtainen fysiikan monivalintatehtävä. Nykyisestä sovellusversiosta poistettiin aiemmat kaksi väärää harjoituskysymystä, koska ne eivät olleet alkuperäisestä PDF:stä. Täytä tähän C1-vastauksesi kohtiin 1–19 muodossa 1: ..., 2: ..., 3: ... .",
            modelAnswer: "C1:n tarkat monivalintakysymykset pitää vielä transkriboida PDF:n sivuilta 33–40. Aiemmat sovelluksessa olleet kaksi kysymystä eivät vastanneet alkuperäistä koetta, joten ne poistettiin.",
          },
          {
            id: "C2",
            title: "Monivalintoja fysiikan eri osa-alueilta, osa II",
            points: 20,
            type: "essay",
            limit: 3000,
            prompt: "C2 on vuoden 2023 kokeessa 20 pisteen fysiikan monivalintaosio. Mukana on röntgenputken spektrikuva, jota tarvitaan osassa tehtävää. Kirjoita harjoitusvastauksesi kohtiin 1–18 tähän muodossa 1: ..., 2: ..., jne. Tarkat monivalintavaihtoehdot täydennetään seuraavassa vaiheessa PDF:n sivuilta 41–45.",
            modelAnswer: "Hyvän vastauksen piirteiden mukaan C2:n vastaukset ovat muun muassa: 1) 65 cm, 2) ääni, jonka taajuus on puolet lähteen taajuudesta, ... 18a) 11 kV ja 18b) Cu. Koko C2 pitää vielä muuttaa varsinaisiksi monivalintakentiksi.",
          },
          {
            id: "C3",
            title: "Monivalintoja fysiikan eri osa-alueilta, osa III",
            points: 4,
            type: "multiGroup",
            scoring: { correct: 2, wrong: -0.5, blank: 0, minTask: 0 },
            intro: "Valitse kunkin kohdan parhaiten soveltuva vastausvaihtoehto. Koejärjestelmän laskin ja kaavaliite ovat käytössä.",
            questions: [
              {
                prompt: "Junan (m = 60 100 kg) alkunopeus on 30,0 m/s. Juna tekee hätäjarrutuksen lukitsemalla pyöränsä. Kiskon ja pyörän välinen liukukitkakerroin on 0,150. Kuinka pitkän matkan juna liukuu?",
                choices: ["305 m", "615 m", "265 m", "185 m", "845 m"],
                correctIndex: 0,
              },
              {
                prompt: "Mikä on kuvan kytkennän kokonaisresistanssi?",
                choices: ["3,9 kΩ", "1,4 kΩ", "2,5 kΩ", "3,2 kΩ", "15,5 kΩ"],
                correctIndex: 0,
              },
            ],
          },
          {
            id: "C4",
            title: "Sydämen ultraäänitutkimus",
            points: 8,
            type: "essay",
            limit: 1400,
            prompt: "Sydämen ultraäänitutkimuksessa huojuntataajuus riippuu sydämen seinämän liikkeen nopeudesta. Paikallaan oleva ultraäänianturi lähettää ääntä, jonka taajuus on 1,7 MHz. Anturin lähettämä ääni sekoittuu sydämen seinämästä heijastuvaan ääneen, mistä aiheutuu 85 Hz:n huojunta. Äänen nopeus anturin ja sydämen välisessä kudoksessa on 1 500 m/s. Mikä on suoraan anturia kohti liikkuvan sydämen seinämän nopeus?",
            modelAnswer: "Sydämen seinämä vastaanottaa anturin lähettämän äänen taajuudella f1 = ((vääni + vseinämä) / vääni) · f0. Anturi vastaanottaa heijastuneen äänen taajuudella f2 = ((vääni + vseinämä) / (vääni − vseinämä)) · f0. Huojuntataajuudesta saadaan vseinämä = vääni fhuojunta / (2f0 + fhuojunta). Sijoittamalla vääni = 1500 m/s, fhuojunta = 85 Hz ja f0 = 1,7 · 10^6 Hz saadaan vseinämä ≈ 0,037 m/s.",
          },
          {
            id: "C5",
            title: "Magneettikuvaus",
            points: 10,
            type: "essay",
            limit: 1400,
            prompt: "Vastaa magneettikuvausta koskevaan tehtävään. Lisää tähän PDF:n tarkka tehtävänanto, jos haluat täysin alkuperäisen sanamuodon.",
            modelAnswer: "a) Alussa magneettivuo on Φ = ABcos0° = (0,030 m)^2 · 3,0 T = 0,0027 Wb. Ajanhetkellä t = 0,20 s magneettivuo on Φ = ABcos90° = 0 Wb. Indusoitunut jännite on ek = −ΔΦ/Δt = 0,0135 V ja virta I = U/R = 0,0135 V / 1,1 Ω = 0,012 A. b) Silmukka jaetaan johtimiksi I1–I5. Voimat F1, F3 ja F5 ovat yhdensuuntaisia magneettikentän kanssa, joten niiden suuruus on 0. Silmukkaan vaikuttavat vain F2 ja F4, jotka aiheuttavat momentit samaan suuntaan. Kokonaismomentti on Mtot = BIl^2 = 3,0 T · 2,0 A · (0,030 m)^2 = 0,0054 Nm.",
          },
          {
            id: "C6",
            title: "Tasavirtapiiri",
            points: 9,
            type: "essay",
            limit: 1000,
            prompt: "Selitä, miten ratkaisisit tasavirtapiirin kokonaisresistanssin, virran ja jännitehäviöt, kun piirissä on sarja- ja rinnankytkentöjä.",
            modelAnswer: "Lampun teho lasketaan kaavalla PL = ULIL. Kirchhoffin lakien perusteella lampun ja vastuksen R2 jännitehäviöt ovat yhtä suuret: UL = U2, joten RLIL = R2I2. Virroille pätee I = IL + I2. Kun RL = 8R2, saadaan I2 = 8IL ja siten IL = I/9. Säätövastuksen virta on I = Usäätö / Rsäätö. Kuvaajasta saadaan UL = 7 V ja Usäätö = 3 V, ja Rsäätö = 7,0 kΩ. Lampun teho on PL = ULUsäätö / (9Rsäätö) = 7 V · 3 V / (9 · 7,0 kΩ) = 1/3000 W ≈ 0,33 mW.",
          },
          {
            id: "C7",
            title: "Veden haihtuminen",
            points: 10,
            type: "essay",
            limit: 1400,
            subQuestions: [
              { id: "a", label: "a) Haihtumiseen tarvittava energia", prompt: "Laske, kuinka paljon energiaa tarvitaan astiassa olevan veden haihduttamiseen.", limit: 500 },
              { id: "b", label: "b) Vesihöyryn määrä ennen haihtumista", prompt: "Laske huoneilmassa olevan vesihöyryn määrä ennen haihtumista.", limit: 400 },
              { id: "c", label: "c) Suhteellinen ilmankosteus", prompt: "Laske suhteellinen ilmankosteus kaiken veden haihduttua.", limit: 700 },
            ],
            prompt: "Vastaa veden haihtumista koskevaan tehtävään. Lisää tähän PDF:n tarkka tehtävänanto, jos haluat täysin alkuperäisen sanamuodon.",
            modelAnswer: "a) Veden massa on mvesi = Vastia · ρvesi = 3,50 l · 997 g/l = 3489,5 g = 3,4895 kg. Haihtumiseen tarvittava energia on Qhaihtuminen = r(60 °C) · mvesi = 2360 kJ/kg · 3,4895 kg = 8235,22 kJ ≈ 8240 kJ. b) Suurin absoluuttinen kosteus 60 °C:ssa on A(60 °C) = 130,0 g/m3. Huoneilman absoluuttinen kosteus on 0,0500 · 130,0 g/m3 = 6,50 g/m3, joten vesihöyryä on 6,50 g/m3 · 100,0 m3 = 650 g. c) Lämpötilamuutos on ΔT = 3070 kJ / 122,5 kJ °C−1 = 25,061 °C, joten loppulämpötila on noin 35 °C. Tällöin suurin mahdollinen vesihöyryn määrä on 100,0 m3 · 40,0 g/m3 = 4000 g. Suhteellinen kosteus on 1960 g / 4000 g = 0,490 ≈ 49 %.",
          },
        ],
      },
    ],
 },
 ];
 
const TASK_FIGURES = {
  A4: [
    { src: "/exam-figures-v4/a4-ear.png", caption: "Korvan rakenteet 1–6", size: "tall" },
    { src: "/exam-figures-v4/a4-mutation-sequence.png", caption: "GJB2-geenin mutaatioon liittyvä teksti ja DNA-sekvenssit", size: "tall" },
    { src: "/exam-figures-v4/a4-pedigree.png", caption: "GJB2-geenin mutaatiosta johtuvan kuulovamman periytyminen", size: "tall" },
  ],
  B1: [
    { src: "/exam-figures-v4/b1-electrochemical-cell.png", caption: "Sähkökemiallinen systeemi sinkki- ja hopeaelektrodeilla", size: "tall" },
    { src: "/exam-figures-v4/b1-enthalpy-equations.png", caption: "Kalsiumkarbonaatin hajoamisreaktion entalpiaan liittyvät reaktioentalpiat", size: "tall" },
  ],
  B4: [
    { src: "/exam-figures-v4/b4-synthesis.png", caption: "Entakaponin synteesireitti", size: "tall" },
  ],
  B5: [
    { src: "/exam-figures-v4/b5-reaction-table.png", caption: "Reaktiokinetiikan reaktioyhtälö ja mittaustaulukko", size: "tall" },
  ],
  B7: [
    { src: "/exam-figures-v4/b7-reaction-spectra.png", caption: "Barbituurihapon synteesi ja lähtöaineiden ¹H-NMR-spektrit", size: "tall" },
    { src: "/exam-figures-v4/b7-nmr-spectra.png", caption: "Lähtöaineiden ¹H-NMR-spektrit 1 ja 2 suurennettuna", size: "tall", optional: true },
  ],
  B8: [
    { src: "/exam-figures-v4/b8-figure2.png", caption: "Kuva 2: DNA:n teoreettisia emäspareja", size: "tall" },
    { src: "/exam-figures-v4/b8-figure3.png", caption: "Kuva 3: guaniinin ja tymiinin tautomeereja", size: "tall" },
  ],
  C2: [
    { src: "/exam-figures-v4/c2-xray-spectrum.png", caption: "Röntgenputken lähettämän säteilyn spektri", size: "tall" },
  ],
  C3: [
    { src: "/exam-figures-v4/c3-circuit.png", caption: "Kytkentä kokonaisresistanssin määrittämiseen", size: "tall" },
  ],
  C5: [
    { src: "/exam-figures-v4/c5-mri-loop.png", caption: "Magneettikuvauksen johdinsilmukka magneettikentässä", size: "tall" },
  ],
  C6: [
    { src: "/exam-figures-v4/c6-circuit-graph.png", caption: "Tasavirtapiiri ja potentiaalikuvaaja", size: "tall" },
  ],
  C7: [
    { src: "/exam-figures-v4/c7-humidity-table.png", caption: "Taulukko: ilman suurin mahdollinen absoluuttinen kosteus", size: "tall" },
  ],
};

function FigureImage({ figure }) {
  const [failedSrc, setFailedSrc] = useState(null);
  const versionedSrc = `${figure.src}?v=5`;

  if (failedSrc) {
    return (
      <div className="figure-error">
        Kuvaa ei löytynyt. Tarkista, että tiedosto on purettu oikeaan kansioon projektin public/exam-figures-v4 -hakemistoon.
        <code>{failedSrc}</code>
      </div>
    );
  }

  return (
    <a href={figure.src} target="_blank" rel="noreferrer" title="Avaa kuva isona uuteen välilehteen">
      <img
        src={versionedSrc}
        alt={figure.caption}
        onError={(event) => {
          const fallback = figure.fallbackSrc;
          if (fallback && !event.currentTarget.dataset.usedFallback) {
            event.currentTarget.dataset.usedFallback = "true";
            event.currentTarget.src = `${fallback}?v=5`;
            event.currentTarget.parentElement.href = fallback;
            return;
          }
          setFailedSrc(figure.src);
        }}
      />
    </a>
  );
}

function FigureViewer({ figures, title = "Tehtävän kuvat ja aineistot" }) {
  if (!figures?.length) return null;

  return (
    <div className="space-y-3">
      <div className="answer-panel-title">
        <div className="font-semibold">{title}</div>
        <p className="mt-1 text-sm text-slate-600">Näissä näkyvät vain tehtävän ratkaisemiseen tarvittavat kuvat ja aineistot, ei PDF:n oikeita vastauksia.</p>
      </div>
      <div className="figure-stack">
        {figures.map((figure) => (
          <div
            key={figure.src}
            className={cls(
              "figure-card",
              figure.size === "tall" ? "figure-tall" : "figure-compact"
            )}
          >
            <div className="figure-caption">{figure.caption}</div>
            <FigureImage figure={figure} />
          </div>
        ))}
      </div>
    </div>
  );
}

function InlineTaskResources({ figures, material, onOpenMaterial }) {
  const hasFigures = figures?.length > 0;
  const hasMaterial = Boolean(material);

  if (!hasFigures && !hasMaterial) return null;

  return (
    <div className="rounded-2xl border bg-slate-50 p-4">
      <div className="font-semibold">Tehtävän aineistot</div>
      <p className="mt-1 text-sm text-slate-600">
        Tähän tehtävään liittyvät kuvat ja aineistot näkyvät tässä tehtävän yhteydessä. Oikeat vastaukset näkyvät vasta palautuksen jälkeen.
      </p>
      <div className="grid gap-3" style={{ marginTop: 12 }}>
        {hasMaterial && (
          <button
            className="w-full rounded-xl border bg-white p-3 text-left text-sm hover:bg-slate-50"
            onClick={() => onOpenMaterial(material.id)}
          >
            <div className="font-semibold">{material.title}</div>
            <div className="mt-1 text-xs text-slate-500">Avaa tehtävän erillinen aineisto</div>
          </button>
        )}
        {hasFigures && (
          <div className="rounded-xl border bg-white p-3 text-sm">
            <div className="font-semibold">Tehtävän kuvat</div>
            <div className="mt-1 text-xs text-slate-500">Kuvat näkyvät heti tämän paneelin alla.</div>
          </div>
        )}
      </div>
    </div>
  );
}

function MaterialContent({ material }) {
  if (!material) return null;

  return (
    <div className="space-y-3">
      {material.figures && <FigureViewer figures={material.figures} title="Aineiston kuvat" />}
      {material.sections.map((section) => (
        <div key={section.heading} className="material-card">
          <h4>{section.heading}</h4>
          {section.paragraphs?.map((paragraph) => (
            <p key={paragraph} className="text-sm text-slate-700">{paragraph}</p>
          ))}
          {section.list && (
            <ul className="text-sm text-slate-700">
              {section.list.map((item) => <li key={item}>{item}</li>)}
            </ul>
          )}
          {section.table && (
            <table className="material-table">
              <thead>
                <tr>{section.table.headers.map((header) => <th key={header}>{header}</th>)}</tr>
              </thead>
              <tbody>
                {section.table.rows.map((row) => (
                  <tr key={row.join("|")}>{row.map((cell) => <td key={cell}>{cell}</td>)}</tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      ))}
    </div>
  );
}

function cls(...parts) {
  return parts.filter(Boolean).join(" ");
}

function formatTime(total) {
  const s = Math.max(0, total);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return `${h}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function createInitialState(exam) {
  const timers = Object.fromEntries(exam.sections.map((s) => [s.id, SECTION_SECONDS]));
  return {
    started: false,
    finished: false,
    activeSectionId: exam.sections[0].id,
    activeTaskId: exam.sections[0].tasks[0].id,
    answers: {},
    flagged: {},
    timers,
    showSolutions: false,
    lastSavedAt: null,
  };
}

function getTaskAnswerKey(task) {
  return task.id;
}

function answerStatus(task, answers) {
  const key = getTaskAnswerKey(task);
  const ans = answers[key];
  if (task.type === "essay") {
    if (task.subQuestions?.length) {
      const answered = task.subQuestions.filter((sub) => ans?.[sub.id]?.trim()).length;
      if (answered === 0) return "blank";
      if (answered < task.subQuestions.length) return "partial";
      return "answered";
    }
    return typeof ans === "string" && ans.trim() ? "answered" : "blank";
  }
  if (task.type === "multiGroup") {
    const count = task.questions.filter((_, i) => ans?.[i] !== undefined && ans?.[i] !== "").length;
    if (count === 0) return "blank";
    if (count < task.questions.length) return "partial";
    return "answered";
  }
  return "blank";
}


function scoreTask(task, answers) {
  if (task.type !== "multiGroup") return null;
  const ans = answers[getTaskAnswerKey(task)] || {};
  let score = 0;
  task.questions.forEach((q, i) => {
    const val = ans[i];
    if (val === undefined || val === "") score += task.scoring.blank;
    else if (Number(val) === q.correctIndex) score += task.scoring.correct;
    else score += task.scoring.wrong;
  });
  return Math.max(task.scoring.minTask ?? 0, score);
}

function hashChoiceKey(key) {
  let hash = 2166136261;
  for (let i = 0; i < key.length; i += 1) {
    hash ^= key.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function getDisplayChoices(taskId, questionIndex, choices) {
  if (taskId === "B6") {
    return choices.map((choice, originalIndex) => ({ choice, originalIndex }));
  }

  return choices
    .map((choice, originalIndex) => ({
      choice,
      originalIndex,
      order: hashChoiceKey(`${taskId}|${questionIndex}|${originalIndex}|laakis-v4`),
    }))
    .sort((a, b) => {
      if (a.order !== b.order) return a.order - b.order;
      return a.originalIndex - b.originalIndex;
    });
}

function CalculatorBox() {
  const [expr, setExpr] = useState("");
  const [result, setResult] = useState("");
  const safeEval = () => {
    try {
      if (!/^[0-9+\-*/().,\s^sqrt]+$/i.test(expr)) throw new Error("Virheellinen merkki");
      const normalized = expr.replace(/,/g, ".").replace(/\^/g, "**").replace(/sqrt/gi, "Math.sqrt");
      // eslint-disable-next-line no-new-func
      const value = Function(`"use strict"; return (${normalized})`)();
      setResult(Number.isFinite(value) ? String(value) : "Ei numeerinen tulos");
    } catch {
      setResult("Tarkista lauseke");
    }
  };
  return (
    <Card className="rounded-2xl shadow-sm">
      <CardContent className="p-4 space-y-3">
        <div className="flex items-center gap-2 font-semibold"><Calculator className="h-4 w-4" /> Laskin</div>
        <input className="w-full rounded-xl border px-3 py-2 font-mono text-sm" value={expr} onChange={(e) => setExpr(e.target.value)} placeholder="esim. sqrt(2*5) tai 2^3" />
        <Button className="w-full rounded-xl" onClick={safeEval}>Laske</Button>
        <div className="min-h-8 rounded-xl bg-slate-50 p-2 font-mono text-sm">{result || "Tulos näkyy tässä"}</div>
      </CardContent>
    </Card>
  );
}

function App() {
  const exam = EXAMS[0];
  const [state, setState] = useState(() => loadState() || createInitialState(exam));
  const [query, setQuery] = useState("");
  const [openMaterialId, setOpenMaterialId] = useState(null);
  const timerRef = useRef(null);

  const activeSection = exam.sections.find((s) => s.id === state.activeSectionId) || exam.sections[0];
  const activeTask = activeSection.tasks.find((t) => t.id === state.activeTaskId) || activeSection.tasks[0];
  const allTasks = exam.sections.flatMap((s) => s.tasks.map((t) => ({ ...t, sectionId: s.id, sectionName: s.name, letter: s.letter })));

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state, lastSavedAt: new Date().toISOString() }));
  }, [state]);

  useEffect(() => {
    if (!state.started || state.finished) return;
    timerRef.current = setInterval(() => {
      setState((prev) => {
        const current = prev.activeSectionId;
        const nextValue = Math.max(0, (prev.timers[current] ?? SECTION_SECONDS) - 1);
        return { ...prev, timers: { ...prev.timers, [current]: nextValue } };
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [state.started, state.finished, state.activeSectionId]);

  const summary = useMemo(() => {
    const rows = exam.sections.map((section) => {
      const statuses = section.tasks.map((t) => answerStatus(t, state.answers));
      const answered = statuses.filter((x) => x === "answered").length;
      const partial = statuses.filter((x) => x === "partial").length;
      const autoScore = section.tasks.reduce((sum, task) => sum + (scoreTask(task, state.answers) ?? 0), 0);
      return { section, answered, partial, total: section.tasks.length, autoScore };
    });
    return rows;
  }, [exam.sections, state.answers]);

  const filteredTasks = allTasks.filter((t) => `${t.id} ${t.title} ${t.sectionName}`.toLowerCase().includes(query.toLowerCase()));

  function navigateTo(sectionId, taskId) {
    setState((s) => ({ ...s, activeSectionId: sectionId, activeTaskId: taskId }));
  }

  function updateEssay(taskId, value) {
    setState((s) => ({ ...s, answers: { ...s.answers, [taskId]: value } }));
  }

  function updateEssayPart(taskId, partId, value) {
    setState((s) => ({
      ...s,
      answers: {
        ...s.answers,
        [taskId]: {
          ...(typeof s.answers[taskId] === "object" && s.answers[taskId] !== null ? s.answers[taskId] : {}),
          [partId]: value,
        },
      },
    }));
  }

  function updateChoice(taskId, index, value) {
    setState((s) => ({
      ...s,
      answers: { ...s.answers, [taskId]: { ...(s.answers[taskId] || {}), [index]: value } },
    }));
  }

  function nextTask(delta) {
    const idx = allTasks.findIndex((t) => t.id === activeTask.id);
    const next = allTasks[Math.min(allTasks.length - 1, Math.max(0, idx + delta))];
    navigateTo(next.sectionId, next.id);
  }

  function resetExam() {
    if (confirm("Haluatko varmasti tyhjentää harjoituksen vastaukset ja ajastimet?")) {
      const fresh = createInitialState(exam);
      setState(fresh);
      localStorage.removeItem(STORAGE_KEY);
    }
  }

  const timeLeft = state.timers[activeSection.id] ?? SECTION_SECONDS;
  const timeLow = timeLeft < 10 * 60;
  const taskStatus = answerStatus(activeTask, state.answers);
  const activeMaterial = exam.materials?.find((material) => material.id === activeTask.id) || null;
  const openMaterial = exam.materials?.find((material) => material.id === openMaterialId) || null;
  const activeTaskFigures = TASK_FIGURES[activeTask.id] || [];

  return (
    <>
      <GlobalStyles />
      <div className="min-h-screen bg-slate-100 text-slate-900">
      <header className="sticky top-0 z-30 border-b bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
          <div>
            <div className="text-sm text-slate-500">Harjoituskoejärjestelmä</div>
            <h1 className="text-lg font-bold tracking-tight">{exam.title}</h1>
          </div>
          <div className={cls("flex items-center gap-2 rounded-2xl px-4 py-2 font-mono text-lg font-bold", timeLow ? "bg-red-50 text-red-700" : "bg-slate-100 text-slate-800")}>
            <Clock className="h-5 w-5" /> {formatTime(timeLeft)}
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-7xl grid-cols-1 gap-4 px-4 py-4 lg:grid-cols-[300px_1fr_280px]">
        <aside className="space-y-4">
          <Card className="rounded-2xl shadow-sm">
            <CardContent className="p-4 space-y-3">
              <Button className="w-full rounded-xl text-white" onClick={() => setState((s) => ({ ...s, started: true }))} disabled={state.started}>Aloita koe</Button>
              <Button variant="outline" className="w-full rounded-xl" onClick={() => setState((s) => ({ ...s, finished: true, showSolutions: true }))}>Palauta ja näytä tulokset</Button>
              <Button variant="ghost" className="w-full rounded-xl" onClick={resetExam}><RotateCcw className="mr-2 h-4 w-4" /> Nollaa</Button>
            </CardContent>
          </Card>

          <Card className="rounded-2xl shadow-sm">
            <CardContent className="p-4 space-y-3">
              <div className="flex items-center gap-2 font-semibold"><Home className="h-4 w-4" /> Aloitussivu</div>
              <p className="text-sm text-slate-600">Kussakin osassa on 1,5 tuntia. Vastaukset tallentuvat selaimen localStorageen automaattisesti.</p>
              {summary.map(({ section, answered, partial, total, autoScore }) => (
                <button key={section.id} onClick={() => navigateTo(section.id, section.tasks[0].id)} className={cls("w-full rounded-xl border p-3 text-left transition hover:bg-slate-50", activeSection.id === section.id && "border-slate-900 bg-slate-50")}>
                  <div className="flex items-center justify-between font-semibold"><span>{section.letter}. {section.name}</span><span>{section.points} p</span></div>
                  <div className="mt-1 text-xs text-slate-500">Vastattu {answered}/{total}, keskeneräisiä {partial}. Autopisteet {autoScore.toFixed(2)} p.</div>
                </button>
              ))}
            </CardContent>
          </Card>

          <Card className="rounded-2xl shadow-sm">
            <CardContent className="p-4 space-y-3">
              <div className="flex items-center gap-2 font-semibold"><Search className="h-4 w-4" /> Tehtävät</div>
              <input className="w-full rounded-xl border px-3 py-2 text-sm" placeholder="Hae tehtävää" value={query} onChange={(e) => setQuery(e.target.value)} />
              <div className="max-h-[420px] space-y-2 overflow-auto pr-1">
                {filteredTasks.map((t) => {
                  const st = answerStatus(t, state.answers);
                  return (
                    <button key={t.id} onClick={() => navigateTo(t.sectionId, t.id)} className={cls("w-full rounded-xl border p-3 text-left text-sm hover:bg-slate-50", activeTask.id === t.id && "border-slate-900 bg-white shadow-sm")}>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold">{t.id}</span>
                        <span className={cls("rounded-full px-2 py-0.5 text-xs", st === "answered" ? "bg-green-100 text-green-700" : st === "partial" ? "bg-yellow-100 text-yellow-700" : "bg-slate-100 text-slate-500")}>{st === "answered" ? "vastattu" : st === "partial" ? "kesken" : "tyhjä"}</span>
                      </div>
                      <div className="mt-1 line-clamp-2 text-slate-600">{t.title}</div>
                    </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </aside>

        <section className="space-y-4">
          {!state.started ? (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <Card className="rounded-2xl shadow-sm">
                <CardContent className="p-8 space-y-5">
                  <h2 className="text-2xl font-bold">Aloitusohje</h2>
                  <p className="text-slate-700">Tervetuloa harjoituskokeeseen. Valitse vasemmalta Aloita koe. Voit liikkua tehtävien välillä, merkitä tehtäviä lipulla ja tallentaa tekstivastauksia. Monivalinnoissa voi jättää vastaamatta.</p>
                  <div className="grid gap-3 md:grid-cols-3">
                    {exam.sections.map((s) => <div key={s.id} className="rounded-2xl border bg-slate-50 p-4"><div className="font-bold">{s.letter}. {s.name}</div><div className="text-sm text-slate-600">{s.points} p · 1,5 h</div></div>)}
                  </div>
                  <Button className="rounded-xl" onClick={() => setState((s) => ({ ...s, started: true }))}>Aloita koe</Button>
                </CardContent>
              </Card>
            </motion.div>
          ) : (
            <motion.div key={activeTask.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
              <Card className="rounded-2xl shadow-sm">
                <CardContent className="p-6 space-y-5">
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b pb-4">
                    <div>
                      <div className="text-sm font-semibold text-slate-500">{activeSection.letter}. {activeSection.name}</div>
                      <h2 className="text-2xl font-bold">{activeTask.id}. {activeTask.title}</h2>
                      <p className="mt-1 text-sm text-slate-600">Enimmäispistemäärä {activeTask.points} p · tila: {taskStatus === "answered" ? "vastattu" : taskStatus === "partial" ? "osittain vastattu" : "ei vastausta"}</p>
                    </div>
                    <Button variant={state.flagged[activeTask.id] ? "default" : "outline"} className="rounded-xl" onClick={() => setState((s) => ({ ...s, flagged: { ...s.flagged, [activeTask.id]: !s.flagged[activeTask.id] } }))}><Flag className="mr-2 h-4 w-4" /> Merkitse</Button>
                  </div>

                  {timeLeft <= 0 && (
                    <div className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 p-4 text-red-800"><AlertTriangle className="mt-0.5 h-5 w-5" /> Tämän osan aika on päättynyt. Voit tarkastella tehtäviä, mutta harjoitustilanteessa siirtyisit seuraavaan osaan.</div>
                  )}

                  {activeTask.prompt && (
                    <div className="rounded-2xl border bg-white p-4 text-slate-700">
                      {activeTask.prompt}
                    </div>
                  )}

                  <InlineTaskResources
                    figures={activeTaskFigures}
                    material={activeMaterial}
                    onOpenMaterial={setOpenMaterialId}
                  />

                  <FigureViewer figures={activeTaskFigures} />

                  {activeTask.type === "multiGroup" && (
                    <div className="space-y-5">
                      <div className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-700">Pisteytys: oikea {activeTask.scoring.correct} p, väärä {activeTask.scoring.wrong} p, ei valintaa {activeTask.scoring.blank} p. Tehtävän alin pistemäärä 0 p.</div>
                      {activeTask.questions.map((q, i) => (
                        <div key={i} className="rounded-2xl border p-4">
                          <div className="mb-3 font-semibold">{i + 1}. {q.prompt}</div>
                          <div className="space-y-2">
                            <label className="flex cursor-pointer items-center gap-3 rounded-xl border p-3 hover:bg-slate-50">
                              <input type="radio" name={`${activeTask.id}-${i}`} checked={(state.answers[activeTask.id]?.[i] ?? "") === ""} onChange={() => updateChoice(activeTask.id, i, "")} />
                              <span>Jätän vastaamatta kysymykseen</span>
                            </label>
                            {getDisplayChoices(activeTask.id, i, q.choices).map(({ choice, originalIndex }) => {
                              const selected = Number(state.answers[activeTask.id]?.[i]) === originalIndex;
                              const correct = originalIndex === q.correctIndex;
                              return (
                                <label key={originalIndex} className={cls("flex cursor-pointer items-center gap-3 rounded-xl border p-3 hover:bg-slate-50", state.showSolutions && correct && "border-green-500 bg-green-50", state.showSolutions && selected && !correct && "border-red-300 bg-red-50")}>
                                  <input type="radio" name={`${activeTask.id}-${i}`} checked={selected} onChange={() => updateChoice(activeTask.id, i, String(originalIndex))} />
                                  <span>{choice}</span>
                                  {state.showSolutions && correct && <CheckCircle2 className="ml-auto h-4 w-4 text-green-700" />}
                                </label>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                      <div className="rounded-2xl bg-slate-900 p-4 text-white">Automaattisesti laskettavat pisteet tästä tehtävästä: <strong>{(scoreTask(activeTask, state.answers) ?? 0).toFixed(2)} p</strong></div>
                    </div>
                  )}

                  {activeTask.type === "essay" && (
                    <div className="space-y-4">
                      <div className="rounded-2xl border bg-white p-4 font-medium">Vastauskenttä tehtävään {activeTask.id}. Käytä tehtävän tekstiä sekä yllä näkyviä kuvia tai erillistä aineistoa. Oikeat vastaukset näkyvät vasta palautuksen jälkeen.</div>

                      {activeTask.subQuestions?.length ? (
                        <div className="space-y-4">
                          {activeTask.subQuestions.map((sub) => {
                            const value = state.answers[activeTask.id]?.[sub.id] || "";
                            return (
                              <div key={sub.id} className="subquestion-card">
                                <div className="subquestion-label">{sub.label}</div>
                                <div className="subquestion-prompt">{sub.prompt}</div>
                                <textarea
                                  className="min-h-[260px] w-full rounded-2xl border p-4 leading-relaxed"
                                  maxLength={sub.limit}
                                  value={value}
                                  onChange={(e) => updateEssayPart(activeTask.id, sub.id, e.target.value)}
                                  placeholder="Kirjoita vastauksesi tähän..."
                                />
                                <div className="flex items-center justify-between text-sm text-slate-500">
                                  <span>{value.length}/{sub.limit} merkkiä</span>
                                  <span className="flex items-center gap-1"><Save className="h-4 w-4" /> Tallentuu automaattisesti</span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <>
                          <textarea className="min-h-[260px] w-full rounded-2xl border p-4 leading-relaxed" maxLength={activeTask.limit} value={state.answers[activeTask.id] || ""} onChange={(e) => updateEssay(activeTask.id, e.target.value)} placeholder="Kirjoita vastauksesi tähän..." />
                          <div className="flex items-center justify-between text-sm text-slate-500"><span>{(state.answers[activeTask.id] || "").length}/{activeTask.limit} merkkiä</span><span className="flex items-center gap-1"><Save className="h-4 w-4" /> Tallentuu automaattisesti</span></div>
                        </>
                      )}

                      {state.showSolutions && <div className="rounded-2xl border border-green-200 bg-green-50 p-4"><div className="mb-1 font-semibold text-green-900">Mallivastauksen runko</div><p className="text-green-900">{activeTask.modelAnswer}</p></div>}
                    </div>
                  )}

                  <div className="flex items-center justify-between border-t pt-4">
                    <Button variant="outline" className="rounded-xl" onClick={() => nextTask(-1)}><ChevronLeft className="mr-2 h-4 w-4" /> Edellinen</Button>
                    <Button className="rounded-xl" onClick={() => nextTask(1)}>Seuraava <ChevronRight className="ml-2 h-4 w-4" /></Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </section>

        <aside className="space-y-4">
          <Card className="rounded-2xl shadow-sm">
            <CardContent className="p-4 space-y-3">
              <div className="flex items-center gap-2 font-semibold"><FileText className="h-4 w-4" /> Aineistot</div>
              {exam.attachments.map((a) => (
                <a
                  key={a.label}
                  href={a.url}
                  target="_blank"
                  rel="noreferrer"
                  className="block rounded-xl border p-3 text-sm hover:bg-slate-50"
                >
                  {a.label}
                </a>
              ))}
              <p className="text-xs text-slate-500">Kaavaliite ja tehtäväkohtaiset aineistot näkyvät myös kyseisten tehtävien sisällä. Tästä voit avata ne milloin tahansa.</p>
              <div className="space-y-2">
                {exam.materials && exam.materials.map((material) => (
                  <button
                    key={material.id}
                    onClick={() => setOpenMaterialId(material.id)}
                    className={cls("w-full rounded-xl border p-3 text-left text-sm hover:bg-slate-50", activeTask.id === material.id && "border-slate-900 bg-slate-50")}
                  >
                    <div className="font-semibold">{material.title}</div>
                    <p className="mt-1 text-slate-600">{material.short}</p>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          <CalculatorBox />

          <Card className="rounded-2xl shadow-sm">
            <CardContent className="p-4 space-y-3">
              <div className="font-semibold">Pikayhteenveto</div>
              <div className="space-y-2 text-sm">
                {allTasks.map((t) => (
                  <button key={t.id} onClick={() => navigateTo(t.sectionId, t.id)} className="flex w-full items-center justify-between rounded-xl border px-3 py-2 hover:bg-slate-50">
                    <span>{t.id}</span>
                    <span>{state.flagged[t.id] ? "🚩" : answerStatus(t, state.answers) === "answered" ? "✓" : answerStatus(t, state.answers) === "partial" ? "…" : "—"}</span>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        </aside>
      </main>
    </div>
      {openMaterial && (
        <div className="modal-backdrop" onClick={() => setOpenMaterialId(null)}>
          <div className="modal-box" onClick={(event) => event.stopPropagation()}>
            <div className="flex items-center justify-between gap-3 border-b p-4">
              <div>
                <div className="text-sm text-slate-500">Erillinen aineisto</div>
                <h2 className="text-2xl font-bold">{openMaterial.title}</h2>
              </div>
              <Button variant="outline" className="rounded-xl" onClick={() => setOpenMaterialId(null)}>Sulje</Button>
            </div>
            <div className="material-panel p-4">
              <div className="material-note text-sm text-slate-700 mb-3">
                Tämä näkymä vastaa harjoitusalustassa erillistä aineistoikkunaa: aineisto on luettavissa tehtävän rinnalla ilman, että koko koe-PDF avataan.
              </div>
              <MaterialContent material={openMaterial} />
            </div>
          </div>
        </div>
      )}
  </>
  );
}

export default App;
