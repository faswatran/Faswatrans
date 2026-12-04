import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function hasPublicBackendConfig(url?: string, key?: string) {
  return Boolean(url?.trim() && key?.trim());
}
