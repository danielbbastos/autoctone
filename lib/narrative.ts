/* The site's script, one entry per scroll section, in render order.
 * Reordering the story is a data edit, not a JSX refactor; anything factual
 * must be a cited Claim or live in STATS. */
import type { Claim, Stat } from "./types";

/** One scroll section of the single-page story. */
export type Section = {
  /** DOM id / anchor / animation target. Matches the README section names. */
  id: string;
  /** Small overline label, e.g. "A floresta". The leading number is derived
   * from array position at render time — never hardcode it here. */
  kicker: string;
  kickerEn?: string;
  /** Section heading, PT-first. */
  titlePt: string;
  titleEn?: string;
  /** Optional standfirst paragraphs — cited where they assert fact. */
  body: Claim[];
  /** Optional rhetorical line pulled out large. Reframes cited copy; no new facts. */
  pullQuote?: { pt: string; en?: string };
  /** Optional "read why" button linking to a deep-dive section (`to` = "#id"). */
  link?: { pt: string; en?: string; to: string };
  /**
   * Presentation treatment. Omitted → the default NarrativeSection shell.
   * "invasion" swaps in the embers scene. "staged-lead"/"staged-follow" render
   * as ONE pinned shared-backdrop run and must stay adjacent, lead immediately
   * before follow — enforced in __tests__/content.test.ts, not by convention.
   * "who-profits" pins the section and plays it as scroll-TRIGGERED beats: the
   * copy leaves, three cards assemble into a row, then the row stacks and zooms.
   */
  scene?: "invasion" | "staged-lead" | "staged-follow" | "who-profits";
  /** Soften the top edge with an emerald seam — a normal section that follows a
   * dark full-bleed run, so the backdrop dissolves into the canopy. */
  seamAbove?: boolean;
  /**
   * Open on the flat colour the scene above zoomed into, instead of on the
   * canopy: the section paints that same field and only lets it go at its foot,
   * so the join is invisible and the copy just arrives. Only meaningful directly
   * after a "who-profits" scene — enforced in __tests__/content.test.ts.
   */
  planeAbove?: boolean;
  /** Captions for the pinned fire scene that plays right after this section. */
  fireBeats?: { rows: Claim; spotting: Claim; standing: Claim };
};

export const SECTIONS = [
  {
    id: "hero",
    kicker: "A floresta",
    kickerEn: "The forest",
    titlePt: "A floresta que resiste ao fogo",
    titleEn: "The forest that resists fire",
    body: [
      {
        pt:
          "Antes do eucalipto, a paisagem portuguesa era feita de sobreiros, carvalhos e medronheiros — " +
          "espécies que evoluíram para conviver com o fogo mediterrânico, não para o alimentar.",
        en:
          "Before the eucalyptus, the Portuguese landscape was made of cork oaks, deciduous oaks and " +
          "strawberry trees — species that evolved to live with Mediterranean fire, not to feed it.",
        sources: [{ id: "ifn6" }],
      },
      {
        pt:
          "Durante séculos, o montado, os carvalhais e o mato formaram um mosaico que ardia devagar e " +
          "recuperava depressa. O fogo sempre fez parte deste clima — mas era um fogo que a floresta " +
          "nativa sabia sobreviver, rebentando da toiça e da raiz assim que passava.",
        en:
          "For centuries, the montado, the oak woods and the scrub formed a mosaic that burned slowly and " +
          "recovered quickly. Fire has always been part of this climate — but it was a fire the native " +
          "forest knew how to survive, resprouting from stump and root as soon as it passed.",
        sources: [{ id: "fireEcology" }],
      },
    ],
  },
  {
    id: "invasion",
    scene: "invasion",
    kicker: "A invasão",
    kickerEn: "The invasion",
    titlePt: "As nativas saem, o eucalipto entra",
    titleEn: "The natives move out, the eucalyptus moves in",
    body: [
      {
        pt:
          "Hoje o eucalipto é a espécie florestal mais comum de Portugal, com cerca de 845 mil hectares — " +
          "aproximadamente um quarto de toda a área florestal do país.",
        en:
          "Today the eucalyptus is Portugal's most common forest species, covering about 845,000 hectares — " +
          "roughly a quarter of the country's entire forested area.",
        sources: [{ id: "ifn6", note: "~845 400 ha; ~26% da área florestal." }],
      },
      {
        pt:
          "Em pouco mais de meio século, o Eucalyptus globulus passou de curiosidade botânica a paisagem " +
          "dominante. Onde havia carvalho, mato e sobreiro, alinham-se agora filas plantadas, cortadas em " +
          "ciclos curtos para alimentar as fábricas de pasta de papel.",
        en:
          "In little more than half a century, Eucalyptus globulus went from botanical curiosity to dominant " +
          "landscape. Where there was oak, scrub and cork oak, planted rows now line up, cut on short " +
          "cycles to feed the pulp mills.",
        sources: [{ id: "celpa", note: "Eucalipto explorado em rotações curtas (talhadia) para pasta." }],
      },
    ],
    pullQuote: {
      pt: "Uma floresta plantada para ser cortada, não para durar.",
      en: "A forest planted to be cut, not to last.",
    },
  },
  {
    id: "ciclo",
    scene: "staged-lead",
    kicker: "O ciclo",
    kickerEn: "The cycle",
    titlePt: "O fogo ajuda o eucalipto a vencer",
    titleEn: "Fire helps the eucalyptus win",
    body: [
      {
        pt:
          "O eucalipto rebenta vigorosamente após o fogo e a sua regeneração beneficia da perturbação, " +
          "criando um ciclo em que arder favorece o próprio eucalipto face às espécies autóctones.",
        en:
          "Eucalyptus resprouts vigorously after fire and its regeneration benefits from the disturbance, " +
          "creating a cycle in which burning favours the eucalyptus itself over native species.",
        sources: [{ id: "fireEcology" }],
      },
      {
        pt:
          "Cada incêndio limpa a concorrência e entrega o terreno aos rebentos e às sementes que o calor " +
          "liberta. Quanto mais arde, mais eucalipto ocupa o espaço — e quanto mais eucalipto, mais depressa " +
          "e mais longe volta a arder. É um ciclo que se alimenta a si próprio.",
        en:
          "Each wildfire clears out the competition and hands the ground to the shoots and to the seeds the " +
          "heat releases. The more it burns, the more eucalyptus takes over — and the more eucalyptus, the " +
          "faster and farther it burns again. It is a cycle that feeds itself.",
        sources: [{ id: "fireEcology" }],
      },
    ],
    pullQuote: {
      pt: "Quanto mais arde, mais eucalipto. Quanto mais eucalipto, mais arde.",
      en: "The more it burns, the more eucalyptus. The more eucalyptus, the more it burns.",
    },
    link: {
      pt: "Porque é que isto acontece?",
      en: "Why does this happen?",
      to: "#fogo-eucalipto",
    },
  },
  {
    id: "fogo-eucalipto",
    scene: "staged-follow",
    kicker: "Fogo e semente",
    kickerEn: "Fire and seed",
    titlePt: "Como o eucalipto usa o fogo",
    titleEn: "How the eucalyptus uses fire",
    body: [
      {
        pt:
          "O Eucalyptus globulus não só sobrevive ao fogo como o aproveita. A casca solta-se em tiras que " +
          "ardem e voam à frente das chamas, abrindo novos focos. Em Pedrógão, as projeções, a curta e a " +
          "longa distância, foram decisivas.",
        en:
          "Eucalyptus globulus doesn't just survive fire — it puts it to work. Its bark peels off in strips " +
          "that burn and fly ahead of the flames, starting new fires. In Pedrógão, embers landing both near " +
          "and far proved decisive.",
        sources: [
          { id: "cti2017", note: "Relatório de junho, pp. 80–82 e 101 (PDF): projeções a curta e longa distância." },
          { id: "fireEcology" },
        ],
      },
      {
        pt:
          "Depois de arder, rebenta com vigor a partir de gomos protegidos sob a casca e de um lenhotúber na " +
          "base do tronco, enquanto as cápsulas abertas pelo calor libertam sementes sobre um solo limpo de " +
          "concorrência. Onde a floresta nativa demora anos a voltar, o eucalipto reocupa o terreno numa só estação.",
        en:
          "After burning, it resprouts vigorously from buds protected under the bark and from a lignotuber at " +
          "the base of the trunk, while heat-opened capsules release seeds onto ground cleared of " +
          "competition. Where the native forest takes years to return, the eucalyptus reclaims the land in a single season.",
        sources: [{ id: "fireEcology" }],
      },
    ],
    pullQuote: {
      pt: "O fogo não é o inimigo do eucalipto — é o seu semeador.",
      en: "Fire is not the eucalyptus's enemy — it is its sower.",
    },
  },
  {
    id: "lucro",
    scene: "who-profits",
    seamAbove: true,
    kicker: "Quem lucra",
    kickerEn: "Who profits",
    titlePt: "Quem lucra com o eucalipto",
    titleEn: "Who profits from the eucalyptus",
    body: [
      {
        pt:
          "A fileira concentra-se em poucos grandes atores — Navigator e Altri na produção de pasta e papel, " +
          "com a CELPA a representar o setor.",
        en:
          "The industry is concentrated in a few big players — Navigator and Altri in pulp and paper " +
          "production, with CELPA representing the sector.",
        sources: [{ id: "celpa" }],
      },
      {
        pt:
          "A pasta e o papel estão entre as maiores exportações industriais portuguesas, e o eucalipto é a " +
          "matéria-prima dessa fileira. O modelo é rentável para quem transforma — mas o risco de incêndio " +
          "recai sobre quem vive no meio das plantações.",
        en:
          "Pulp and paper rank among Portugal's biggest industrial exports, and eucalyptus is the raw " +
          "material of that chain. The model is profitable for those who process it — but the fire risk " +
          "falls on those who live among the plantations.",
        sources: [{ id: "navigator" }],
      },
    ],
  },
  {
    id: "fogo",
    planeAbove: true,
    kicker: "O fogo",
    kickerEn: "The fire",
    titlePt: "Pedrógão Grande, junho de 2017",
    titleEn: "Pedrógão Grande, June 2017",
    body: [
      {
        pt:
          "A 17 de junho de 2017, um incêndio em Pedrógão Grande matou 66 pessoas, muitas em fuga nas estradas. " +
          "A projeção de brasas, a curta e a longa distância, abriu novos focos à frente das chamas.",
        en:
          "On 17 June 2017, a wildfire in Pedrógão Grande killed 66 people, many while fleeing along the roads. " +
          "Embers, landing both near and far, started new fires ahead of the flames.",
        sources: [
          { id: "pedrogaoVitimas", note: "66 mortos." },
          {
            id: "cti2017",
            note: "Relatório de junho, pp. 14, 80–82 e 116 (PDF). Contava 64 mortos à data, com uma 65.ª vítima em investigação (p. 114).",
          },
        ],
      },
      {
        pt:
          "Não foi um caso isolado. Em outubro do mesmo ano, uma segunda vaga de incêndios varreu o centro " +
          "e o norte do país, e 2017 fechou como o ano mais mortífero de que há registo — mais de uma " +
          "centena de vidas perdidas ao fogo. Em Pedrógão, nos locais onde morreram " +
          "pessoas, nenhum pinheiro ou eucalipto ficou com a copa verde. Muitos sobreiros ficaram.",
        en:
          "It was not an isolated case. In October of the same year, a second wave of fires swept the centre " +
          "and north of the country, and 2017 closed as the deadliest year on record — more than a hundred " +
          "lives lost to fire. In Pedrógão, where people died, no pine or " +
          "eucalyptus kept a green crown. Many cork oaks did.",
        sources: [
          {
            id: "cti2017",
            note: "Relatório de outubro, p. 144 (PDF): 112 vítimas nos dois eventos. Relatório de junho, p. 44: 2017 foi «o mais trágico desde que há registos» em vidas perdidas; p. 113: copas junto aos locais das fatalidades.",
          },
        ],
      },
    ],
    fireBeats: {
      rows: {
        pt: "Filas iguais, plantadas para crescer depressa.",
        en: "Identical rows, planted to grow fast.",
        sources: [{ id: "celpa", note: "Eucalipto explorado em rotações curtas." }],
      },
      spotting: {
        pt: "A casca solta-se em brasa e voa. O fogo passa a arder à frente de si próprio.",
        en: "The bark tears loose, burning, and flies. The fire starts burning ahead of itself.",
        sources: [{ id: "cti2017", note: "Projeção de focos secundários." }],
      },
      standing: {
        pt: "Em Ferraria de São João, o incêndio apagou\u2011se sozinho no sobreiral junto à aldeia.",
        en: "In Ferraria de São João, the fire went out by itself in the cork oak grove beside the village.",
        sources: [{ id: "cti2017", note: "Relatório de junho, p. 181 (PDF), figura 9.2: «Autoextinção do incêndio […] no sobreiral»." }],
      },
    },
  },
  {
    id: "porque",
    seamAbove: true,
    kicker: "Porquê?",
    kickerEn: "Why?",
    titlePt: "A economia da pasta de papel",
    titleEn: "The pulp economy",
    body: [
      {
        pt:
          "A partir dos anos 1960, incentivos à indústria da celulose e o rápido crescimento do eucalipto " +
          "levaram milhares de pequenos proprietários a plantá-lo, substituindo matos e floresta autóctone.",
        en:
          "From the 1960s onwards, incentives for the pulp industry and the eucalyptus's rapid growth led " +
          "thousands of smallholders to plant it, replacing scrubland and native forest.",
        sources: [{ id: "celpa", note: "Expansão do eucalipto e da fileira da pasta, 1960–1990." }],
      },
      {
        pt:
          "A lógica é simples e implacável: o eucalipto cresce depressa e dá dinheiro depressa, pronto a " +
          "cortar em cerca de uma década, enquanto um sobreiro leva perto de 25 anos até dar a primeira " +
          "cortiça. Para cada proprietário foi a escolha racional — e o país inteiro fê-la ao mesmo tempo.",
        en:
          "The logic is simple and relentless: eucalyptus grows fast and pays fast, ready to cut in about a " +
          "decade, while a cork oak takes close to 25 years to yield its first cork. For each landowner it " +
          "was the rational choice — and the whole country made it at the same time.",
        sources: [{ id: "apcor", note: "Primeira extração de cortiça (desbóia) ~25 anos; seguintes de 9 em 9 anos." }],
      },
      {
        pt:
          "E há um atalho ainda mais cómodo: muitos donos, sem tempo nem vontade de limpar e gerir a mata, " +
          "arrendam simplesmente o terreno a uma grande empresa de pasta, que o planta de eucalipto e paga " +
          "uma renda. A terra rende sem dar trabalho — mas deixa de ser floresta e passa a ser fábrica.",
        en:
          "And there is an even easier shortcut: many owners, with no time or will to clear and manage their " +
          "woodland, simply lease the land to a big pulp company, which plants it with eucalyptus and pays " +
          "rent. The land earns without any work — but it stops being a forest and becomes a factory.",
        sources: [{ id: "navigatorArrendamento" }],
      },
    ],
    link: {
      pt: "Porque é que os donos aceitam isto?",
      en: "Why do landowners accept this?",
      to: "#economia-terra",
    },
  },
  {
    id: "economia-terra",
    kicker: "A terra",
    kickerEn: "The land",
    titlePt: "A conta que não fecha",
    titleEn: "The maths that don't add up",
    body: [
      {
        pt:
          "Arrendar a terra a uma empresa de pasta é, à primeira vista, um bom negócio para quem não quer " +
          "trabalho: só a Navigator gere cerca de 109 mil hectares de floresta, dos quais perto de 50 mil são " +
          "terrenos arrendados a proprietários. O dono recebe uma renda anual fixa — ou uma parte do valor da " +
          "madeira no corte — em contratos que podem chegar aos 25 anos.",
        en:
          "Leasing land to a pulp company looks, at first glance, like a good deal for anyone who wants no " +
          "work: Navigator alone manages about 109,000 hectares of forest, of which close to 50,000 are " +
          "plots leased from private owners. The owner collects a fixed annual rent — or a share of the " +
          "timber's value at harvest — on contracts that can run for 25 years.",
        sources: [{ id: "navigatorArrendamento", note: "~109 000 ha geridos; ~50 000 ha arrendados." }],
      },
      {
        pt:
          "Mas a conta a prazo é outra. O eucalipto corta-se de 10 em 10 anos e, a cada rotação, esgota água " +
          "e nutrientes do solo. A cortiça leva 25 anos até à primeira extração — mas depois um sobreiro dá " +
          "cortiça durante mais de um século. E a cortiça é a joia da floresta portuguesa: exportou 1 148 " +
          "milhões de euros só em 2024.",
        en:
          "But the long-term maths tell another story. Eucalyptus is cut every 10 years and, with each " +
          "rotation, drains water and nutrients from the soil. Cork takes 25 years until the first harvest — " +
          "but after that a cork oak keeps giving cork for over a century. And cork is the jewel of the " +
          "Portuguese forest: it exported 1,148 million euros in 2024 alone.",
        sources: [
          { id: "celpa", note: "Eucalipto em rotações curtas (~10–12 anos)." },
          { id: "apcor" },
          { id: "cortica2024", note: "Exportações de cortiça: 1 148 M€ em 2024." },
        ],
      },
      {
        pt:
          "A monocultura paga pouco a quem arrenda e cobra caro a toda a gente: solo empobrecido, linhas de " +
          "água mais secas, biodiversidade perdida e um risco de incêndio que recai sobre quem vive ao lado " +
          "das plantações — não sobre quem lucra com elas.",
        en:
          "The monoculture pays the landlord little and charges everyone else dearly: depleted soil, drier " +
          "streams, lost biodiversity, and a fire risk that falls on the people living beside the " +
          "plantations — not on those who profit from them.",
        sources: [{ id: "fireEcology" }],
      },
    ],
    pullQuote: {
      pt: "Recebes uma renda pequena; a paisagem paga o resto.",
      en: "You collect a small rent; the landscape pays the rest.",
    },
  },
  {
    id: "galeria",
    kicker: "As nativas",
    kickerEn: "The natives",
    titlePt: "As espécies que combatem o fogo",
    titleEn: "The species that fight fire",
    body: [
      {
        pt:
          "Nem todas as árvores ardem da mesma maneira. Estas espécies nativas resistem ao fogo, rebentam " +
          "depois dele ou funcionam como barreiras naturais — a verdadeira infraestrutura de defesa de " +
          "Portugal contra os incêndios.",
        en:
          "Not all trees burn the same way. These native species resist fire, resprout after it or act as " +
          "natural barriers — Portugal's true defence infrastructure against wildfire.",
        sources: [{ id: "ifn6" }],
      },
      {
        pt:
          "Mas não basta trocar de árvore. Nas simulações da comissão que investigou Pedrógão, substituir o " +
          "eucalipto por sobreiro ou carvalho muda pouco se o mato continuar a crescer por baixo. O que " +
          "faz diferença é o bosque maduro e fechado: em metade da área de eucalipto, reduziria a área " +
          "ardida em cerca de 57%.",
        en:
          "But swapping one tree for another is not enough. In simulations by the commission that investigated " +
          "Pedrógão, replacing eucalyptus with cork oak or oak changes little if the undergrowth keeps " +
          "growing beneath. What makes the difference is mature, closed woodland: on half the eucalyptus " +
          "area, it would cut the area burned by about 57%.",
        sources: [
          { id: "cti2017", note: "Relatório de junho, pp. 179–180 (PDF), figura 9.1: simulação com o BehavePlus." },
        ],
      },
    ], // cards rendered from SPECIES (see lib/species.ts)
  },
  {
    id: "vizinhos",
    kicker: "Os vizinhos",
    kickerEn: "The neighbours",
    titlePt: "O mesmo clima, outra floresta",
    titleEn: "Same climate, different forest",
    body: [
      {
        pt:
          "Espanha, Itália e Grécia partilham connosco o verão mediterrânico, a seca e o fogo. Não " +
          "partilham a floresta. Em Portugal, cerca de dois terços da área florestal foi plantada por " +
          "pessoas; na Grécia é menos de um vigésimo.",
        en:
          "Spain, Italy and Greece share our Mediterranean summer, our drought and our fire. They do not " +
          "share our forest. In Portugal, roughly two thirds of the forest area was planted by people; in " +
          "Greece it is less than a twentieth.",
        sources: [
          {
            id: "fra2020",
            note: "Plantado/total 2020: PT 2256/3312 ≈ 68%; ES 2590/18 572 ≈ 14%; IT 645/9566 ≈ 7%; GR 139/3902 ≈ 4%.",
          },
        ],
      },
      {
        pt:
          "A diferença não é climática, é económica. Onde os vizinhos deixaram a floresta regenerar-se, " +
          "Portugal plantou-a — e plantou-a sobretudo para abastecer fábricas.",
        en:
          "The difference is not climatic, it is economic. Where our neighbours let the forest regenerate " +
          "itself, Portugal planted it — and planted it largely to feed mills.",
        sources: [{ id: "ifn6" }, { id: "celpa" }],
      },
    ],
  },
  {
    id: "pessoas",
    kicker: "As pessoas",
    kickerEn: "The people",
    titlePt: "A floresta é das pessoas",
    titleEn: "The forest belongs to people",
    body: [
      {
        pt:
          "Mesmo quem arrenda o seu campo a uma grande empresa sai, no fundo, a perder: recebe pouco em troca " +
          "de um custo ambiental enorme que só se cobra décadas depois. Vivemos pouco para ver o estrago de " +
          "perto — mas já estamos a ver o que uma indústria semeada há meio século nos deixou.",
        en:
          "Even those who lease their land to a big company come out losing in the end: they get little in " +
          "return for an enormous environmental cost that only comes due decades later. We live too short to " +
          "see the damage up close — but we are already seeing what an industry sown half a century ago left us.",
        sources: [{ id: "navigatorArrendamento" }, { id: "fireEcology" }],
      },
    ],
    pullQuote: {
      pt: "A floresta é das pessoas, não das empresas.",
      en: "The forest belongs to people, not to companies.",
    },
  },
  {
    id: "resistencia",
    kicker: "A resistência",
    kickerEn: "The resistance",
    titlePt: "Quem está a lutar",
    titleEn: "Who is fighting back",
    body: [
      {
        pt:
          "Contra a monocultura há quem plante, quem compre terreno abandonado para o deixar voltar a ser " +
          "floresta, e quem tenha mudado a lei. A resistência é científica, associativa e política — e " +
          "espalha-se de norte a sul do país.",
        en:
          "Against the monoculture there are those who plant, those who buy abandoned land to let it become " +
          "forest again, and those who changed the law. The resistance is scientific, grassroots and " +
          "political — and it spans the country from north to south.",
        sources: [{ id: "quercus" }, { id: "lei77" }],
      },
    ], // cards rendered from RESIST_ORGS (see lib/organizations.ts)
  },
  {
    id: "acao",
    kicker: "O que podes fazer",
    kickerEn: "What you can do",
    titlePt: "Começa por uma destas",
    titleEn: "Start with one of these",
    body: [
      {
        pt:
          "Plantar autóctones, apoiar associações de conservação e custódia do território, e preferir " +
          "produtos de floresta nativa — como a cortiça — são formas concretas de inverter a monocultura.",
        en:
          "Planting native species, supporting conservation and land-stewardship groups, and choosing " +
          "native-forest products — such as cork — are concrete ways to reverse the monoculture.",
        sources: [{ id: "montis" }, { id: "plantar" }],
      },
      {
        pt:
          "Nenhum gesto isolado inverte meio século de eucalipto. Mas escolher cortiça em vez de plástico, " +
          "apoiar quem restaura floresta autóctone e saber a origem daquilo que se compra são decisões que, " +
          "somadas, mudam a procura. E é a procura que, no fim, decide o que se planta.",
        en:
          "No single gesture reverses half a century of eucalyptus. But choosing cork over plastic, " +
          "supporting those who restore native forest, and knowing the origin of what you buy are decisions " +
          "that, added together, shift demand. And demand is what, in the end, decides what gets planted.",
        sources: [{ id: "apcor" }],
      },
    ], // action groups rendered from ACTION_GROUPS (see lib/actions.ts)
  },
] as const satisfies readonly Section[];

export type SectionId = (typeof SECTIONS)[number]["id"];

/** Display numeral for a 1-based section position ("07"). Single source for the
 * ghost numeral, the kicker overline and the nav rail, so inserting a section
 * renumbers everything at once. */
export function sectionNumber(index: number): string {
  return String(index).padStart(2, "0");
}

/**
 * Headline statistics rendered as oversized numbers in the narrative. Kept
 * separate from `SECTIONS` so a section can pull the stats it needs by slug.
 */
export const STATS = [
  {
    slug: "eucalipto-ha",
    value: "845 000",
    valueEn: "845,000",
    unitPt: "hectares",
    unitEn: "hectares",
    labelPt: "de eucalipto — a espécie mais comum de Portugal",
    labelEn: "of eucalyptus — Portugal's most common species",
    sources: [{ id: "ifn6", note: "~845 400 ha." }],
    comparisons: [
      {
        pt: "Quase um décimo de todo o território de Portugal continental.",
        en: "Almost a tenth of the whole territory of mainland Portugal.",
        sources: [{ id: "dgtCaop", note: "Portugal continental ≈ 89 100 km²; 845 000 ha = 8 450 km² ≈ 9,5%." }],
      },
      {
        pt: "Mais de uma vez e meia a região do Algarve inteira.",
        en: "More than one and a half times the entire Algarve region.",
        sources: [{ id: "dgtCaop", note: "Algarve ≈ 4 997 km²; 8 450 km² ≈ 1,7× o Algarve." }],
      },
      {
        pt: "O equivalente a 84 cidades de Lisboa lado a lado.",
        en: "The equivalent of 84 cities of Lisbon side by side.",
        sources: [{ id: "dgtCaop", note: "Município de Lisboa ≈ 100 km²; 8 450 km² ≈ 84,5×." }],
      },
    ],
  },
  {
    slug: "pedrogao-mortos",
    value: "66",
    unitPt: "mortos",
    unitEn: "dead",
    labelPt: "no incêndio de Pedrógão Grande, 17 de junho de 2017",
    labelEn: "in the Pedrógão Grande fire, 17 June 2017",
    sources: [{ id: "pedrogaoVitimas" }],
  },
  {
    slug: "ano-2017-ardido",
    value: "≈ 442 000",
    valueEn: "≈ 442,000",
    unitPt: "hectares ardidos",
    unitEn: "hectares burned",
    labelPt: "até 31 de outubro de 2017 — mais de cinco vezes a média anual da década anterior",
    labelEn: "by 31 October 2017 — more than five times the yearly average of the previous decade",
    sources: [{ id: "icnfArdida", note: "442 418 ha de espaços florestais (dados provisórios), +428% face à média 2007–2016 (p. 3)." }],
  },
  {
    slug: "floresta-privada",
    value: "≈ 91%",
    unitPt: "é propriedade privada",
    unitEn: "is privately owned",
    labelPt:
      "da floresta portuguesa pertence a proprietários particulares — na maioria minifúndios de poucos hectares, o que torna a gestão do território uma decisão de milhares de famílias",
    labelEn:
      "of Portuguese forest belongs to private owners — mostly smallholdings of a few hectares, which makes managing the land a decision taken by thousands of families",
    sources: [
      {
        id: "forestProperty",
        note: "~91% propriedade privada (excluindo baldios comunitários).",
      },
    ],
  },
  {
    slug: "floresta-baldios",
    value: "≈ 6%",
    unitPt: "são baldios comunitários",
    unitEn: "is common land",
    labelPt:
      "é gerido em baldio pelas comunidades locais — terra coletiva, não do Estado nem de empresas. O Estado gere apenas a fração restante",
    labelEn:
      "is managed as commons by local communities — collective land, owned neither by the State nor by companies. The State manages only the remaining fraction",
    sources: [
      {
        id: "forestProperty",
        note: "~6% baldios comunitários; Estado/ICNF gere a fração restante (~3%).",
      },
    ],
  },
] as const satisfies readonly Stat[];

export type StatSlug = (typeof STATS)[number]["slug"];

export function getStat(slug: StatSlug): Stat {
  return STATS.find((s) => s.slug === slug)!;
}
