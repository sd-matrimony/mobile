export * from "./enums";

export function detectInputType(value: string): "email" | "mobile" | "" {
  if (!value) return "";
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const mobileRegex = /^\d{10}$/;
  if (emailRegex.test(value)) return "email";
  if (mobileRegex.test(value)) return "mobile";
  if (value.includes("@")) return "email";
  if (/^\d+$/.test(value)) return "mobile";
  return "";
}

export function validateIdentifier(value: string): true | string {
  if (!value) return "Email or Mobile number is required";
  const type = detectInputType(value);
  if (type === "email") {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) || "Please enter a valid email address";
  }
  if (type === "mobile") {
    return /^\d{10}$/.test(value) || "Please enter a valid mobile number (10 digits)";
  }
  return "Please enter a valid email or mobile number";
}

export function getAge(dob: string): number {
  const birth = new Date(dob);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  return age;
}

type primitiveT = string | number | boolean | symbol | bigint | undefined | null;

function isPrimitive(value: unknown): value is primitiveT {
  return ["string", "number", "boolean", "symbol", "bigint", "undefined"].includes(typeof value) || value === null;
}

function isFalsey(value: primitiveT): boolean {
  return value === null || value === "" || value === undefined || (typeof value === "number" && isNaN(value));
}

export function filterObj<T>(obj: T): T {
  if (Array.isArray(obj)) {
    const filtered = obj
      .map((item) => (isPrimitive(item) ? item : filterObj(item)))
      .filter((item) => !(isPrimitive(item) && isFalsey(item)));
    return (filtered.length > 0 ? filtered : undefined) as unknown as T;
  }

  if (obj && typeof obj === "object") {
    const cleaned = Object.entries(obj).reduce((acc, [key, value]) => {
      if (isPrimitive(value)) {
        if (!isFalsey(value)) (acc as Record<string, unknown>)[key] = value;
      } else if (Array.isArray(value)) {
        const arr = filterObj(value);
        if (Array.isArray(arr) && arr.length > 0) (acc as Record<string, unknown>)[key] = arr;
      } else {
        const nested = filterObj(value);
        if (nested && typeof nested === "object" && Object.keys(nested).length > 0)
          (acc as Record<string, unknown>)[key] = nested;
      }
      return acc;
    }, {} as Partial<T>);
    return (Object.keys(cleaned).length > 0 ? cleaned : undefined) as T;
  }

  return obj;
}

export function isPlanActive(expiryDate?: string): boolean {
  return !!expiryDate && new Date(expiryDate).getTime() > Date.now();
}

export function cloudinaryThumb(url: string | undefined | null, width: number, height: number): string | undefined {
  if (!url) return undefined
  const secure = url.replace(/^http:\/\//, "https://")
  if (!secure.includes("res.cloudinary.com") || !secure.includes("/upload/")) return secure
  return secure.replace("/upload/", `/upload/c_fill,g_auto,w_${width},h_${height},f_auto,q_auto/`)
}
