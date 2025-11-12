import { Card, CardContent } from "@/components/ui/card";
import { Users, Store, PenTool, Shield } from "lucide-react";

interface RoleSelectorProps {
  onSelectRole: (role: string) => void;
}

export const RoleSelector = ({ onSelectRole }: RoleSelectorProps) => {
  const roles = [
    {
      id: "client",
      title: "Join as Client",
      description: "Create your wellness journey account and discover amazing services in your area",
      icon: Users,
      color: "bg-blue-500"
    },
    {
      id: "vendor",
      title: "Join as Vendor Partner",
      description: "Apply to become a wellness vendor on HEELVO",
      icon: Store,
      color: "bg-green-500"
    },
    {
      id: "writer",
      title: "Apply as a Writer",
      description: "Join our team of wellness content creators",
      icon: PenTool,
      color: "bg-purple-500"
    },
    {
      id: "admin",
      title: "Administrator",
      description: "Administrative access (invitation only)",
      icon: Shield,
      color: "bg-red-500"
    }
  ];

  return (
    <div className="space-y-4">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold">Choose Your Account Type</h2>
        <p className="text-muted-foreground mt-2">Select the role that best describes you</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {roles.map((role) => {
          const Icon = role.icon;
          return (
            <Card
              key={role.id}
              className="cursor-pointer hover:shadow-lg transition-all hover:scale-105"
              onClick={() => onSelectRole(role.id)}
            >
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className={`${role.color} p-3 rounded-lg text-white`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg mb-2">{role.title}</h3>
                    <p className="text-sm text-muted-foreground">{role.description}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};