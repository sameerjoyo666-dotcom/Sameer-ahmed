"use client";

import { forwardRef, useImperativeHandle, useCallback, useEffect } from "react";
import type { AnimatedIconHandle, AnimatedIconProps } from "./types";
import { motion, useAnimate } from "motion/react";

export type CodeIconProps = AnimatedIconProps;

export const CodeIcon = forwardRef<AnimatedIconHandle, CodeIconProps>(
  (
    {
      size = 24,
      color = "currentColor",
      strokeWidth = 1.25,
      className = "",
      trigger = "hover",
      filled: filledProp = false,
      originalColor = false,
      onClick,
      cutoutColor: _cutoutColor,
      ...props
    },
    ref,
  ) => {
    // Light is the solid artwork in one soft tone, with no outline.
    const isLightTone = filledProp === "light";
    const filled = (isLightTone ? "dark" : filledProp) as typeof filledProp;
    const [scope, animate] = useAnimate();

    const start = useCallback(() => {
      if (!scope.current) return;
      // 1. Left bracket expands outward to the left (never overlaps)
      animate(
        ".code-bracket-left",
        { x: -2 },
        {
          type: "spring",
          stiffness: 340,
          damping: 22,
          mass: 0.65,
        },
      );

      // 2. Right bracket expands outward to the right (never overlaps)
      animate(
        ".code-bracket-right",
        { x: 2 },
        {
          type: "spring",
          stiffness: 340,
          damping: 22,
          mass: 0.65,
        },
      );

      // 3. Central slash executes a crisp mechanical typewriter tilt
      animate(
        ".code-slash",
        { rotate: [0, 9, -3, 0] },
        { duration: 0.38, ease: [0.16, 1, 0.3, 1] },
      );
    }, [animate]);

    const stop = useCallback(() => {
      if (!scope.current) return;
      try {
       animate(
        ".code-bracket-left",
        { x: 0 },
        {
          type: "spring",
          stiffness: 360,
          damping: 24,
        },
      );
      animate(
        ".code-bracket-right",
        { x: 0 },
        {
          type: "spring",
          stiffness: 360,
          damping: 24,
        },
      );
      animate(".code-slash", { rotate: 0 }, { duration: 0.2 });
      } catch {}
    }, [animate]);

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

    return (
      <motion.svg
        ref={scope}
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={`inline-block select-none ${className}`}
        onHoverStart={trigger === "hover" ? start : undefined}
        onHoverEnd={trigger === "hover" ? stop : undefined}
        onClick={(e: React.MouseEvent<SVGSVGElement>) => {
          if (trigger === "click") start();
          onClick?.(e);
        }}
        style={{ overflow: "visible" }}
        {...props}
      >
        <g opacity={isLightTone ? 0.28 : undefined}>
        {/* Left Opening Bracket (Slides outwards on hover) */}
        <motion.polyline
          className="code-bracket-left"
          points="8 6 2 12 8 18"
        />

        {/* Central Forward Slash (Tilts with typewriter stroke) */}
        <motion.line
          className="code-slash"
          x1="14"
          y1="4"
          x2="10"
          y2="20"
          style={{ transformBox: "view-box", originX: "12px", originY: "12px" }}
        />

        {/* Right Closing Bracket (Slides outwards on hover) */}
        <motion.polyline
          className="code-bracket-right"
          points="16 6 22 12 16 18"
        />
        </g>
      </motion.svg>
    );
  },
);

CodeIcon.displayName = "CodeIcon";
export default CodeIcon;
