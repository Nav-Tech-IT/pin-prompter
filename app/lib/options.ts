export type CategoryId = 'interior' | 'outdoor' | 'hair' | 'fashion' | 'food';

export const CATEGORIES: { id: CategoryId; label: string; emoji: string }[] = [
  { id: 'interior', label: 'Interior Design', emoji: '🏠' },
  { id: 'outdoor', label: 'Outdoor & Garden', emoji: '🌿' },
  { id: 'hair', label: 'Hair & Beauty', emoji: '✨' },
  { id: 'fashion', label: 'Fashion', emoji: '👗' },
  { id: 'food', label: 'Food & Kitchen', emoji: '🍳' },
];

export const NUMBERS = ['5', '7', '10', '12', '15', '19', '21', '24', '25', '27', '30'];

export const ROOMS_BY_CATEGORY: Record<CategoryId, string[]> = {
  interior: ['Living Room', 'Bedroom', 'Kitchen', 'Bathroom', 'Dining Room', 'Home Office', 'Entryway', 'Closet'],
  outdoor: ['Balcony', 'Garden', 'Patio', 'Backyard', 'Terrace', 'Front Yard'],
  hair: ['Long Hair', 'Short Hair', 'Curly Hair', 'Natural Hair', 'Wavy Hair', 'Braided Hair'],
  fashion: ['Casual Outfit', 'Formal Outfit', 'Summer Look', 'Winter Look', 'Accessories', 'Shoes'],
  food: ['Kitchen', 'Dining Area', 'Coffee Station', 'Pantry', 'Bar Cart'],
};

export const ADJECTIVES = [
  'Cozy', 'Modern', 'Elegant', 'Luxury', 'Chic',
  'Minimal', 'Stylish', 'Beautiful', 'Stunning', 'Trendy',
  'Feminine', 'Bold', 'Natural', 'Classic', 'Timeless', 'Refreshing',
  'Dreamy', 'Rustic', 'Glam', 'Airy',
];

export const AUDIENCES = [
  'Homeowners', 'Small Spaces', 'Women', 'Men', 'Couples',
  'Renters', 'Women Over 50', 'Apartment Living', 'Budget-Friendly',
  'Families', 'Beginners',
];

// Trending 2025-2026 Pinterest colors (from Pinterest's official palette report) listed first
export const ACCENT_COLORS = [
  // 2025–2026 Pinterest Trending
  'Cherry Red',
  'Butter Yellow',
  'Aura Indigo',
  'Dill Green',
  'Alpine Oat',
  // Evergreen classics
  'Soft Pink',
  'Sage Green',
  'Terracotta',
  'Gold',
  'Navy Blue',
  'Coral',
  'Teal',
  'Lavender',
  'Beige',
  'Warm Gray',
];

export const YEARS = ['2025', '2026'];

export const TRENDING_WORDS = ['Trending', 'Must-See', 'Best', 'Top', 'Stunning', 'Viral'];

export interface Mood {
  id: string;
  label: string;
  adjective: string;
  color: string;
  activeClass: string;
  inactiveClass: string;
}

export const MOODS: Mood[] = [
  {
    id: 'cozy', label: 'Cozy', adjective: 'Cozy', color: 'Terracotta',
    activeClass: 'bg-orange-500 text-white border-orange-500',
    inactiveClass: 'bg-orange-50 text-orange-700 border-orange-200 hover:border-orange-400',
  },
  {
    id: 'luxury', label: 'Luxury', adjective: 'Elegant', color: 'Gold',
    activeClass: 'bg-yellow-500 text-white border-yellow-500',
    inactiveClass: 'bg-yellow-50 text-yellow-700 border-yellow-200 hover:border-yellow-400',
  },
  {
    id: 'bold', label: 'Bold', adjective: 'Stunning', color: 'Cherry Red',
    activeClass: 'bg-red-600 text-white border-red-600',
    inactiveClass: 'bg-red-50 text-red-700 border-red-200 hover:border-red-400',
  },
  {
    id: 'feminine', label: 'Feminine', adjective: 'Chic', color: 'Soft Pink',
    activeClass: 'bg-pink-500 text-white border-pink-500',
    inactiveClass: 'bg-pink-50 text-pink-700 border-pink-200 hover:border-pink-400',
  },
  {
    id: 'minimal', label: 'Minimal', adjective: 'Airy', color: 'Alpine Oat',
    activeClass: 'bg-stone-500 text-white border-stone-500',
    inactiveClass: 'bg-stone-100 text-stone-700 border-stone-200 hover:border-stone-400',
  },
  {
    id: 'modern', label: 'Modern', adjective: 'Modern', color: 'Aura Indigo',
    activeClass: 'bg-indigo-600 text-white border-indigo-600',
    inactiveClass: 'bg-indigo-50 text-indigo-700 border-indigo-200 hover:border-indigo-400',
  },
  {
    id: 'rococo', label: 'Rococo', adjective: 'Ornate', color: 'Gold',
    activeClass: 'bg-yellow-700 text-white border-yellow-700',
    inactiveClass: 'bg-yellow-50 text-yellow-800 border-yellow-300 hover:border-yellow-500',
  },
  {
    id: 'maximalist', label: 'Maximalist', adjective: 'Bold', color: 'Cherry Red',
    activeClass: 'bg-fuchsia-600 text-white border-fuchsia-600',
    inactiveClass: 'bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200 hover:border-fuchsia-400',
  },
];

export const PROMPT_STYLES = [
  // Original 10
  { id: 'centered-serif',    name: 'Centered Serif',       desc: 'Hierarchical top-center text' },
  { id: 'bold-sans',         name: 'Bold Sans-Serif',      desc: 'Center text with outline/shadow' },
  { id: 'decorative-script', name: 'Decorative Script',    desc: 'Flourishes & gold accents' },
  { id: 'editorial-box',     name: 'Editorial Box',        desc: 'White text box, minimal look' },
  { id: 'color-stack',       name: 'Color Stack',          desc: 'Alternating color stacked text' },
  { id: 'portrait-accent',   name: 'Portrait Accent',      desc: 'Bold text, colored number' },
  { id: 'moody-mixed',       name: 'Moody Mixed',          desc: 'Script + sans-serif, dark tones' },
  { id: 'elegant-mixed',     name: 'Elegant Mixed',        desc: 'Serif + script, warm tones' },
  { id: 'all-caps-bold',     name: 'All Caps Bold',        desc: 'High contrast, energetic' },
  { id: 'layered-pastel',    name: 'Layered Pastel',       desc: 'Pastel stacked text, gray bg' },
  // New 2025-2026 styles based on Pinterest research
  { id: 'step-tutorial',     name: 'Step Tutorial',        desc: 'Numbered steps, educational layout' },
  { id: 'bold-trend-2026',   name: 'Bold Trend 2026',      desc: 'Cherry red / butter yellow, vibrant' },
  { id: 'transformation',    name: 'Transformation',       desc: 'Before & after split composition' },
  { id: 'minimal-accent',    name: 'Minimal Accent',       desc: 'White space dominant, one color pop' },
  // Styles from real Pinterest pin analysis
  { id: 'framed-dark-box',   name: 'Framed Dark Box',      desc: 'Dark bordered box on close-up photo' },
  { id: 'stratified-portrait', name: 'Stratified Portrait', desc: 'Number top · headline center · year bottom' },
  { id: 'circle-badge',      name: 'Circle Badge',         desc: 'Decorative circle frames the headline' },
  { id: 'script-cascade',    name: 'Script Cascade',       desc: 'Staggered script + bold waterfall text' },
  { id: 'collage-grid',      name: 'Collage Grid',         desc: '2×2 photo grid with spanning headline' },
];
