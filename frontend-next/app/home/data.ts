/* Nguồn dữ liệu duy nhất cho trang chủ: thẻ chuyên khoa, menu
 * "Chuyên khoa" và ô tìm kiếm đều đọc từ đây, nên tên, mô tả, icon
 * và đường dẫn của một chuyên khoa không thể lệch nhau. */

export type SpecialtyId = 'eeg' | 'brain' | 'lung' | 'blood' | 'breast' | 'spine';

export type Specialty = {
  id: SpecialtyId;
  name: string;
  task: string;
  /** từ khoá tìm kiếm, viết không dấu */
  keywords: string;
};

export const SPECIALTIES: Specialty[] = [
  { id: 'eeg',    name: 'Điện não',        task: 'Phân tích sóng não',  keywords: 'eeg dong kinh co giat song nao' },
  { id: 'brain',  name: 'MRI não',         task: 'Phát hiện bất thường', keywords: 'mri brain u nao khoi u brats' },
  { id: 'lung',   name: 'CT phổi',         task: 'Sàng lọc tổn thương', keywords: 'ct lung phoi not mo ung thu viem' },
  { id: 'blood',  name: 'Xét nghiệm máu',  task: 'Đánh giá chỉ số',     keywords: 'blood cbc mau duong huyet mo mau' },
  { id: 'breast', name: 'Siêu âm vú',      task: 'Phát hiện khối u',    keywords: 'breast ultrasound sieu am vu busi' },
  { id: 'spine',  name: 'Cột sống',        task: 'Phân tích cấu trúc',  keywords: 'spine dot song xuong ct' },
];

/** Mỗi chuyên khoa mở đúng module tương ứng trong phòng đọc. */
export const moduleHref = (id: SpecialtyId) => `/legacy.html#${id}`;
