/**
 * wordlist.js — Curated English word list with frequency scores
 * Words are loaded into the Trie on page startup.
 * Format: [word, frequency]  (higher frequency = more common)
 */
const WORD_LIST = [
  // ── Common / Top-frequency words ──────────────────────────────────
  ["the",100],["be",99],["to",99],["of",98],["and",98],["a",97],["in",97],
  ["that",96],["have",95],["it",95],["for",94],["not",94],["on",93],
  ["with",93],["he",92],["as",92],["you",91],["do",91],["at",90],
  ["this",90],["but",89],["his",89],["by",88],["from",88],["they",87],
  ["we",87],["say",86],["her",86],["she",85],["or",85],["an",84],
  ["will",84],["my",83],["one",83],["all",82],["would",82],["there",81],
  ["their",81],["what",80],["so",80],["up",79],["out",79],["if",78],
  ["about",78],["who",77],["get",77],["which",76],["go",76],["me",75],
  ["when",75],["make",74],["can",74],["like",73],["time",73],["no",72],
  ["just",72],["him",71],["know",71],["take",70],["people",70],
  ["into",69],["year",69],["your",68],["good",68],["some",67],
  ["could",67],["them",66],["see",66],["other",65],["than",65],
  ["then",64],["now",64],["look",63],["only",63],["come",62],["its",62],
  ["over",61],["think",61],["also",60],["back",60],["after",59],
  ["use",59],["two",58],["how",58],["our",57],["work",57],["first",56],
  ["well",56],["way",55],["even",55],["new",54],["want",54],["because",53],
  ["any",53],["these",52],["give",52],["day",51],["most",51],["us",50],

  // ── A ─────────────────────────────────────────────────────────────
  ["abandon",45],["ability",46],["able",50],["absence",40],["absorb",38],
  ["abstract",42],["abuse",44],["accept",48],["access",47],["account",49],
  ["achieve",46],["acknowledge",39],["action",50],["active",47],
  ["adapt",41],["address",48],["advance",44],["adventure",42],
  ["affect",45],["affirm",37],["age",55],["agree",48],["alert",42],
  ["allow",49],["alone",46],["ambiguous",33],["analyze",40],["ancient",43],
  ["answer",50],["appear",46],["apply",45],["approach",44],["argue",43],
  ["art",52],["aspect",42],["assume",41],["attach",40],["attempt",43],
  ["attention",45],["attitude",42],["attract",41],["authority",40],
  ["aware",44],["awful",39],["achieve",46],["algorithm",38],
  ["amateur",36],["ambition",38],["analyze",40],["anchor",39],
  ["anxiety",41],["apologize",37],["appetite",36],["appreciate",42],
  ["approval",40],["arbitrary",34],["architecture",39],["argument",42],
  ["arrange",40],["artifact",37],["assemble",38],["assertion",36],
  ["assist",41],["associate",39],["atmosphere",41],["attribute",40],
  ["audacious",32],["authentic",38],["authority",40],["autobiography",30],

  // ── B ─────────────────────────────────────────────────────────────
  ["balance",44],["basic",48],["battle",44],["beautiful",46],
  ["behavior",44],["belief",44],["benefit",45],["between",50],
  ["beyond",44],["bold",42],["bonus",40],["book",55],["border",41],
  ["boundary",40],["brave",42],["break",48],["bright",44],["build",50],
  ["burden",40],["barrier",39],["breathe",42],["brilliant",41],
  ["broadcast",38],["browse",40],["budget",41],

  // ── C ─────────────────────────────────────────────────────────────
  ["calculate",41],["capable",43],["capture",44],["career",45],
  ["careful",44],["cause",48],["certain",46],["challenge",45],
  ["change",50],["character",46],["choice",46],["clear",49],
  ["close",50],["collect",44],["common",47],["complex",44],
  ["concept",44],["concern",44],["connect",45],["consider",47],
  ["content",46],["control",48],["correct",46],["create",50],
  ["culture",45],["current",46],["computer",47],["compete",42],
  ["compile",38],["complete",47],["convince",42],["copy",48],
  ["courage",43],["creative",44],["critical",43],["crucial",42],
  ["curiosity",41],["custom",43],["cycle",42],["comprehensive",36],
  ["communicate",42],["community",44],["compatible",38],["component",40],

  // ── D ─────────────────────────────────────────────────────────────
  ["danger",44],["data",50],["debate",42],["decide",46],["deep",48],
  ["define",44],["deliver",43],["describe",44],["design",47],
  ["determine",44],["develop",48],["difference",47],["direct",47],
  ["discover",46],["discuss",45],["distance",44],["distinct",42],
  ["divide",43],["document",44],["domain",42],["dynamic",42],
  ["decision",45],["defend",42],["dedicate",39],["deploy",40],
  ["describe",44],["detail",45],["devoted",39],["dictionary",44],
  ["difficult",46],["digital",44],["direction",44],["display",44],
  ["diverse",42],["dominant",39],["doubt",43],["dream",48],

  // ── E ─────────────────────────────────────────────────────────────
  ["earn",44],["economy",43],["edge",45],["educate",43],["effect",47],
  ["effort",46],["elaborate",38],["element",45],["emphasize",40],
  ["enable",44],["encourage",43],["energy",46],["engine",44],
  ["enhance",43],["enjoy",47],["ensure",44],["entry",44],
  ["environment",45],["establish",43],["evaluate",42],["evolve",43],
  ["examine",42],["example",48],["exceed",41],["explain",46],
  ["explore",46],["express",44],["extend",43],["efficient",43],
  ["elegant",41],["eliminate",41],["emotion",44],["emphasize",40],
  ["empirical",36],["encounter",40],["engage",43],["enormous",42],
  ["enterprise",40],["entire",44],["equal",45],["error",46],
  ["estimate",42],["evident",40],["exact",44],["excellent",44],
  ["execute",41],["exist",44],["expect",46],["experience",48],

  // ── F ─────────────────────────────────────────────────────────────
  ["factor",45],["failure",44],["familiar",43],["feature",46],
  ["field",47],["figure",46],["final",47],["find",52],["focus",47],
  ["force",46],["form",49],["frame",44],["free",50],["function",47],
  ["future",48],["fact",48],["fair",46],["faithful",39],["flexible",42],
  ["foundation",41],["frequency",40],["fundamental",40],

  // ── G ─────────────────────────────────────────────────────────────
  ["generate",43],["genuine",41],["global",44],["grow",48],
  ["guide",45],["goal",47],["governance",38],["general",46],
  ["grant",43],["guarantee",40],["gather",43],

  // ── H ─────────────────────────────────────────────────────────────
  ["handle",45],["happen",48],["hard",50],["help",52],["history",46],
  ["hope",50],["human",49],["hypothesis",38],["highlight",42],
  ["hybrid",39],["huge",46],

  // ── I ─────────────────────────────────────────────────────────────
  ["idea",50],["identify",44],["impact",46],["implement",43],
  ["improve",46],["include",48],["increase",47],["indicate",44],
  ["individual",46],["influence",45],["information",48],["input",46],
  ["instead",47],["integrate",42],["interest",48],["interpret",42],
  ["involve",45],["issue",48],["intelligence",42],["intuitive",40],
  ["innovative",42],["insight",43],["inspire",44],["invest",43],

  // ── J ─────────────────────────────────────────────────────────────
  ["journey",44],["judge",43],["justice",43],["join",47],["justify",41],

  // ── K ─────────────────────────────────────────────────────────────
  ["knowledge",46],["keep",50],["key",50],["kind",48],

  // ── L ─────────────────────────────────────────────────────────────
  ["language",46],["lead",48],["learn",50],["level",48],["light",50],
  ["limit",46],["link",47],["list",48],["logic",44],["love",52],
  ["large",50],["launch",44],["layer",43],["leverage",40],["linear",41],

  // ── M ─────────────────────────────────────────────────────────────
  ["manage",46],["match",46],["measure",45],["method",46],["model",47],
  ["monitor",43],["multiple",46],["maintain",44],["major",47],
  ["manual",43],["memory",46],["mind",50],["module",43],["moment",47],
  ["motivation",43],["movement",44],["migrate",39],

  // ── N ─────────────────────────────────────────────────────────────
  ["natural",46],["navigate",41],["network",45],["normal",46],
  ["notice",45],["number",49],["narrative",40],["necessary",44],

  // ── O ─────────────────────────────────────────────────────────────
  ["objective",43],["observe",43],["obtain",43],["offer",47],
  ["open",50],["operate",44],["optimize",42],["order",48],
  ["organize",43],["output",45],["overall",45],["outcome",43],

  // ── P ─────────────────────────────────────────────────────────────
  ["perform",45],["perspective",43],["place",50],["plan",49],
  ["platform",44],["point",50],["power",49],["practice",47],
  ["predict",42],["present",48],["process",49],["produce",46],
  ["project",47],["provide",49],["purpose",47],["pattern",44],
  ["parameter",41],["parse",39],["pipeline",40],["pointer",41],
  ["principle",43],["priority",43],["problem",49],["program",46],
  ["progress",46],["property",44],["protect",44],["publish",43],

  // ── Q ─────────────────────────────────────────────────────────────
  ["quality",46],["question",49],["query",44],["quantify",38],
  ["quick",48],["quest",42],

  // ── R ─────────────────────────────────────────────────────────────
  ["reach",47],["reality",45],["reason",48],["reduce",46],
  ["reference",44],["relate",44],["remove",46],["represent",44],
  ["require",47],["research",46],["resolve",43],["resource",45],
  ["respond",44],["result",49],["review",46],["risk",47],
  ["runtime",40],["recursive",38],["reliable",43],["resilient",40],
  ["refactor",38],["render",41],["retrieve",42],

  // ── S ─────────────────────────────────────────────────────────────
  ["scale",46],["search",50],["select",46],["sequence",43],
  ["service",47],["share",48],["signal",44],["simple",48],
  ["solve",47],["source",47],["space",48],["speed",47],
  ["start",52],["state",49],["storage",44],["strategy",45],
  ["structure",46],["support",49],["system",50],["sample",44],
  ["scenario",42],["schema",40],["scope",43],["security",45],
  ["semantic",39],["separate",44],["session",43],["simulate",41],
  ["software",46],["sort",45],["stable",43],["static",42],
  ["style",47],["success",48],["summarize",40],["syntax",42],

  // ── T ─────────────────────────────────────────────────────────────
  ["task",49],["technology",46],["test",50],["tool",49],["track",46],
  ["transfer",44],["transform",44],["type",49],["target",47],
  ["template",43],["terminal",42],["token",43],["trace",43],
  ["trigger",42],["trust",46],["truth",46],

  // ── U ─────────────────────────────────────────────────────────────
  ["understand",48],["unique",46],["update",48],["user",52],
  ["utilize",42],["utility",43],["unit",47],["upload",43],

  // ── V ─────────────────────────────────────────────────────────────
  ["validate",42],["value",50],["variable",44],["version",46],
  ["view",49],["vision",45],["visualize",40],["verbose",37],

  // ── W ─────────────────────────────────────────────────────────────
  ["weight",44],["window",47],["word",52],["write",50],["wrong",47],
  ["workflow",42],["wrapper",40],

  // ── X / Y / Z ─────────────────────────────────────────────────────
  ["yield",43],["zone",44],["zero",47],

  // ── Extra common words & CS terms ────────────────────────────────
  ["array",46],["binary",44],["cache",44],["class",48],["code",52],
  ["debug",45],["error",48],["exception",42],["function",49],
  ["graph",44],["hash",44],["index",48],["instance",44],["interface",45],
  ["iterator",40],["loop",46],["matrix",43],["node",47],["null",45],
  ["object",49],["operator",43],["optimize",42],["package",43],
  ["queue",44],["regex",40],["stack",46],["string",48],["thread",43],
  ["tuple",41],["vector",43],["widget",41],["yield",43],

  // ── Spell-correction targets (common misspellings' correct forms) ─
  ["accommodate",38],["definitely",40],["embarrass",36],["necessary",44],
  ["occurrence",36],["parallel",39],["receive",43],["separate",44],
  ["beautiful",46],["conscience",36],["conscientious",30],["guarantee",40],
  ["privilege",38],["relevant",41],["restaurant",42],["rhythm",38],
  ["schedule",43],["successful",43],["tomorrow",46],["vacuum",37],
  ["acknowledgement",32],["acquaintance",32],["advertisement",36],
  ["approximately",37],["bureaucracy",32],["circumstances",34],
  ["collaboration",38],["commemorate",32],["communication",42],
  ["comprehension",36],["congratulations",34],["contemporary",36],
  ["convenience",38],["correspondence",34],["deteriorate",34],
  ["disappointment",36],["discrimination",36],["documentation",40],
  ["enthusiasm",40],["exaggerate",36],["extraordinary",38],
  ["fascinating",38],["government",44],["immediately",42],
  ["independence",40],["information",48],["interpretation",36],
  ["investigation",38],["knowledge",46],["mathematics",40],
  ["measurement",40],["neighborhood",38],["opportunity",44],
  ["organization",42],["performance",44],["perspective",43],
  ["phenomenon",36],["philosophy",38],["photography",40],
  ["population",42],["possession",38],["pronunciation",36],
  ["psychology",40],["questionnaire",34],["recommendation",38],
  ["representation",36],["responsibility",40],["satisfaction",42],
  ["significantly",38],["situation",44],["sophisticated",36],
  ["specifically",40],["sufficient",40],["technology",46],
  ["temperature",42],["transformation",40],["unfortunately",38],
  ["vocabulary",42],["whether",45],["wilderness",38],["throughout",44],
  ["themselves",44],["everything",46],["something",48],["anything",46],
];

// Build and export the Trie
(function buildTrie() {
  const t0 = performance.now();
  window.appTrie = new Trie();

  for (const [word, freq] of WORD_LIST) {
    window.appTrie.insert(word, freq);
  }

  const t1 = performance.now();
  console.log(
    `[Trie] Indexed ${window.appTrie.size} words in ${(t1 - t0).toFixed(2)}ms`,
    `| Nodes: ${window.appTrie.nodeCount}`
  );

  // Update stats bar
  document.getElementById('stat-words').textContent =
    window.appTrie.size.toLocaleString() + '+';
  document.getElementById('stat-nodes').textContent =
    '~' + Math.round(window.appTrie.nodeCount / 1000) + 'K';
})();
