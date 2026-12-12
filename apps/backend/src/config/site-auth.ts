import 'dotenv/config';

const vercel = process.env.VERCEL === '1' || process.env.DAOYINGTV_VERCEL_ENTRY === '1';
const password = process.env.DAOYINGTV_SITE_PASSWORD ?? '';
const secret = process.env.DAOYINGTV_AUTH_SECRET ?? '';
const hasCredentials = Boolean(password || secret);
const localPreview = !vercel && process.env.NODE_ENV !== 'production' && hasCredentials;
const required = vercel ? hasCredentials : localPreview;

export const siteAccessConfig = {
    vercel,
    localPreview,
    required,
    configured: !required || (password.length >= 12 && password.length <= 256 && secret.length >= 32 && secret !== password),
    password,
    secret
};
