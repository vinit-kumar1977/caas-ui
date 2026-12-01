import React from "react";
import { Loader2 } from "lucide-react"; 
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const ButtonLoading = ({
  type = "submit",
  text = "Submit",
  loading = false,
  onClick,
  className,
  variant = "default",
  disabled = false,
  ...props
}) => {
  return (
    <Button
      type={type}
      onClick={onClick}
      variant={variant}
      className={cn(className)}
      {...props}
      disabled={loading || disabled}
      aria-busy={loading}
    >
      {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
      {text}
    </Button>
  );
};

export default ButtonLoading;