const fs = require('fs');
const path = require('path');

// 30 Detailed Industries with Microstock SEO keywords and target business types
const RETRO_INDUSTRIES = [
  {
    code: 'IND-BBQ',
    name: 'Smokehouse & BBQ Grill',
    shortName: 'BBQ Grill',
    focus: 'slow-smoked briskets, pitmaster wood fires, and artisanal dry rubs',
    top: 'SMOKE & GRILL',
    cat: 'BBQ',
    primaryKw: ['bbq', 'barbecue', 'grill', 'smokehouse', 'steakhouse'],
    secondaryKw: ['food', 'meat', 'beef', 'steak', 'pork', 'sausage', 'sauce', 'butcher', 'grilled', 'cooking', 'cookout', 'pitmaster', 'roast', 'food truck', 'catering', 'restaurant', 'menu'],
    businessType: 'BBQ restaurants, smokehouses, steakhouses, food trucks, meat shops, catering, and grill menu branding'
  },
  {
    code: 'IND-ROAST',
    name: 'Artisan Coffee Roastery',
    shortName: 'Coffee Roastery',
    focus: 'single-origin beans, cast-iron drum roasters, and manual pour-over craft',
    top: 'SLOW ROAST & BREW',
    cat: 'COFFEE',
    primaryKw: ['coffee', 'roastery', 'cafe', 'espresso', 'coffee shop'],
    secondaryKw: ['beans', 'roast', 'barista', 'brew', 'brewing', 'cappuccino', 'latte', 'drink', 'beverage', 'morning', 'cup', 'aroma', 'coffeemaker', 'cafeteria', 'coffee bar', 'menu'],
    businessType: 'specialty coffee roasteries, cafes, espresso bars, coffee shops, beverage packaging, and cafeteria menus'
  },
  {
    code: 'IND-BREW',
    name: 'Craft Brewery & Alehouse',
    shortName: 'Craft Brewery',
    focus: 'small-batch copper kettles, oak barrel aging, and wild hop brewing',
    top: 'CRAFT BREWING CO.',
    cat: 'BREWERY',
    primaryKw: ['beer', 'brewery', 'craft beer', 'alehouse', 'brewhouse'],
    secondaryKw: ['ale', 'lager', 'stout', 'ipa', 'hops', 'malt', 'barley', 'alcohol', 'pub', 'tavern', 'bar', 'taproom', 'beverage', 'drink', 'drinking', 'keg', 'bottle', 'can label'],
    businessType: 'craft breweries, taprooms, pubs, taverns, alehouses, beer bottle labels, and bar branding'
  },
  {
    code: 'IND-WOOD',
    name: 'Woodworking & Timber Craft',
    shortName: 'Woodworking & Timber',
    focus: 'live-edge slab furniture, hand-carved joinery, and reclaimed sawmill timber',
    top: 'TIMBER & TIMBERCRAFT',
    cat: 'WOODWORK',
    primaryKw: ['woodwork', 'carpenter', 'timber', 'woodworking', 'sawmill'],
    secondaryKw: ['joinery', 'lumber', 'furniture', 'woodcraft', 'carpentry', 'cabinetmaker', 'craftsman', 'handcrafted', 'plank', 'slab', 'workshop', 'maker', 'handicraft'],
    businessType: 'woodworking studios, timber suppliers, custom furniture makers, carpenter workshops, and sawmill branding'
  },
  {
    code: 'IND-FORGE',
    name: 'Blacksmith & Ironworks',
    shortName: 'Blacksmith Forge',
    focus: 'hand-forged Damascus blades, anvil hammering, and heavy cast-iron hardware',
    top: 'FORGED & HAMMERED',
    cat: 'IRONWORKS',
    primaryKw: ['blacksmith', 'forge', 'ironworks', 'metalwork', 'anvil'],
    secondaryKw: ['hammer', 'iron', 'steel', 'metal', 'hand forged', 'swordsmith', 'bladesmith', 'metallurgy', 'foundry', 'craftsman', 'workshop', 'hardware', 'industrial'],
    businessType: 'blacksmith forges, custom ironworks, bladesmith studios, metal fabrication, and hardware maker marks'
  },
  {
    code: 'IND-LEATHER',
    name: 'Vintage Leathercraft & Saddlery',
    shortName: 'Leathercraft',
    focus: 'vegetable-tanned hides, saddle-stitched wallets, and hand-burnished goods',
    top: 'HANDMADE LEATHER',
    cat: 'LEATHER',
    primaryKw: ['leather', 'leathercraft', 'saddlery', 'leather goods', 'leatherwork'],
    secondaryKw: ['handmade', 'handcrafted', 'wallet', 'belt', 'bag', 'tannery', 'hide', 'saddle stitch', 'patina', 'artisan', 'bespoke', 'accessory', 'craftsman'],
    businessType: 'artisanal leathercraft studios, bespoke saddleries, hand-stitched leather goods, and accessories'
  },
  {
    code: 'IND-BARBER',
    name: 'Heritage Barber & Grooming',
    shortName: 'Barbershop',
    focus: 'straight-razor hot towel shaves, pomades, and classic gentlemen grooming',
    top: 'SHAVE & SHEARS',
    cat: 'BARBER',
    primaryKw: ['barber', 'barbershop', 'shave', 'grooming', 'haircut'],
    secondaryKw: ['hair salon', 'gentleman', 'razor', 'beard', 'mustache', 'pomade', 'scissors', 'blade', 'shears', 'men styling', 'classic grooming', 'vintage barber'],
    businessType: 'heritage barbershops, gentlemen grooming parlors, beard care brands, and pomade packaging'
  },
  {
    code: 'IND-OUTDOOR',
    name: 'Wilderness Outfitter & Camp',
    shortName: 'Wilderness Outfitter',
    focus: 'canvas wall tents, bushcraft tools, and backcountry campfire gear',
    top: 'EXPEDITION & CAMP',
    cat: 'OUTFITTER',
    primaryKw: ['outdoor', 'camping', 'wilderness', 'outfitter', 'adventure'],
    secondaryKw: ['camp', 'hiking', 'hike', 'backcountry', 'survival', 'bushcraft', 'nature', 'trail', 'expedition', 'mountain', 'scout', 'forest', 'tent', 'backpacking'],
    businessType: 'outdoor gear outfitters, camping supply brands, wilderness tour guides, and bushcraft apparel'
  },
  {
    code: 'IND-BAKE',
    name: 'Artisan Bakery & Stone Mill',
    shortName: 'Artisan Bakery',
    focus: 'naturally leavened sourdough, stone-ground heritage flour, and woodfired ovens',
    top: 'STONE GROUND & HEARTH',
    cat: 'BAKERY',
    primaryKw: ['bakery', 'bakeshop', 'bread', 'pastry', 'bake'],
    secondaryKw: ['sourdough', 'flour', 'wheat', 'mill', 'dough', 'baking', 'artisan bread', 'loaf', 'croissant', 'hearth', 'oven', 'grain', 'confectionery'],
    businessType: 'artisan bakeries, sourdough bakeshops, stone flour mills, pastry cafes, and flour packaging'
  },
  {
    code: 'IND-DISTILL',
    name: 'Bourbon & Whiskey Distillery',
    shortName: 'Whiskey Distillery',
    focus: 'charred white-oak barrels, sour mash copper pot stills, and aged spirits',
    top: 'DISTILLED & AGED',
    cat: 'WHISKEY',
    primaryKw: ['whiskey', 'distillery', 'bourbon', 'spirits', 'liquor'],
    secondaryKw: ['barrel', 'alcohol', 'scotch', 'moonshine', 'aged', 'mash', 'pot still', 'drink', 'beverage', 'bar', 'bottle label', 'pub', 'cocktail'],
    businessType: 'craft whiskey distilleries, bourbon brands, barrel-aged spirits, liquor bottle labels, and tasting rooms'
  },
  {
    code: 'IND-RANCH',
    name: 'Heritage Cattle Ranch',
    shortName: 'Cattle Ranch',
    focus: 'free-range cattle grazing, horseback stockmanship, and organic ranching',
    top: 'RANGE & PASTURE',
    cat: 'RANCH',
    primaryKw: ['ranch', 'cattle', 'cowboy', 'farm', 'livestock'],
    secondaryKw: ['pasture', 'range', 'western', 'rodeo', 'bull', 'horse', 'steer', 'farmland', 'beef', 'country', 'rural', 'agriculture', 'prairie'],
    businessType: 'heritage cattle ranches, organic livestock farms, western apparel, and equestrian facilities'
  },
  {
    code: 'IND-GARAGE',
    name: 'Vintage Garage & Speed Shop',
    shortName: 'Garage Speed Shop',
    focus: 'classic hot rod chassis tuning, hand-beaten aluminum, and custom carburetors',
    top: 'CUSTOM MOTORS & SPEED',
    cat: 'GARAGE',
    primaryKw: ['garage', 'speed shop', 'motor', 'hot rod', 'mechanic'],
    secondaryKw: ['custom cars', 'auto repair', 'vintage car', 'automotive', 'restoration', 'engine', 'service station', 'racing', 'piston', 'oil', 'workshop'],
    businessType: 'hot rod restoration garages, custom speed shops, classic automotive mechanics, and motor club insignias'
  },
  {
    code: 'IND-MOUNTAIN',
    name: 'Alpine Guide & Mountain Supply',
    shortName: 'Mountain Supply',
    focus: 'glacier mountaineering, timberline cabins, and summit expeditions',
    top: 'SUMMIT & RIDGE',
    cat: 'ALPINE',
    primaryKw: ['mountain', 'alpine', 'climbing', 'summit', 'mountaineering'],
    secondaryKw: ['glacier', 'hiking', 'trekking', 'outdoor', 'ridge', 'peak', 'guide', 'adventure', 'expedition', 'altitude', 'ski', 'resort', 'rock climbing'],
    businessType: 'alpine mountain guides, mountaineering equipment suppliers, ski lodges, and summit expedition clubs'
  },
  {
    code: 'IND-NAUTICAL',
    name: 'Nautical & Harbor Smokehouse',
    shortName: 'Nautical Smokehouse',
    focus: 'coastal fish curing, salt-cured cod, and traditional seafaring supplies',
    top: 'SEAFARING & HARBOR',
    cat: 'MARITIME',
    primaryKw: ['nautical', 'seafood', 'harbor', 'maritime', 'fishery'],
    secondaryKw: ['sailor', 'ocean', 'marine', 'sea', 'boat', 'anchor', 'fish', 'tackle', 'coastal', 'pier', 'dock', 'fish market', 'smokehouse'],
    businessType: 'coastal smokehouses, seafood restaurants, fish markets, harbor chandleries, and maritime brands'
  },
  {
    code: 'IND-DENIM',
    name: 'Heritage Workwear & Denim',
    shortName: 'Workwear Denim',
    focus: 'selvedge shuttle-loom denim, copper rivets, and indestructible chore coats',
    top: 'HEAVY WORKWEAR',
    cat: 'DENIM',
    primaryKw: ['denim', 'workwear', 'jeans', 'apparel', 'clothing'],
    secondaryKw: ['selvedge', 'indigo', 'textile', 'jacket', 'tailor', 'garment', 'cotton', 'pants', 'chore coat', 'heavy duty', 'blue collar', 'stitch'],
    businessType: 'heritage denim brands, heavy-duty workwear apparel, selvedge jeans labels, and clothing tags'
  },
  {
    code: 'IND-PIZZA',
    name: 'Woodfired Pizza & Trattoria',
    shortName: 'Woodfired Pizza',
    focus: 'blistered Neapolitan crusts, wood-burning stone domes, and aged mozzarella',
    top: 'WOODFIRED & BLISTERED',
    cat: 'PIZZA',
    primaryKw: ['pizza', 'pizzeria', 'trattoria', 'italian food', 'woodfired'],
    secondaryKw: ['restaurant', 'slice', 'crust', 'dough', 'oven', 'cheese', 'mozzarella', 'tomato', 'food', 'fast food', 'cooking', 'delivery', 'menu'],
    businessType: 'woodfired pizzerias, Italian trattorias, artisan pizza food trucks, and restaurant menus'
  },
  {
    code: 'IND-BUTCHER',
    name: 'Old-School Butcher & Provisions',
    shortName: 'Butcher Provisions',
    focus: 'whole-carcass dry-aging, handcrafted charcuterie, and artisanal link sausages',
    top: 'PRIME CUTS & CHARCUTERIE',
    cat: 'BUTCHERY',
    primaryKw: ['butcher', 'meat', 'butchery', 'charcuterie', 'sausage'],
    secondaryKw: ['steak', 'beef', 'pork', 'cuts', 'market', 'meat shop', 'cleaver', 'dry aged', 'delicatessen', 'provisions', 'gourmet food', 'farm to table'],
    businessType: 'artisanal butcher shops, meat markets, charcuterie delicatessens, and gourmet meat packaging'
  },
  {
    code: 'IND-HONEY',
    name: 'Wild Honey Farm & Apiary',
    shortName: 'Honey Apiary',
    focus: 'wildflower raw comb extraction, solar apiary keeping, and clover honey jars',
    top: 'RAW HONEY & APIARY',
    cat: 'APIARY',
    primaryKw: ['honey', 'apiary', 'beekeeping', 'bee', 'honeycomb'],
    secondaryKw: ['raw honey', 'sweet', 'natural', 'organic', 'nectar', 'hive', 'beekeeper', 'flower', 'wildflower', 'jar label', 'farm', 'nature food'],
    businessType: 'organic honey farms, raw comb apiaries, beekeeping supplies, and honey jar label packaging'
  },
  {
    code: 'IND-APOTH',
    name: 'Herbal Apothecary & Elixirs',
    shortName: 'Herbal Apothecary',
    focus: 'wildcrafted botanical tinctures, amber apothecary glass, and medicinal herbs',
    top: 'BOTANICAL REMEDIES',
    cat: 'APOTHECARY',
    primaryKw: ['apothecary', 'herbal', 'botanical', 'remedy', 'tincture'],
    secondaryKw: ['herbs', 'holistic', 'wellness', 'medicine', 'health', 'organic', 'elixir', 'essential oil', 'natural', 'skincare', 'cosmetics', 'pharmacy'],
    businessType: 'botanical apothecaries, organic herbal remedies, holistic wellness brands, and tincture packaging'
  },
  {
    code: 'IND-TATTOO',
    name: 'Traditional Tattoo & Print Co.',
    shortName: 'Tattoo Parlor',
    focus: 'bold American traditional flash, linocut printing presses, and ink needles',
    top: 'FLASH & PRESSWORK',
    cat: 'TATTOO',
    primaryKw: ['tattoo', 'tattoo parlor', 'ink', 'tattoo artist', 'body art'],
    secondaryKw: ['flash', 'traditional tattoo', 'studio', 'needle', 'printmaking', 'old school', 'linocut', 'dark art', 'illustration', 'rockabilly', 'apparel'],
    businessType: 'traditional tattoo studios, ink parlors, printmaking workshops, and streetwear apparel'
  },
  {
    code: 'IND-AXE',
    name: 'Lumberjack & Axe Guild',
    shortName: 'Axe Throwing Guild',
    focus: 'competition hickory felling axes, crosscut timber saws, and logging camps',
    top: 'HEWING & LOGGING',
    cat: 'AXE GUILD',
    primaryKw: ['axe', 'lumberjack', 'logging', 'axe throwing', 'timber'],
    secondaryKw: ['woodchopper', 'forester', 'forestry', 'hatchet', 'felling', 'sport club', 'outdoor club', 'hewing', 'woodcut', 'flannel', 'camp'],
    businessType: 'axe throwing venues, lumberjack sport clubs, forestry guilds, and rugged outdoor apparel'
  },
  {
    code: 'IND-POTTERY',
    name: 'Ceramics & Woodfire Kiln',
    shortName: 'Ceramics & Pottery',
    focus: 'stoneware clay pottery, wood ash glazes, and wood-fueled kiln firing',
    top: 'EARTHENWARE & KILN',
    cat: 'CERAMICS',
    primaryKw: ['pottery', 'ceramics', 'clay', 'ceramic studio', 'stoneware'],
    secondaryKw: ['kiln', 'earthenware', 'potter', 'ceramicist', 'glaze', 'handmade pottery', 'handcrafted', 'vessel', 'ceramic art', 'craft', 'workshop'],
    businessType: 'pottery studios, handmade ceramic artists, stoneware tableware brands, and pottery classes'
  },
  {
    code: 'IND-ARCHERY',
    name: 'Traditional Archery & Bowyer',
    shortName: 'Traditional Archery',
    focus: 'yew longbows, cedar wood arrows, and leather archery bracers',
    top: 'BOWSTRING & FEATHER',
    cat: 'ARCHERY',
    primaryKw: ['archery', 'bow', 'arrow', 'bowman', 'archer'],
    secondaryKw: ['longbow', 'target', 'fletching', 'arrowhead', 'quiver', 'bowstring', 'sport', 'hunting', 'traditional bow', 'outdoor sport', 'club'],
    businessType: 'traditional archery ranges, custom bowyers, archery clubs, and field sport outfitters'
  },
  {
    code: 'IND-CIDER',
    name: 'Heritage Orchard & Cider Press',
    shortName: 'Cider Press',
    focus: 'antique heirloom apples, wooden screw fruit press, and dry farm cider',
    top: 'ORCHARD & CIDER PRESS',
    cat: 'CIDER',
    primaryKw: ['cider', 'cidery', 'apple', 'orchard', 'hard cider'],
    secondaryKw: ['fruit press', 'farm cider', 'apple juice', 'harvest', 'autumn', 'fruit', 'alcohol', 'beverage', 'drink', 'bottle label', 'brew'],
    businessType: 'heritage cideries, hard cider presses, organic apple orchards, and fruit beverage packaging'
  },
  {
    code: 'IND-SURF',
    name: 'Vintage Surf Shack & Cedar Boards',
    shortName: 'Surf Shack',
    focus: 'hollow cedar wood surfboards, wax shack culture, and Pacific point breaks',
    top: 'WAVE & DRIFTWOOD',
    cat: 'SURF',
    primaryKw: ['surf', 'surfboard', 'surfing', 'surf shack', 'beach'],
    secondaryKw: ['ocean', 'wave', 'coastal', 'pacific', 'board', 'wax', 'tide', 'seaside', 'california', 'summer', 'water sport', 'swimwear'],
    businessType: 'vintage surf shacks, custom wood surfboard shapers, coastal lifestyle brands, and beachwear'
  },
  {
    code: 'IND-AUTO-RESTO',
    name: 'Classic Truck Restoration',
    shortName: 'Classic Truck Resto',
    focus: 'vintage 4x4 flatbed rebuilding, original steel bodies, and carbureted V8s',
    top: 'VINTAGE TRUCK & RESTO',
    cat: 'TRUCK CO.',
    primaryKw: ['truck', 'classic truck', 'auto restoration', 'vintage truck', '4x4'],
    secondaryKw: ['pickup truck', 'flatbed', 'mechanic', 'garage', 'vehicle', 'automotive', 'diesel', 'motor', 'chassis', 'steel body', 'utility vehicle'],
    businessType: 'classic truck restoration shops, vintage 4x4 builders, custom pickup mechanics, and truck club emblems'
  },
  {
    code: 'IND-KNIFE',
    name: 'Custom Bladesmith & Cutlery',
    shortName: 'Bladesmith Cutlery',
    focus: 'forged high-carbon steel chef knives, burl wood handles, and razor edges',
    top: 'BLADES & CUTLERY',
    cat: 'BLADESMITH',
    primaryKw: ['knife', 'bladesmith', 'cutlery', 'custom knife', 'blade'],
    secondaryKw: ['chef knife', 'hunting knife', 'forged knife', 'steel', 'damascus', 'sharp', 'knifemaker', 'kitchen cutlery', 'handcrafted', 'blacksmith'],
    businessType: 'custom knifemaker studios, bladesmith workshops, culinary chef knife brands, and hunting cutlery'
  },
  {
    code: 'IND-PRESS',
    name: 'Letterpress & Bookbindery',
    shortName: 'Letterpress Studio',
    focus: 'cast-iron Heidelberg letterpress, handmade deckle-edge paper, and linen binding',
    top: 'LETTERPRESS & INK',
    cat: 'BOOKBINDERY',
    primaryKw: ['letterpress', 'print shop', 'printing', 'bookbindery', 'stationery'],
    secondaryKw: ['paper', 'ink', 'typography', 'press', 'bookbinding', 'hand printed', 'embossed', 'printmaker', 'artisan paper', 'custom printing'],
    businessType: 'artisanal letterpress studios, custom bookbinderies, bespoke stationery brands, and print shops'
  },
  {
    code: 'IND-CIGAR',
    name: 'Vintage Cigar Lounge & Leaf',
    shortName: 'Cigar Lounge',
    focus: 'cedar-lined humidor boxes, hand-rolled maduro leaves, and smoke clubs',
    top: 'AGED LEAF & SMOKE',
    cat: 'TOBACCO',
    primaryKw: ['cigar', 'cigar lounge', 'tobacco', 'smoke shop', 'humidor'],
    secondaryKw: ['smoke', 'smoking', 'tobacco leaf', 'maduro', 'cigar bar', 'gentlemen club', 'cuban', 'luxury', 'piper', 'leaf', 'ash'],
    businessType: 'vintage cigar lounges, smoke shops, premium tobacco brands, cigar packaging, and gentlemens clubs'
  },
  {
    code: 'IND-SUPPLY',
    name: 'Frontier General Supply Co.',
    shortName: 'General Supply Co.',
    focus: 'cast-iron skillets, wool flannel blankets, and pioneer provisioning goods',
    top: 'PROVISIONS & DRY GOODS',
    cat: 'SUPPLY CO.',
    primaryKw: ['general store', 'supply', 'provisions', 'dry goods', 'mercantile'],
    secondaryKw: ['goods', 'hardware', 'frontier', 'pioneer', 'tools', 'retail', 'outfitters', 'utility', 'wool', 'skillet', 'equipment', 'trading post'],
    businessType: 'heritage general stores, dry goods provisions, outdoor outfitters, and vintage mercantile brands'
  }
];

// 10 DIVERSE RETRO BADGE SHAPES
const RETRO_SHAPES = [
  {
    code: 'SHP-DIAMOND',
    name: 'Retro Rhombus Diamond Plaque',
    shortShape: 'Diamond Plaque',
    shapeDesc: 'angular retro diamond plaque with double-line border and chamfered corner notches, inspired by classic 1950s Americana speed shop and service station signs',
    layoutDesc: 'simple retro icon centered in the upper diamond vertex, bold brand wordmark spanning horizontally across the widest middle axis, and establishment year stamped in the bottom point',
    shapeKw: ['diamond', 'rhombus', 'plaque', 'badge', 'emblem', 'frame', 'geometric']
  },
  {
    code: 'SHP-ARCHTOP',
    name: 'Tombstone Archtop Crest',
    shortShape: 'Archtop Crest',
    shapeDesc: 'vintage archtop tombstone plaque featuring straight vertical side borders, a flat horizontal base, and a graceful semicircular arched top',
    layoutDesc: 'simple retro icon nestled inside the top arch curvature, prominent straight brand name centered on a raised horizontal banner plate, and foundation text anchored along the flat bottom base',
    shapeKw: ['arch', 'archtop', 'tombstone', 'crest', 'badge', 'plaque', 'curved top']
  },
  {
    code: 'SHP-HEXAGON',
    name: 'Chiseled Hexagonal Cartouche',
    shortShape: 'Hexagon Badge',
    shapeDesc: 'six-sided geometric hexagon badge with clean chamfered bevel corners and smooth continuous double-ruled contour lines',
    layoutDesc: 'compact simple retro icon at the top triangular apex, bold centered brand placeholder name cutting through the middle, flanked by twin horizontal divider lines, and small archival stars below',
    shapeKw: ['hexagon', 'hexagonal', 'cartouche', 'badge', 'six sided', 'geometric', 'shield']
  },
  {
    code: 'SHP-OVAL',
    name: 'Horizontal Classic Oval Cartouche',
    shortShape: 'Oval Cartouche',
    shapeDesc: 'wide horizontal vintage oval badge with clean smooth rim borders and inner concentric pinstripe contour lines, reminiscent of heritage motoring and brewery labels',
    layoutDesc: 'simple retro emblem placed in the upper oval field, brand placeholder name set in bold arched typography across the center, and establishment anchor text following the bottom oval curvature',
    shapeKw: ['oval', 'ellipse', 'cartouche', 'badge', 'label', 'rounded', 'emblem']
  },
  {
    code: 'SHP-OPEN-LOCKUP',
    name: 'Freeform Open Vintage Lockup',
    shortShape: 'Open Lockup',
    shapeDesc: 'open, borderless freeform vintage logo layout without any enclosing boundary frame, giving generous negative space and pristine graphic focus',
    layoutDesc: 'standalone simple retro icon floating at the top, boldly arched or straight brand placeholder name typeset directly below it, flanked by decorative vintage star ornaments, and clean horizontal subtitle at the baseline',
    shapeKw: ['freeform', 'minimalist', 'open lockup', 'clean', 'borderless', 'isolated', 'symbol mark']
  },
  {
    code: 'SHP-NOTCHED-RECT',
    name: 'Industrial Notched-Corner Plate',
    shortShape: 'Notched Plate',
    shapeDesc: 'horizontal rectangular equipment plaque featuring clean concave scooped cut-in corners, distinct brass rivet screw points, and crisp solid border lines',
    layoutDesc: 'balanced three-tier hierarchy: simple minimalist retro icon on top, commanding brand wordmark dominating the center, and vintage establishment typography grounded along the bottom edge',
    shapeKw: ['rectangle', 'notched corner', 'plate', 'plaque', 'industrial tag', 'metal sign', 'box label']
  },
  {
    code: 'SHP-HERALDIC-SHIELD',
    name: 'Classic Heritage Shield Crest',
    shortShape: 'Heritage Shield',
    shapeDesc: 'traditional retro heraldic shield badge with a flat horizontal top, contoured waist, and a downward tapered point, evoking classic artisan guilds and trade crests',
    layoutDesc: 'simple retro icon filling the upper shield chest, prominent brand placeholder name cutting across the middle waist on a horizontal ribbon banner, and small establishment date nestled in the pointed base',
    shapeKw: ['shield', 'crest', 'heraldic', 'guild badge', 'coat of arms', 'insignia', 'pennant shield']
  },
  {
    code: 'SHP-OCTAGON',
    name: 'Stretched Octagonal Frontier Sign',
    shortShape: 'Octagon Sign',
    shapeDesc: 'elongated eight-sided horizontal octagon cartouche with classic 45-degree chamfered corners and crisp continuous border lines',
    layoutDesc: 'symmetrical vintage lockup with top arch text, simple retro icon positioned above the bold central brand placeholder name, and bottom date plate flanked by dot spacers',
    shapeKw: ['octagon', 'octagonal', 'eight sided', 'chamfered', 'sign', 'signboard', 'plaque']
  },
  {
    code: 'SHP-PENNANT',
    name: 'Camp Pennant & Arrowhead Badge',
    shortShape: 'Pennant Badge',
    shapeDesc: 'vintage outdoor camp pennant shield tapering downward like a clean arrowhead with smooth outer contour borders',
    layoutDesc: 'simple bold retro icon situated in the wide upper area, brand placeholder name angled or straight across the middle section, and establishment typography anchored in the tapering lower tip',
    shapeKw: ['pennant', 'arrowhead', 'triangular', 'banner', 'camp badge', 'patch', 'tapered']
  },
  {
    code: 'SHP-ROUNDEL',
    name: 'Weathered Circular Stamp Emblem',
    shortShape: 'Circular Stamp',
    shapeDesc: 'classic circular emblem with clean solid outer ring border and smooth horizontal banner plate',
    layoutDesc: 'top curved arch text, simple retro icon in the upper bowl, prominent brand placeholder name centered on a horizontal plank band, and bottom establishment anchor',
    shapeKw: ['circle', 'round', 'circular', 'stamp', 'seal', 'roundel', 'woodcut stamp']
  }
];

// 40 SIMPLE, RETRO, CLASSIC ICONS with dedicated keywords
const RETRO_SIMPLE_ICONS = [
  { code: 'SYM-FLAME', name: 'Fire Flame', concept: 'stylized three-tongue bonfire flame silhouette with clean retro curves and crisp negative space', kw: ['fire', 'flame', 'blaze', 'bonfire', 'heat', 'burn', 'ember'] },
  { code: 'SYM-AXES', name: 'Crossed Axes', concept: 'crossed felling axes with clean geometric wood handles and minimalist forged steel heads', kw: ['axe', 'axes', 'crossed axes', 'hatchet', 'felling axe', 'lumberjack', 'woodchopper'] },
  { code: 'SYM-ANVIL', name: 'Blacksmith Anvil', concept: 'solid blacksmith anvil silhouette with clean horizontal profile and crisp horn', kw: ['anvil', 'hammer', 'iron anvil', 'forge anvil', 'blacksmith tool', 'iron'] },
  { code: 'SYM-DEER', name: 'Stag Deer Head', concept: 'stag deer head profile with stylized geometric antler branches', kw: ['deer', 'stag', 'buck', 'antler', 'antlers', 'wildlife', 'hunting'] },
  { code: 'SYM-BULL', name: 'Longhorn Steer Skull', concept: 'Texas longhorn steer skull with clean sweeping symmetrical horns', kw: ['bull', 'steer', 'longhorn', 'bull skull', 'horns', 'cattle', 'texas'] },
  { code: 'SYM-PINE', name: 'Pine Tree', concept: 'geometric pine tree silhouette with clean tiered boughs', kw: ['pine', 'pine tree', 'conifer', 'evergreen', 'spruce', 'forest', 'nature'] },
  { code: 'SYM-MOUNTAINS', name: 'Mountain Peaks', concept: 'geometric twin mountain peak silhouette with clean diagonal snowline cuts', kw: ['mountain', 'mountains', 'peak', 'peaks', 'alpine', 'summit', 'ridge'] },
  { code: 'SYM-MUG', name: 'Coffee Camp Mug', concept: 'coffee camp mug silhouette with a single graceful steam curl rising above', kw: ['mug', 'coffee mug', 'camp mug', 'cup', 'steam', 'hot drink', 'coffee cup'] },
  { code: 'SYM-ANCHOR', name: 'Mariner Anchor', concept: 'vintage mariner ship anchor with rounded crown and clean stock', kw: ['anchor', 'ship anchor', 'nautical', 'maritime', 'navy', 'sailor', 'marine'] },
  { code: 'SYM-COMPASS', name: 'Compass Star', concept: 'eight-point nautical compass star with sharp faceted diamond arrows', kw: ['compass', 'compass rose', 'compass star', 'navigation', 'direction', 'adventure'] },
  { code: 'SYM-HORSESHOE', name: 'Lucky Horseshoe', concept: 'lucky horseshoe silhouette pointing upward with square punched nail holes', kw: ['horseshoe', 'lucky horseshoe', 'horse', 'equestrian', 'luck', 'fortune'] },
  { code: 'SYM-HOPS', name: 'Brewer Hops', concept: 'brewer hop cone silhouette flanked by two simple curved barley leaves', kw: ['hops', 'hop cone', 'beer hops', 'brewing', 'malt', 'barley'] },
  { code: 'SYM-WHEAT', name: 'Wheat Sheaf', concept: 'sheaf of heritage wheat stalks tied with a clean minimal knot', kw: ['wheat', 'wheat sheaf', 'barley', 'grain', 'flour', 'harvest', 'agriculture'] },
  { code: 'SYM-BARREL', name: 'Oak Aging Barrel', concept: 'oak whiskey aging barrel held by two clean iron hoops', kw: ['barrel', 'oak barrel', 'wooden barrel', 'cask', 'whiskey barrel', 'beer barrel'] },
  { code: 'SYM-LANTERN', name: 'Kerosene Lantern', concept: 'camping kerosene lantern silhouette with clean glass globe and wire handle', kw: ['lantern', 'kerosene lamp', 'camp lantern', 'camping light', 'vintage lamp'] },
  { code: 'SYM-BEES', name: 'Honeybee', concept: 'geometric honeybee silhouette with striped abdomen and clean wings', kw: ['bee', 'honeybee', 'honey', 'apiary', 'beekeeping', 'queen bee', 'wasp'] },
  { code: 'SYM-BEAR', name: 'Grizzly Bear', concept: 'roaring grizzly bear head silhouette in clean side profile', kw: ['bear', 'grizzly', 'grizzly bear', 'bear head', 'predator', 'wilderness'] },
  { code: 'SYM-WOLF', name: 'Timber Wolf', concept: 'timber wolf silhouette howling upward with sharp clean jawline', kw: ['wolf', 'timber wolf', 'howling wolf', 'wolf head', 'wild', 'predator'] },
  { code: 'SYM-ROOSTER', name: 'Weather-vane Rooster', concept: 'weather-vane style rooster silhouette with clean tail plume', kw: ['rooster', 'cockerel', 'barnyard', 'chicken', 'farm bird', 'cock'] },
  { code: 'SYM-BOOT', name: 'Logger Work Boot', concept: 'leather logger work boot silhouette with clean chunky lug tread', kw: ['boot', 'boots', 'work boot', 'logger boot', 'leather boot', 'footwear'] },
  { code: 'SYM-KNIFE', name: 'Hunting Knife', concept: 'vintage hunting knife silhouette with straight clean blade and wooden handle', kw: ['knife', 'hunting knife', 'blade', 'dagger', 'fixed blade', 'outdoor knife'] },
  { code: 'SYM-CLEAVER', name: 'Crossed Cleavers', concept: 'crossed butcher cleavers with clean rectangular blades and hanging holes', kw: ['cleaver', 'cleavers', 'meat cleaver', 'butcher knife', 'chopper'] },
  { code: 'SYM-BELL', name: 'Schoolhouse Bell', concept: 'schoolhouse bronze bell silhouette hanging from a clean timber yoke', kw: ['bell', 'bronze bell', 'church bell', 'school bell', 'alarm bell'] },
  { code: 'SYM-KEY', name: 'Skeleton Key', concept: 'ornate vintage skeleton key silhouette with circular bow and notched bit', kw: ['key', 'skeleton key', 'vintage key', 'antique key', 'lock', 'security'] },
  { code: 'SYM-SCISSORS', name: 'Barber Shears', concept: 'barber shears silhouette open at a clean 30-degree angle', kw: ['scissors', 'shears', 'barber shears', 'haircut', 'tailor scissors'] },
  { code: 'SYM-SPARK', name: 'Diamond Spark Star', concept: 'four-pointed brilliant diamond spark star with clean tapering rays', kw: ['spark', 'sparkle', 'diamond star', 'retro star', 'gleam', 'twinkle'] },
  { code: 'SYM-CAMPFIRE', name: 'Campfire Logs', concept: 'crossed campfire logs beneath a clean geometric single-flame silhouette', kw: ['campfire', 'camp fire', 'bonfire', 'wood logs', 'camping', 'outdoor fire'] },
  { code: 'SYM-ARROW', name: 'Hunting Arrow', concept: 'vintage straight hunting arrow with clean stone arrowhead and feather fletching', kw: ['arrow', 'hunting arrow', 'arrowhead', 'feather fletching', 'archery'] },
  { code: 'SYM-WHEEL', name: 'Wagon Wheel', concept: 'wooden wagon cart wheel silhouette with twelve spokes and round hub', kw: ['wheel', 'wagon wheel', 'cart wheel', 'wooden wheel', 'spokes', 'western'] },
  { code: 'SYM-PIG', name: 'Heritage Pig', concept: 'heritage Berkshire pig silhouette with curly tail and sturdy retro stance', kw: ['pig', 'swine', 'pork', 'hog', 'farm animal', 'livestock'] },
  { code: 'SYM-TROUT', name: 'Brook Trout', concept: 'leaping brook trout fish silhouette with graceful curved body and clean fins', kw: ['trout', 'fish', 'fishing', 'fly fishing', 'angler', 'freshwater fish'] },
  { code: 'SYM-FEATHER', name: 'Hawk Feather', concept: 'hawk feather quill silhouette with delicate split vane notch', kw: ['feather', 'quill', 'bird feather', 'hawk feather', 'eagle feather', 'native'] },
  { code: 'SYM-TREE', name: 'Heritage Oak Tree', concept: 'heritage white oak tree silhouette with round canopy and clean sturdy trunk', kw: ['tree', 'oak tree', 'oak', 'nature', 'life tree', 'roots', 'branches'] },
  { code: 'SYM-LIGHTHOUSE', name: 'Stone Lighthouse', concept: 'stone lighthouse tower silhouette emitting two clean diagonal light rays', kw: ['lighthouse', 'beacon', 'maritime beacon', 'coast', 'harbor', 'sea tower'] },
  { code: 'SYM-COFFEE-BEANS', name: 'Roasted Coffee Beans', concept: 'pair of roasted coffee beans with clean curved center seam clefts', kw: ['coffee beans', 'beans', 'roasted beans', 'espresso beans', 'caffeine'] },
  { code: 'SYM-LIGHTNING', name: 'Lightning Bolt', concept: 'retro jagged lightning bolt arrow with sharp angular vertices', kw: ['lightning', 'lightning bolt', 'thunder', 'bolt', 'electric', 'power', 'speed'] },
  { code: 'SYM-SAW', name: 'Bow Timber Saw', concept: 'arched bow timber saw silhouette with clean tension rod and blade', kw: ['saw', 'bow saw', 'timber saw', 'wood saw', 'crosscut saw', 'hand saw'] },
  { code: 'SYM-BISON', name: 'Prairie Bison', concept: 'American prairie bison silhouette with heavy shaggy hump and curved horn', kw: ['bison', 'buffalo', 'american bison', 'prairie buffalo', 'wildlife'] },
  { code: 'SYM-PROPELLER', name: 'Aircraft Propeller', concept: 'two-blade vintage aircraft wooden propeller with round center spinner', kw: ['propeller', 'aircraft propeller', 'airplane', 'aviation', 'flight', 'aero'] },
  { code: 'SYM-SHERIFF', name: 'Lawman Star Badge', concept: 'six-pointed frontier lawman star badge with clean circular ball tips', kw: ['sheriff', 'star badge', 'lawman', 'marshal', 'deputy', 'police star', 'western'] }
];

// 8 Distinct Authentic Vintage Typography Styles
const TYPOGRAPHY_STYLES = [
  { 
    code: 'TYPO-SLAB', 
    name: 'Distressed Vintage Slab-Serif', 
    desc: 'heavy weathered slab-serif letterforms with subtle chisel cuts, solid block stems, and micro-erosion along letter edges' 
  },
  { 
    code: 'TYPO-TUSCAN', 
    name: 'Western Frontier Tuscan Spurs', 
    desc: 'ornate 19th-century Tuscan spurred lettering with bifurcated mid-stem spurs, curved diamond terminals, and rugged frontier presence' 
  },
  { 
    code: 'TYPO-GOTHIC', 
    name: 'Signpainter Heavy Gothic Block', 
    desc: 'authentic signpainter thick gothic condensed block typography with slight rounded corners and hand-inked weight distribution' 
  },
  { 
    code: 'TYPO-ROMAN', 
    name: 'Heritage Distressed Roman Serif', 
    desc: 'stately antique Roman serif lettering with high-contrast thick-and-thin strokes, sharp triangular bracketed serifs, and weathered ink bite' 
  },
  { 
    code: 'TYPO-WOODTYPE', 
    name: 'Condensed Sawmill Wood-Type', 
    desc: 'ultra-tall condensed American wood-type poster lettering with heavy vertical dominance, narrow apertures, and subtle wood grain fissures' 
  },
  { 
    code: 'TYPO-STENCIL', 
    name: 'Industrial Cast-Iron Stencil', 
    desc: 'utilitarian military and maritime industrial stencil lettering with distinct structural bridges, rugged spray-flecked boundaries, and mechanical authority' 
  },
  { 
    code: 'TYPO-SCRIPT', 
    name: 'Carved Monoline Retro Script', 
    desc: 'nostalgic flowing monoline cursive script with confident continuous strokes, rounded loop descenders, and classic Americana diner flair' 
  },
  { 
    code: 'TYPO-CHISEL', 
    name: 'V-Groove Chiseled Timber Lettering', 
    desc: 'deeply incised prismatic chiseled lettering showing central ridge shadow lines, giving a bold three-dimensional relief illusion carved into seasoned timber' 
  }
];

// 8 Distinct Authentic Vintage Finishing & Grunge Textures
const FINISHING_TEXTURES = [
  { 
    code: 'FIN-LINOCUT', 
    name: 'Linocut Relief Block Print', 
    desc: 'authentic hand-carved linocut block print texture, distinct ink roller pressure trails, organic gouge cut marks in negative spaces, tactile printmaking depth, and distressed relief bite' 
  },
  { 
    code: 'FIN-DISTRESSED-SCREEN', 
    name: 'Distressed Screenprint Squeegee', 
    desc: 'vintage distressed squeegee screenprint with subtle micro-pinhole erosion, faded ink wash, worn canvas fabric tooth, weathered grunge edges, and authentic screen print bleed' 
  },
  { 
    code: 'FIN-HOT-IRON', 
    name: 'Hot-Iron Brand Scorch Mark', 
    desc: 'rugged hot-iron branded cattle seal aesthetic, scorched dark timber charring, deep heat-stamped impression, rough burnt perimeter halo, and distressed perimeter cracks' 
  },
  { 
    code: 'FIN-RUBBER-SEAL', 
    name: 'Dry-Ink Rubber Seal Impression', 
    desc: 'gritty dry-ink rubber postal stamp impression, deliberate ink starve voids, uneven hand-stamped pressure bleed, rustic stationery patina, and distressed grunge speckles' 
  },
  { 
    code: 'FIN-LETTERPRESS', 
    name: 'Deep Bite Letterpress Relief', 
    desc: 'heavy 19th-century letterpress bite with tactile debossed depth, micro-squash ink spread along outer contour lines, distressed paper grain tooth, and rich organic ink density' 
  },
  { 
    code: 'FIN-CAST-IRON', 
    name: 'Pitted Foundry Cast-Iron Plaque', 
    desc: 'pitted foundry sand-cast iron finish, granular metal stippling, antique forge hammer marks, weathered patina, and rugged industrial distressed topography' 
  },
  { 
    code: 'FIN-WOODCUT', 
    name: 'Rough-Sawn Timber Etching', 
    desc: 'coarse rough-sawn timber engraving, visible horizontal wood grain fissures, authentic splintered cutouts, vintage 1800s editorial etching lines, and distressed woodcut scratches' 
  },
  { 
    code: 'FIN-TIN-SIGN', 
    name: 'Weathered Mercantile Tin Sign', 
    desc: 'aged mercantile embossed tin sign patina, subtle metal surface crazing, faded baked enamel pigment, distressed scratched edges, and historic general store authenticity' 
  }
];

// Curated Two-Tone Vintage & Rustic Ink Palettes
const RUSTIC_PALETTES = [
  { code: 'PAL-SMOKE-RED', name: 'Espresso Charcoal & Burnt Flame Red', desc: 'deep espresso timber charcoal (#231612) and rich burnt crimson flame (#9E2A2B) on clean plain background' },
  { code: 'PAL-RUST-CHARCOAL', name: 'Weathered Cast-Iron & Rust Vermilion', desc: 'weathered cast-iron black (#1C1917) and fiery rust vermilion (#C2410C) on plain solid white' },
  { code: 'PAL-AMBER-STOUT', name: 'Charred Oak & Warm Bourbon Amber', desc: 'deep charred wood black (#18181B) and warm glowing amber (#B45309) on solid light background' },
  { code: 'PAL-PINE-TERRA', name: 'Midnight Forest & Terracotta Red', desc: 'dense dark spruce charcoal (#142820) and rich sun-baked terracotta (#9A3412) on crisp white ground' },
  { code: 'PAL-MONO-INK', name: 'Pure Weathered Stamped Black', desc: 'two-tone high contrast: heavy solid black (#111827) and charcoal ink with negative space white cuts on solid white' },
  { code: 'PAL-NAVY-CRIMSON', name: 'Harbor Dark Indigo & Signal Red', desc: 'deepest sea captain navy (#0F172A) and weathered barn red (#DC2626) on solid white background' },
  { code: 'PAL-SADDLE-OCHRE', name: 'Dark Saddle Brown & Raw Ochre', desc: 'rich dark saddle leather brown (#2E1C14) and warm honey ochre (#D97706) on plain solid white' },
  { code: 'PAL-COPPER-SLATE', name: 'Dark Slate Charcoal & Antique Copper', desc: 'dark blue-slate charcoal (#1E293B) and metallic antique copper red (#A8422B) on solid clean white' },
  { code: 'PAL-CABIN-ROSEWOOD', name: 'Roasted Coffee Dark & Hearth Red', desc: 'dark roasted espresso (#1A0F0B) and deep hearthstone brick red (#8B2522) on plain white' },
  { code: 'PAL-VINTAGE-DENIM', name: 'Dark Selvedge Denim & Tobacco Brown', desc: 'faded midnight blue (#172554) and warm cured tobacco leaf brown (#78350F) on solid crisp white' }
];

// Rich Heritage Brand Name Elements (Fictional Americana & Classic Guilds)
const HERITAGE_PREFIX = [
  'IRON', 'TIMBER', 'RUSTIC', 'OLD PINE', 'COPPER', 'BLACKSTONE', 'CEDAR', 'SMOKEY',
  'WILD RIVER', 'RED OAK', 'VINTAGE', 'HERITAGE', 'PIONEER', 'OUTPOST', 'FORGE',
  'FOUNDRY', 'GOLDEN', 'WHISKEY', 'BEAR CREEK', 'BARREL', 'SILVER', 'CRAFT',
  'HARBOR', 'FLINT', 'PRAIRIE', 'SUMMIT', 'BADGER', 'ROOSTER', 'ANCHOR', 'NORTH STAR'
];

const HERITAGE_SUFFIX = [
  'CO.', 'WORKS', 'SUPPLY', 'PROVISIONS', 'COMPANY', 'BREWING', 'ROASTERS', 'FORGE',
  'TRADING CO.', 'CRAFT', 'GUILD', 'UNION', 'LODGE', 'OUTFITTERS', 'MILL', 'DISTILLERY',
  'SMOKEHOUSE', 'BAKERY', 'WORKSHOP', 'PRESS'
];

function generateRusticBrandName(ind, index) {
  const p = HERITAGE_PREFIX[(index + ind.name.length) % HERITAGE_PREFIX.length];
  const s = HERITAGE_SUFFIX[(index + ind.cat.length) % HERITAGE_SUFFIX.length];
  const mode = index % 3;
  if (mode === 0) {
    return `${p} & ${s}`;
  } else if (mode === 1) {
    return `${p} ${ind.cat} ${s}`;
  } else {
    return `${p} ${ind.shortName.toUpperCase()}`;
  }
}

function generateBottomAnchor(ind, year, i) {
  const options = [
    `EST. ${year}`,
    `CRAFTED • ${year} • TRADEMARK`,
    `ESTD. ${year} • TRADITION`,
    `AUTHENTIC • ${year} • GOODS`,
    `ESTABLISHED ${year}`,
    `ORIGINAL • ${year} • QUALITY`,
    `HANDCRAFTED • ${year}`,
    `TRADEMARK • ${year}`
  ];
  return options[i % options.length];
}

// 8 Distinct Authentic Vintage & Grunge Prompt Archetypes
function constructDiverseRetroPrompt(archetypeIdx, data) {
  const { brandName, ind, shp, typo, fin, pal, sym, bottomText } = data;

  switch (archetypeIdx % 8) {
    case 0:
      return `Distressed vintage badge logo for '${brandName}', an authentic ${ind.name.toLowerCase()} enterprise dedicated to ${ind.focus}. Silhouette format: ${shp.shapeDesc}. Composition layout: ${shp.layoutDesc}. Graphic centerpiece: clean retro icon of ${sym.concept} executed in solid flat ${pal.name}. Typography styling: ${typo.desc} proudly displaying the brand name '${brandName}'. Secondary inscriptions: top descriptor '${ind.top}' and bottom anchor '${bottomText}'. Color formulation: ${pal.desc}. Print finishing: ${fin.desc}, distressed rustic ink, tactile woodcut relief print aesthetic, micro-erosion along edges, high contrast against clean plain background. Production standard: clean vector silhouette aesthetic, zero gradients, zero photorealism, no 3D bevels, no drop shadows.`;

    case 1:
      return `Weathered rustic screenprint emblem for '${brandName}' (${ind.name.toLowerCase()} · ${ind.focus}). Outer framework: ${shp.shapeDesc}. Internal structure: ${shp.layoutDesc}. Centerpiece imagery: minimalist classic retro icon of ${sym.concept} crafted with timeless proportions. Custom typography: '${brandName}' set in ${typo.desc}. Archival accents: curved upper banner '${ind.top}' and foundational bottom text '${bottomText}'. Palette specification: authentic two-tone high contrast using ${pal.desc}. Print finishing standard: ${fin.desc}, distressed screenprint squeegee tooth, subtle ink fade, vintage Americana badge character, crisp vector silhouette on plain solid white background (#FFFFFF). Zero 3D mockups, zero photorealism, no gradients.`;

    case 2:
      return `Frontier artisan trademark insignia for '${brandName}', celebrating ${ind.focus} in the ${ind.name.toLowerCase()} craft. Shape architecture: ${shp.shapeDesc}. Visual arrangement: ${shp.layoutDesc}. Centerpiece motif: bold simple retro icon of ${sym.concept} with disciplined negative space. Primary wordmark: '${brandName}' rendered in bold ${typo.desc}. Perimeter markings: upper heading '${ind.top}' complemented by bottom date line '${bottomText}'. Color contrast: ${pal.desc}. Surface finish: ${fin.desc}, distressed linocut block print bite, authentic dry-ink voids, crisp silhouette contour lines, isolated on plain solid white, zero 3D shading, zero photographic elements, zero drop shadows.`;

    case 3:
      return `Deep-bite letterpress heritage plaque for '${brandName}', crafted for a premier ${ind.name.toLowerCase()} business specializing in ${ind.focus}. Badge geometry: ${shp.shapeDesc}. Layout execution: ${shp.layoutDesc}. Featured symbol: simple retro icon of ${sym.concept} rendered in bold flat silhouette. Central typography: '${brandName}' typeset in commanding ${typo.desc}. Supporting vintage type: upper descriptor '${ind.top}' and baseline label '${bottomText}'. Paletted in timeless contrast: ${pal.desc}. Print finishing standard: ${fin.desc}, tactile debossed relief impression, distressed ink squash edges, rustic woodblock texture, centered on a bright plain white background with generous whitespace. Strictly 2D vector graphic, no modern gradients.`;

    case 4:
      return `Industrial sand-cast foundry tag logo for '${brandName}', offering ${ind.focus} with proud ${ind.name.toLowerCase()} heritage. Structural frame: ${shp.shapeDesc}. Internal hierarchy: ${shp.layoutDesc}. Central emblem: simple minimalist retro icon of ${sym.concept}. Dominant brand display: '${brandName}' forged in ${typo.desc}. Supporting historic inscriptions: top ribbon reading '${ind.top}' and base anchor '${bottomText}'. Palette formulation: ${pal.desc}. Execution details: ${fin.desc}, pitted cast-iron plaque texture, distressed stippled patina, solid plain white background (#FFFFFF) with generous whitespace. Strictly flat 2D silhouette, no realistic textures, no 3D rendering, no glossy highlights.`;

    case 5:
      return `Wilderness camp pennant badge emblem for '${brandName}', an established ${ind.name.toLowerCase()} brand rooted in ${ind.focus}. Contour design: ${shp.shapeDesc}. Layout blueprint: ${shp.layoutDesc}. Core focal icon: simple retro graphic of ${sym.concept} with clean geometric clarity. Primary nameplate: '${brandName}' typeset in ${typo.desc}. Border lettering: arched upper script '${ind.top}' paired with lower establishment date '${bottomText}'. Color styling: ${pal.desc}. Physical finishing: ${fin.desc}, distressed screenprinted canvas texture, weathered ink bleed, subtle vintage micro-scratches, crisp silhouette on pure solid white background. No 3D bevels, no complex drop shadows.`;

    case 6:
      return `Master craftsman hallmark trade badge for '${brandName}', serving the ${ind.name.toLowerCase()} trade with ${ind.focus}. Graphic construction: ${shp.shapeDesc}. Blueprint: ${shp.layoutDesc}. Focal motif: clean classic retro icon of ${sym.concept} in solid flat profile. Central brand headline: '${brandName}' engineered with ${typo.desc}. Perimeter typography: top curved heading '${ind.top}' accompanied by lower anchor line '${bottomText}'. Ink palette: ${pal.desc}. Art style: ${fin.desc}, hot-iron branded timber scorch marks, distressed woodcut grain fissures, high-contrast rustic ink on plain white ground with open negative space. No drop shadows, no realistic photographic noise.`;

    case 7:
    default:
      return `Historic general store mercantile seal for '${brandName}', an artisanal ${ind.name.toLowerCase()} craft business dedicated to ${ind.focus}. Composition structure: ${shp.shapeDesc}. Balance: ${shp.layoutDesc}. Central artistic icon: simple classic icon of ${sym.concept} with clean timeless proportions. Primary brand mark: '${brandName}' boldly typeset in ${typo.desc}. Encircling text elements: upper rim displaying '${ind.top}' alongside bottom stamp '${bottomText}'. Palette spec: ${pal.desc}. Graphic finishing: ${fin.desc}, distressed aged tin sign patina, dry-ink stamp impression voids, micro-erosion along letter borders, set against an unobstructed solid white canvas. Zero gradients, zero 3D mockups.`;
  }
}

// MICROSTOCK METADATA GENERATOR (Optimized for Adobe Stock, Shutterstock, Freepik)
function generateMicrostockMetadata(ind, sym, shp, brandName) {
  // 1. Full Descriptive Title
  const title = `Rustic ${ind.shortName} Logo Badge, Vintage ${sym.name} Emblem Vector`;

  // 2. Short Title (Strictly <= 70 characters for Adobe Stock limit)
  let titleShort = `Vintage ${ind.shortName} Badge Logo, Rustic ${sym.name} Emblem`;
  if (titleShort.length > 70) {
    titleShort = `Vintage ${ind.cat} Badge Logo, Rustic ${sym.name} Emblem`;
  }
  if (titleShort.length > 70) {
    titleShort = `Vintage ${ind.shortName} Logo Badge, Rustic Emblem`;
  }

  // 3. Commercial Description (2-3 sentences, use-cases, and distressed/grunge vector specs)
  const description = `Vintage rustic ${ind.name.toLowerCase()} logo badge with ${sym.name.toLowerCase()} illustration, distressed grunge texture, and classic typography. Ideal for ${ind.businessType}. Fully editable vector illustration, easy to customize with your own business name. High-contrast silhouette isolated on clean background.`;

  // 4. Sorted Keywords (First 10 are the most influential / highest search volume)
  const orderedList = [];
  const added = new Set();

  function addKw(k) {
    const clean = String(k).trim().toLowerCase();
    if (clean && clean.length > 1 && !added.has(clean)) {
      added.add(clean);
      orderedList.push(clean);
    }
  }

  // PRIORITY 1-3: Primary Industry Search Terms (e.g., bbq, barbecue, grill)
  ind.primaryKw.slice(0, 3).forEach(addKw);

  // PRIORITY 4-6: Primary Format & Object (logo, badge, emblem)
  ['logo', 'badge', 'emblem'].forEach(addKw);

  // PRIORITY 7-8: Core Style (vintage, retro, rustic)
  ['vintage', 'retro', 'rustic'].forEach(addKw);

  // PRIORITY 9-10: Primary Visual Element (e.g., fire, flame or anvil, hammer)
  sym.kw.slice(0, 2).forEach(addKw);

  // TOP 10 COMPLETED HERE! Now add secondary specific elements:
  // Remaining Symbol Keywords
  sym.kw.slice(2).forEach(addKw);

  // Grunge & Print Texture Keywords
  ['grunge', 'distressed', 'linocut', 'woodcut', 'stamp', 'seal', 'screenprint', 'letterpress', 'textured'].forEach(addKw);

  // Shape Specific Keywords
  shp.shapeKw.forEach(addKw);

  // Remaining Industry Keywords
  ind.primaryKw.slice(3).forEach(addKw);
  ind.secondaryKw.forEach(addKw);

  // Core Graphic and Vector Asset Tags
  const genericTags = [
    'classic', 'heritage', 'handcrafted', 'artisan', 'sign',
    'typography', 'insignia', 'craft', 'vector', 'illustration',
    'branding', 'identity', 'business', 'company', 'design',
    'graphic', 'isolated', 'print', 'monochrome', 'black'
  ];
  genericTags.forEach(addKw);

  // Limit to top 48-50 clean keywords
  const finalKeywords = orderedList.slice(0, 50).join(', ');

  return {
    title,
    titleShort,
    description,
    keywords: finalKeywords
  };
}

// ==========================================
// STYLE 2 DATA DEFINITIONS: MINIMALIST RUSTY ICON + WORDMARK (NO BADGE / NO CONTAINER)
// ==========================================
const STYLE2_PERSONALITIES = [
  'bold, smoky, handcrafted, dependable',
  'independent, rugged, crafted',
  'warm, artisanal, grounded',
  'confident, traditional, precise',
  'mechanical, fearless, durable',
  'reliable, practical, tough',
  'adventurous, enduring, outdoorsy',
  'welcoming, rustic, resilient',
  'authentic, sturdy, heritage-driven',
  'earthy, hardworking, natural',
  'skilled, honest, handcrafted',
  'forged, strong, traditional',
  'tactile, premium, durable',
  'precise, fresh, distinctive',
  'friendly, bold, casual',
  'warm, lively, handmade',
  'fresh, coastal, trustworthy',
  'heritage, refined, crafted',
  'energetic, independent, memorable',
  'retro, curious, culture-led',
  'practical, resilient, utilitarian',
  'steady, alert, dependable',
  'solid, capable, professional',
  'organic, calm, cultivated',
  'natural, understated, crafted'
];

const STYLE2_COMPOSITIONS = [
  {
    code: 'COMP-H-LOCKUP',
    name: 'Horizontal Lockup (Left-Right)',
    desc: 'place one icon on the left and the brand name on the right, optically aligned'
  },
  {
    code: 'COMP-V-STACK',
    name: 'Vertical Stacked Lockup (Top-Bottom)',
    desc: 'place one icon above the brand name, centered with generous breathing room'
  }
];

const STYLE2_TYPOGRAPHY = [
  {
    code: 'TYPO-SLAB-COND',
    name: 'Bold Condensed Slab-Serif',
    desc: 'bold condensed slab-serif wordmark with sturdy vintage proportions'
  },
  {
    code: 'TYPO-WESTERN-SERIF',
    name: 'Restrained Western Serif',
    desc: 'restrained western-inspired serif lettering without ornamental swashes'
  },
  {
    code: 'TYPO-CLASSIC-SERIF',
    name: 'Classic Bold Serif',
    desc: 'classic bold serif lettering with clean spacing and understated character'
  },
  {
    code: 'TYPO-INDUSTRIAL-SANS',
    name: 'Heavy Industrial Sans-Serif',
    desc: 'heavy industrial sans-serif wordmark with subtly weathered edges'
  },
  {
    code: 'TYPO-UTIL-BLOCK',
    name: 'Compact Utilitarian Lettering',
    desc: 'compact utilitarian lettering with confident weight and modest tracking'
  }
];

const STYLE2_PALETTES = [
  { code: 'PAL-CHARCOAL-BRICK', name: 'Charcoal Black, Brick Red & Ivory', desc: 'charcoal black, oxidized brick red, and warm ivory' },
  { code: 'PAL-ESPRESSO-RUST', name: 'Dark Espresso, Iron Grey & Subdued Rust', desc: 'dark espresso, weathered iron grey, and subdued rust' },
  { code: 'PAL-SMOKE-CLAY', name: 'Smoke Black, Clay Red & Pale Oat', desc: 'smoke black, clay red, and pale oat' },
  { code: 'PAL-BLACK-ORANGE', name: 'Black & Muted Rust Orange', desc: 'black and muted rust orange, strictly two-color' },
  { code: 'PAL-NEARBLACK-SIENNA', name: 'Near-Black, Burnt Sienna & Parchment', desc: 'near-black, burnt sienna, and parchment cream' },
  { code: 'PAL-GRAPHITE-BRASS', name: 'Graphite, Antique Brass & Warm Off-White', desc: 'graphite, antique brass, and warm off-white' },
  { code: 'PAL-DARKBROWN-TERRA', name: 'Dark Brown, Faded Terracotta & Linen', desc: 'dark brown, faded terracotta, and natural linen' },
  { code: 'PAL-UMBER-COPPER', name: 'Deep Umber, Muted Copper & Bone White', desc: 'deep umber, muted copper rust, and bone white' },
  { code: 'PAL-INK-AGEDRED', name: 'Black Ink & Aged-Red Accent', desc: 'black ink with a single aged-red accent on ivory' },
  { code: 'PAL-MONO-CHARCOAL', name: 'Monochrome Charcoal & Ivory', desc: 'monochrome charcoal and ivory, with restrained distressed texture only' }
];

const STYLE2_FINISHES = [
  {
    code: 'FIN-WORN-INK',
    name: 'Subtle Worn Ink Inside',
    desc: 'very subtle worn ink texture limited to small areas inside the icon and letters'
  },
  {
    code: 'FIN-DISTRESSED-FLECKS',
    name: 'Restrained Distressed Flecks',
    desc: 'restrained distressed ink flecks contained within the symbol and typography'
  },
  {
    code: 'FIN-AGED-EDGES',
    name: 'Clean Shapes with Aged Edges',
    desc: 'mostly clean flat shapes with a slight aged finish on selected edges'
  },
  {
    code: 'FIN-SCREEN-WEAR',
    name: 'Faint Screen-Print Wear',
    desc: 'faint vintage screen-print wear, sparse and controlled, never reducing legibility'
  },
  {
    code: 'FIN-OXIDIZED-SPECKLE',
    name: 'Light Oxidized Speckling',
    desc: 'light oxidized speckling on the icon and wordmark only, preserving crisp outer contours'
  }
];

const STYLE2_STANDALONE_IDEAS = [
  'hammer head crossed with a single spark',
  'one winding river line passing through a solid shape',
  'two interlocking strokes forming a compact abstract knot',
  'a curved line and short vertical stroke suggesting steadiness',
  'a vertical needle with one continuous thread curve',
  'three short timber-grain lines within an open-ended form',
  'a single wave crest paired with a small circle',
  'a solid shape with one meaningful interior cutout',
  'one coffee-bean shape with a single curved split',
  'one continuous angular line forming a subtle pulse',
  'a thick angular lightning bolt with balanced proportions',
  'three varied leaf shapes joined at a single stem',
  'four small pads and one main pad arranged cleanly',
  'two offset flame shapes forming a compact silhouette',
  'two tapered strokes suggesting motion',
  'three stone-like planes creating a strong silhouette',
  'one open-ended wrench silhouette with simplified head',
  'a single hexagonal form with one off-center cutout',
  'four-point spark built from simple geometric cuts',
  'a seed split by a short negative-space line',
  'a simple flame over a short straight handle, no pedestal',
  'a compact hop cone made of three overlapping lobes',
  'two mountain planes meeting at a sharp point',
  'a partial orbital arc around a solid central dot',
  'two parallel path lines turning into an arrow-like point'
];

const STYLE2_NOUNS_A = [
  'Ash', 'Red', 'Grain', 'Iron', 'Black', 'Foundry', 'Rust', 'Wild', 'Rough', 'Cinder',
  'Old', 'Loom', 'Flint', 'North', 'Wick', 'Oak', 'West', 'Trail', 'Ember', 'Ridge',
  'Drift', 'Copper', 'Hollow', 'Frost', 'Rivet', 'Cedar', 'Pike', 'Stone', 'Timber', 'Slate'
];

const STYLE2_NOUNS_B = [
  'Works', 'Oak', 'Torch', 'Mercantile', 'Sable', 'Provisions', 'Copper', 'Forge', 'Rivet',
  'Workshop', 'Stone', 'Foundry', 'Flint', 'Spruce', 'Ember', 'River', 'Garage', 'Hollow',
  'Company', 'Hearth', 'Kitchen', 'Wick', 'Outfitters', 'Timber', 'Supply', 'Pines', 'Craft',
  'Union', 'Guild', 'Mills'
];

function generateStyle2BrandName(ind, index) {
  const nA = STYLE2_NOUNS_A[(index * 7 + ind.name.length) % STYLE2_NOUNS_A.length];
  const nB = STYLE2_NOUNS_B[(index * 13 + ind.cat.length) % STYLE2_NOUNS_B.length];
  const mode = index % 3;
  if (mode === 0) {
    return `${nA} & ${nB}`;
  } else if (mode === 1) {
    return `${nA} ${nB}`;
  } else {
    return `${nA} ${ind.cat} ${nB}`;
  }
}

function constructStyle2Prompt(data) {
  const { brandName, ind, sym, pal, typo, fin, comp, personality, standaloneIdea } = data;
  return `Create one original classic rusty-grunge logo for the fictional brand '${brandName}', serving the ${ind.name} industry. Brand personality: ${personality}. Visual concept: ${sym.concept}; build a distinctive standalone icon around this idea: ${standaloneIdea}. Composition: ${comp.desc}. The design must contain ONLY the icon and the exact brand-name wordmark '${brandName}'—no tagline and no extra copy. Typography: ${typo.desc}. Palette: ${pal.desc}. Finish: ${fin.desc}. Keep the silhouette bold, the negative space intentional, and the icon readable at small sizes. Use a plain warm-white background, balanced spacing, flat vector-like shapes, crisp editable contours, and restrained vintage workshop character. Make the logo practical to reconstruct as clean vector paths in Adobe Illustrator; provide a single finished logo, not a presentation board or mockup. Create a fresh composition and do not imitate any existing logo, stock contributor's artwork, trademark, or recognizable brand identity.`;
}

const NEGATIVE_STYLE_1 = `photorealistic, 3d render, modern gradient, glossy, shiny, metallic chrome, bevel, drop shadow, complex 3d illustration, messy text, illegible handwriting, realistic fire smoke, blurry, noisy background, photographic mockup, t-shirt folds, paper texture background, multiple logos, sheet of stickers, modern tech look, neon, watercolor`;

const NEGATIVE_STYLE_2 = `plaque, badge, crest, shield, emblem container, circle frame, oval frame, enclosing border, ribbon, banner, label, signboard, ornamental frame, decorative flourishes, excessive decoration, filigree, stars around the logo, laurels, wreath, scrollwork, extra symbols, multiple icons, multiple logo variations, tagline, slogan, placeholder text, extra words, misspelled brand name, illegible typography, excessive distress, heavy scratches, grunge outside the icon or letters, busy background, paper mockup, wall mockup, merchandise, signage, 3D, bevel, extrusion, drop shadow, gradient, glossy effects, photorealism, watermark, copied trademark`;

// MICROSTOCK METADATA GENERATOR FOR STYLE 1 (Vintage Badge & Emblem)
function generateMicrostockMetadataStyle1(ind, sym, shp, brandName) {
  const title = `Rustic ${ind.shortName} Logo Badge, Vintage ${sym.name} Emblem Vector`;

  let titleShort = `Vintage ${ind.shortName} Badge Logo, Rustic ${sym.name} Emblem`;
  if (titleShort.length > 70) titleShort = `Vintage ${ind.cat} Badge Logo, Rustic ${sym.name} Emblem`;
  if (titleShort.length > 70) titleShort = `Vintage ${ind.shortName} Logo Badge, Rustic Emblem`;

  const description = `Vintage rustic ${ind.name.toLowerCase()} logo badge with ${sym.name.toLowerCase()} illustration, distressed grunge texture, and classic typography. Ideal for ${ind.businessType}. Fully editable vector illustration, easy to customize with your own business name. High-contrast silhouette isolated on clean background.`;

  const orderedList = [];
  const added = new Set();
  function addKw(k) {
    const clean = String(k).trim().toLowerCase();
    if (clean && clean.length > 1 && !added.has(clean)) {
      added.add(clean);
      orderedList.push(clean);
    }
  }

  ind.primaryKw.slice(0, 3).forEach(addKw);
  ['logo', 'badge', 'emblem', 'vintage', 'retro', 'rustic'].forEach(addKw);
  sym.kw.slice(0, 2).forEach(addKw);
  sym.kw.slice(2).forEach(addKw);
  ['grunge', 'distressed', 'linocut', 'woodcut', 'stamp', 'seal', 'screenprint', 'letterpress', 'textured'].forEach(addKw);
  shp.shapeKw.forEach(addKw);
  ind.primaryKw.slice(3).forEach(addKw);
  ind.secondaryKw.forEach(addKw);
  ['classic', 'heritage', 'handcrafted', 'artisan', 'sign', 'typography', 'insignia', 'craft', 'vector', 'illustration', 'branding', 'identity', 'business', 'company', 'design', 'graphic', 'isolated', 'print', 'monochrome', 'black'].forEach(addKw);

  return {
    title,
    titleShort,
    description,
    keywords: orderedList.slice(0, 50).join(', ')
  };
}

// MICROSTOCK METADATA GENERATOR FOR STYLE 2 (Minimalist Rusty Standalone Icon + Wordmark)
function generateMicrostockMetadataStyle2(ind, sym, comp, brandName) {
  const title = `Rusty Grunge ${ind.shortName} Logo, Classic ${sym.name} Icon and Wordmark Vector`;

  let titleShort = `Vintage ${ind.shortName} Logo, Rusty ${sym.name} Icon Vector`;
  if (titleShort.length > 70) titleShort = `Rusty ${ind.shortName} Logo, ${sym.name} Icon Vector`;
  if (titleShort.length > 70) titleShort = `Classic ${ind.cat} Logo, Rusty Vector Icon`;

  const description = `Classic rusty-grunge ${ind.name.toLowerCase()} logo featuring standalone ${sym.name.toLowerCase()} icon and '${brandName}' wordmark. Minimalist vintage workshop aesthetic with subtle distressed texture. Ideal for ${ind.businessType}. Fully editable vector illustration, clean vector paths isolated on plain background.`;

  const orderedList = [];
  const added = new Set();
  function addKw(k) {
    const clean = String(k).trim().toLowerCase();
    if (clean && clean.length > 1 && !added.has(clean)) {
      added.add(clean);
      orderedList.push(clean);
    }
  }

  ind.primaryKw.slice(0, 3).forEach(addKw);
  ['logo', 'icon', 'wordmark', 'vintage', 'retro', 'rustic', 'grunge'].forEach(addKw);
  sym.kw.slice(0, 2).forEach(addKw);
  sym.kw.slice(2).forEach(addKw);
  ['standalone', 'minimalist', 'clean', 'no frame', 'distressed', 'workshop', 'industrial', 'screenprint', 'ink texture'].forEach(addKw);
  ind.primaryKw.slice(3).forEach(addKw);
  ind.secondaryKw.forEach(addKw);
  ['classic', 'craft', 'mark', 'symbol', 'typography', 'branding', 'identity', 'business', 'company', 'vector', 'illustration', 'graphic', 'isolated', 'horizontal lockup', 'apparel', 'merchandise'].forEach(addKw);

  return {
    title,
    titleShort,
    description,
    keywords: orderedList.slice(0, 50).join(', ')
  };
}

function escapeCSV(val) {
  if (val === undefined || val === null) return '';
  const str = String(val);
  if (/[",\r\n]/.test(str)) {
    return '"' + str.replace(/"/g, '""') + '"';
  }
  return str;
}

const TOTAL_RECORDS = 5000;
const BATCH_SIZE = 500;
const records = [];

console.log(`Generating ${TOTAL_RECORDS} Prompts with Style 1: Vintage Badge & Emblem...`);

for (let i = 1; i <= TOTAL_RECORDS; i++) {
  const promptId = `LOGO-${String(i).padStart(5, '0')}`;
  const batchNum = Math.ceil(i / BATCH_SIZE);
  const batchId = `BATCH-${String(batchNum).padStart(2, '0')}`;

  const isStyle1 = true; // Pure Style 1: Vintage Badge & Emblem (5,000 Prompts)
  const ind = RETRO_INDUSTRIES[(i - 1) % RETRO_INDUSTRIES.length];
  const sym = RETRO_SIMPLE_ICONS[(i * 3 + Math.floor(i / 5)) % RETRO_SIMPLE_ICONS.length];

  let styleFamily = '';
  let styleCode = '';
  let styleName = '';
  let compCode = '';
  let compName = '';
  let typoCode = '';
  let typoName = '';
  let paletteCode = '';
  let paletteName = '';
  let brandName = '';
  let promptEn = '';
  let negativePrompt = '';
  let micro = {};
  let suggestedFilename = '';
  let notes = '';

  if (isStyle1) {
    // STYLE 1: VINTAGE BADGE & EMBLEM
    styleFamily = 'Style 1: Vintage Badge & Emblem';
    const shp = RETRO_SHAPES[(i + Math.floor(i / 11)) % RETRO_SHAPES.length];
    const typo = TYPOGRAPHY_STYLES[(i + Math.floor(i / 7)) % TYPOGRAPHY_STYLES.length];
    const fin = FINISHING_TEXTURES[(i + Math.floor(i / 13)) % FINISHING_TEXTURES.length];
    const pal = RUSTIC_PALETTES[(i + Math.floor(i / 17)) % RUSTIC_PALETTES.length];

    brandName = 'COMPANY NAME';
    const year = 1880 + ((i * 17) % 140);
    const bottomText = generateBottomAnchor(ind, year, i);

    promptEn = constructDiverseRetroPrompt(Math.floor((i - 1) / 2), {
      brandName,
      ind,
      shp,
      typo,
      fin,
      pal,
      sym,
      bottomText
    });

    negativePrompt = NEGATIVE_STYLE_1;
    micro = generateMicrostockMetadataStyle1(ind, sym, shp, brandName);

    styleCode = shp.code;
    styleName = `${shp.name} (${fin.name})`;
    compCode = shp.code;
    compName = shp.name;
    typoCode = typo.code;
    typoName = typo.name;
    paletteCode = pal.code;
    paletteName = pal.name;

    suggestedFilename = `${promptId.toLowerCase()}_${brandName.toLowerCase().replace(/[^a-z0-9]/g, '_')}_style1_badge`;
    notes = `Batch ${batchId}. Style 1: Vintage Badge & Emblem (${shp.name}). Distressed print finish with classic heraldic/Americana badge container.`;
  } else {
    // STYLE 2: MINIMALIST RUSTY ICON + WORDMARK (NO BADGE / CONTAINER)
    styleFamily = 'Style 2: Rusty Icon + Wordmark';
    const comp = STYLE2_COMPOSITIONS[(Math.floor(i / 2)) % STYLE2_COMPOSITIONS.length];
    const typo = STYLE2_TYPOGRAPHY[(Math.floor(i / 2) + Math.floor(i / 5)) % STYLE2_TYPOGRAPHY.length];
    const fin = STYLE2_FINISHES[(Math.floor(i / 2) + Math.floor(i / 7)) % STYLE2_FINISHES.length];
    const pal = STYLE2_PALETTES[(Math.floor(i / 2) + Math.floor(i / 11)) % STYLE2_PALETTES.length];
    const personality = STYLE2_PERSONALITIES[(Math.floor(i / 2) + Math.floor(i / 3)) % STYLE2_PERSONALITIES.length];
    const standaloneIdea = STYLE2_STANDALONE_IDEAS[(Math.floor(i / 2) * 3) % STYLE2_STANDALONE_IDEAS.length];

    brandName = 'COMPANY NAME';

    promptEn = constructStyle2Prompt({
      brandName,
      ind,
      sym,
      pal,
      typo,
      fin,
      comp,
      personality,
      standaloneIdea
    });

    negativePrompt = NEGATIVE_STYLE_2;
    micro = generateMicrostockMetadataStyle2(ind, sym, comp, brandName);

    styleCode = comp.code;
    styleName = `${comp.name} (${fin.name})`;
    compCode = comp.code;
    compName = comp.name;
    typoCode = typo.code;
    typoName = typo.name;
    paletteCode = pal.code;
    paletteName = pal.name;

    suggestedFilename = `${promptId.toLowerCase()}_${brandName.toLowerCase().replace(/[^a-z0-9]/g, '_')}_style2_icon_wordmark`;
    notes = `Batch ${batchId}. Style 2: Standalone Icon + Wordmark (${comp.name}). Strictly NO plaque/badge frame. Minimalist rusty-grunge workshop aesthetic.`;
  }

  records.push({
    prompt_id: promptId,
    batch_id: batchId,
    style_family: styleFamily,
    industry_code: ind.code,
    industry: ind.name,
    style_code: styleCode,
    style: styleName,
    symbol_code: sym.code,
    symbol_concept: sym.concept,
    palette_code: paletteCode,
    palette: paletteName,
    composition_code: compCode,
    composition: compName,
    detail_code: typoCode,
    detail_level: typoName,
    brand_name: brandName,
    brand_name_note: 'Universal logo template placeholder text COMPANY NAME. No real brand/trademark used. Ready for client replacement in Adobe Illustrator.',
    prompt_en: promptEn,
    negative_prompt: negativePrompt,
    source_image: '',
    illustrator_master: '',
    generation_status: 'NOT_STARTED',
    curation_status: 'PENDING',
    vector_status: 'NOT_STARTED',
    ip_review_status: 'PENDING',
    metadata_status: 'PENDING',
    marketplace_status: 'PENDING',
    similarity_notes: '',
    keywords: micro.keywords,
    description: micro.description,
    suggested_filename: suggestedFilename,
    notes: notes,
    microstock_title: micro.title,
    microstock_title_short: micro.titleShort
  });
}

const CSV_COLUMNS = [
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
  const header = CSV_COLUMNS.join(',');
  const lines = rows.map(r => CSV_COLUMNS.map(col => escapeCSV(r[col])).join(','));
  return '\ufeff' + [header, ...lines].join('\r\n');
}

const fullCSV = buildCSV(records);
const batch01CSV = buildCSV(records.slice(0, 500));

const outDir = __dirname;
fs.writeFileSync(path.join(outDir, 'logo_prompt_database_5000.csv'), fullCSV, 'utf8');
fs.writeFileSync(path.join(outDir, 'batch_01_first_500.csv'), batch01CSV, 'utf8');

console.log(`✅ Successfully generated ${TOTAL_RECORDS} Prompts with Style 1 & Style 2 in: ${path.join(outDir, 'logo_prompt_database_5000.csv')}`);
console.log(`✅ Successfully generated 500 records in: ${path.join(outDir, 'batch_01_first_500.csv')}`);

