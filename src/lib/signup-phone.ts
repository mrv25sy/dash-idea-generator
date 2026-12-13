import { z } from "zod";

export const SIGNUP_PHONE_PATTERN = String.raw`(?:09[0-9]{8}|\+9639[0-9]{8})`;
export const SIGNUP_PHONE_ERROR = "Enter 10 digits starting with 09, or +963 followed by 9 digits starting with 9.";

const signupPhoneSchema = z.string().regex(new RegExp(`^${SIGNUP_PHONE_PATTERN}$`)).transform((phone) =>
  phone.startsWith("+963") ? `0${phone.slice(4)}` : phone,
);

export function parseSignupPhone(raw: string): string | null {
  const result = signupPhoneSchema.safeParse(raw);
  return result.success ? result.data : null;
}