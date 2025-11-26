"use client";

import { Check, Loader2, Rocket } from "lucide-react";
import { Button, type ButtonProps } from "./button";
import { cn } from "@/lib/utils";
import React from "react";

type ButtonState = "idle" | "loading" | "success";

interface StatefulButtonProps extends ButtonProps {
  buttonState: ButtonState;
  stateDurations?: {
    loading: number;
    success: number;
  };
}

const StatefulButton = React.forwardRef<
  HTMLButtonElement,
  StatefulButtonProps
>(
  (
    {
      buttonState,
      stateDurations = { loading: 2000, success: 2000 },
      className,
      children,
      ...props
    },
    ref
  ) => {
    return (
      <Button
        ref={ref}
        {...props}
        className={cn("transition-all duration-300", className)}
        disabled={buttonState === "loading" || props.disabled}
      >
        <div className="relative flex items-center justify-center overflow-hidden">
          <span
            className={cn(
              "flex items-center justify-center transition-all duration-300",
              buttonState === "idle"
                ? "translate-y-0 opacity-100"
                : "translate-y-8 opacity-0"
            )}
          >
            <Rocket className="mr-2 h-4 w-4" /> {children}
          </span>
          <span
            className={cn(
              "absolute inset-0 flex items-center justify-center transition-all duration-300",
              buttonState === "loading"
                ? "translate-y-0 opacity-100"
                : "translate-y-8 opacity-0"
            )}
          >
            <Loader2 className="h-4 w-4 animate-spin" />
          </span>
          <span
            className={cn(
              "absolute inset-0 flex items-center justify-center transition-all duration-300",
              buttonState === "success"
                ? "translate-y-0 opacity-100"
                : "translate-y-8 opacity-0"
            )}
          >
            <Check className="h-4 w-4" />
          </span>
        </div>
      </Button>
    );
  }
);
StatefulButton.displayName = "StatefulButton";

export { StatefulButton };
