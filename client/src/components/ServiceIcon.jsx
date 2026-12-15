import {
  AudioLines,
  Blinds,
  Clapperboard,
  Cpu,
  Fan,
  Lightbulb,
  Lock,
  MonitorSpeaker,
  Presentation,
  Projector,
  ShieldCheck,
  Smartphone,
  Speaker,
  Theater,
  Thermometer,
  Tv,
  Wifi,
} from 'lucide-react';

// Keys match `iconName` values stored on services in the database.
export const ICONS = {
  Cpu,
  Smartphone,
  Lightbulb,
  Thermometer,
  Blinds,
  ShieldCheck,
  Clapperboard,
  Presentation,
  Fan,
  Lock,
  Speaker,
  MonitorSpeaker,
  AudioLines,
  Projector,
  Theater,
  Tv,
  Wifi,
};

export default function ServiceIcon({ name, ...props }) {
  const Icon = ICONS[name] || Cpu;
  return <Icon {...props} />;
}
