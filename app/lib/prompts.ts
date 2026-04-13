import type { CategoryId } from './options';

export interface PromptParams {
  number: string;
  topic: string;
  subtopic: string;
  room: string;
  adjective: string;
  audience: string;
  color: string;
  year: string;
  trending: string;
  seoBoost: boolean;
  selectedStyles: string[];
  category: CategoryId;
  brandName: string;
}

export interface GeneratedPrompt {
  id: string;
  name: string;
  prompt: string;
}

const SEO_SUFFIX =
  ' Optimize for Pinterest SEO: scroll-stopping, save-worthy, high-engagement, viral-worthy design.';

function withSEO(prompt: string, boost: boolean, brand: string): string {
  const branded = brand.trim()
    ? `${prompt} Small "${brand.trim()}" website tag in the bottom-right corner.`
    : prompt;
  return boost ? branded + SEO_SUFFIX : branded;
}

function getStylesLabel(topic: string): string {
  const t = topic.toLowerCase();
  // Must match whole-word "hair" or explicit "hairstyle/haircut" — not just "style"
  if (/\bhair/.test(t) || /\bcut(s)?\b/.test(t)) return 'Hairstyles';
  if (t.includes('outfit') || t.includes('fashion') || t.includes('wear')) return 'Looks';
  if (t.includes('room') || t.includes('home') || t.includes('decor') || t.includes('balcon')) return 'Designs';
  return 'Ideas';
}

// Derives two supplementary descriptor words that don't repeat the topic
function getDescriptors(adjective: string, trending: string): [string, string] {
  return [adjective.toUpperCase(), trending.toUpperCase()];
}

// Returns subtopic text only when it wouldn't duplicate what's already in the topic
function safeSubtopic(topic: string, sub: string): string {
  const topicL = topic.toLowerCase();
  const subL = sub.toLowerCase();
  // Skip if the topic already ends with the subtopic word
  if (topicL.endsWith(subL) || topicL.endsWith(subL + 's')) return '';
  return ` ${sub}`;
}

export function generatePrompts(params: PromptParams): GeneratedPrompt[] {
  const {
    number, topic, subtopic, room, adjective,
    audience, color, year, trending, seoBoost, selectedStyles, category, brandName,
  } = params;

  const sub = (subtopic || 'IDEAS').toUpperCase();
  const subSafe = safeSubtopic(topic, sub);           // '' if already in topic
  const [word1, word2] = getDescriptors(adjective, trending);
  const stylesLabel = getStylesLabel(topic);

  const topicU = topic.toUpperCase();
  const roomU = room.toUpperCase();
  const adjU = adjective.toUpperCase();
  const audU = audience.toUpperCase();
  const colorL = color.toLowerCase();
  const roomL = room.toLowerCase();

  // Fix: "Soft Pink" → already has "soft", so "soft ${colorL}" would be "soft soft pink"
  const colorDisplay = colorL.replace(/^soft\s+/, '');

  // Lowercase adjective for mid-sentence descriptions — must come before photoSubject
  const adjL = adjective.toLowerCase();

  // Category flags — determines whether the "room" is a physical space or a person/subject
  const isHair     = category === 'hair';
  const isFashion  = category === 'fashion';
  const isPersonCategory = isHair || isFashion;

  // The photo subject phrasing for person categories
  const photoSubject = isHair
    ? `model with ${adjL} ${roomL}`
    : isFashion
    ? `model in a ${adjL} ${roomL}`
    : '';

  // Fix: Don't append room to topic for person categories (already embedded in topic)
  const topicEndsWithRoom = topicU.trimEnd().endsWith(roomU);
  const topicForSans = (isPersonCategory || topicEndsWithRoom) ? topicU : `${topicU} ${roomU}`;

  // Fix: Color Stack — for person categories use full topic, not topicFirstWord + room
  const topicFirstWord = topicU.trim().split(/\s+/)[0];
  const colorStackText = isPersonCategory
    ? `${number} ${topicU} IDEAS THAT FEEL ${adjU}`
    : `${number} ${topicFirstWord} ${roomU} IDEAS THAT FEEL ${adjU}`;

  // Editorial Box headline — avoid "CURLY HAIRS" pluralisation for person categories
  const editorialBoxLine1 = isPersonCategory
    ? `THE MOST ${adjU} ${roomU} LOOKS OF THE YEAR`
    : `THE MOST ${adjU} ${roomU}S OF THE YEAR`;

  // Category-aware photo description helpers
  const photoBase = isPersonCategory
    ? `professional beauty editorial photo of a ${photoSubject}, soft studio lighting, clean neutral background, beautifully composed`
    : `professionally staged lifestyle photo of a ${roomL}, warm natural lighting, clean uncluttered composition, ample white space`;

  const photoAiry = isPersonCategory
    ? `bright natural-light beauty photo of a ${photoSubject}, airy white studio, minimal styling, generous background space`
    : `bright airy photo of a ${roomL}, abundant natural daylight, minimal styling, generous white space for text`;

  const photoEditorial = isPersonCategory
    ? `editorial beauty photo of a ${photoSubject}, soft diffused studio light, intentional pose, breathing room around the subject`
    : `editorial-style lifestyle photo of a ${roomL}, soft natural light, intentionally staged, ample breathing room around subject`;

  const photoDark = isPersonCategory
    ? `dramatic cinematic beauty portrait of a ${photoSubject}, rich moody tones, atmospheric lighting, professional studio`
    : `dramatic cinematic photo of a ${roomL}, rich moody tones, atmospheric shadows, professional studio lighting`;

  const photoBold = isPersonCategory
    ? `vibrant high-energy beauty photo of a ${photoSubject}, bold color accents, dynamic composition, professionally lit`
    : `vibrant high-saturation photo of a ${roomL}, bold color accents, energetic composition, professionally lit`;

  // Extended category-aware helpers for templates that inline their own photo descriptions
  const photoClean = isPersonCategory
    ? `bright clean photo of a ${photoSubject}, even studio lighting, uncluttered neutral background`
    : `bright clean lifestyle photo of a ${roomL}, even natural lighting, uncluttered background`;

  const photoStratified = isPersonCategory
    ? `professional beauty portrait of a model with ${adjL} ${roomL}, soft natural daylight, clean neutral studio background, subject centered in frame with generous space above and below — full-bleed`
    : `professional wide-angle lifestyle photo of a ${adjL} ${roomL}, soft natural daylight, clean neutral walls, key design element centered in frame with generous space above and below — beautiful room composition, full-bleed`;

  const transformBefore = isPersonCategory
    ? `model with unstyled ${roomL} against a plain light background`
    : `plain unstaged ${roomL} in muted gray tones`;

  const transformAfter = isPersonCategory
    ? `model with beautifully styled ${adjL} ${roomL} under warm flattering light`
    : `beautifully styled ${adjL} ${roomL} in warm rich tones`;

  const accentProp = isPersonCategory
    ? `hair accessory, ribbon, or clip`
    : `vase, cushion, or decorative object`;

  const trendAccentElements = isPersonCategory
    ? `hair accessories, bold lip color, or vibrant background color`
    : `throw pillows, décor pieces, or painted walls`;

  const photoStagedSubject = isPersonCategory
    ? `professional beauty photo of a model with ${adjL} ${roomL}, warm studio lighting`
    : `professionally staged ${adjL} ${roomL} lifestyle photo, warm natural lighting`;

  const collageVariation = isPersonCategory
    ? `a model with a different ${roomL} style or angle`
    : `a different angle or variation of a ${adjL} ${roomL}`;

  const all: GeneratedPrompt[] = [
    {
      id: 'centered-serif',
      name: 'Centered Serif',
      prompt: withSEO(
        `Pinterest vertical pin, warm editorial. ${photoBase}, soft warm tones. Centered in the upper portion of the image, an elegant bold serif text overlay reads "${number} ${topicU}${subSafe} ${year}" — the number rendered 3× larger than the supporting text, strong visual hierarchy. Dark charcoal letterforms on the lighter areas of the photo, crisp and high-contrast, immediately readable at thumbnail size.`,
        seoBoost, brandName,
      ),
    },
    {
      id: 'bold-sans',
      name: 'Bold Sans-Serif',
      prompt: withSEO(
        `Pinterest vertical pin, bold modern lifestyle. ${photoBase}. A dark semi-transparent horizontal strip spans the full width of the image center, and printed on it in extra-bold white sans-serif: "${topicForSans} IDEAS FOR ${audU}" — maximum font weight, subtle text shadow adding depth, instantly readable at thumbnail size.`,
        seoBoost, brandName,
      ),
    },
    {
      id: 'decorative-script',
      name: 'Decorative Script',
      prompt: withSEO(
        `Pinterest vertical pin, feminine and romantic. ${photoEditorial}, soft warm tones, classy atmosphere. Centered text overlay in an elegant font pairing: "${number}" and "${topic} ${stylesLabel} for ${audience}" in refined bold serif, with "${adjective}" in flowing decorative script featuring elegant flourishes and gold metallic accents — a subtle drop shadow lifts the lettering from the background. Romantic, aspirational, feels like a luxury lifestyle editorial.`,
        seoBoost, brandName,
      ),
    },
    {
      id: 'editorial-box',
      name: 'Editorial Box',
      prompt: withSEO(
        `Pinterest vertical pin, minimal editorial magazine. ${photoAiry}, muted airy tones. Centered on the image, a white semi-transparent frosted glass text box with generous internal padding — inside: "${editorialBoxLine1}" in clean editorial serif as the headline, a thin horizontal rule beneath it, then "${number} ${topicU} IDEAS & INSPIRATION" in smaller serif below. High-contrast, refined — feels like a luxury print spread.`,
        seoBoost, brandName,
      ),
    },
    {
      id: 'color-stack',
      name: 'Color Stack',
      prompt: withSEO(
        `Pinterest vertical pin, modern and playful. ${photoBase}, warm tones. Centered text overlay: extra-bold stacked block typography reading "${colorStackText}" — each line tightly stacked with no gap, alternating between white and ${colorDisplay} text, impactful and scroll-stopping at small sizes.`,
        seoBoost, brandName,
      ),
    },
    {
      id: 'portrait-accent',
      name: 'Portrait Accent',
      prompt: withSEO(
        `Pinterest vertical pin, clean and modern. ${photoBase}, portrait-oriented focal point with breathing room above and below. Centered text overlay in bold sans-serif: "${number} MUST-SEE ${adjU} ${topicU}${subSafe}" — the number "${number}" rendered large in vibrant ${colorDisplay} accent color, the remaining words in white with a subtle shadow. Strong size hierarchy between the number and supporting text.`,
        seoBoost, brandName,
      ),
    },
    {
      id: 'moody-mixed',
      name: 'Moody Mixed',
      prompt: withSEO(
        `Pinterest vertical pin, moody and cinematic. ${photoDark}. In the lower center of the frame, layered mixed typography floats over the deep shadows: "${number}" in large bold white sans-serif, then "${adjective}" in flowing white italic script directly below, then "${topicU}" in bold white all-caps — script and sans-serif alternating, creating an editorial depth. A small pill-shaped "READ MORE →" button sits beneath. High-contrast white letterforms on the atmospheric dark background.`,
        seoBoost, brandName,
      ),
    },
    {
      id: 'elegant-mixed',
      name: 'Elegant Mixed',
      prompt: withSEO(
        `Pinterest vertical pin, elegant and sophisticated. ${photoEditorial}, warm tones, luxury editorial atmosphere. Centered text overlay: "${number}" in large ${colorDisplay} accent serif, "${adjective}" in flowing decorative script directly below it, then "${topic} ${stylesLabel} for ${audience}" in refined light-weight serif — delicate flourish lines above and below the whole text block. Feels like a feature spread from a high-end lifestyle magazine.`,
        seoBoost, brandName,
      ),
    },
    {
      id: 'all-caps-bold',
      name: 'All Caps Bold',
      prompt: withSEO(
        `Pinterest vertical pin, bold and high-energy. ${photoBold}. Centered on the image, a semi-transparent dark strip behind the text for contrast — printed on it in all-caps extra-bold sans-serif: "${number} ${word1} ${word2} ${topicU} FOR ${audU}" — "${word1}" and "${word2}" in vibrant ${colorDisplay}, the remaining words in white. Maximum font weight, tight letter-spacing, explosive visual energy.`,
        seoBoost, brandName,
      ),
    },
    {
      id: 'layered-pastel',
      name: 'Layered Pastel',
      prompt: withSEO(
        `Pinterest vertical pin, trend-forward and soft. ${photoBase} with a muted gray-toned color treatment. Centered text overlay: bold stacked typography reading "${number} ${trending.toUpperCase()} ${adjU} ${topicU} FOR ${audU} ${year}" — each line alternating between white and soft ${colorDisplay} pastel, a thin cream separator rule between blocks. Layered depth, gentle contrast, modern pastel palette.`,
        seoBoost, brandName,
      ),
    },
    // ── New styles based on 2025-2026 Pinterest research ──────────────────
    {
      id: 'step-tutorial',
      name: 'Step Tutorial',
      prompt: withSEO(
        `Pinterest vertical pin, educational tutorial layout. ${photoClean}, uncluttered background. Across the top, a semi-transparent strip carries the bold sans-serif headline "${number} EASY ${topicU} ${stylesLabel.toUpperCase()} FOR ${audU}" — rendered 2.5× larger than the content below. Beneath the headline, ${Math.min(Number(number), 4)} short numbered tips in smaller bold white text, each separated by a thin ${colorDisplay} divider line. Scannable at a glance, clean and high-engagement.`,
        seoBoost, brandName,
      ),
    },
    {
      id: 'bold-trend-2026',
      name: 'Bold Trend 2026',
      prompt: withSEO(
        `Pinterest vertical pin, 2026 trend-forward. ${photoBold} with cherry red and butter yellow accent elements woven into the scene — ${trendAccentElements}. Centered text overlay: extra-bold block sans-serif reads "${number} ${topicU} TRENDS ${year}" in white, with a thick cherry red or butter yellow underline accent beneath the headline. A smaller "${adjU} • ${audU}" tag sits below in lighter weight. Vibrant, high-saturation, maximalist energy.`,
        seoBoost, brandName,
      ),
    },
    {
      id: 'transformation',
      name: 'Transformation',
      prompt: withSEO(
        `Pinterest vertical pin with two stacked zones, sharply divided. TOP ZONE (top 35%): solid white background, text only — centered ultra-bold black sans-serif "${topicU} TRANSFORMATION" filling the width, and directly below it "${number} ${adjU} ${stylesLabel.toUpperCase()}" in smaller bold sans-serif. Black on white, no shadows, no photo in this zone. BOTTOM ZONE (bottom 65%): a side-by-side split photo — left half shows a ${transformBefore} with a small white "BEFORE" label on a dark strip at top-left; right half shows a ${transformAfter} with a small white "AFTER" label on a dark strip at top-right. A thin ${colorDisplay} vertical line divides the two photo panels. Clean hard edge between the white text zone and the photo zone.`,
        seoBoost, brandName,
      ),
    },
    {
      id: 'minimal-accent',
      name: 'Minimal Accent',
      prompt: withSEO(
        `Pinterest vertical pin with two stacked zones, sharply divided. TOP ZONE (top 60%): ${photoAiry} — minimal styling, only one small ${colorDisplay} accent detail (a ${accentProp}) in the scene, no text overlaid. BOTTOM ZONE (bottom 40%): solid pure white background, text only — centered ultra-bold display serif "${adjU} ${topicU}" in all-caps filling the width, and directly below it "${number} ${stylesLabel}" in smaller lighter-weight serif. Headline is heavy, subtitle is whisper-light. Modern luxury, white-space dominant, clean hard edge between zones.`,
        seoBoost, brandName,
      ),
    },
    // ── Styles derived from real Pinterest pin analysis ───────────────────
    {
      id: 'framed-dark-box',
      name: 'Framed Dark Box',
      prompt: withSEO(
        `Pinterest vertical pin, bold editorial close-up. Dramatic close-up of a ${adjL} ${roomL} shot with a shallow depth of field, rich warm tones, professionally lit — visually stunning, subject fills the entire frame. Overlaid in the upper center: a clean dark navy/charcoal rectangle with a thin white border. Inside the box, white text in a heavy geometric sans-serif: "${number} ${topicFirstWord} & ${adjU}" on the first line in bold all-caps (slightly smaller size), then "${topicU}" in extra-large bold all-caps below it — two-size hierarchy, crisp and legible at thumbnail. A small "${audience}" attribution in tiny text at the bottom edge of the box.`,
        seoBoost, brandName,
      ),
    },
    {
      id: 'stratified-portrait',
      name: 'Stratified Portrait',
      prompt: withSEO(
        `Pinterest vertical pin, magazine-cover editorial. Photo: ${photoStratified}. White floating text layered over the photo in a three-tier vertical hierarchy, no background panels or overlays: "${number}" near the top center in large bold all-caps sans-serif; "${topicU}" as the dominant center headline in extra-large ultra-bold all-caps sans-serif, spanning almost full width — the biggest text on the pin; "${year}" near the bottom center in large bold all-caps sans-serif. All text pure white, crisp, no shadows. Modern editorial, clean typography floating over image.`,
        seoBoost, brandName,
      ),
    },
    {
      id: 'circle-badge',
      name: 'Circle Badge',
      prompt: withSEO(
        `Pinterest vertical pin with two stacked zones. TOP ZONE (top 55%): white or very light cream background — centered on it, a large decorative circle badge with a ${colorDisplay} or gold ornamental ring border (2–3px thick, subtle inner shadow). Inside the circle: bold title-case serif reading "${number} ${adjective} ${topic}" across multiple lines, centered, dark charcoal, generously padded — the badge fills most of this zone. BOTTOM ZONE (bottom 45%): ${photoStagedSubject}, sits flush below with no gap. Tiny "${audience}" credit at very bottom. Graphic and photo hybrid, decorative editorial, warm neutral tones.`,
        seoBoost, brandName,
      ),
    },
    {
      id: 'script-cascade',
      name: 'Script Cascade',
      prompt: withSEO(
        `Pinterest vertical pin, elegant cascade layout. ${photoBase}, full-bleed, neutral tones as a clean canvas. A flowing waterfall of alternating typography cascades down the center of the image — script and bold sans-serif alternating, asymmetric left/center/right alignment creating a diagonal reading rhythm: "${number} Ways to" in elegant white italic script, small-medium, left-aligned; "${adjU}" in extra-large ultra-bold white all-caps sans-serif, centered and full width; "your" in elegant white italic script, small, right-aligned; "${topicU}" in extra-large ultra-bold white all-caps sans-serif, centered and full width; "for ${audience}" in elegant white italic script, small-medium, left-aligned. Tight line spacing, subtle white drop shadow on all text. Dynamic, aspirational, editorial.`,
        seoBoost, brandName,
      ),
    },
    {
      id: 'collage-grid',
      name: 'Collage Grid',
      prompt: withSEO(
        `Pinterest vertical pin, collage grid layout. A tight 2×2 grid of four equal photos fills the entire pin — each cell shows a different angle or variation of a ${adjL} ${roomL} (different styling, perspective, or color). Thin ${colorDisplay} lines (2px) divide the four cells. Across the exact vertical center of the grid, a bold all-caps sans-serif headline spans all four panels as one unified statement: "${number} ${adjU} ${topicU} ${stylesLabel.toUpperCase()}" — white text on a semi-transparent dark strip, readable at any size. A small "${audU} · ${year}" credit in light text sits just below the grid. Variety-showcase editorial, ${colorDisplay} accent grid lines.`,
        seoBoost, brandName,
      ),
    },
  ];

  if (selectedStyles.length === 0) return all;
  return all.filter((p) => selectedStyles.includes(p.id));
}

const SUBTOPIC_WORDS = /\b(Ideas|Designs|Trends|Tips|Hacks|Inspiration)\b/i;

function extractTopicAndSubtopic(raw: string): { topic: string; subtopic: string } {
  const match = raw.match(
    /^(.+?)\s+(Ideas|Designs|Trends|Tips|Hacks|Inspiration)$/i,
  );
  if (match) return { topic: match[1].trim(), subtopic: match[2] };
  // Remove any trailing subtopic word that appears anywhere
  const inline = raw.match(SUBTOPIC_WORDS);
  if (inline) {
    const topic = raw.replace(SUBTOPIC_WORDS, '').replace(/[\s:]+$/, '').trim();
    return { topic, subtopic: inline[1] };
  }
  return { topic: raw.trim(), subtopic: 'Ideas' };
}

export function parseKeyword(keyword: string): {
  number: string;
  topic: string;
  subtopic: string;
} {
  const trimmed = keyword.trim();

  // Case 1: Number at the START → "17 Aesthetic Living Room Ideas"
  const startMatch = trimmed.match(/^(\d+)\s+(.+)$/);
  if (startMatch) {
    const { topic, subtopic } = extractTopicAndSubtopic(startMatch[2]);
    return { number: startMatch[1], topic, subtopic };
  }

  // Case 2: Number in the MIDDLE → "Aesthetic Living Room Ideas: 17 Gorgeous Styles…"
  const midMatch = trimmed.match(/^(.+?)[\s:–\-]+(\d+)\b/);
  if (midMatch) {
    const rawTopic = midMatch[1].replace(/[:\s–\-]+$/, '').trim();
    const { topic, subtopic } = extractTopicAndSubtopic(rawTopic);
    return { number: midMatch[2], topic, subtopic };
  }

  return { number: '15', topic: trimmed, subtopic: 'Ideas' };
}

export function detectCategory(topic: string): CategoryId | null {
  const t = topic.toLowerCase();
  if (/\bhair\b|hairstyle|haircut|curly|wavy|braided|braid/.test(t)) return 'hair';
  if (/\boutfit\b|fashion|\bwear\b|dress|wardrobe|\blook\b/.test(t)) return 'fashion';
  if (/\bfood\b|recipe|cook|bake|\beat\b|meal|dish|coffee/.test(t)) return 'food';
  if (/\bgarden\b|outdoor|patio|balcon|backyard|terrace|\byard\b/.test(t)) return 'outdoor';
  return null;
}

export function detectRoom(topic: string, rooms: string[]): string | null {
  const topicL = topic.toLowerCase();
  for (const room of rooms) {
    const roomL = room.toLowerCase();
    if (topicL.includes(roomL)) return room;
    const words = roomL.split(' ');
    if (words.some((w) => w.length > 4 && topicL.includes(w))) return room;
  }
  return null;
}
