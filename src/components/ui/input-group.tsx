
"use client"

import * as React from "react"
import { cva, VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"
import { FieldError } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"

const inputGroupVariants = cva(
  "relative flex flex-col gap-px [&>button:first-child]:rounded-r-none [&>button:last-child]:rounded-l-none [&>:not(button):first-child]:rounded-r-none [&>:not(button):last-child]:rounded-l-none",
  {
    variants: {
      orientation: {
        horizontal: "flex-row",
        vertical: "flex-col",
      },
      error: {
        true: "[&>:not(button)]:border-destructive [&>:not(button)]:focus-visible:ring-destructive",
      },
      isFirst: {
        true: "",
      },
      isLast: {
        true: "",
      },
    },
    defaultVariants: {
      orientation: "horizontal",
    },
  }
)

const InputGroup = React.forwardRef<
  HTMLDivElement,
  React.ComponentProps<"div"> & VariantProps<typeof inputGroupVariants>
>(({ className, orientation, error, ...props }, ref) => {
  const children = React.Children.toArray(props.children)

  return (
    <div
      ref={ref}
      className={cn(inputGroupVariants({ orientation, error }), className)}
      {...props}
    >
      {React.Children.map(children, (child, index) => {
        if (!React.isValidElement(child)) {
          return child
        }
        return React.cloneElement(child, {
          "data-first": index === 0 ? "" : undefined,
          "data-last": index === children.length - 1 ? "" : undefined,
        } as React.HTMLAttributes<HTMLElement>)
      })}
    </div>
  )
})
InputGroup.displayName = "InputGroup"

const addonVariants = cva(
  "flex items-center justify-center whitespace-nowrap border bg-muted text-muted-foreground transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      align: {
        "block-start": "rounded-t-md border-b-0",
        "block-end": "rounded-b-md border-t-0",
        "inline-start": "rounded-l-md border-r-0",
        "inline-end": "rounded-r-md border-l-0",
      },
    },
    defaultVariants: {
      align: "inline-start",
    },
  }
)

const InputGroupAddon = React.forwardRef<
  HTMLDivElement,
  React.ComponentProps<"div"> & VariantProps<typeof addonVariants>
>(({ className, align, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(addonVariants({ align }), "px-3", className)}
    {...props}
  />
))
InputGroupAddon.displayName = "InputGroupAddon"

const InputGroupText = React.forwardRef<
  HTMLSpanElement,
  React.ComponentProps<"span">
>(({ className, ...props }, ref) => {
  return (
    <span
      ref={ref}
      className={cn(
        "text-xs group-data-[invalid=true]:text-destructive",
        className
      )}
      {...props}
    />
  )
})
InputGroupText.displayName = "InputGroupText"

const InputGroupInput = React.forwardRef<
  React.ElementRef<typeof Input>,
  React.ComponentProps<typeof Input>
>(({ className, ...props }, ref) => (
  <Input
    ref={ref}
    className={cn(
      "focus-visible:z-10 focus-visible:ring-inset",
      // Remove border radius from input if it's not the first or last element
      "data-[first]:rounded-l-none data-[last]:rounded-r-none",
      className
    )}
    {...props}
  />
))
InputGroupInput.displayName = "InputGroupInput"

const InputGroupTextarea = React.forwardRef<
  React.ElementRef<typeof Textarea>,
  React.ComponentProps<typeof Textarea>
>(({ className, ...props }, ref) => (
  <Textarea
    ref={ref}
    className={cn(
      "focus-visible:z-10 focus-visible:ring-inset",
      // Remove border radius from input if it's not the first or last element
      "data-[first]:rounded-l-none data-[last]:rounded-r-none",
      className
    )}
    {...props}
  />
))
InputGroupTextarea.displayName = "InputGroupTextarea"

export {
  InputGroup,
  InputGroupAddon,
  InputGroupText,
  InputGroupInput,
  InputGroupTextarea,
  addonVariants,
}
