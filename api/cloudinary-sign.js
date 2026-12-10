import crypto from 'node:crypto';

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://urcjazkiwzkzjojfcahp.supabase.co';
const SUPABASE_KEY = process.env.SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_lds2L9c5no6HyhFR1wz5zQ_de5YD2jC';
const CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME || 'xda59yjg';
const API_KEY = process.env.CLOUDINARY_API_KEY || '';
const API_SECRET = process.env.CLOUDINARY_API_SECRET || '';

async function verifyAdmin(authHeader) {
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return null;
    }
    const token = authHeader.slice(7).trim();
    if (!token) return null;

    const userRes = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
        headers: {
            apikey: SUPABASE_KEY,
            Authorization: `Bearer ${token}`
        }
    });
    if (!userRes.ok) return null;
    const user = await userRes.json();
    if (!user?.email) return null;

    const adminRes = await fetch(
        `${SUPABASE_URL}/rest/v1/blog_admins?email=eq.${encodeURIComponent(user.email.toLowerCase())}&select=email`,
        {
            headers: {
                apikey: SUPABASE_KEY,
                Authorization: `Bearer ${token}`
            }
        }
    );
    if (!adminRes.ok) return null;
    const rows = await adminRes.json();
    if (!Array.isArray(rows) || !rows.length) return null;

    return user;
}

export default async function handler(req, res) {
    if (req.method !== 'POST') {
        res.status(405).json({ error: 'Method not allowed' });
        return;
    }

    if (!API_KEY || !API_SECRET) {
        res.status(500).json({ error: 'Cloudinary server environment variables are not configured in Vercel.' });
        return;
    }

    try {
        const user = await verifyAdmin(req.headers.authorization || '');
        if (!user) {
            res.status(401).json({ error: 'Unauthorized. Sign in with an authorized admin account.' });
            return;
        }

        const timestamp = Math.floor(Date.now() / 1000);
        const folder = 'bamietech/blog';
        const paramsToSign = `folder=${folder}&timestamp=${timestamp}${API_SECRET}`;
        const signature = crypto.createHash('sha1').update(paramsToSign).digest('hex');

        res.status(200).json({
            cloudName: CLOUD_NAME,
            apiKey: API_KEY,
            timestamp,
            folder,
            signature
        });
    } catch (err) {
        console.error('cloudinary-sign error:', err);
        res.status(500).json({ error: 'Failed to sign upload request.' });
    }
}
