type PgLikeError = { code?: string | null };

export function mapDbError(
  error: PgLikeError
): { status: number; message: string } | null {
  switch (error.code) {
    case "23505":
      return {
        status: 409,
        message: "A record with these details already exists.",
      };
    case "23503":
      return {
        status: 409,
        message: "This record is linked to other data.",
      };
    case "23502":
    case "23514":
    case "22P02":
    case "22001":
    case "22003":
      return { status: 422, message: "Some values are invalid." };
    case "PGRST204":
      return {
        status: 503,
        message:
          "Database schema update pending. Please run migration 0007_student_extended_fields.sql in Supabase SQL Editor and retry.",
      };
    default:
      return null;
  }
}
