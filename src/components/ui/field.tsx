
"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"
import { Separator } from "./separator"

const fieldVariants = cva("grid gap-2", {
  variants: {
    orientation: {
      vertical: "grid-cols-1",
      horizontal: "grid-cols-[1fr,2fr] items-center",
    },
  },
  defaultVariants: {
    orientation: "vertical",
  },
})

const Field = React.forwardRef<
  HTMLDivElement,
  React.ComponentProps<"div"> & VariantProps<typeof fieldVariants>
>(({ className, orientation = "vertical", ...props }, ref) => (
  <div
    ref={ref}
    data-orientation={orientation}
    className={cn(fieldVariants({ orientation }), className)}
    {...props}
  />
))
Field.displayName = "Field"

const FieldSet = React.forwardRef<
  HTMLFieldSetElement,
  React.ComponentProps<"fieldset">
>((props, ref) => <fieldset ref={ref} {...props} />)
FieldSet.displayName = "FieldSet"

const FieldGroup = React.forwardRef<
  HTMLDivElement,
  React.ComponentProps<"div">
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("grid gap-y-8", className)}
    {...props}
  />
))
FieldGroup.displayName = "FieldGroup"

const FieldError = React.forwardRef<
  HTMLParagraphElement,
  React.ComponentProps<"p"> & {
    errors?: ({ message: string } | undefined)[] | { message: string }
  }
>(({ className, errors, ...props }, ref) => {
  if (!errors) return null

  const errorMessages = (Array.isArray(errors) ? errors : [errors]).filter(
    (error): error is { message: string } => error !== undefined
  )

  if (errorMessages.length === 0) {
    return null
  }

  return (
    <div className="grid gap-1">
      {errorMessages.map((error, index) => (
        <p
          key={index}
          ref={ref}
          className={cn("text-xs text-destructive", className)}
          {...props}
        >
          {error.message}
        </p>
      ))}
    </div>
  )
})
FieldError.displayName = "FieldError"

const FieldLabel = React.forwardRef<
  HTMLLabelElement,
  React.ComponentProps<"label">
>(({ className, ...props }, ref) => {
  return (
    <label
      ref={ref}
      className={cn(
        "text-sm font-medium leading-none group-data-[orientation=horizontal]:text-right group-data-[invalid]:text-destructive",
        className
      )}
      {...props}
    />
  )
})
FieldLabel.displayName = "FieldLabel"

const FieldDescription = React.forwardRef<
  HTMLParagraphElement,
  React.ComponentProps<"p">
>(({ className, ...props }, ref) => {
  return (
    <p
      ref={ref}
      className={cn("text-xs text-muted-foreground mt-2", className)}
      {...props}
    />
  )
})
FieldDescription.displayName = "FieldDescription"

const FieldLegend = React.forwardRef<
  HTMLLegendElement,
  React.ComponentProps<"legend">
>(({ className, ...props }, ref) => (
  <legend
    ref={ref}
    className={cn("text-base font-semibold", className)}
    {...props}
  />
))
FieldLegend.displayName = "FieldLegend"

const FieldSeparator = React.forwardRef<
  React.ElementRef<typeof Separator>,
  React.ComponentProps<typeof Separator>
>(({ className, ...props }, ref) => (
  <Separator ref={ref} className={cn("my-8", className)} {...props} />
))
FieldSeparator.displayName = "FieldSeparator"


export {
  Field,
  FieldSet,
  FieldGroup,
  FieldError,
  FieldLabel,
  FieldLegend,
  FieldDescription,
  FieldSeparator,
  fieldVariants,
}
