"use client"

import { Slider as SliderPrimitive } from "@base-ui/react/slider"
import { cn } from "cn"

type SliderProps = SliderPrimitive.Root.Props<number> & {
  thumbLabel: string
}

function Slider({ className, thumbLabel, ...props }: SliderProps) {
  return (
    <SliderPrimitive.Root data-slot="slider" className={cn("w-full", className)} {...props}>
      <SliderPrimitive.Control className="flex h-5 w-full touch-none items-center select-none">
        <SliderPrimitive.Track
          data-slot="slider-track"
          className="relative glass-field h-3 w-full rounded-full border"
        >
          <SliderPrimitive.Indicator
            data-slot="slider-indicator"
            className="glass-button absolute h-full rounded-full [--tint:#8f98ea]"
          />
          <SliderPrimitive.Thumb
            data-slot="slider-thumb"
            getAriaLabel={() => thumbLabel}
            className="size-5 rounded-full border border-white bg-white shadow-[0_2px_8px_rgb(45_45_70/0.35)] outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          />
        </SliderPrimitive.Track>
      </SliderPrimitive.Control>
    </SliderPrimitive.Root>
  )
}

export { Slider }
