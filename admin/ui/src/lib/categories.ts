import { Archive, ConciergeBell, Frame, Hand, KeyRound, Library, type LucideIcon, Palette, Shirt, Sofa, Table, Tag } from 'lucide-react'

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  'Тумба': Archive,
  'Стелаж чи полички': Library,
  'Стіл': Table,
  'Манікюрний стіл': Hand,
  'Ресепшн чи стійка': ConciergeBell,
  'Візажна зона': Palette,
  'Примірочна': Shirt,
  'Дзеркала чи вішаки': Frame,
  'Консоль, банкетка чи подіум': Sofa,
  'Проєкт під ключ': KeyRound,
}

export const categoryIcon = (name: string): LucideIcon => CATEGORY_ICONS[name] ?? Tag
