import { describe, expect, it } from "vitest";
import { parseSignupPhone } from "@/lib/signup-phone";

describe("signup Syrian mobile numbers", () => {
  it("accepts exactly 10 local digits beginning with 09", () => {
    expect(parseSignupPhone("0912345678")).toBe("0912345678");
    expect(parseSignupPhone("091234567")).toBeNull();
    expect(parseSignupPhone("09123456789")).toBeNull();
    expect(parseSignupPhone("0812345678")).toBeNull();
  });

  it("accepts +963 followed by exactly 9 mobile digits starting with 9", () => {
    expect(parseSignupPhone("+963912345678")).toBe("0912345678");
    expect(parseSignupPhone("+96391234567")).toBeNull();
    expect(parseSignupPhone("+9639123456789")).toBeNull();
    expect(parseSignupPhone("+963812345678")).toBeNull();
    expect(parseSignupPhone("+9630912345678")).toBeNull();
  });

  it("rejects missing prefixes, other country codes and non-digit characters", () => {
    for (const phone of ["", "912345678", "963912345678", "00963912345678", "+961912345678", "09abcdefgh", "09+12345678", "0912 345678", "0912345678\n"]) {
      expect(parseSignupPhone(phone)).toBeNull();
    }
  });
});