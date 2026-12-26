import {
  LayoutDashboard,
  Palette,
  PanelsTopLeft,
  Table2,
  Shapes,
  Globe2,
  ShieldCheck,
  BookMarked,
  GraduationCap,
  Users,
} from 'lucide-react'
export const sections = [
  { name: 'Theme', icon: Palette },
  { name: 'Components', icon: Shapes },
  { name: 'Layout', icon: PanelsTopLeft },
  { name: 'Dashboard', icon: LayoutDashboard },
  { name: 'Customers', icon: Users },
  { name: 'Experience', icon: GraduationCap },
  { name: 'Tables', icon: Table2 },
  { name: 'Regional', icon: Globe2 },
  { name: 'Privacy', icon: ShieldCheck },
  { name: 'My themes', icon: BookMarked },
] as const
