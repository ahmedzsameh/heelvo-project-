import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Heart, Clock } from "lucide-react";
import { useState } from "react";

interface CouponItemProps {
  id: string;
  code: string;
  title: string;
  description: string;
  discount: string;
  expiresIn: string;
  isRedeemed?: boolean;
  onRedeem: (couponId: string) => void;
}

export const CouponItem = ({
  id,
  code,
  title,
  description,
  discount,
  expiresIn,
  isRedeemed = false,
  onRedeem
}: CouponItemProps) => {
  const [isFavorite, setIsFavorite] = useState(false);

  return (
    <div className="flex items-center justify-between p-4 border-b last:border-b-0">
      <div className="flex items-start gap-4 flex-1">
        <Badge variant="secondary" className="px-3 py-1 text-xs font-semibold shrink-0">
          {discount}
        </Badge>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <Clock className="w-4 h-4 text-muted-foreground shrink-0" />
            <span className="text-sm text-muted-foreground">{expiresIn}</span>
          </div>
          <h4 className="font-medium mb-1">{title}</h4>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="icon"
          className="shrink-0"
          onClick={() => setIsFavorite(!isFavorite)}
        >
          <Heart className={`w-5 h-5 ${isFavorite ? 'fill-destructive text-destructive' : ''}`} />
        </Button>
        {isRedeemed ? (
          <Badge variant="outline" className="px-4 py-2 shrink-0 bg-muted">
            Already Redeemed
          </Badge>
        ) : (
          <Button
            onClick={() => onRedeem(id)}
            className="bg-foreground text-background hover:bg-foreground/90 shrink-0"
          >
            Redeem
          </Button>
        )}
      </div>
    </div>
  );
};
