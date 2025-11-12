import { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";

interface CategoryCardProps {
  icon: LucideIcon;
  title: string;
  color: string;
  onClick?: () => void;
}

const CategoryCard = ({ icon: Icon, title, color, onClick }: CategoryCardProps) => {
  return (
    <Card className="group cursor-pointer transition-all hover:shadow-lg hover:-translate-y-1 p-6 text-center" onClick={onClick}>
      <div 
        className="mx-auto mb-4 h-16 w-16 rounded-full flex items-center justify-center transition-transform group-hover:scale-110"
        style={{ backgroundColor: color }}
      >
        <Icon className="h-8 w-8 text-white" />
      </div>
      <h3 className="font-semibold text-foreground">{title}</h3>
    </Card>
  );
};

export default CategoryCard;
