require("dotenv/config");

const isProduction = process.env.NODE_ENV === "production";
const allowDestructive = process.env.ALLOW_DESTRUCTIVE_DB_COMMANDS === "true";

if (isProduction && !allowDestructive) {
  console.error("Refusing destructive database command in production. Set ALLOW_DESTRUCTIVE_DB_COMMANDS=true only for an intentional operation.");
  process.exit(1);
}

const url = process.env.DATABASE_URL || "";
if (isProduction && /localhost|127\.0\.0\.1/.test(url)) {
  console.error("Refusing production database command against a local database URL.");
  process.exit(1);
}
