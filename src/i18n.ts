import { state } from './state';

const EN = {
  title: 'Save The Coast Line',
  subtitle: "Sea level rise on Israel's coast",
  view_2d: '2D', view_3d: '3D city', view_photo: 'Photoreal',
  search: 'Search a place', search_ph: 'Is my place safe? Type an address…', search_none: 'No match on the coast',
  tour: 'Fly the coast', tour_stop: 'Stop flight', orbit: 'Fly around here', drone: 'Drone mode',
  drone_help: 'W/S forward·back · A/D sideways · Q/E turn · R/F tilt · Shift = faster · Esc = exit',
  present: 'Present', about: 'About & method', lang_switch: 'עברית',
  sea_level: 'Sea level', vs_base: 'above 1995–2014 · Hadera', incl_storm: 'incl. {m} storm',
  land: 'Land under water', buildings: 'Buildings reached', roads: 'Roads reached', whole_coast: 'Whole coast, Zikim → Rosh HaNikra',
  year: 'Year', play: 'Play', pause: 'Pause', in_2000y: 'Committed over ~2,000 years',
  driver_scenario: 'IPCC scenario', driver_budget: 'CO₂ budget', driver_manual: 'Set it yourself',
  ssp119: 'Net zero by ~2050', ssp126: 'Paris: well below 2 °C', ssp245: 'Current policies', ssp370: 'High emissions', ssp585: 'Fossil-fuelled', ssp585_low: 'Fossil + ice-sheet collapse',
  ssp585_low_note: 'Low-confidence, high-impact: rapid Antarctic ice loss',
  range: 'Uncertainty', q0: 'Very low (5%)', q1: 'Low (17%)', q2: 'Median', q3: 'High (83%)', q4: 'Very high (95%)',
  budget_label: 'CO₂ the world still emits (from 2025)', budget_warm: 'Peak warming', budget_years: '≈ {n} years at today’s {r} Gt/yr',
  mark_15: '1.5 °C', mark_2: '2 °C', mark_now: 'Current policies', mark_fossil: 'Fossil-fuelled',
  manual_label: 'Sea level rise', storm: 'Storm on top',
  surge_calm: 'Calm', surge_tide: 'High tide', surge_winter: 'Winter storm', surge_severe: 'Severe storm', surge_extreme: 'Extreme storm',
  surge_note: 'Illustrative still-water levels incl. tide, surge and wave set-up',
  horizon: 'Horizon', h_year: 'By year', h_long: '2,000 years',
  compare: 'Compare futures', compare_note: 'Left of the line: net zero (SSP1-1.9). Right: fossil-fuelled (SSP5-8.5). Drag the line.',
  tab_place: 'This place', tab_emissions: 'Emissions → sea', tab_act: 'What can we do?', tab_data: 'Data',
  close: 'Close',
  // place
  place_here: 'At {site}', exposure_title: 'What the sea reaches here, by sea level', exposure_y: 'buildings', at_level: 'At today’s setting',
  when_floods: 'When does the sea get here?', reach_level: 'reached at +{m}', never: 'not by 2150',
  land_short: 'land', bld_short: 'buildings', road_short: 'roads',
  click_hint: 'Tip: click anywhere on the map to check that spot.',
  // popup
  pop_ground: 'Ground', pop_reach: 'Sea reaches this spot at', pop_flooded: 'Under water now: {d} deep', pop_dry: 'Dry at this setting',
  pop_high: 'Higher than 24 m or outside the coastal strip - safe from the sea.', pop_sea: 'Open sea',
  pop_year: 'First year it floods', pop_basin: 'Low ground, but cut off from the sea by higher land',
  // emissions
  em_intro: 'Every tonne of CO₂ adds warming, and warming adds sea level. Drag the budget to see the chain.',
  em_step1: 'CO₂ emitted from 2025', em_step2: 'Peak global warming', em_step3: 'Sea level here in 2100', em_step4: 'Sea level committed (~2,000 yr)',
  em_budget_left: 'Budget left for 1.5 °C', em_budget_gone: 'At today’s pace, gone in about {n} years.',
  em_long_note: 'Ice sheets respond slowly: what we emit this century keeps raising the sea for millennia.',
  em_chart: 'Sea level at Hadera in 2100, by peak warming (median & likely range)',
  // act
  act_intro: 'What if we change how we move, eat and power our homes? Here is what it saves - honestly scaled.',
  act_who: 'Who is doing it', who_me: 'Just me', who_seminar: 'Our seminar', who_uni: 'University', who_israel: 'All of Israel', who_world: 'Everyone on Earth',
  people: 'people',
  act_commute: 'Leave the car', act_km: 'Round trip per day', act_days: 'Days per week', act_by: 'Instead by',
  t_train: 'Train', t_lightrail: 'Light rail', t_bus: 'Bus', t_bike: 'Bike / walk', t_ebike: 'E-bike',
  act_flights: 'Skip flights', act_short: 'Return flights to Europe / year', act_long: 'Return flights to the USA / year',
  act_diet: 'Plant-based days', act_plant: 'Days per week (instead of meat-heavy)',
  act_energy: 'Home electricity', act_energy_pct: 'Saved or from rooftop solar',
  act_years: 'Kept up for', years: 'years',
  res_co2: 'CO₂ avoided', res_peryear: 'per person per year', res_ice: 'Arctic summer sea ice kept', res_water: 'Seawater kept out of the ocean (long run)',
  res_coast: 'Israeli coast kept dry (long run)', res_warming: 'Warming avoided',
  res_pools: '≈ {n} Olympic pools', res_honest: 'One person’s share is tiny - the sea responds to all of us together. That is exactly why collective choices (transit, clean grids, policy) matter.',
  res_vs: 'Average Israeli: about 6–7 t CO₂ a year',
  res_parts: 'Where the savings come from',
  part_commute: 'Commute', part_flights: 'Flights', part_diet: 'Food', part_energy: 'Electricity',
  // data
  data_gauge: 'Measured: Hadera tide gauge, then IPCC projections', data_trend: 'Measured trend: {r} mm per year (1995–2025)',
  data_co2: 'CO₂ in the air (Mauna Loa)', data_latest: 'Latest: {ppm} ppm ({m}/{y})',
  data_sources: 'Sources', observed: 'measured', median: 'median', likely: 'likely range',
  // about
  about_body: `
<p><b>What you see.</b> Blue areas are land that the Mediterranean would cover at the chosen sea level, using a 30 m “bare earth” elevation model of the coast. Water only spreads where it can actually flow from the sea, so low inland basins stay dry unless the sea reaches them.</p>
<p><b>Sea level.</b> IPCC AR6 projections for the Hadera tide gauge (including local land motion), relative to 1995–2014. “CO₂ budget” links emissions to warming using the IPCC remaining carbon budgets, then to sea level with the IPCC warming-level projections. The 2,000-year view uses IPCC ranges (2–3 m at 1.5 °C, 2–6 m at 2 °C, 19–22 m at 5 °C); levels in between are interpolated.</p>
<p><b>Limits.</b> This is a “bathtub” model: it ignores erosion, sea walls, drainage and future building. Elevation errors of about ±1 m matter most below +1 m. Storm levels are illustrative. Use it to explore and discuss, not to plan a specific property.</p>`,
  sources_list: `
<li>Elevation: DeltaDTM v1.1 - Pronk et al. 2024, Scientific Data (CC-BY 4.0)</li>
<li>Sea level projections: IPCC AR6, Garner et al. 2021 / Fox-Kemper et al. 2021, doi:10.5281/zenodo.6382554</li>
<li>Tide gauge: PSMSL, Hadera (station 1797)</li>
<li>CO₂: NOAA Global Monitoring Laboratory, Mauna Loa</li>
<li>Carbon budgets & warming: IPCC AR6 WG1 SPM (Table SPM.2, B.5.4); TCRE 0.45 °C / 1000 GtCO₂</li>
<li>Arctic sea ice: Notz & Stroeve 2016, Science · Long-term sea level per °C: Levermann et al. 2013, PNAS</li>
<li>Emission factors: UK DESNZ 2024; Israel Electricity Authority; Scarborough et al. 2023, Nature Food</li>
<li>Buildings, roads, map: © OpenStreetMap contributors, OpenFreeMap, OpenMapTiles</li>
<li>Terrain: AWS Terrain Tiles (Mapzen) · Satellite: Esri World Imagery · Photoreal: Google Map Tiles</li>`,
  // photoreal
  photo_title: 'Photoreal 3D (Google)', photo_body: 'Photoreal mode streams Google’s textured 3D city models and floods them with the same sea level. It needs your own free Google Maps API key with the “Map Tiles API” enabled. The key stays in this browser only.',
  photo_key: 'Google Maps API key', photo_go: 'Start photoreal', photo_help: 'How to get a key', photo_loading: 'Loading photoreal 3D…',
  photo_error: 'Could not load Google 3D tiles - check the key and that Map Tiles API is enabled.',
  photo_datum: 'Water height fine-tune',
  // story
  // time travel: the measured past and the warming control
  today: 'today', driver_warming: 'Warming °C',
  warm_label: 'Global warming above the pre-industrial level (1850–1900)',
  warm_now: 'So far ({y}): {v}', warm_per: '≈ {n} cm more sea by 2100 for each extra degree',
  era_measured: 'Measured', era_projected: 'Projection', era_warming: 'Warming', era_now: 'Now ({y})', era_path: 'This path leads to',
  era_nosea: 'No global sea-level record before {y}',
  vs_base_past: 'compared with 1995–2014 · global average, measured',
  hist_title: 'Since the industrial era: 1850 to today',
  hist_intro: 'Three measured records tell one story: CO₂ rises, the planet warms, the sea follows. The vertical line is the year on the slider.',
  hist_card_co2: 'ppm of CO₂, {p}% more than in 1850', hist_card_temp: 'warming in {y}, compared with 1850–1900', hist_card_sea: 'global sea level since {y}',
  hist_co2: 'CO₂ in the air (ppm)', hist_temp: 'Global temperature', hist_sea: 'Global sea level',
  hist_co2_note: 'Global average. The dashed line is {v} ppm, the level in 1750, before industry. Source: IPCC AR6 (Annex III), then NOAA Mauna Loa.',
  hist_temp_note: 'Compared with 1850–1900, the IPCC’s pre-industrial baseline. Dashed line: the 1.5 °C Paris limit. Source: IPCC AR6, then NOAA.',
  hist_sea_note: 'Global average, compared with 1995–2014. Tide gauges from {y} (Church & White 2011), then satellites (NOAA), as published by the US EPA. Before 1995 the map uses this global record, because Hadera has no earlier measurements.',
  btn_watch: 'Watch 300 years', btn_story: 'Guided story', btn_explore: 'Explore the map',
  welcome_lead: 'What will the rising sea do to Israel’s coast, and how much of that is still up to us?',
  w1_t: 'Travel in time', w1_b: 'Drag the year from 1850 to 2150. CO₂, warming and the sea move together.',
  w2_t: 'Choose a future', w2_b: 'Pick an emissions path or a level of warming. The map shows the land, buildings and roads the sea reaches.',
  w3_t: 'See what we can change', w3_b: 'Put two futures side by side, then test your own choices in the calculator.',
  welcome_note: 'Built on IPCC projections and real elevation data. An illustration for learning, not a tool for planning a property.',
  welcome_again: 'Show the intro again',
  s0_t: '1880: the starting line', s0_b: 'Coal is powering the first factories. CO₂ is at about 290 ppm and the global sea is about 20 cm lower than in our own time. From here on, everything is measured.',
  err_webgl_t: 'This device cannot draw the 3D map', err_webgl_b: 'The map needs WebGL, which this browser or computer does not support. Try an up-to-date Chrome, Edge, Firefox or Safari, or open the classic version, which works everywhere.',
  err_load_t: 'The coast did not load', err_load_b: 'Check the internet connection and try again.', err_classic: 'Open the classic version', err_reload: 'Try again',
  story_next: 'Next', story_prev: 'Back', story_exit: 'Exit',
  s1_t: 'One coast, 190 km', s1_b: 'From the chalk cliffs of Rosh HaNikra to the dunes of Zikim, most Israelis live within a short drive of this sea.',
  s2_t: 'It is already rising', s2_b: 'The Hadera tide gauge has measured about 4 mm a year since 1995 - roughly 12 cm in 30 years.',
  s3_t: '2050: the beaches go first', s3_b: 'By mid-century, every scenario gives about +0.2 to 0.3 m. Beaches and river mouths narrow; winter storms reach further.',
  s4_t: '2100: our choice', s4_b: 'With a winter storm on top. Left of the line: a net-zero world. Right: fossil fuels. Drag the line - the difference is decided this century.',
  s5_t: 'Storms ride on top', s5_b: 'A winter storm on a higher sea pushes water into ports, roads and the Kishon valley.',
  s6_t: 'The long tail', s6_b: 'If Antarctic ice sheets destabilise, sea level could pass +1.5 m by 2100 and keep accelerating. Low confidence - but high impact.',
  s7_t: 'Committed for 2,000 years', s7_b: 'Ice sheets respond slowly. At about 2.7 °C the sea keeps rising for millennia - several metres at Old Akko, Haifa Bay and Jaffa.',
  s8_t: 'What we can still change', s8_b: 'Every 0.1 °C avoided means tens of centimetres less sea in the long run. Compare net zero with fossil fuels, then open the calculator and see what our seminar could do.',
  loading: 'Loading the coast…', toast_photo_back: 'Back to the 3D city view',
  legend_depth: 'Water depth', legend_saved: 'Saved if we cut emissions',
  layers: 'Layers', base_map: 'Plain map', base_sat: 'Satellite', show_buildings: '3D buildings',
  share: 'Copy link', copied: 'Link copied', shot: 'Save image',
  more_opts: 'Storm, horizon & compare',
  vs: 'vs', style_real: 'Real elevation', style_illus: 'Illustration', style_classic: 'Classic',
  style_classic_note: 'Classic: the original Rising Tides water - the whole coastline moves inland by a set distance per metre of rise, rivers fill, waves roll in. An illustration, not a forecast.',
  legend_classic: 'Classic drawing from the original lab (illustration)',
  style_note: 'Real elevation: only land below the water level floods. Illustration: also moves the shoreline inland by erosion, like the original lab.',
  style_illus_note: 'Illustration: besides flooding low ground, the shoreline is pushed inland by erosion - about 12 to 220 m per metre of sea rise depending on the beach slope (from the original lab). Good for picturing the change; not a precise forecast.',
  legend_new_sea: 'Sea after the rise', legend_edge: "Water's edge", legend_today: 'Coastline today', legend_bld: 'Building reached (sinks as water rises)',
  legend_illus: 'Includes shoreline erosion (illustration)',
  saved_land: 'Land saved', saved_bld: 'Buildings saved', saved_road: 'Roads saved', saved_scope: 'Net zero vs fossil fuels, whole coast',
  swipe_low: 'Net zero (SSP1-1.9)', swipe_high: 'Fossil-fuelled (SSP5-8.5)', swipe_drag: 'Drag to compare',
  pop_erosion: 'Erosion reaches it at', pop_dist: '{m} m from today’s shore · shore retreats ~{r} m per metre of rise', pop_eroded: 'Lost to the sea (erosion, illustration)',
  tab_learn: 'Learn', tab_research: 'Research & SDGs', rs_intro: 'How this project connects to the UN Sustainable Development Goals, where Israel\'s data centres stand against the rising sea, and the research behind the numbers.',
  rs_sdgs: 'UN Sustainable Development Goals', rs_un: 'UN goal page', rs_see: 'See it in the app',
  rs_dc: 'Data centres & the rising sea', rs_dc_intro: 'Data centres run for decades, use lots of power and often water, and some sit by the coast near ports and cable landings. Each site is rated with the app\'s elevation data (worst point within 400 m).',
  dc_check: 'Check a site for a new data centre', dc_click: 'Click anywhere on the map to check it',
  rs_site: 'Site', rs_status: 'Status', rs_risk: 'Sea risk', rs_existing: 'Existing', rs_planned: 'Planned / examined',
  rs_red: 'Do not build', rs_amber: 'Caution', rs_green: 'Better choice',
  rs_dc_note: 'Locations are approximate (city / industrial-zone level) from public listings. Red: reachable this century with a storm, or under 300 m from shore. Amber: inside the long-term committed rise or under 1 km from shore.',
  show_dc: 'Data centres', ly_base: 'Base map', ly_pins: 'Place names', ly_sea: 'Sea-level risk', ly_risk: 'Places at risk', ly_underwater: 'Already under the sea', ly_infra: 'Infrastructure', ly_pollution: 'Pollution', ly_nature: 'Nature', ly_all: 'Show all', ly_none: 'Hide all',
  ride_train: 'Ride the train', tr_title: 'Coastal railway · University of Haifa train', tr_done: 'End of the line - Ashkelon',
  tour_title: 'Fast flight along the coast', tour_pause: 'Pause', tour_go: 'Continue', tour_next: 'Next stop', tour_exit: 'End (Esc)', tour_done: 'Tour finished - Zikim',
  rs_l1: 'floods below 1 m', rs_safe: 'safe', st_safe: 'Track here is on high ground - safe from the sea',
  st_under: 'Track here is under water now: {m} deep', st_reach: 'The sea reaches the track here at {m}', st_evidence: 'Evidence: {p}',
  fly_plane: 'Fly the plane', fl_title: 'University of Haifa · flight', fl_cam: 'Camera', fl_exit: 'Land (Esc)',
  fl_speed: 'Speed', fl_alt: 'Height', fl_hdg: 'Heading', fl_thr: 'Throttle',
  fl_help: 'W/S or ↑/↓ climb · A/D or ←/→ turn · Shift/Space faster · Ctrl slower · Q/E rudder · , / . change year · C camera · Esc land',
  fl_wet: 'Under water here: {d} deep', fl_dry: 'Dry here: {d} above the water', fl_sea: 'Over the open sea', fl_high: 'High ground - safe from the sea',
  fl_crash: 'Splash! Too low - pulling back up', show_hotspots: 'Danger & underwater sites', reports: 'Climate reports',
  classic: 'Classic lab', classic_hint: 'The original Rising Tides lab: animated flood map, 3D coastal twin and seminar sites',
};

type Key = keyof typeof EN;

const HE: Partial<Record<Key, string>> = {
  title: 'להציל את קו החוף', subtitle: 'עליית מפלס הים בחופי ישראל',
  view_2d: 'דו־ממד', view_3d: 'עיר בתלת־ממד', view_photo: 'פוטו־ריאליסטי',
  search: 'חיפוש מקום', search_ph: 'האם הבית שלי בטוח? הקלידו כתובת…', search_none: 'לא נמצא מקום על החוף',
  tour: 'טיסה לאורך החוף', tour_stop: 'עצירת הטיסה', orbit: 'טיסה סביב המקום', drone: 'מצב רחפן',
  drone_help: 'W/S קדימה·אחורה · A/D הצידה · Q/E סיבוב · R/F הטיה · Shift מהר · Esc יציאה',
  present: 'הצגה', about: 'אודות ושיטה', lang_switch: 'English',
  sea_level: 'מפלס הים', vs_base: 'מעל ממוצע 1995–2014 · חדרה', incl_storm: 'כולל סערה {m}',
  land: 'שטח מוצף', buildings: 'מבנים שהים מגיע אליהם', roads: 'כבישים מוצפים', whole_coast: 'כל החוף, מזיקים עד ראש הנקרה',
  year: 'שנה', play: 'הפעלה', pause: 'עצירה', in_2000y: 'עלייה מחויבת לאורך כ־2,000 שנה',
  driver_scenario: 'תרחיש IPCC', driver_budget: 'תקציב פחמן', driver_manual: 'בחירה ידנית',
  ssp119: 'אפס נטו עד ~2050', ssp126: 'פריז: הרבה מתחת ל־2°', ssp245: 'המדיניות הנוכחית', ssp370: 'פליטות גבוהות', ssp585: 'דלק מאובנים', ssp585_low: 'מאובנים + קריסת קרחונים',
  ssp585_low_note: 'ודאות נמוכה, השפעה גבוהה: אובדן מהיר של קרח באנטארקטיקה',
  range: 'אי־ודאות', q0: 'נמוך מאוד (5%)', q1: 'נמוך (17%)', q2: 'חציון', q3: 'גבוה (83%)', q4: 'גבוה מאוד (95%)',
  budget_label: 'CO₂ שהעולם עוד יפלוט (מ־2025)', budget_warm: 'שיא ההתחממות', budget_years: '≈ {n} שנים בקצב הנוכחי של {r} גיגה־טון בשנה',
  mark_15: '1.5°', mark_2: '2°', mark_now: 'מדיניות נוכחית', mark_fossil: 'דלק מאובנים',
  manual_label: 'עליית מפלס', storm: 'סערה מעל',
  surge_calm: 'רגוע', surge_tide: 'גאות', surge_winter: 'סערת חורף', surge_severe: 'סערה קשה', surge_extreme: 'סערה קיצונית',
  surge_note: 'מפלסים להמחשה, כולל גאות, נחשול סערה והצטברות גלים',
  horizon: 'טווח זמן', h_year: 'לפי שנה', h_long: '2,000 שנה',
  compare: 'השוואת עתידים', compare_note: 'משמאל לקו: אפס נטו (SSP1-1.9). מימין: דלק מאובנים (SSP5-8.5). גררו את הקו.',
  tab_place: 'המקום הזה', tab_emissions: 'פליטות ← ים', tab_act: 'מה אפשר לעשות?', tab_data: 'נתונים',
  close: 'סגירה',
  place_here: 'ב{site}', exposure_title: 'למה הים מגיע כאן, לפי מפלס', exposure_y: 'מבנים', at_level: 'במצב הנוכחי',
  when_floods: 'מתי הים יגיע לכאן?', reach_level: 'מוצף ב־+{m}', never: 'לא עד 2150',
  land_short: 'שטח', bld_short: 'מבנים', road_short: 'כבישים',
  click_hint: 'טיפ: לחצו בכל מקום במפה כדי לבדוק אותו.',
  pop_ground: 'גובה הקרקע', pop_reach: 'הים מגיע לנקודה הזו ב־', pop_flooded: 'מוצף עכשיו: עומק {d}', pop_dry: 'יבש במצב הזה',
  pop_high: 'גבוה מ־24 מ׳ או מחוץ לרצועת החוף - מוגן מהים.', pop_sea: 'ים פתוח',
  pop_year: 'השנה הראשונה שבה מוצף', pop_basin: 'קרקע נמוכה, אבל מנותקת מהים על ידי שטח גבוה יותר',
  em_intro: 'כל טון CO₂ מוסיף התחממות, וההתחממות מוסיפה מפלס ים. גררו את התקציב כדי לראות את השרשרת.',
  em_step1: 'CO₂ שנפלט מ־2025', em_step2: 'שיא ההתחממות העולמית', em_step3: 'מפלס הים כאן ב־2100', em_step4: 'עלייה מחויבת (~2,000 שנה)',
  em_budget_left: 'התקציב שנותר ל־1.5°', em_budget_gone: 'בקצב הנוכחי ייגמר בעוד כ־{n} שנים.',
  em_long_note: 'יריעות הקרח מגיבות לאט: מה שנפלוט במאה הזו ימשיך להעלות את הים במשך אלפי שנים.',
  em_chart: 'מפלס הים בחדרה ב־2100 לפי שיא ההתחממות (חציון וטווח סביר)',
  act_intro: 'מה אם נשנה איך אנחנו נוסעים, אוכלים ומפעילים את הבית? הנה מה שזה חוסך - בקנה מידה כן.',
  act_who: 'מי עושה את זה', who_me: 'רק אני', who_seminar: 'הסמינר שלנו', who_uni: 'האוניברסיטה', who_israel: 'כל ישראל', who_world: 'כל האנושות',
  people: 'אנשים',
  act_commute: 'לוותר על הרכב', act_km: 'הלוך־חזור ביום', act_days: 'ימים בשבוע', act_by: 'במקום זאת',
  t_train: 'רכבת', t_lightrail: 'רכבת קלה', t_bus: 'אוטובוס', t_bike: 'אופניים / הליכה', t_ebike: 'אופניים חשמליים',
  act_flights: 'לוותר על טיסות', act_short: 'טיסות הלוך־חזור לאירופה בשנה', act_long: 'טיסות הלוך־חזור לארה״ב בשנה',
  act_diet: 'ימים צמחוניים', act_plant: 'ימים בשבוע (במקום תפריט עתיר בשר)',
  act_energy: 'חשמל ביתי', act_energy_pct: 'נחסך או מסולארי על הגג',
  act_years: 'לאורך', years: 'שנים',
  res_co2: 'CO₂ שנחסך', res_peryear: 'לאדם בשנה', res_ice: 'קרח ים ארקטי שנשמר', res_water: 'מי ים שלא נוספו לאוקיינוס (בטווח הארוך)',
  res_coast: 'חוף ישראלי שנשאר יבש (בטווח הארוך)', res_warming: 'התחממות שנמנעה',
  res_pools: '≈ {n} בריכות אולימפיות', res_honest: 'החלק של אדם אחד זעיר - הים מגיב לכולנו יחד. בדיוק בגלל זה בחירות משותפות (תחבורה ציבורית, חשמל נקי, מדיניות) חשובות.',
  res_vs: 'ישראלי ממוצע: כ־6–7 טון CO₂ בשנה',
  res_parts: 'מאיפה מגיע החיסכון',
  part_commute: 'נסיעות', part_flights: 'טיסות', part_diet: 'אוכל', part_energy: 'חשמל',
  data_gauge: 'נמדד: מד הגאות בחדרה, ואחריו תחזיות IPCC', data_trend: 'מגמה נמדדת: {r} מ״מ בשנה (1995–2025)',
  data_co2: 'CO₂ באוויר (מאונה לואה)', data_latest: 'עדכני: {ppm} ppm ({m}/{y})',
  data_sources: 'מקורות', observed: 'נמדד', median: 'חציון', likely: 'טווח סביר',
  about_body: `
<p><b>מה רואים.</b> האזורים הכחולים הם יבשה שהים התיכון יכסה במפלס שנבחר, לפי מודל גובה "קרקע חשופה" ברזולוציה של 30 מ׳. המים מתפשטים רק לאן שהם באמת יכולים לזרום מהים, כך שאגנים נמוכים בפנים הארץ נשארים יבשים אם הים לא מגיע אליהם.</p>
<p><b>מפלס הים.</b> תחזיות IPCC AR6 למד הגאות בחדרה (כולל תנועת קרקע מקומית), ביחס ל־1995–2014. "תקציב פחמן" מקשר פליטות להתחממות לפי תקציבי הפחמן של IPCC, ואז למפלס הים לפי תחזיות לפי רמת התחממות. תצוגת 2,000 השנים משתמשת בטווחי IPCC (2–3 מ׳ ב־1.5°, 2–6 מ׳ ב־2°, 19–22 מ׳ ב־5°); ערכי ביניים מחושבים באינטרפולציה.</p>
<p><b>מגבלות.</b> זהו מודל "אמבטיה": הוא מתעלם מסחף, חומות ים, ניקוז ובנייה עתידית. שגיאות גובה של כ־±1 מ׳ משמעותיות במיוחד מתחת ל־+1 מ׳. מפלסי הסערה להמחשה בלבד. השתמשו בו כדי לחקור ולדון, לא לתכנון נכס מסוים.</p>`,
  photo_title: 'תלת־ממד פוטו־ריאליסטי (Google)', photo_body: 'המצב הפוטו־ריאליסטי מציג את מודלי הערים התלת־ממדיים של Google ומציף אותם באותו מפלס. נדרש מפתח API חינמי של Google Maps עם “Map Tiles API” פעיל. המפתח נשמר רק בדפדפן הזה.',
  photo_key: 'מפתח Google Maps API', photo_go: 'הפעלה', photo_help: 'איך משיגים מפתח', photo_loading: 'טוען תלת־ממד פוטו־ריאליסטי…',
  photo_error: 'לא ניתן לטעון את אריחי התלת־ממד של Google - בדקו את המפתח ושה־Map Tiles API פעיל.',
  photo_datum: 'כיוון עדין של גובה המים',
  today: 'היום', driver_warming: 'התחממות ‎°C',
  warm_label: 'התחממות עולמית מעל הרמה הטרום־תעשייתית (1850–1900)',
  warm_now: 'עד כה ({y}): {v}', warm_per: '≈ {n} ס״מ נוספים של ים עד 2100 לכל מעלה נוספת',
  era_measured: 'נמדד', era_projected: 'תחזית', era_warming: 'התחממות', era_now: 'כיום ({y})', era_path: 'המסלול הזה מוביל ל־',
  era_nosea: 'אין רישום עולמי של מפלס הים לפני {y}',
  vs_base_past: 'בהשוואה ל־1995–2014 · ממוצע עולמי, נמדד',
  hist_title: 'מאז העידן התעשייתי: מ־1850 ועד היום',
  hist_intro: 'שלוש סדרות מדידה מספרות סיפור אחד: ה־CO₂ עולה, כדור הארץ מתחמם, והים עולה בעקבותיו. הקו האנכי מסמן את השנה שבסרגל.',
  hist_card_co2: 'חלקים למיליון של CO₂, {p}% יותר מב־1850', hist_card_temp: 'התחממות ב־{y}, בהשוואה ל־1850–1900', hist_card_sea: 'מפלס הים העולמי מאז {y}',
  hist_co2: 'CO₂ באוויר (חלקים למיליון)', hist_temp: 'הטמפרטורה העולמית', hist_sea: 'מפלס הים העולמי',
  hist_co2_note: 'ממוצע עולמי. הקו המקווקו הוא {v} חלקים למיליון, הרמה ב־1750, לפני התיעוש. מקור: IPCC AR6 (נספח III), ואחריו NOAA מאונה לואה.',
  hist_temp_note: 'בהשוואה ל־1850–1900, קו הבסיס הטרום־תעשייתי של ה־IPCC. הקו המקווקו: גבול 1.5° של הסכם פריז. מקור: IPCC AR6, ואחריו NOAA.',
  hist_sea_note: 'ממוצע עולמי, בהשוואה ל־1995–2014. מדי גאות מ־{y} (Church & White 2011), ואחריהם לוויינים (NOAA), כפי שפרסמה ה־EPA האמריקאית. לפני 1995 המפה משתמשת ברישום העולמי הזה, כי בחדרה אין מדידות מוקדמות יותר.',
  btn_watch: 'צפו ב־300 שנה', btn_story: 'סיפור מודרך', btn_explore: 'לחקור את המפה',
  welcome_lead: 'מה יעשה הים העולה לחוף של ישראל, וכמה מזה עדיין תלוי בנו?',
  w1_t: 'מסע בזמן', w1_b: 'גררו את השנה מ־1850 עד 2150. ה־CO₂, ההתחממות והים זזים יחד.',
  w2_t: 'בחרו עתיד', w2_b: 'בחרו מסלול פליטות או רמת התחממות. המפה מראה את השטח, המבנים והכבישים שהים מגיע אליהם.',
  w3_t: 'ראו מה אפשר לשנות', w3_b: 'השוו שני עתידים זה לצד זה, ואז בדקו את הבחירות שלכם במחשבון.',
  welcome_note: 'מבוסס על תחזיות ה־IPCC ועל נתוני גובה אמיתיים. המחשה ללמידה, לא כלי לתכנון נכס.',
  welcome_again: 'להציג שוב את הפתיחה',
  s0_t: '1880: קו הזינוק', s0_b: 'הפחם מניע את המפעלים הראשונים. ה־CO₂ עומד על כ־290 חלקים למיליון, והים העולמי נמוך בכ־20 ס״מ מאשר בימינו. מכאן והלאה הכול נמדד.',
  err_webgl_t: 'המכשיר הזה לא יכול להציג את מפת התלת־ממד', err_webgl_b: 'המפה צריכה WebGL, שהדפדפן או המחשב הזה לא תומכים בו. נסו גרסה עדכנית של Chrome, Edge, Firefox או Safari, או פתחו את הגרסה הקלאסית, שעובדת בכל מקום.',
  err_load_t: 'החוף לא נטען', err_load_b: 'בדקו את החיבור לאינטרנט ונסו שוב.', err_classic: 'לפתוח את הגרסה הקלאסית', err_reload: 'לנסות שוב',
  story_next: 'הבא', story_prev: 'הקודם', story_exit: 'יציאה',
  s1_t: 'חוף אחד, 190 ק״מ', s1_b: 'מצוקי הגיר של ראש הנקרה ועד דיונות זיקים - רוב הישראלים גרים במרחק נסיעה קצרה מהים הזה.',
  s2_t: 'הים כבר עולה', s2_b: 'מד הגאות בחדרה מדד עלייה של כ־4 מ״מ בשנה מאז 1995 - כ־12 ס״מ ב־30 שנה.',
  s3_t: '2050: החופים ראשונים', s3_b: 'עד אמצע המאה כל התרחישים נותנים כ־0.2–0.3 מ׳. החופים ושפכי הנחלים מצטמצמים; סערות החורף מגיעות רחוק יותר.',
  s4_t: '2100: הבחירה שלנו', s4_b: 'עם סערת חורף מעל. משמאל לקו: עולם של אפס נטו. מימין: דלק מאובנים. גררו את הקו - ההבדל נקבע במאה הזו.',
  s5_t: 'סערות מעל הכול', s5_b: 'סערת חורף על ים גבוה יותר דוחפת מים לנמלים, לכבישים ולעמק הקישון.',
  s6_t: 'הזנב הארוך', s6_b: 'אם יריעות הקרח באנטארקטיקה יתערערו, המפלס עלול לעבור +1.5 מ׳ עד 2100 ולהמשיך להאיץ. ודאות נמוכה - אבל השפעה גבוהה.',
  s7_t: 'מחויבים ל־2,000 שנה', s7_b: 'יריעות הקרח מגיבות לאט. בהתחממות של כ־2.7° הים ממשיך לעלות במשך אלפי שנים - כמה מטרים בעכו העתיקה, במפרץ חיפה וביפו.',
  s8_t: 'מה עוד אפשר לשנות', s8_b: 'כל 0.1° שנמנע פירושו עשרות סנטימטרים פחות ים בטווח הארוך. השוו אפס נטו מול דלק מאובנים, ואז פתחו את המחשבון וראו מה הסמינר שלנו יכול לעשות.',
  loading: 'טוען את החוף…', toast_photo_back: 'חזרה לתצוגת העיר בתלת־ממד',
  legend_depth: 'עומק המים', legend_saved: 'ניצל אם נפחית פליטות',
  layers: 'שכבות', base_map: 'מפה רגילה', base_sat: 'לוויין', show_buildings: 'מבנים בתלת־ממד',
  share: 'העתקת קישור', copied: 'הקישור הועתק', shot: 'שמירת תמונה',
  more_opts: 'סערה, טווח זמן והשוואה',
  vs: 'מול', style_real: 'גובה אמיתי', style_illus: 'המחשה', style_classic: 'קלאסי',
  style_classic_note: 'קלאסי: המים של המעבדה המקורית - כל קו החוף נע פנימה במרחק קבוע לכל מטר עלייה, הנחלים מתמלאים והגלים מתגלגלים. המחשה, לא תחזית.',
  legend_classic: 'ציור קלאסי מהמעבדה המקורית (המחשה)',
  style_note: 'גובה אמיתי: מוצף רק שטח שנמוך ממפלס המים. המחשה: גם קו החוף נסוג פנימה בגלל סחף, כמו במעבדה המקורית.',
  style_illus_note: 'המחשה: מלבד הצפת שטחים נמוכים, קו החוף נדחק פנימה בגלל סחף - כ־12 עד 220 מ׳ לכל מטר עליית מפלס, לפי שיפוע החוף (מהמעבדה המקורית). טוב כדי לדמיין את השינוי; לא תחזית מדויקת.',
  legend_new_sea: 'הים אחרי העלייה', legend_edge: 'קו המים', legend_today: 'קו החוף היום', legend_bld: 'מבנה שהים הגיע אליו (שוקע כשהמים עולים)',
  legend_illus: 'כולל נסיגת חוף בגלל סחף (המחשה)',
  saved_land: 'שטח שניצל', saved_bld: 'מבנים שניצלו', saved_road: 'כבישים שניצלו', saved_scope: 'אפס נטו מול דלק מאובנים, כל החוף',
  swipe_low: 'אפס נטו (SSP1-1.9)', swipe_high: 'דלק מאובנים (SSP5-8.5)', swipe_drag: 'גררו להשוואה',
  pop_erosion: 'הסחף מגיע לכאן ב־', pop_dist: '{m} מ׳ מקו החוף היום · החוף נסוג כ־{r} מ׳ לכל מטר עלייה', pop_eroded: 'אבד לים (סחף, המחשה)',
  tab_learn: 'ללמוד', tab_research: 'מחקר ויעדי קיימות', rs_intro: 'איך הפרויקט מתחבר ליעדי הפיתוח בר־הקיימא של האו״ם, איפה עומדות חוות השרתים של ישראל מול הים העולה, והמחקר שמאחורי המספרים.',
  rs_sdgs: 'יעדי הפיתוח בר־הקיימא של האו״ם', rs_un: 'עמוד היעד באו״ם', rs_see: 'לראות באפליקציה',
  rs_dc: 'חוות שרתים והים העולה', rs_dc_intro: 'חוות שרתים פועלות עשרות שנים, צורכות הרבה חשמל ולעתים מים, וחלקן יושבות ליד החוף, קרוב לנמלים ולנחיתות כבלים. כל אתר מדורג לפי נתוני הגובה של האפליקציה (הנקודה הגרועה ברדיוס 400 מ׳).',
  dc_check: 'בדיקת אתר לחוות שרתים חדשה', dc_click: 'לחצו בכל מקום במפה כדי לבדוק אותו',
  rs_site: 'אתר', rs_status: 'מצב', rs_risk: 'סיכון מהים', rs_existing: 'קיים', rs_planned: 'מתוכנן / בבדיקה',
  rs_red: 'לא לבנות', rs_amber: 'זהירות', rs_green: 'מתאים יותר',
  rs_dc_note: 'המיקומים משוערים (ברמת עיר / אזור תעשייה) לפי רשימות פומביות. אדום: הים עלול להגיע במאה הזו עם סערה, או פחות מ־300 מ׳ מהחוף. כתום: בתוך העלייה המחויבת לטווח הארוך או פחות מק״מ מהחוף.',
  show_dc: 'חוות שרתים', ly_base: 'מפת בסיס', ly_pins: 'שמות מקומות', ly_sea: 'סיכון מעליית הים', ly_risk: 'מקומות בסיכון', ly_underwater: 'כבר מתחת לים', ly_infra: 'תשתיות', ly_pollution: 'זיהום', ly_nature: 'טבע', ly_all: 'הצגת הכול', ly_none: 'הסתרת הכול',
  ride_train: 'נסיעה ברכבת', tr_title: 'מסילת החוף · רכבת אוניברסיטת חיפה', tr_done: 'סוף הקו - אשקלון',
  tour_title: 'טיסה מהירה לאורך החוף', tour_pause: 'עצירה', tour_go: 'המשך', tour_next: 'התחנה הבאה', tour_exit: 'סיום (Esc)', tour_done: 'הסיור הסתיים - זיקים',
  rs_l1: 'מוצף מתחת ל־1 מ׳', rs_safe: 'בטוח', st_safe: 'המסילה כאן על קרקע גבוהה - מוגנת מהים',
  st_under: 'המסילה כאן מתחת למים עכשיו: עומק {m}', st_reach: 'הים מגיע למסילה כאן ב־{m}', st_evidence: 'ראיות: {p}',
  fly_plane: 'טיסה במטוס', fl_title: 'אוניברסיטת חיפה · טיסה', fl_cam: 'מצלמה', fl_exit: 'נחיתה (Esc)',
  fl_speed: 'מהירות', fl_alt: 'גובה', fl_hdg: 'כיוון', fl_thr: 'מצערת',
  fl_help: 'W/S או ↑/↓ טיפוס · A/D או ←/→ פנייה · Shift/רווח מהר יותר · Ctrl לאט יותר · Q/E הגה כיוון · , / . שינוי שנה · C מצלמה · Esc נחיתה',
  fl_wet: 'מוצף כאן: עומק {d}', fl_dry: 'יבש כאן: {d} מעל המים', fl_sea: 'מעל הים הפתוח', fl_high: 'קרקע גבוהה - מוגנת מהים',
  fl_crash: 'פלאש! נמוך מדי - מושכים למעלה', show_hotspots: 'אתרים בסכנה ואתרים תת־ימיים', reports: 'דוחות אקלים',
  classic: 'המעבדה הקלאסית', classic_hint: 'המעבדה המקורית: מפת הצפה מונפשת, תאום חוף בתלת־ממד ואתרי הסמינר',
};

export function t(key: Key, vars?: Record<string, string | number>): string {
  let s = (state.lang === 'he' ? HE[key] : undefined) ?? EN[key] ?? key;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, String(v));
  return s;
}
export type { Key };

export function fmt(n: number, digits = 0): string {
  return new Intl.NumberFormat(state.lang === 'he' ? 'he-IL' : 'en-US', { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(n);
}
/** Keeps a number with its sign and Latin unit in left-to-right order inside right-to-left text ("+2.7", not "2.7+"). */
export function ltr(s: string): string { return state.lang === 'he' ? `\u2066${s}\u2069` : s; }
/** Signed metres, e.g. "+0.57 m" / "+0.57 מ׳" */
export function meters(m: number, digits = 2): string {
  const u = state.lang === 'he' ? ' מ׳' : ' m';
  return ltr((m >= 0 ? '+' : '−') + fmt(Math.abs(m), digits)) + u;
}
/** Signed degrees of warming, e.g. "+2.7 °C" */
export function deg(c: number, digits = 1): string {
  const r = Number(c.toFixed(digits));
  return ltr(`${r >= 0 ? '+' : '−'}${fmt(Math.abs(r), digits)} °C`);
}
export function siteName(s: { en: string; he: string }) { return state.lang === 'he' ? s.he : s.en; }
export function siteTag(s: { tag_en: string; tag_he: string }) { return state.lang === 'he' ? s.tag_he : s.tag_en; }
/** Compact number with unit suffix for big values. */
export function big(n: number, digits = 1): string {
  const a = Math.abs(n);
  const he = state.lang === 'he';
  if (a >= 1e12) return fmt(n / 1e12, digits) + (he ? ' טריליון' : ' trillion');
  if (a >= 1e9) return fmt(n / 1e9, digits) + (he ? ' מיליארד' : ' billion');
  if (a >= 1e6) return fmt(n / 1e6, digits) + (he ? ' מיליון' : ' million');
  if (a >= 1e4) return fmt(n / 1e3, 0) + (he ? ' אלף' : 'k');
  if (a >= 100) return fmt(n, 0);
  if (a >= 1) return fmt(n, 1);
  if (a === 0) return '0';
  if (a >= 0.001) return fmt(n, Math.max(2, -Math.floor(Math.log10(a)) + 1));
  // tiny numbers: 4.5 × 10⁻¹⁰
  const e = Math.floor(Math.log10(a));
  const sup = String(e).split('').map((c) => '⁻⁰¹²³⁴⁵⁶⁷⁸⁹'['-0123456789'.indexOf(c)]).join('');
  return `${fmt(n / 10 ** e, 1)} × 10${sup}`;
}
