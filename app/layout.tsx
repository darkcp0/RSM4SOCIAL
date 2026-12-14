import type { Metadata, Viewport } from 'next';
import { Tajawal } from 'next/font/google';
import './globals.css';

const tajawal = Tajawal({ subsets: ['arabic', 'latin'], weight: ['300', '400', '500', '700', '800'], variable: '--font-tajawal', display: 'swap' });

export const metadata: Metadata = {
  title: 'RSM4SOCIAL — تنزيل من كل المنصات',
  description: 'واجهة عربية لتنزيل الفيديوهات والصور من المنصات، مع خادم محلي اختياري.',
};

export const viewport: Viewport = { themeColor: '#141414' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={tajawal.variable}>
      <head>
        <style dangerouslySetInnerHTML={{ __html: 'html,body{background:#141414;color:#fff;margin:0;font-family:system-ui,Tahoma,sans-serif}' }} />
      </head>
      <body className="min-h-screen bg-ink font-sans text-white">
        <noscript>
          <div style={{ padding: '32px 20px', textAlign: 'center' }}>
            <strong>هذا الموقع يحتاج JavaScript.</strong>
            <br />
            فعّل JavaScript في متصفحك ثم أعد تحميل الصفحة.
          </div>
        </noscript>
        {children}
      </body>
    </html>
  );
}
