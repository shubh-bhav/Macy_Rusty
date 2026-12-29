import {
  Activity,
  BookOpen,
  Calculator,
  Calendar,
  ClipboardList,
  Code2,
  FileText,
  Folder,
  Globe,
  Image as ImageIcon,
  LayoutGrid,
  Mail,
  MessageCircle,
  Music,
  Palette,
  Search,
  Settings,
  Terminal,
  Trash2,
} from 'lucide-react';
import type { DockAppDef } from '../types/desktop';

interface AppIconProps {
  name: DockAppDef['iconName'];
  size?: number;
  className?: string;
}

export function AppIcon({ name, size = 22, className }: AppIconProps) {
  const props = {
    style: { width: size, height: size },
    strokeWidth: 1.85,
    className,
  };

  switch (name) {
    case 'folder':
      return <Folder {...props} />;
    case 'search':
      return <Search {...props} />;
    case 'activity':
      return <Activity {...props} />;
    case 'file-text':
      return <FileText {...props} />;
    case 'settings':
      return <Settings {...props} />;
    case 'clipboard':
      return <ClipboardList {...props} />;
    case 'book-open':
      return <BookOpen {...props} />;
    case 'trash':
      return <Trash2 {...props} />;
    case 'globe':
      return <Globe {...props} />;
    case 'music':
      return <Music {...props} />;
    case 'message-circle':
      return <MessageCircle {...props} />;
    case 'calculator':
      return <Calculator {...props} />;
    case 'image':
      return <ImageIcon {...props} />;
    case 'terminal':
      return <Terminal {...props} />;
    case 'mail':
      return <Mail {...props} />;
    case 'calendar':
      return <Calendar {...props} />;
    case 'palette':
      return <Palette {...props} />;
    case 'code':
      return <Code2 {...props} />;
    case 'start':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          style={{ width: size, height: size }}
          className={className}
          aria-hidden="true"
        >
          <rect x="3" y="3" width="8" height="8" rx="2.2" />
          <rect x="13" y="3" width="8" height="8" rx="2.2" opacity="0.88" />
          <rect x="3" y="13" width="8" height="8" rx="2.2" opacity="0.88" />
          <rect x="13" y="13" width="8" height="8" rx="2.2" opacity="0.72" />
        </svg>
      );
    default:
      return <LayoutGrid {...props} />;
  }
}
