import React from 'react';
import {
  Briefcase,
  Car,
  Coffee,
  Gift,
  HeartPulse,
  Home,
  Plane,
  Receipt,
  ShoppingBag,
  Tag,
  Utensils,
  Wallet,
} from 'lucide-react';
import type { CategoryIconName } from '../types';

export const CATEGORY_ICON_OPTIONS: readonly {
  value: CategoryIconName;
  label: string;
}[] = [
  { value: 'utensils', label: 'Dining' },
  { value: 'car', label: 'Transit' },
  { value: 'receipt', label: 'Bills' },
  { value: 'shopping-bag', label: 'Shopping' },
  { value: 'heart-pulse', label: 'Health' },
  { value: 'wallet', label: 'Wallet' },
  { value: 'home', label: 'Home' },
  { value: 'coffee', label: 'Cafe' },
  { value: 'plane', label: 'Travel' },
  { value: 'gift', label: 'Gifts' },
  { value: 'briefcase', label: 'Work' },
  { value: 'tag', label: 'General' },
];

export const CATEGORY_COLOR_OPTIONS: readonly string[] = [
  '#0F766E',
  '#D97706',
  '#0284C7',
  '#4F46E5',
  '#DB2777',
  '#059669',
  '#DC2626',
  '#7C3AED',
  '#475569',
];

function renderIconGlyph(icon: CategoryIconName, size: number) {
  switch (icon) {
    case 'utensils':
      return <Utensils size={size} aria-hidden="true" />;
    case 'car':
      return <Car size={size} aria-hidden="true" />;
    case 'receipt':
      return <Receipt size={size} aria-hidden="true" />;
    case 'shopping-bag':
      return <ShoppingBag size={size} aria-hidden="true" />;
    case 'heart-pulse':
      return <HeartPulse size={size} aria-hidden="true" />;
    case 'wallet':
      return <Wallet size={size} aria-hidden="true" />;
    case 'home':
      return <Home size={size} aria-hidden="true" />;
    case 'coffee':
      return <Coffee size={size} aria-hidden="true" />;
    case 'plane':
      return <Plane size={size} aria-hidden="true" />;
    case 'gift':
      return <Gift size={size} aria-hidden="true" />;
    case 'briefcase':
      return <Briefcase size={size} aria-hidden="true" />;
    case 'tag':
    default:
      return <Tag size={size} aria-hidden="true" />;
  }
}

interface CategoryIconProps {
  icon: CategoryIconName;
  color: string;
  size?: 'sm' | 'md' | 'lg';
}

/**
 * Renders a category glyph inside a softly tinted squircle badge.
 */
export const CategoryIcon: React.FC<CategoryIconProps> = ({
  icon,
  color,
  size = 'md',
}) => {
  const dimensions =
    size === 'sm'
      ? 'w-8 h-8 rounded-lg'
      : size === 'lg'
        ? 'w-12 h-12 rounded-2xl'
        : 'w-10 h-10 rounded-xl';
  const glyphSize = size === 'sm' ? 15 : size === 'lg' ? 22 : 18;

  return (
    <span
      className={`${dimensions} inline-flex items-center justify-center shrink-0`}
      style={{
        backgroundColor: `${color}1A`,
        color,
      }}
      aria-hidden="true"
    >
      {renderIconGlyph(icon, glyphSize)}
    </span>
  );
};
