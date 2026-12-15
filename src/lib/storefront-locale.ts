export type Locale = "vi" | "en";

const englishPrefix = /^\/en(?=[/?#]|$)/;

export function isEnglishPath(path: string) {
  return englishPrefix.test(path);
}

export function storefrontPathname(pathname: string) {
  return pathname.replace(englishPrefix, "") || "/";
}

export function localizedPath(path: string, locale: Locale) {
  if (locale === "vi" || !path.startsWith("/") || path.startsWith("//") || isEnglishPath(path))
    return path;
  return "/en" + path.replace(/^\/(?=[?#]|$)/, "");
}
