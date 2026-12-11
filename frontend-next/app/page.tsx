import { Be_Vietnam_Pro } from "next/font/google";
import { ScrollFX } from "./ScrollFX";
import { InnerTumors } from "./home/InnerTumors";
import { SimLabTeaser } from "./SimLabTeaser";
import { CaseBands } from "./home/CaseBands";
import { SpecialtyBadge } from "./home/badges";
import { Header, SpecialtySearch, UtilityBar } from "./home/Header";
import { SPECIALTIES, moduleHref } from "./home/data";
import {
  DecorCross,
  DecorHexagons,
  IconArrow,
  IconCheck,
} from "./home/icons";
import {
  ArchitectureFlow,
  DatasetsCredits,
  OriginalFooter,
  OriginalHero,
  StatsReel,
} from "./home/original";
import "./home/home.css";
import "./home/original.css";

const beVietnam = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-med",
});

const STEPS = [
  [
    "Chọn chuyên khoa",
    "Mở module đúng với loại dữ liệu: sóng não, ảnh MRI, CT, siêu âm hoặc phiếu xét nghiệm.",
  ],
  [
    "Tải dữ liệu lên",
    "Kéo thả tệp ảnh, NIfTI, EDF hoặc nhập chỉ số. Mô hình tương ứng sẽ phân tích.",
  ],
  [
    "Đọc kết quả",
    "Xem vùng được đánh dấu cùng số đo, rồi đối chiếu với đánh giá của bác sĩ.",
  ],
];

export default function Home() {
  return (
    <div className={`med ${beVietnam.variable}`}>
      <ScrollFX />
      <InnerTumors />
      <div className="med-top" id="trang-chu">
        <UtilityBar />
        <div className="med-stage">
          <Header />

          <section className="med-wrap med-hero">
            <div className="med-hero-copy">
              <SpecialtySearch />
              <p className="med-pill">
                <span>
                  <IconCheck />
                </span>
                Nền tảng AI hỗ trợ chẩn đoán đa chuyên khoa
              </p>
              <h1>
                Chẩn đoán chính xác hơn
                <span>Vì một cộng đồng khỏe mạnh hơn</span>
              </h1>
              <p className="med-lede">
                Ứng dụng trí tuệ nhân tạo tiên tiến, hỗ trợ bác sĩ trong việc
                phân tích hình ảnh y khoa và kết quả xét nghiệm một cách nhanh
                chóng, chính xác.
              </p>
              <div className="med-actions">
                <a className="med-btn med-btn-solid" href="/legacy.html">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="12" r="11" fill="currentColor" />
                    <path d="m10 8 6 4-6 4Z" fill="var(--blue)" />
                  </svg>
                  Bắt đầu khám phá
                </a>
                <a className="med-btn med-btn-line" href="#chuyen-khoa">
                  Tìm hiểu thêm <IconArrow />
                </a>
              </div>
            </div>
            <div className="med-hero-art">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/home/hero-diagnostics.jpg"
                alt="Minh họa AI phân tích não, kèm ảnh MRI não, CT phổi, mô bệnh học và mẫu máu"
                width={1332}
                height={879}
                fetchPriority="high"
              />
            </div>
          </section>
        </div>
      </div>

      <main>
        <section
          className="med-specs"
          id="chuyen-khoa"
          aria-labelledby="specs-title"
        >
          <DecorCross className="med-decor med-decor-cross" />
          <DecorHexagons className="med-decor med-decor-hex" />
          <div className="med-wrap">
            <h2 id="specs-title">
              {SPECIALTIES.length} chuyên khoa – Một nền tảng duy nhất
            </h2>
            <p>Phân tích đa dạng, hỗ trợ toàn diện cho công tác chẩn đoán</p>
            <ul>
              {SPECIALTIES.map((s) => (
                <li key={s.id}>
                  <a href={moduleHref(s.id)}>
                    <SpecialtyBadge id={s.id} />
                    <b>{s.name}</b>
                    <small>{s.task}</small>
                    <i>
                      <IconArrow />
                    </i>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <OriginalHero />
        <StatsReel />

        <CaseBands />

        <SimLabTeaser />

        <ArchitectureFlow />

        <section
          className="med-wrap med-info"
          id="huong-dan"
          aria-labelledby="guide-title"
        >
          <h2 id="guide-title">Hướng dẫn sử dụng</h2>
          <ol className="med-steps">
            {STEPS.map(([t, d]) => (
              <li key={t}>
                <b>{t}</b>
                <p>{d}</p>
              </li>
            ))}
          </ol>
        </section>

        <DatasetsCredits />
      </main>

      <OriginalFooter />
    </div>
  );
}
