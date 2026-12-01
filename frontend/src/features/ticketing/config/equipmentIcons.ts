import type { LucideIcon } from 'lucide-react'
import { HardDrive, Keyboard, Laptop, Monitor, Package, Printer, Projector } from 'lucide-react'
import type { EquipmentCategory } from '../data/types'

export const EQUIPMENT_ICONS: Record<EquipmentCategory, LucideIcon> = {
  'System Unit': HardDrive,
  Monitor: Monitor,
  Laptop: Laptop,
  'All-in-One Computer': Monitor,
  Printer: Printer,
  Projector: Projector,
  Accessories: Keyboard,
  Other: Package,
}
