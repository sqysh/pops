import { Award, BookOpen, Calendar, Eye, Gift, Globe, GraduationCap, Heart, MapPin, Megaphone, Mic, Music, Star, Ticket, TrendingUp, Users, type LucideIcon } from 'lucide-react'

/** The icon for each choice in ICONS (lib/studio/blocks/shared.ts). */
export const ICON: Record<string, LucideIcon> = {
  music: Music,
  ticket: Ticket,
  heart: Heart,
  users: Users,
  megaphone: Megaphone,
  award: Award,
  gift: Gift,
  star: Star,
  mic: Mic,
  graduation: GraduationCap,
  calendar: Calendar,
  pin: MapPin,
  eye: Eye,
  book: BookOpen,
  globe: Globe,
  trending: TrendingUp
}
