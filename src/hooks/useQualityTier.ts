import { useMemo } from "react";

export type QualityTier = "low" | "medium" | "high";

interface QualityConfig {
  tier: QualityTier;
  isMobile: boolean;
  particleCount: number;
  bloomEnabled: boolean;
  bloomResolution: number;
  dpr: [number, number];
}

const MOBILE_UA_REGEX = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i;

function resolveTier(hardwareConcurrency: number): QualityTier {
  if (hardwareConcurrency < 4) return "low";
  if (hardwareConcurrency < 8) return "medium";
  return "high";
}

function resolveConfig(tier: QualityTier, isMobile: boolean): QualityConfig {
  if (tier === "low") {
    return {
      tier,
      isMobile,
      particleCount: 60,
      bloomEnabled: false,
      bloomResolution: 128,
      dpr: [1, 1],
    };
  }

  if (tier === "medium") {
    return {
      tier,
      isMobile,
      particleCount: 150,
      bloomEnabled: true,
      bloomResolution: 256,
      dpr: [1, 1.5],
    };
  }

  return {
    tier,
    isMobile,
    particleCount: 300,
    bloomEnabled: true,
    bloomResolution: 512,
    dpr: [1, 2],
  };
}

export function useQualityTier(): QualityConfig {
  return useMemo(() => {
    if (typeof window === "undefined" || typeof navigator === "undefined") {
      return resolveConfig("medium", false);
    }

    const isMobileByUA = MOBILE_UA_REGEX.test(navigator.userAgent);
    const isMobileByWidth = window.matchMedia("(max-width: 768px)").matches;
    const isMobile = isMobileByUA || isMobileByWidth;

    const hardwareConcurrency = navigator.hardwareConcurrency ?? 4;
    let tier = resolveTier(hardwareConcurrency);

    if (isMobile && tier === "high") {
      tier = "medium";
    }

    return resolveConfig(tier, isMobile);
  }, []);
}
