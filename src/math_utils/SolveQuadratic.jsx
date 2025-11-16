import { useMemo } from "react";

export function SolveQuadratic(a, b, c) {
  return useMemo(() => {
    const D = b ** 2 - 4 * a * c;
    if (D < 0) return null;
    const sqrtD = Math.sqrt(D);
    
    return { r1: (-b + sqrtD) / (2 * a), r2: (-b - sqrtD) / (2 * a) };
  }, [a, b, c]);
}
