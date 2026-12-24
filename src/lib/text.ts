/** Stops a line break between a number and the word after it: "15 March". */
export function keepNumbersTogether(text: string): string {
  return text.replace(/(\d) (?=\p{L})/gu, "$1\u00a0");
}
