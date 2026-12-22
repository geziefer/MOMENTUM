// The one Node function the style tests use. The app itself runs in the browser only.
declare module "node:fs" {
  export function readFileSync(path: string, encoding: "utf8"): string;
}
