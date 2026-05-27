import React from 'react';
import { 
  Code, 
  Database, 
  Shield, 
  Smartphone, 
  Cloud, 
  Cpu, 
  Terminal, 
  Globe, 
  Layers, 
  Server,
  Zap,
  BookOpen
} from 'lucide-react';

interface CourseIconProps {
  category: string;
  title: string;
  className?: string;
  size?: number;
}

export const CourseIcon: React.FC<CourseIconProps> = ({ category, title, className = "", size = 48 }) => {
  const lowerTitle = title.toLowerCase();
  const lowerCategory = category.toLowerCase();

  // Mapping logic based on title and category
  if (lowerTitle.includes('python') || lowerCategory.includes('science') || lowerTitle.includes('data')) {
    return <Terminal className={className} size={size} />;
  }
  if (lowerTitle.includes('javascript') || lowerTitle.includes('js') || lowerTitle.includes('typescript') || lowerTitle.includes('web')) {
    return <Globe className={className} size={size} />;
  }
  if (lowerCategory.includes('seguridad') || lowerTitle.includes('cyber') || lowerTitle.includes('hacking')) {
    return <Shield className={className} size={size} />;
  }
  if (lowerCategory.includes('mobile') || lowerTitle.includes('flutter') || lowerTitle.includes('ios') || lowerTitle.includes('android')) {
    return <Smartphone className={className} size={size} />;
  }
  if (lowerCategory.includes('bases de datos') || lowerTitle.includes('sql') || lowerTitle.includes('mongodb')) {
    return <Database className={className} size={size} />;
  }
  if (lowerCategory.includes('devops') || lowerTitle.includes('docker') || lowerTitle.includes('kubernetes')) {
    return <Layers className={className} size={size} />;
  }
  if (lowerCategory.includes('cloud') || lowerTitle.includes('aws') || lowerTitle.includes('terra')) {
    return <Cloud className={className} size={size} />;
  }
  if (lowerCategory.includes('ia') || lowerTitle.includes('neural') || lowerTitle.includes('tensor')) {
    return <Cpu className={className} size={size} />;
  }
  if (lowerTitle.includes('react') || lowerTitle.includes('angular') || lowerTitle.includes('vue')) {
    return <Zap className={className} size={size} />;
  }
  if (lowerTitle.includes('node') || lowerTitle.includes('go') || lowerTitle.includes('rust') || lowerTitle.includes('java')) {
    return <Server className={className} size={size} />;
  }

  // Fallback
  return <Code className={className} size={size} />;
};
