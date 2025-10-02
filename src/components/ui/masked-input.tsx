import * as React from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface MaskedInputProps extends Omit<React.ComponentProps<"input">, 'onChange'> {
  mask: 'phone' | 'cnpj' | 'cep';
  value?: string;
  onChange?: (value: string) => void;
}

const applyMask = (value: string, mask: 'phone' | 'cnpj' | 'cep'): string => {
  const numbers = value.replace(/\D/g, '');
  
  if (mask === 'phone') {
    // (11) 98765-4321
    if (numbers.length <= 10) {
      return numbers
        .replace(/(\d{2})(\d)/, '($1) $2')
        .replace(/(\d{4})(\d)/, '$1-$2');
    }
    return numbers
      .replace(/(\d{2})(\d)/, '($1) $2')
      .replace(/(\d{5})(\d)/, '$1-$2')
      .slice(0, 15);
  }
  
  if (mask === 'cnpj') {
    // 12.345.678/0001-90
    return numbers
      .replace(/(\d{2})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1/$2')
      .replace(/(\d{4})(\d)/, '$1-$2')
      .slice(0, 18);
  }
  
  if (mask === 'cep') {
    // 12345-678
    return numbers
      .replace(/(\d{5})(\d)/, '$1-$2')
      .slice(0, 9);
  }
  
  return value;
};

export const MaskedInput = React.forwardRef<HTMLInputElement, MaskedInputProps>(
  ({ mask, value, onChange, className, ...props }, ref) => {
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const maskedValue = applyMask(e.target.value, mask);
      onChange?.(maskedValue);
    };

    return (
      <Input
        ref={ref}
        className={cn(className)}
        value={value}
        onChange={handleChange}
        {...props}
      />
    );
  }
);

MaskedInput.displayName = "MaskedInput";
