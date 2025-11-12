import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

interface RedeemPinDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  couponCode: string;
  onConfirm: () => void;
}

export const RedeemPinDialog = ({
  open,
  onOpenChange,
  couponCode,
  onConfirm
}: RedeemPinDialogProps) => {
  const [pin, setPin] = useState("");
  const { toast } = useToast();

  const handleConfirm = () => {
    if (!pin || pin.length < 4) {
      toast({
        title: "Invalid PIN",
        description: "Please enter a valid store PIN",
        variant: "destructive"
      });
      return;
    }
    
    onConfirm();
    setPin("");
    onOpenChange(false);
    
    toast({
      title: "Coupon Redeemed!",
      description: `Successfully redeemed coupon: ${couponCode}`
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Redeem Coupon</DialogTitle>
          <DialogDescription>
            Enter the store PIN to redeem this coupon: <strong>{couponCode}</strong>
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="pin">Store PIN</Label>
            <Input
              id="pin"
              type="password"
              placeholder="Enter 4-digit PIN"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              maxLength={6}
            />
          </div>
        </div>
        <div className="flex gap-3 justify-end">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleConfirm}>
            Confirm Redemption
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
