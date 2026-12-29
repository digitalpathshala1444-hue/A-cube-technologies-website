import {
  Bot,
  Brain,
  Cpu,
  Globe,
  Layers,
  LayoutTemplate,
  MessageCircle,
  Send,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Workflow,
} from 'lucide-react';
import type { WheelServiceId } from '../data/wheelServices';

export function ServiceWheelIcon({
  id,
  className = 'h-5 w-5',
}: {
  id: WheelServiceId;
  className?: string;
}) {
  switch (id) {
    case 'website-development':
      return <Globe className={className} />;
    case 'mobile-app-development':
      return <Smartphone className={className} />;
    case 'telegram-bot-development':
      return <Send className={className} />;
    case 'whatsapp-bot-automation':
      return <MessageCircle className={className} />;
    case 'software-development':
      return <Layers className={className} />;
    case 'artificial-intelligence':
      return <Brain className={className} />;
    case 'ai-agents-automation':
      return <Bot className={className} />;
    case 'ecommerce-development':
      return <ShoppingBag className={className} />;
    case 'digital-business-solutions':
      return <Workflow className={className} />;
    case 'electronics-gadgets':
      return <Cpu className={className} />;
    case 'landing-page-development':
      return <LayoutTemplate className={className} />;
    case 'custom-technology-solutions':
      return <Sparkles className={className} />;
  }
}
