import { Be_Vietnam_Pro } from 'next/font/google';
import Image from 'next/image';
import Link from 'next/link';
import { LabNav } from './components/LabNav';
import './simlab.css';

const beVietnam = Be_Vietnam_Pro({
  subsets: ['latin', 'vietnamese'],
  display: 'swap',
  variable: '--sim-font',
  weight: ['400', '500', '600', '700', '800'],
});

/* Khung chung của Phòng mô phỏng: thanh trên cùng + nội dung + chân trang.
 * Mọi trang con (/mo-phong, /mo-phong/<ca>, /mo-phong/kinh-vr) dùng khung này.
 *
 * Giao diện sáng Clinical Blue, cố định (token khai báo trong simlab.css),
 * không đổi theo nút sáng/tối của trang chính. Vùng xem phẫu trường đặt
 * trên nền xanh đậm để nhìn rõ. */
export default function SimLabLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`simlab ${beVietnam.variable}`}>
      <header className="lab-top">
        <div className="lab-wrap lab-top-in">
          <Link href="/mo-phong" className="lab-brand" aria-label="Phòng mô phỏng, về thư viện ca">
            <Image src="/img/logo.png" alt="ADA Group" width={1264} height={843} priority />
            <span>Phòng mô phỏng</span>
          </Link>
          <LabNav />
          <div className="lab-top-links">
            <Link href="/legacy.html">Phòng đọc AI</Link>
            <Link href="/">Trang chính</Link>
          </div>
        </div>
      </header>

      <main className="lab-wrap lab-main">{children}</main>

      <footer className="lab-wrap lab-foot">
        <span>© 2026 ADA Group · TruongTanNghia</span>
        <span>Dùng để trình diễn và dạy trình tự. Không dùng để ra quyết định lâm sàng.</span>
      </footer>
    </div>
  );
}
