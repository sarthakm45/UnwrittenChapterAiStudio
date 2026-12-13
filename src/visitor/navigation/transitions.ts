import type { Variants } from "framer-motion";

/*
  Passages between worlds. Quiet and editorial: a short lift and fade, no
  spinning, no camera tricks. Reduced motion keeps a plain cross-fade so the
  sense of arrival survives without movement.
*/

export function worldVariants(reduceMotion: boolean): Variants {
  if (reduceMotion) {
    return {
      initial: { opacity: 0 },
      animate: { opacity: 1, transition: { duration: 0.24, ease: "easeOut" } },
      exit: { opacity: 0, transition: { duration: 0.16, ease: "easeIn" } },
    };
  }
  return {
    initial: { opacity: 0, y: 16 },
    animate: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.72, ease: [0.2, 0.7, 0.2, 1] },
    },
    exit: {
      opacity: 0,
      y: -10,
      transition: { duration: 0.3, ease: [0.4, 0, 1, 1] },
    },
  };
}
