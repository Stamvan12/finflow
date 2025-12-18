import * as LucideIcons from 'lucide-react';

interface DynamicIconProps {
  name: string;
  size?: number;
  className?: string;
  color?: string;
}

export default function DynamicIcon({ name, size = 24, className = '', color }: DynamicIconProps) {
  const IconComponent = (LucideIcons as any)[name];
  
  if (!IconComponent) {
    return <LucideIcons.HelpCircle size={size} className={className} color={color} />;
  }
  
  return <IconComponent size={size} className={className} color={color} />;
}
