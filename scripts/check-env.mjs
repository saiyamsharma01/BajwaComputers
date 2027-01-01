const env = process.env;
const errors = [];

const hasSecret = Boolean(env.TURNSTILE_SECRET_KEY);
const hasSiteKey = Boolean(env.NEXT_PUBLIC_TURNSTILE_SITE_KEY);
if (hasSecret !== hasSiteKey) {
  errors.push(
    "Set BOTH TURNSTILE_SECRET_KEY and NEXT_PUBLIC_TURNSTILE_SITE_KEY, or neither."
  );
}

const isProduction =
  env.VERCEL_ENV === "production" || env.NODE_ENV === "production";
const devMode = (env.LOCAL_DEV_MODE ?? "").toLowerCase();
if (isProduction && devMode !== "" && devMode !== "false" && devMode !== "0") {
  errors.push("LOCAL_DEV_MODE must not be enabled in production.");
}

if (isProduction) {
  for (const name of [
    "NEXT_PUBLIC_SUPABASE_URL",
    "NEXT_PUBLIC_SUPABASE_ANON_KEY",
    "SUPABASE_SERVICE_ROLE_KEY",
    "RESULT_PDF_SECRET",
  ]) {
    if (!env[name]) errors.push(`${name} is required in production.`);
  }
  if (env.RESULT_PDF_SECRET && env.RESULT_PDF_SECRET.length < 32) {
    errors.push("RESULT_PDF_SECRET must be at least 32 characters.");
  }
}

if (errors.length > 0) {
  console.error("Environment check failed:");
  for (const message of errors) console.error(` - ${message}`);
  process.exit(1);
}
console.log("Environment check passed.");
