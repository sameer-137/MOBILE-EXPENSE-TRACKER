import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { Category, CategoryIconName } from '../types';
import { validateCategoryName } from '../utils/validators';
import {
  CATEGORY_COLOR_OPTIONS,
  CATEGORY_ICON_OPTIONS,
  CategoryIcon,
} from './CategoryIcon';

interface CategoryModalProps {
  isOpen: boolean;
  editingCategory: Category | null;
  existingCategories: readonly Category[];
  onSave: (data: {
    id?: string;
    name: string;
    color: string;
    icon: CategoryIconName;
  }) => Promise<void>;
  onClose: () => void;
}

/**
 * Accessible modal for creating or editing a category (name, color, icon).
 */
export const CategoryModal: React.FC<CategoryModalProps> = ({
  isOpen,
  editingCategory,
  existingCategories,
  onSave,
  onClose,
}) => {
  const [name, setName] = useState('');
  const [color, setColor] = useState<string>(CATEGORY_COLOR_OPTIONS[0]);
  const [icon, setIcon] = useState<CategoryIconName>('tag');
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (editingCategory) {
      setName(editingCategory.name);
      setColor(editingCategory.color);
      setIcon(editingCategory.icon);
    } else {
      setName('');
      setColor(CATEGORY_COLOR_OPTIONS[0]);
      setIcon('tag');
    }
    setSubmitError(null);
  }, [isOpen, editingCategory]);

  if (!isOpen) return null;

  const validation = validateCategoryName(
    name,
    existingCategories,
    editingCategory?.id
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validation.isValid) return;

    setIsSaving(true);
    setSubmitError(null);
    try {
      await onSave({
        id: editingCategory?.id,
        name: name.trim(),
        color,
        icon,
      });
      onClose();
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Unable to save category.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="category-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/50 backdrop-blur-xs p-0 sm:p-4"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full sm:max-w-md bg-white dark:bg-slate-900 border-t sm:border border-slate-200 dark:border-slate-800 rounded-t-3xl sm:rounded-2xl p-5 shadow-xl"
      >
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <h2
            id="category-modal-title"
            className="text-base font-semibold font-display text-slate-900 dark:text-slate-100"
          >
            {editingCategory ? 'Edit Category' : 'New Category'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close category dialog"
            className="min-w-[44px] min-h-[44px] -mr-2 flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-900 dark:hover:text-slate-100"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          <div className="flex items-center gap-3">
            <CategoryIcon icon={icon} color={color} size="lg" />
            <div className="flex-1">
              <label
                htmlFor="cat-name-input"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
              >
                Category Name
              </label>
              <input
                id="cat-name-input"
                type="text"
                maxLength={40}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Subscriptions"
                aria-invalid={name.length > 0 && !validation.isValid}
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          {name.length > 0 && validation.error && (
            <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
              {validation.error}
            </p>
          )}

          <div>
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Color
            </p>
            <div className="flex flex-wrap gap-2">
              {CATEGORY_COLOR_OPTIONS.map((hex) => {
                const selected = color === hex;
                return (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => setColor(hex)}
                    aria-label={`Select color ${hex}`}
                    aria-pressed={selected}
                    className={`w-10 h-10 rounded-xl flex items-center justify-center border-2 transition-transform ${
                      selected
                        ? 'border-slate-900 dark:border-white scale-105'
                        : 'border-transparent'
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                );
              })}
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Icon
            </p>
            <div className="grid grid-cols-6 gap-2">
              {CATEGORY_ICON_OPTIONS.map((opt) => {
                const selected = icon === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setIcon(opt.value)}
                    aria-label={opt.label}
                    aria-pressed={selected}
                    className={`min-h-[44px] rounded-xl flex items-center justify-center border transition-colors ${
                      selected
                        ? 'border-teal-700 bg-teal-50 dark:bg-teal-950/50'
                        : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <CategoryIcon icon={opt.value} color={color} size="sm" />
                  </button>
                );
              })}
            </div>
          </div>

          {submitError && (
            <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
              {submitError}
            </p>
          )}
        </div>

        <div className="mt-6 flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!validation.isValid || isSaving}
            className="flex-1 min-h-[44px] px-5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 disabled:opacity-50 text-white text-sm font-semibold transition-colors"
          >
            {isSaving ? 'Saving...' : editingCategory ? 'Update Category' : 'Create Category'}
          </button>
        </div>
      </form>
    </div>
  );
};
