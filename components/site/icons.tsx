import { Bath, CookingPot, Droplets, Grid3x3, PanelsTopLeft, Rows3, Shirt, Tv, type LucideIcon } from 'lucide-react';

export const SERVICE_ICONS: Record<string, LucideIcon> = {
  'kitchen-installation': CookingPot,
  'cabinet-installation': PanelsTopLeft,
  'floating-shelves': Rows3,
  'bathroom-vanities': Droplets,
  'entertainment-centers': Tv,
  tile: Grid3x3,
  'bathroom-renovation': Bath,
  'closets-built-ins': Shirt,
};
