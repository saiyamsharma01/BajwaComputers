import { describe, expect, it } from "vitest";
import { mapDbError } from "@/lib/security/db-errors";

describe("mapDbError", () => {
  it("maps unique and foreign key violations to 409", () => {
    expect(mapDbError({ code: "23505" })).toEqual({
      status: 409,
      message: "A record with these details already exists.",
    });
    expect(mapDbError({ code: "23503" })).toEqual({
      status: 409,
      message: "This record is linked to other data.",
    });
  });

  it("maps validation/range Postgres codes to 422", () => {
    for (const code of ["23502", "23514", "22P02", "22001", "22003"]) {
      expect(mapDbError({ code })?.status).toBe(422);
    }
  });

  it("returns null for unknown error codes", () => {
    expect(mapDbError({ code: "42P01" })).toBeNull();
    expect(mapDbError({})).toBeNull();
  });
});
