import { cyan, yellow, green, red, dim, bold } from "picocolors";

export const cMenu = cyan;
export const cTemp = yellow;
export const cOk = green;
export const cError = red;
export const cDim = dim;
export const cHeader = (s: string): string => bold(cyan(s));
