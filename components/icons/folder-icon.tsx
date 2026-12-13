"use client";

import { forwardRef, useImperativeHandle, useCallback, useEffect } from "react";
import type { AnimatedIconHandle, AnimatedIconProps } from "./types";
import { motion, useAnimate } from "motion/react";

// Closed state: Front cover sits flush over the lower body (invisible at rest = zero congestion)
const FRONT_CLOSED = "M 2 20 L 2 10 A 2 2 0 0 1 4 8 H 20 A 2 2 0 0 1 22 10 L 22 20 Z";

// Open state: Front cover tilts forward at a clean isometric angle (like Lucide FolderOpen)
const FRONT_OPEN = "M 2 20 L 4.2 11.5 A 1.8 1.8 0 0 1 5.9 10.2 H 21.2 A 1.2 1.2 0 0 1 22.3 11.7 L 20 20 Z";

// Back housing shrinks its right wall slightly when open so it doesn't collide with the angled front flap
const BACK_CLOSED =
  "M 4 20 H 20 A 2 2 0 0 0 22 18 V 8 A 2 2 0 0 0 20 6 H 12.07 A 2 2 0 0 1 10.41 5.1 L 9.59 3.9 A 2 2 0 0 0 7.93 3 H 4 A 2 2 0 0 0 2 5 V 18 A 2 2 0 0 0 4 20 Z";
const BACK_OPEN =
  "M 4 20 H 20 A 2 2 0 0 0 20 18 V 8 A 2 2 0 0 0 18 6 H 12.07 A 2 2 0 0 1 10.41 5.1 L 9.59 3.9 A 2 2 0 0 0 7.93 3 H 4 A 2 2 0 0 0 2 5 V 18 A 2 2 0 0 0 4 20 Z";

export type FolderIconProps = AnimatedIconProps;

export const FolderIcon = forwardRef<AnimatedIconHandle, FolderIconProps>(
  (
    {
      size = 24,
      color = "currentColor",
      strokeWidth = 1.25,
      className = "",
      trigger = "hover",
      filled: filledProp = false,
      originalColor = false,
      cutoutColor,
      onClick,
      ...props
    },
    ref,
  ) => {
    // Light is the solid artwork in one soft tone, with no outline.
    const isLightTone = filledProp === "light";
    const filled = (isLightTone ? "dark" : filledProp) as typeof filledProp;
    // Solid and Light fill fully; Colour keeps the artwork's own tones.
    const isFullFill = (filled === "dark" || filled === true) && !originalColor;
    const [scope, animate] = useAnimate();

    const isFilledActive = Boolean(filled || originalColor);
    const folderStroke = originalColor ? "#D97706" : color;
    const folderColor = originalColor ? "#F59E0B" : color;

    const start = useCallback(() => {
      if (!scope.current) return;
      // 1. Back jacket tucks its right edge in cleanly
      animate(
        ".folder-back",
        { d: BACK_OPEN },
        { duration: 0.35, ease: [0.16, 1, 0.3, 1] },
      );

      // 2. Front cover hinges open downward-right with a surface tint
      animate(
        ".folder-front",
        {
          d: FRONT_OPEN,
          opacity: 1,
          fillOpacity: isFilledActive ? 0.35 : 0.15,
        },
        { duration: 0.38, ease: [0.16, 1, 0.3, 1] },
      );
    }, [animate, isFilledActive]);

    const stop = useCallback(() => {
      if (!scope.current) return;
      try {
       animate(
        ".folder-back",
        { d: BACK_CLOSED },
        { duration: 0.25, ease: [0.22, 1, 0.36, 1] },
      );
      animate(
        ".folder-front",
        {
          d: FRONT_CLOSED,
          opacity: isFilledActive ? 1 : 0,
          fillOpacity: isFilledActive ? 0.25 : 0,
        },
        { duration: 0.22, ease: [0.22, 1, 0.36, 1] },
      );
      } catch {}
    }, [animate, isFilledActive]);

    useImperativeHandle(ref, () => ({
      startAnimation: start,
      stopAnimation: stop,
    }));

    // trigger="loop": replay continuously until unmounted or trigger changes
    useEffect(() => {
      if (trigger !== "loop") return;
      start();
      const id = setInterval(() => start(), 1800);
      return () => {
        clearInterval(id);
        stop();
      };
    }, [trigger, start, stop]);

    const handleClick = (e: React.MouseEvent<SVGSVGElement>) => {
      if (trigger === "click") {
        start();
      }
      onClick?.(e);
    };

    return (
      <motion.svg
        ref={scope}
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke={folderStroke}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={`inline-block select-none cursor-pointer transition-colors ${className}`}
        onHoverStart={trigger === "hover" ? start : undefined}
        onHoverEnd={trigger === "hover" && !isFilledActive ? stop : undefined}
        onClick={handleClick}
        {...props}
      >
        <g opacity={isLightTone ? 0.28 : undefined}>
        {/* Back Folder Jacket & Tab */}
        <motion.path
          className="folder-back"
          d={BACK_CLOSED}
          fill={isFilledActive ? folderColor : "none"}
          fillOpacity={isFullFill ? 1 : isFilledActive ? 0.2 : 0}
          initial={{ d: BACK_CLOSED }}
        />

        {/* Isometric Front Flap */}
        <motion.path
          className="folder-front"
          d={FRONT_CLOSED}
          fill={folderColor}
          initial={{
            d: FRONT_CLOSED,
            opacity: isFilledActive ? 1 : 0,
            fillOpacity: isFilledActive ? 0.25 : 0,
          }}
        />
        </g>
      </motion.svg>
    );
  },
);

FolderIcon.displayName = "FolderIcon";
export default FolderIcon;