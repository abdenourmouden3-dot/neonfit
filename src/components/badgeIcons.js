// Icônes utilisées par les badges (importées une par une pour garder l'app légère).
import {
  Utensils, Flame, Dumbbell, Trophy, CalendarCheck, TrendingDown, Medal, Crown, Gem,
  Beef, Droplets, Moon, Zap, Sparkles, Award,
} from 'lucide-react'

export const BADGE_ICONS = {
  Utensils, Flame, Dumbbell, Trophy, CalendarCheck, TrendingDown, Medal, Crown, Gem,
  Beef, Droplets, Moon, Zap, Sparkles, Award,
}
export const badgeIcon = (name) => BADGE_ICONS[name] || Award
