import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User } from "lucide-react";

interface AdopterAvatarProps {
  name: string;
  avatar?: string | null;
  className?: string;
  size?: "sm" | "md" | "lg";
}

export function AdopterAvatar({
  name,
  avatar,
  className = "",
  size = "md",
}: AdopterAvatarProps) {
  const sizeClasses = {
    sm: "h-8 w-8 text-xs",
    md: "h-10 w-10 text-sm",
    lg: "h-16 w-16 text-lg",
  };

  // Função para pegar iniciais do nome
  const getInitials = (fullName: string) => {
    const names = fullName.trim().split(" ");
    if (names.length === 1) {
      return names[0].substring(0, 2).toUpperCase();
    }
    return (names[0][0] + names[names.length - 1][0]).toUpperCase();
  };

  // Cores baseadas nas iniciais para criar diversidade visual
  const getColorFromName = (name: string) => {
    const colors = [
      "bg-blue-500",
      "bg-green-500",
      "bg-purple-500",
      "bg-pink-500",
      "bg-indigo-500",
      "bg-yellow-500",
      "bg-red-500",
      "bg-teal-500",
    ];

    const charCode = name.charCodeAt(0) + name.charCodeAt(name.length - 1);
    return colors[charCode % colors.length];
  };

  const initials = getInitials(name);
  const colorClass = getColorFromName(name);

  return (
    <Avatar className={`${sizeClasses[size]} ${className}`}>
      {avatar ? <AvatarImage src={avatar} alt={name} /> : null}
      <AvatarFallback className={`${colorClass} text-white font-semibold`}>
        {initials || <User className="h-4 w-4" />}
      </AvatarFallback>
    </Avatar>
  );
}
