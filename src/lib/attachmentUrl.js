import { AUTH_BASE_URL } from "./utils";

const apiBaseUrl = AUTH_BASE_URL()+'/api/v1';
export const imageBaseUrl = apiBaseUrl.replace("/api/v1", "");

export const attachmentUrl = (fileOrPath) => {
  if (!fileOrPath) return null;

  if (fileOrPath instanceof File) {
    return URL.createObjectURL(fileOrPath);
  }

  const rawPath =
    typeof fileOrPath === "string"
      ? fileOrPath
      : fileOrPath?.url || fileOrPath?.path || null;

  if (!rawPath) return null;

  if (
    rawPath.startsWith("http://") ||
    rawPath.startsWith("https://") ||
    rawPath.startsWith("blob:") ||
    rawPath.startsWith("data:")
  ) {
    return rawPath;
  }

  const cleanBase = imageBaseUrl.endsWith("/")
    ? imageBaseUrl.slice(0, -1)
    : imageBaseUrl;
  const cleanPath = rawPath.startsWith("/") ? rawPath : `/${rawPath}`;

  return `${cleanBase}${cleanPath}`;
};