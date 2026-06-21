import {
  Book,
  Code,
  Heart,
  Dumbbell,
  Brain,
  Languages,
  Sun,
  Moon,
  Star,
  Flame,
  Coffee,
  Music,
  Camera,
  Briefcase,
  Feather,
  Leaf,
  Droplet,
  Clock,
  Footprints,
  Lightbulb,
  type LucideProps,
} from "lucide-react";

const ICON_MAP: Record<string, React.ComponentType<LucideProps>> = {
  book: Book,
  code: Code,
  heart: Heart,
  dumbbell: Dumbbell,
  brain: Brain,
  languages: Languages,
  sun: Sun,
  moon: Moon,
  star: Star,
  flame: Flame,
  coffee: Coffee,
  music: Music,
  camera: Camera,
  briefcase: Briefcase,
  feather: Feather,
  leaf: Leaf,
  droplet: Droplet,
  clock: Clock,
  footprints: Footprints,
  lightbulb: Lightbulb,
};

export interface CategoryIconProps extends LucideProps {
  name: string;
}

export default function CategoryIcon({ name, ...rest }: CategoryIconProps) {
  const Component = ICON_MAP[name] ?? Star;
  return <Component {...rest} />;
}
