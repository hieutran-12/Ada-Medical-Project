import { SpineViewer } from '../SpineViewer';
import type { SpecialtyId } from './data';
import { moduleHref } from './data';
import { IconAlert, IconArrow, IconCheck, IconInfo, SpecialtyIcon } from './icons';
import {
  CaseVisualBlood, CaseVisualBrain, CaseVisualBreast, CaseVisualEEG, CaseVisualLung,
} from './original';

/* Sáu case của trang ban đầu, dựng theo dải của bản thiết kế:
 * khung ảnh | nội dung | bảng kết quả. Số liệu trong bảng lấy đúng từ
 * nhãn trên khung ảnh của từng case, nên ảnh và chữ luôn khớp nhau. */

type Row = [string, string];

type Case = {
  num: string;
  spec: SpecialtyId;
  kicker: string;
  title: string;
  desc: string;
  points: string[];
  Visual: () => React.ReactNode;
  panel: {
    title: string;
    badge?: string;
    flag?: [string, string];
    rows: Row[];
  };
  /** thông số phương pháp, nguyên văn trang ban đầu */
  method: Row[];
};

const CASES: Case[] = [
  {
    num: '01', spec: 'eeg', kicker: 'CASE 01 · NEURO',
    title: 'Phát hiện cơn động kinh từ EEG nhiều kênh',
    desc: 'CNN trích đặc trưng spatial trên 23 channel, BiGRU bắt temporal dependency, Attention focus vào segment có sóng bất thường. Trained trên CHB-MIT, ROC-AUC 0.84.',
    points: ['Phân tích đồng thời 23 kênh', 'Bắt phụ thuộc theo thời gian', 'Tập trung vào đoạn sóng bất thường'],
    Visual: CaseVisualEEG,
    panel: {
      title: 'Kết quả phân tích', badge: 'p = 0.93',
      flag: ['Phát hiện cơn động kinh', 'Đoạn sóng bất thường tại t = 92s'],
      rows: [['Bản ghi', 'chb01_03'], ['Tín hiệu', '23 kênh · 256 Hz']],
    },
    method: [['Method', 'CNN+BiGRU+Att'], ['Filter', '0.5–40 Hz'], ['Output', 'p(seizure) · t']],
  },
  {
    num: '02', spec: 'brain', kicker: 'CASE 02 · ONCOLOGY',
    title: 'Phân đoạn u não đa-mô-thức trên MRI 4 channel',
    desc: '3D U-Net trained BraTS 2020, input FLAIR + T1 + T1c + T2 nguyên kích thước native, predict per-voxel ra ba lớp NCR / ED / ET. Mesh 3D extract qua marching cubes để render trên brain GLB thật.',
    points: ['Đọc đủ 4 chuỗi xung MRI', 'Tách ba lớp NCR, ED, ET', 'Dựng bề mặt khối u 3D'],
    Visual: CaseVisualBrain,
    panel: {
      title: 'Thể tích khối u', badge: '28.4 cm³',
      rows: [['NCR', '7.8 cm³'], ['ET ring', '3.4 cm³'], ['ED edema', '15.2 cm³'], ['Satellite', '2.0 cm³']],
    },
    method: [['Method', '3D U-Net + 4-way TTA'], ['Classes', 'NCR · ED · ET'], ['Render', 'marching cubes']],
  },
  {
    num: '03', spec: 'lung', kicker: 'CASE 03 · PULMONOLOGY',
    title: 'Định vị nốt phổi & ước lượng malignancy trên CT',
    desc: 'DeepLabV3 segment nốt phổi trên LIDC-IDRI, tính đường kính mm theo affine, score malignancy theo consensus 4 radiologist. Output 3D phổi GLB với nốt được highlight + 3 lát MPR axial/sag/cor đồng bộ.',
    points: ['Khoanh vùng nốt phổi', 'Đo đường kính theo milimét', 'Chấm điểm nguy cơ ác tính'],
    Visual: CaseVisualLung,
    panel: {
      title: 'Thông tin nốt phổi', badge: 'Malignancy 4/5',
      rows: [['Đường kính', '18 mm'], ['Vị trí', 'Thùy trên phổi phải'], ['Hình thái', 'solid · spiculated']],
    },
    method: [['Method', 'DeepLabV3'], ['Range', '5 – 28 mm'], ['Render', 'GLB + MPR']],
  },
  {
    num: '04', spec: 'blood', kicker: 'CASE 04 · HEMATOLOGY',
    title: 'Đọc bảng xét nghiệm máu, gắn cờ chỉ số bất thường',
    desc: 'Rule-based engine cross-check CBC + Glucose + Lipid panel với reference range chuẩn lab, đánh giá nguy cơ tim mạch / tiểu đường / thiếu máu, trả về khuyến nghị theo dõi. Đơn giản nhưng dùng được ngay.',
    points: ['Đối chiếu khoảng tham chiếu', 'Đánh giá nguy cơ tim mạch, tiểu đường, thiếu máu', 'Gợi ý hướng theo dõi'],
    Visual: CaseVisualBlood,
    panel: {
      title: 'Chỉ số quan trọng',
      flag: ['7 / 9 chỉ số bất thường', 'CBC, lipid và đường huyết'],
      rows: [['Hemoglobin', '11.2 g/dL'], ['Glucose lúc đói', '142 mg/dL'], ['LDL', '168 mg/dL'], ['HbA1c', '6.8 %']],
    },
    method: [['Method', 'Rule-based'], ['Panels', 'CBC · Lipid · Glucose'], ['Output', 'Risk score']],
  },
  {
    num: '05', spec: 'spine', kicker: 'CASE 05 · ORTHOPEDICS',
    title: 'Tách 24 đốt sống & chỉ ra bệnh lý trên CT cột sống',
    desc: 'TotalSegmentator (nnU-Net trained 1204 case CT toàn thân) tách 117 cấu trúc giải phẫu, lọc ra 24 đốt sống C1-L5. Mỗi đốt đo riêng chiều cao, đường kính, gắn cờ khi có dấu hiệu compression fracture hoặc disc degeneration. Chạy trên CT nguyên gốc, không downsample.',
    points: ['Tách 24 đốt sống C1 đến L5', 'Đo chiều cao, đường kính từng đốt', 'Gắn cờ lún đốt sống, thoái hóa đĩa đệm'],
    Visual: SpineViewer,
    panel: {
      title: 'Kết quả phân tích', badge: 'Dice 0.95',
      flag: ['Phát hiện 2 bệnh lý', 'Trên 24 đốt sống được tách'],
      rows: [['L3', 'Compression fx'], ['L4', 'Disc degeneration'], ['Cấu trúc', '117']],
    },
    method: [['Method', 'TotalSegmentator (nnU-Net)'], ['Range', 'C1 – L5 · 24 đốt'], ['Output', 'per-vertebra label + flags']],
  },
  {
    num: '06', spec: 'breast', kicker: 'CASE 06 · ONCOLOGY · US',
    title: 'Khoanh khối u vú trên siêu âm, dựng thể tích 3D từ mask',
    desc: 'BreastCancerSegmentor U-Net 2.16M params trained trên BUSI dataset, segment lesion trên ảnh ultrasound 2D. Mask được refine bằng DenseCRF, rồi dựng 3D volume bằng marching squares contour + ellipsoidal taper. BiomedCLIP zero-shot classify ensemble với rule-based BI-RADS từ shape features (circularity, solidity, echogenicity). Phòng đọc PACS có pan, zoom, ruler, tab 2D ↔ 3D ngay trong viewer.',
    points: ['Khoanh tổn thương trên siêu âm', 'Phân loại kèm thang BI-RADS', 'Dựng thể tích 3D từ mask'],
    Visual: CaseVisualBreast,
    panel: {
      title: 'Thông tin pipeline',
      rows: [['Phân đoạn', 'U-Net 2.16M'], ['Tinh chỉnh', 'DenseCRF'], ['Phân loại', 'BiomedCLIP + BI-RADS']],
    },
    method: [['Method', 'U-Net + BiomedCLIP + DenseCRF'], ['Dataset', 'BUSI · 780 imgs'], ['View', 'PACS workstation + 3D vol']],
  },
];

function Rows({ rows }: { rows: Row[] }) {
  return (
    <dl className="med-rows">
      {rows.map(([k, v]) => (
        <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
      ))}
    </dl>
  );
}

export function CaseBands() {
  return (
    <section className="med-wrap med-cases" id="sau-case" aria-labelledby="cases-title">
      <header className="med-cases-head">
        <h2 id="cases-title">Sáu case, sáu pipeline, một phòng đọc duy nhất.</h2>
        <p>Mỗi case dưới đây là pipeline production đã trained. Click để mở demo trực tiếp với dataset thật.</p>
      </header>

      {CASES.map(({ num, spec, kicker, title, desc, points, Visual, panel, method }, i) => (
        <article className="med-feature med-case fx-reveal" data-flip={i % 2 === 1} data-spec={spec} key={num}>
          <div className="med-case-visual"><Visual /></div>

          <div className="med-copy">
            <p className="med-chip"><SpecialtyIcon id={spec} size={16} />{kicker}</p>
            <h3>{title}</h3>
            <p className="med-body">{desc}</p>
            <ul className="med-points">
              {points.map((p) => (
                <li key={p}><span><IconCheck /></span>{p}</li>
              ))}
            </ul>
            <a className="med-btn med-btn-line" href={moduleHref(spec)}>Mở case {num} <IconArrow /></a>
          </div>

          <aside className="med-result" aria-label={`${panel.title} của case ${num}`}>
            <header>
              <h4>{panel.title}</h4>
              {panel.badge && <span className="med-confidence">{panel.badge}</span>}
            </header>
            {panel.flag && (
              <div className="med-flag med-flag-warn">
                <span><IconAlert /></span>
                <p><b>{panel.flag[0]}</b>{panel.flag[1]}</p>
              </div>
            )}
            <Rows rows={panel.rows} />
            <h4>Phương pháp</h4>
            <Rows rows={method} />
            <div className="med-note">
              <IconInfo />
              <p>Số liệu của ca minh họa, vui lòng tham vấn bác sĩ.</p>
            </div>
          </aside>
        </article>
      ))}
    </section>
  );
}
