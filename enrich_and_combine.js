const fs = require('fs');
const path = require('path');

function parseCSV(text) {
  const rows = [];
  let entry = [];
  let cell = '';
  let insideQuote = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const nextChar = text[i + 1];

    if (char === '\"' && insideQuote && nextChar === '\"') {
      cell += '\"';
      i++;
    } else if (char === '\"') {
      insideQuote = !insideQuote;
    } else if (char === ',' && !insideQuote) {
      entry.push(cell);
      cell = '';
    } else if ((char === '\r' || char === '\n') && !insideQuote) {
      if (char === '\r' && nextChar === '\n') i++;
      entry.push(cell);
      if (entry.some(c => c.trim() !== '')) rows.push(entry);
      entry = [];
      cell = '';
    } else {
      cell += char;
    }
  }
  if (cell.length > 0 || entry.length > 0) {
    entry.push(cell);
    rows.push(entry);
  }
  const headers = rows.shift().map(h => h.replace(/^\uFEFF/, '').trim());
  return {
    headers,
    rows: rows.map(r => {
      const item = {};
      headers.forEach((h, idx) => item[h] = r[idx] !== undefined ? r[idx] : '');
      return item;
    })
  };
}

function escapeCSV(val) {
  if (val === null || val === undefined) return '';
  const str = String(val);
  if (str.includes(',') || str.includes('\"') || str.includes('\n') || str.includes('\r')) {
    return '\"' + str.replace(/\"/g, '\"\"') + '\"';
  }
  return str;
}

function cleanTitleWord(w) {
  if (!w) return '';
  return w.charAt(0).toUpperCase() + w.slice(1);
}

function generateMicrostockMetadata(r) {
  const industry = r.industry || 'Business';
  const symbolConcept = r.symbol_concept || r.symbol_code || 'Icon';
  const brand = r.brand_name || '';

  // Clean symbol for title
  let symClean = symbolConcept
    .replace(/^(one|a|an|two|three|four)\s+/i, '')
    .split(/\s+/).slice(0, 3).map(cleanTitleWord).join(' ');

  // Full Title (70-100 chars, ideal for Shutterstock / Freepik / Getty)
  let title = `Rusty Grunge ${industry} Logo, Standalone ${symClean} Icon and Wordmark Vector`;
  if (title.length > 120) {
    title = `Rustic ${industry} Logo, ${symClean} Icon and Wordmark Vector`;
  }

  // Short Title (Strictly <= 70 chars for Adobe Stock limit)
  let titleShort = `Vintage ${industry} Logo, Rusty ${symClean} Icon Vector`;
  if (titleShort.length > 70) {
    titleShort = `Rusty ${industry} Logo, ${symClean} Icon Vector`;
  }
  if (titleShort.length > 70) {
    titleShort = `Vintage ${industry} Logo, Retro Icon Vector`;
  }

  // Enhanced Keywords (Top 10 priority + secondary + industry tags)
  const existingKw = (r.keywords || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
  
  // High impact base keywords
  const basePriority = [
    industry.toLowerCase(),
    'logo',
    'rustic logo',
    'vintage',
    'retro',
    'rusty grunge logo',
    'icon and wordmark',
    'minimal rustic branding',
    'standalone icon',
    'distressed vector'
  ];

  // Industry-specific semantic tags
  const indKwMap = {
    'bbq & grill': ['bbq', 'barbecue', 'grill', 'smokehouse', 'steakhouse', 'meat', 'beef', 'steak', 'pork', 'butcher', 'food', 'restaurant', 'pitmaster'],
    'craft brewery': ['beer', 'brewery', 'craft beer', 'alehouse', 'brewhouse', 'ale', 'hops', 'malt', 'pub', 'tavern', 'bar', 'drink', 'beverage'],
    'coffee roastery': ['coffee', 'roastery', 'cafe', 'espresso', 'coffee shop', 'beans', 'roast', 'barista', 'brew', 'cappuccino', 'latte', 'drink'],
    'barbershop': ['barber', 'barbershop', 'haircut', 'shave', 'grooming', 'razor', 'mustache', 'beard', 'salon', 'gentleman', 'hairdresser'],
    'motorcycle garage': ['motorcycle', 'garage', 'chopper', 'biker', 'motorbike', 'custom bike', 'mechanic', 'piston', 'workshop', 'speed', 'rider'],
    'auto repair': ['auto repair', 'mechanic', 'garage', 'automotive', 'car service', 'wrench', 'workshop', 'engine', 'vehicle', 'repair shop'],
    'outdoor gear': ['outdoor', 'adventure', 'camping', 'hiking', 'mountain', 'nature', 'explore', 'wilderness', 'survival', 'backpacking'],
    'woodworking': ['woodwork', 'carpenter', 'timber', 'woodcraft', 'sawmill', 'joinery', 'lumber', 'furniture', 'cabinetmaker', 'craftsman'],
    'blacksmith': ['blacksmith', 'forge', 'ironworks', 'metalwork', 'anvil', 'hammer', 'iron', 'steel', 'metal', 'hand forged', 'bladesmith'],
    'leather goods': ['leather', 'leathercraft', 'leather goods', 'handcrafted', 'wallet', 'belt', 'bag', 'tannery', 'saddle', 'artisan']
  };

  const indKey = industry.toLowerCase();
  const extraIndTags = indKwMap[indKey] || [indKey.split(' ')[0], 'business', 'company', 'brand', 'identity', 'artisan', 'craft', 'workshop'];

  const combinedKw = [
    ...basePriority,
    ...existingKw,
    ...extraIndTags,
    'editable logo',
    'clean vector',
    'workshop',
    'industrial vintage',
    'graphic design',
    'symbol',
    'badge free',
    'no plaque',
    'screenprint'
  ];

  // Deduplicate preserving order
  const seen = new Set();
  const finalKw = [];
  combinedKw.forEach(kw => {
    const k = kw.trim();
    if (k && !seen.has(k)) {
      seen.add(k);
      finalKw.push(k);
    }
  });

  return {
    title,
    titleShort,
    keywords: finalKw.slice(0, 45).join(', ')
  };
}

const ALL_COLUMNS = [
  'prompt_id', 'batch_id', 'style_family', 'industry_code', 'industry', 'style_code', 'style',
  'symbol_code', 'symbol_concept', 'palette_code', 'palette',
  'composition_code', 'composition', 'detail_code', 'detail_level',
  'brand_name', 'brand_name_note', 'prompt_en', 'negative_prompt',
  'source_image', 'illustrator_master', 'generation_status', 'curation_status',
  'vector_status', 'ip_review_status', 'metadata_status', 'marketplace_status',
  'similarity_notes', 'keywords', 'description', 'suggested_filename', 'notes',
  'microstock_title', 'microstock_title_short'
];

function buildCSV(rows) {
  const header = ALL_COLUMNS.join(',');
  const lines = rows.map(r => ALL_COLUMNS.map(col => escapeCSV(r[col])).join(','));
  return '\ufeff' + [header, ...lines].join('\r\n');
}

function escapeRegExp(string) {
  return string ? string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') : '';
}

console.log('1. Reading and parsing rusty_grunge_logo_prompt_database_5000.csv...');
const rustyContent = fs.readFileSync('rusty_grunge_logo_prompt_database_5000.csv', 'utf8');
const { rows: rustyRows } = parseCSV(rustyContent);
console.log(`   Parsed ${rustyRows.length} rows.`);

console.log('2. Enriching Style 2 rusty rows with COMPANY NAME placeholder and metadata...');
const enrichedRustyRows = rustyRows.map((r, i) => {
  const meta = generateMicrostockMetadata(r);
  const oldBrand = r.brand_name || '';

  let promptEn = r.prompt_en || '';
  if (oldBrand && oldBrand !== 'COMPANY NAME') {
    promptEn = promptEn.replace(new RegExp("fictional brand '" + escapeRegExp(oldBrand) + "'", 'g'), "brand placeholder 'COMPANY NAME'");
    promptEn = promptEn.replace(new RegExp("exact brand-name wordmark '" + escapeRegExp(oldBrand) + "'", 'g'), "exact brand-name wordmark 'COMPANY NAME'");
    promptEn = promptEn.replace(new RegExp("'" + escapeRegExp(oldBrand) + "'", 'g'), "'COMPANY NAME'");
  }

  let desc = r.description || '';
  if (oldBrand && oldBrand !== 'COMPANY NAME') {
    desc = desc.replace(new RegExp(escapeRegExp(oldBrand), 'gi'), 'COMPANY NAME');
  }
  desc = desc.replace(/Fictional working brand name; verify uniqueness and licensing before commercial use\./g, 'Universal logo template placeholder typography; easily customizable with your own company name in vector software.');

  const suggestedFilename = `rusty_grunge_${String(i + 1).padStart(5, '0')}_company_name.svg`;

  return {
    ...r,
    style_family: 'Style 2: Rusty Icon + Wordmark',
    brand_name: 'COMPANY NAME',
    brand_name_note: 'Universal logo template placeholder text COMPANY NAME. No real brand/trademark used. Ready for client replacement in Adobe Illustrator.',
    prompt_en: promptEn,
    description: desc,
    suggested_filename: suggestedFilename,
    microstock_title: meta.title,
    microstock_title_short: meta.titleShort,
    keywords: meta.keywords
  };
});

// Save enriched rusty database
const enrichedRustyCSV = buildCSV(enrichedRustyRows);
fs.writeFileSync('rusty_grunge_logo_prompt_database_5000.csv', enrichedRustyCSV, 'utf8');
console.log('   Saved enriched rusty_grunge_logo_prompt_database_5000.csv (5,000 Style 2 prompts)');

console.log('3. Reading logo_prompt_database_5000.csv (Style 1: Vintage Badge & Emblem)...');
const style1Content = fs.readFileSync('logo_prompt_database_5000.csv', 'utf8');
const { rows: style1Rows } = parseCSV(style1Content);
console.log(`   Parsed ${style1Rows.length} Style 1 rows.`);

console.log('4. Combining into logo_prompt_database_combined_10000.csv...');
const combinedRows = [...style1Rows, ...enrichedRustyRows];
console.log(`   Total combined rows: ${combinedRows.length}`);

const combinedCSV = buildCSV(combinedRows);
fs.writeFileSync('logo_prompt_database_combined_10000.csv', combinedCSV, 'utf8');
console.log('   Saved logo_prompt_database_combined_10000.csv (10,000 prompts)!');

console.log('5. Summary of files available:');
console.log('   - logo_prompt_database_5000.csv (5,000 pure Style 1 Vintage Badge prompts)');
console.log('   - rusty_grunge_logo_prompt_database_5000.csv (5,000 pure Style 2 Rusty Icon prompts, fully enriched)');
console.log('   - logo_prompt_database_combined_10000.csv (10,000 combined prompts: 5,000 Style 1 + 5,000 Style 2)');
