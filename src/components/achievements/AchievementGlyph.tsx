import {
  Award,
  Calendar,
  Crown,
  Flame,
  GraduationCap,
  Layers,
  Lock,
  Shield,
  Swords,
  TrendingUp,
} from 'lucide-react';
import type { AchievementIconKey } from '../../lib/achievements-logic';

export function AchievementGlyph({
  iconKey,
  className = 'w-5 h-5',
}: {
  iconKey: AchievementIconKey;
  className?: string;
}) {
  switch (iconKey) {
    case 'swords':
      return <Swords className={className} strokeWidth={1.85} aria-hidden="true" />;
    case 'trending':
      return <TrendingUp className={className} strokeWidth={1.9} aria-hidden="true" />;
    case 'crown':
      return <Crown className={className} strokeWidth={1.85} aria-hidden="true" />;
    case 'flame':
      return <Flame className={className} strokeWidth={1.85} aria-hidden="true" />;
    case 'graduation':
      return <GraduationCap className={className} strokeWidth={1.85} aria-hidden="true" />;
    case 'calendar':
      return <Calendar className={className} strokeWidth={1.85} aria-hidden="true" />;
    case 'shield':
      return <Shield className={className} strokeWidth={1.85} aria-hidden="true" />;
    case 'layers':
      return <Layers className={className} strokeWidth={1.85} aria-hidden="true" />;
    case 'award':
      return <Award className={className} strokeWidth={1.85} aria-hidden="true" />;
    case 'lock':
      return <Lock className={className} strokeWidth={1.85} aria-hidden="true" />;
  }
}
