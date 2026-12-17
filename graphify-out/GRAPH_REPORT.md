# Graph Report - Claude---First-Project  (2026-12-12)

## Corpus Check
- 93 files · ~78,954 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 16 file(s) not represented in the graph (top: (none) 6, .woff2 6, .canvas 1)

## Summary
- 739 nodes · 1505 edges · 41 communities (32 shown, 9 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 49 edges (avg confidence: 0.86)
- Token cost: 181,298 input · 0 output

## Graph Freshness
- Built from commit: `384c9c2f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Forecast App Engine
- ImportService.ts
- Costing Engine Core
- Server Dependencies
- index.html app shell (sidebar, topbar, filters)
- API Routes & Database
- Icons & Navigation
- Client API Types
- Sidebar.tsx
- Client TS Config (App)
- Client TS Config (Node)
- Server TS Config
- Calculate & History
- App Architecture Docs
- Formulas Page
- Saved Cost List
- Forecast Business Rules
- Inicio.md
- Forecast UI Views
- Product Consolidation Rules
- Cost Import Wizard
- Searchable Select
- Costing Assumptions
- Lint Config
- costMasterParser.ts
- excel.ts
- ImportFormulas.tsx
- genericFormulaParser.ts
- Forecast MP&Y: herramienta de forecast mensual de consumo
- 2026-09-29T20-19-19Z__client-src-pages-dashboard-tsx.md
- parseSapCostMasterSheet
- sapCostMasterParser.ts
- ValidationService.ts
- Frontend — decisiones de diseño y movimiento
- Borrar logos viejos.md
- Revisar costos de materiales L16D.md
- #fcModal (curve forecast pop-up)
- #origModal (export to original)
- #projModal (project editor)
- #view-alerts
- #view-projects

## God Nodes (most connected - your core abstractions)
1. `bindEvents()` - 35 edges
2. `compilerOptions` - 18 edges
3. `toast()` - 18 edges
4. `renderView()` - 18 edges
5. `react` - 17 edges
6. `decimal.js` - 16 edges
7. `cellText()` - 16 edges
8. `compilerOptions` - 15 edges
9. `App()` - 14 edges
10. `SearchableSelect()` - 14 edges

## Surprising Connections (you probably didn't know these)
- `Arquitectura` --references--> `projectCurve()`  [INFERRED]
  forecast-app/README.md → forecast-app/app.js
- `Arquitectura` --references--> `distribute()`  [INFERRED]
  forecast-app/README.md → forecast-app/app.js
- `Arquitectura` --references--> `exportOriginal()`  [INFERRED]
  forecast-app/README.md → forecast-app/app.js
- `Calculadora de Costos de Colores SPA entry (index.html)` --implements--> `Calculadora de Costos de Colores (International Paint Costing & Pricing Tool)`  [INFERRED]
  client/index.html → README.md
- `Manual-only product merge rule` --semantically_similar_to--> `No automatic code correction (GCA127/GVA127 typo)`  [INFERRED] [semantically similar]
  CLAUDE.md → README.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Costing engine service layer** — readme_costing_service, readme_pricing_service, readme_currency_service, readme_validation_service, readme_formula_service [EXTRACTED 1.00]
- **Product consolidation by brand rules** — claude_manual_product_merge, claude_interthane_3230, claude_interthane_990_hs, claude_interthane_990, claude_sentence_case_product_names [EXTRACTED 1.00]
- **Formula to cost resolution flow (Chromascan -> CODIGO IP -> Parte B -> fill-to-volume)** — readme_chromascan_format, readme_codigo_ip, readme_linked_part_b, readme_two_presentations, readme_fill_to_volume, readme_formula_service [INFERRED 0.85]

## Communities (41 total, 9 thin omitted)

### Community 0 - "Forecast App Engine"
Cohesion: 0.05
Nodes (115): accuracy(), afterDataReady(), alertBadge(), allAlerts(), analyze(), analyzeAll(), analyzeSheet(), applyModal() (+107 more)

### Community 1 - "ImportService.ts"
Cohesion: 0.11
Nodes (23): RowIssue, assertComponentType(), ColorRecord, commitCostImport(), commitFormulaImport(), CommitSummary, ComponentRecord, CostFilePreview (+15 more)

### Community 2 - "Costing Engine Core"
Cohesion: 0.12
Nodes (34): decimal.js, ComponentCostInput, FormulaLineInput, LineCostResult, ProductKind, ConversionError, ConversionResult, convertQuantity() (+26 more)

### Community 3 - "Server Dependencies"
Cohesion: 0.05
Nodes (33): Calculo de Costo Chromascan - decisiones fijas, graphify usage rules, Unresolved hyphen naming question, ImportService.importOneFormula, Interthane 3230 consolidation, Interthane 990, Interthane 990 HS (High Solids), AkzoNobel and International logos (client/public/logos) (+25 more)

### Community 4 - "index.html app shell (sidebar, topbar, filters)"
Cohesion: 0.33
Nodes (6): index.html app shell (sidebar, topbar, filters), Vendored scripts (jQuery, DataTables, Chart.js, SheetJS), #view-dashboard, #view-grid (Forecast grid), #view-monthly, #view-clients / #view-products summaries

### Community 5 - "API Routes & Database"
Cohesion: 0.11
Nodes (23): express, prisma, app, clientDist, asyncHandler(), buildCostListWorkbook(), CostListCell, CostListColumn (+15 more)

### Community 6 - "Icons & Navigation"
Cohesion: 0.05
Nodes (45): cors, exceljs, multer, prisma, @prisma/client, tsx, @types/cors, @types/express (+37 more)

### Community 7 - "Client API Types"
Cohesion: 0.07
Nodes (40): dependencies, clsx@^2.1.1, react@^19.2.8, react-dom@^19.2.8, react-router-dom@^6.26.2, recharts@^2.12.7, xlsx@^0.18.5, devDependencies (+32 more)

### Community 8 - "Sidebar.tsx"
Cohesion: 0.10
Nodes (29): base, IconCalculate(), IconChevronDown(), IconChevronLeft(), IconClose(), IconDashboard(), IconFormula(), IconHistory() (+21 more)

### Community 9 - "Client TS Config (App)"
Cohesion: 0.16
Nodes (16): api, Breakdown, ColorSummary, ComponentRow, DashboardData, DashboardTimelinePoint, FormulaSummary, LineResult (+8 more)

### Community 10 - "Client TS Config (Node)"
Cohesion: 0.10
Nodes (19): compilerOptions, allowArbitraryExtensions, allowImportingTsExtensions, erasableSyntaxOnly, jsx, lib, module, moduleDetection (+11 more)

### Community 11 - "Server TS Config"
Cohesion: 0.20
Nodes (9): SearchResults, App(), Header(), IconMenu(), IconSearch(), Dashboard(), formatDay(), SettingsPage() (+1 more)

### Community 12 - "Calculate & History"
Cohesion: 0.12
Nodes (16): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, noEmit, noFallthroughCasesInSwitch (+8 more)

### Community 13 - "App Architecture Docs"
Cohesion: 0.12
Nodes (15): compilerOptions, declaration, esModuleInterop, forceConsistentCasingInFileNames, lib, module, moduleResolution, outDir (+7 more)

### Community 14 - "Formulas Page"
Cohesion: 0.21
Nodes (14): PricingResponse, money(), pct(), qty(), roleLabel(), Calculate(), DONUT_COLORS, LinesTable() (+6 more)

### Community 15 - "Saved Cost List"
Cohesion: 0.20
Nodes (5): Formulas(), reloadFormulas(), remove(), NewColorForm(), NewFormulaForm()

### Community 16 - "Forecast Business Rules"
Cohesion: 0.29
Nodes (8): Calculation, CostList(), duplicate(), load(), remove(), saveContribution(), SortKey, Th()

### Community 17 - "Inicio.md"
Cohesion: 0.06
Nodes (28): Base de datos en Supabase, Supabase se pausa sola, Flujo de trabajo con la bóveda, Identidad Hull & Oxide, Historia, Identidad Taller Claro, Paleta, Cómo quedó (+20 more)

### Community 18 - "Forecast UI Views"
Cohesion: 0.28
Nodes (5): IconCloudUpload(), CostMappingWizard(), emptyMapping, ImportCosts(), MappingState

### Community 19 - "Product Consolidation Rules"
Cohesion: 0.29
Nodes (7): Option, SearchableSelect(), choose(), close(), onSearchKeyDown(), onTriggerKeyDown(), openList()

### Community 20 - "Cost Import Wizard"
Cohesion: 0.33
Nodes (5): plugins, rules, react/only-export-components, react/rules-of-hooks, $schema

### Community 21 - "Searchable Select"
Cohesion: 0.60
Nodes (6): Products(), createProduct(), load(), runBulkMerge(), runMerge(), saveName()

### Community 24 - "costMasterParser.ts"
Cohesion: 0.14
Nodes (17): CURRENCY_SET, inferCostBasis(), normalizeType(), parseCostMasterSheet(), TYPE_ALIASES, ColumnMapping, CostMasterColumnTemplate, CostMasterParseOutcome (+9 more)

### Community 25 - "excel.ts"
Cohesion: 0.19
Nodes (10): vitest, actualUsedRange(), Cell, ParsedWorkbook, parseWorkbook(), Row, dir, files (+2 more)

### Community 26 - "ImportFormulas.tsx"
Cohesion: 0.17
Nodes (13): AggregatedPreview, AggregatedResult, downloadCsv(), emptyMapping, FilePreviewRow, ImportFormulas(), addFiles(), analyze() (+5 more)

### Community 27 - "genericFormulaParser.ts"
Cohesion: 0.27
Nodes (13): detectChromascan(), extractBatchNote(), findLabelValue(), parseChromascanSheet(), slugifyProductCode(), parseGenericFormulaSheet(), suggestFormulaColumnMapping(), FormulaParseOutcome (+5 more)

### Community 28 - "Forecast MP&Y: herramienta de forecast mensual de consumo"
Cohesion: 0.20
Nodes (9): Ciclo mensual recomendado, Cómo usarla, Forecast MP&Y: herramienta de forecast mensual de consumo, Limitaciones conocidas, Previsión con la curva histórica (pop-up), Proyectos: propuesta estadística + VULOPPS + corrección manual, Qué lee del archivo, Reglas de negocio (+1 more)

### Community 29 - "2026-09-29T20-19-19Z__client-src-pages-dashboard-tsx.md"
Cohesion: 0.22
Nodes (8): Design Health Score, Design Specificity Verdict, Minor Observations, Overall Impression, Persona Red Flags, Priority Issues, Questions to Consider, What's Working

### Community 30 - "parseSapCostMasterSheet"
Cohesion: 0.33
Nodes (5): suggestCostMasterColumnMapping(), detectSapCostMaster(), parseSapCostMasterSheet(), classifyCostRow(), previewCostImport()

### Community 31 - "sapCostMasterParser.ts"
Cohesion: 0.40
Nodes (5): RawRow, REQUIRED_HEADERS, SapCostSource, ParsedSheet, CurrencyCode

### Community 32 - "ValidationService.ts"
Cohesion: 0.33
Nodes (3): KNOWN_UNITS, Severity, ValidationIssue

### Community 33 - "Frontend — decisiones de diseño y movimiento"
Cohesion: 0.50
Nodes (3): Frontend — decisiones de diseño y movimiento, Identidad visual — "Taller Claro" (2026-12-02, vigente), Movimiento/interacción — "Vidrio" (2026-11-02)

## Knowledge Gaps
- **27 isolated node(s):** `npx`, `ImportService.importOneFormula`, `/src/main.tsx entry script`, `CurrencyService`, `ValidationService (traffic light)` (+22 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 255 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `CODIGO IP column (formula-cost link)` connect `Server Dependencies` to `sapCostMasterParser.ts`?**
  _High betweenness centrality (0.037) - this node is a cross-community bridge._
- **Are the 6 inferred relationships involving `bindEvents()` (e.g. with `closeDrawer()` and `exportConfig()`) actually correct?**
  _`bindEvents()` has 6 INFERRED edges - model-reasoned connections that need verification._
- **What connects `npx`, `ImportService.importOneFormula`, `/src/main.tsx entry script` to the rest of the system?**
  _27 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Forecast App Engine` be split into smaller, more focused modules?**
  _Cohesion score 0.05412293853073463 - nodes in this community are weakly interconnected._
- **Why does `decimal.js` connect `Costing Engine Core` to `ImportService.ts`, `genericFormulaParser.ts`, `API Routes & Database`, `Icons & Navigation`?**
  _High betweenness centrality (0.030) - this node is a cross-community bridge._
- **Should `ImportService.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11 - nodes in this community are weakly interconnected._
- **Should `Costing Engine Core` be split into smaller, more focused modules?**
  _Cohesion score 0.11829268292682926 - nodes in this community are weakly interconnected._