import '@fontsource/atkinson-hyperlegible/400.css';
import '@fontsource/atkinson-hyperlegible/700.css';
import './globals.css';

export const metadata = { title: 'Pos Kesehatan Bina Widya 2026', description: 'Anamnesis dan catatan obat seksi kesehatan', appleWebApp: { capable: true, title: 'Pos Kesehatan' }, icons: { icon: '/icon-192.png', apple: '/apple-icon.png' }, robots: { index: false, follow: false } };
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#123f3a' };
export default function Layout({ children }) { return <html lang="id"><body>{children}</body></html>; }
