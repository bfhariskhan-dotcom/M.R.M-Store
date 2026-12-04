export interface DepartmentPalette {
  gradient: string;
  softBg: string;
  border: string;
  hoverBorder: string;
  text: string;
  shadow: string;
}

const PALETTES: Record<string, DepartmentPalette> = {
  stationery: {
    gradient: 'from-[#4F46E5] via-[#2563EB] to-[#06B6D4]',
    softBg: 'from-[#EEF2FF] via-[#E0F2FE] to-[#FFFFFF]',
    border: 'border-[#C7D2FE]',
    hoverBorder: 'hover:border-[#4F46E5]',
    text: 'text-[#4338CA]',
    shadow: 'hover:shadow-[0_14px_30px_-10px_rgba(79,70,229,0.28)]',
  },
  sports: {
    gradient: 'from-[#059669] via-[#10B981] to-[#0EA5E9]',
    softBg: 'from-[#ECFDF5] via-[#E0F2FE] to-[#FFFFFF]',
    border: 'border-[#A7F3D0]',
    hoverBorder: 'hover:border-[#059669]',
    text: 'text-[#047857]',
    shadow: 'hover:shadow-[0_14px_30px_-10px_rgba(5,150,105,0.28)]',
  },
  toys: {
    gradient: 'from-[#F59E0B] via-[#F97316] to-[#EF4444]',
    softBg: 'from-[#FFFBEB] via-[#FFF1F2] to-[#FFFFFF]',
    border: 'border-[#FDE68A]',
    hoverBorder: 'hover:border-[#F97316]',
    text: 'text-[#C2410C]',
    shadow: 'hover:shadow-[0_14px_30px_-10px_rgba(249,115,22,0.28)]',
  },
  cosmetics: {
    gradient: 'from-[#EC4899] via-[#D946EF] to-[#8B5CF6]',
    softBg: 'from-[#FDF2F8] via-[#F5F3FF] to-[#FFFFFF]',
    border: 'border-[#FBCFE8]',
    hoverBorder: 'hover:border-[#EC4899]',
    text: 'text-[#BE185D]',
    shadow: 'hover:shadow-[0_14px_30px_-10px_rgba(236,72,153,0.28)]',
  },
};

const DEFAULT_PALETTE: DepartmentPalette = {
  gradient: 'from-[#FF512F] via-[#EC4899] to-[#8B5CF6]',
  softBg: 'from-[#FFF5F2] via-[#FDF2F8] to-[#FFFFFF]',
  border: 'border-[#FBCFE8]',
  hoverBorder: 'hover:border-[#EC4899]',
  text: 'text-[#BE185D]',
  shadow: 'hover:shadow-[0_14px_30px_-10px_rgba(236,72,153,0.25)]',
};

export function getDepartmentPalette(slugOrName?: string): DepartmentPalette {
  const key = (slugOrName || '').toLowerCase().trim();
  if (key.includes('stationery')) return PALETTES.stationery;
  if (key.includes('sport')) return PALETTES.sports;
  if (key.includes('toy')) return PALETTES.toys;
  if (key.includes('cosmetic')) return PALETTES.cosmetics;
  return DEFAULT_PALETTE;
}
