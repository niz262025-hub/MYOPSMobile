import type { Locale } from '../messages';

const fields: Record<string, readonly [string, string, string]> = {
  date: ['Tarikh', '日期', 'தேதி'],
  amount: ['Amaun (RM)', '金额 (RM)', 'தொகை (RM)'],
  description: ['Penerangan', '说明', 'விளக்கம்'],
  reference: ['Rujukan', '参考编号', 'குறிப்பு'],
  name: ['Nama', '名称', 'பெயர்'],
  destination: ['Destinasi', '目的地', 'இலக்கு'],
  tripDate: ['Tarikh trip', '行程日期', 'பயணத் தேதி'],
  notes: ['Nota', '备注', 'குறிப்புகள்'],
  code: ['Kod pekerja', '员工编号', 'பணியாளர் குறியீடு'],
  email: ['E-mel kerja', '工作邮箱', 'பணி மின்னஞ்சல்'],
  department: ['Jabatan', '部门', 'துறை'],
  address: ['Alamat', '地址', 'முகவரி'],
  unitLabel: ['Label unit', '单元标识', 'அலகு அடையாளம்'],
  parkingSpaces: ['Ruang parkir', '停车位', 'வாகன நிறுத்த இடங்கள்'],
  sellingPrice: ['Harga jualan (RM)', '售价 (RM)', 'விற்பனை விலை (RM)'],
  minStock: ['Stok minimum', '最低库存', 'குறைந்தபட்ச இருப்பு'],
  unit: ['Unit', '单位', 'அலகு'],
  type: ['Jenis', '类型', 'வகை'],
  budget: ['Bajet', '预算', 'பட்ஜெட்'],
  position: ['Jawatan', '职位', 'பதவி'],
  startDate: ['Tarikh mula', '开始日期', 'தொடக்க தேதி'],
  start_date: ['Tarikh mula', '开始日期', 'தொடக்க தேதி'],
  end_date: ['Tarikh akhir', '结束日期', 'முடிவு தேதி'],
  due_date: ['Tarikh akhir bayaran', '到期日期', 'கெடு தேதி'],
  status: ['Status', '状态', 'நிலை'],
  property_id: ['Hartanah contoh', '示例房产', 'மாதிரிச் சொத்து'],
  tenant_user_id: ['Penyewa contoh', '示例租户', 'மாதிரி வாடகையாளர்'],
  monthly_rent: ['Sewa bulanan (RM)', '月租 (RM)', 'மாத வாடகை (RM)'],
  lease_id: ['Penyewaan contoh', '示例租约', 'மாதிரி வாடகை ஒப்பந்தம்'],
  title: ['Tajuk', '标题', 'தலைப்பு'],
  filename: ['Nama fail contoh', '示例文件名', 'மாதிரிக் கோப்புப் பெயர்'],
  mime_type: ['Jenis media', '媒体类型', 'ஊடக வகை'],
  size: ['Saiz dalam bait', '大小（字节）', 'அளவு (பைட்டுகள்)'],
};
const variants: Record<Exclude<Locale, 'en'>, number> = { ms: 0, zh: 1, ta: 2 };
export function previewField(locale: Locale, key: string, english: string) {
  if (locale === 'en' || !Object.hasOwn(fields, key)) return english;
  const hint = ['date', 'tripDate', 'startDate', 'start_date', 'end_date', 'due_date'].includes(key) ? ' (YYYY-MM-DD)'
    : ['type', 'status'].includes(key) ? (english.match(/ \(.*\)$/)?.[0] ?? '') : '';
  return fields[key][variants[locale]] + hint;
}

const validation: Record<string, readonly [string, string, string]> = {
  'Required.': ['Medan wajib.', '必填。', 'கட்டாயம்.'],
  'Enter a valid email address.': ['Masukkan e-mel yang sah.', '请输入有效的电子邮件地址。', 'சரியான மின்னஞ்சல் முகவரியை உள்ளிடவும்.'],
  'Enter a valid date in YYYY-MM-DD format.': ['Masukkan tarikh sah dalam format YYYY-MM-DD.', '请输入 YYYY-MM-DD 格式的有效日期。', 'YYYY-MM-DD வடிவில் சரியான தேதியை உள்ளிடவும்.'],
  'Enter a nonnegative whole number.': ['Masukkan nombor bulat bukan negatif.', '请输入非负整数。', 'எதிர்மறையற்ற முழு எண்ணை உள்ளிடவும்.'],
  'Enter a nonnegative amount with up to two decimal places.': ['Masukkan amaun bukan negatif dengan sehingga dua tempat perpuluhan.', '请输入最多两位小数的非负金额。', 'இரண்டு தசம இடங்கள் வரை எதிர்மறையற்ற தொகையை உள்ளிடவும்.'],
  'Enter an amount greater than zero with up to two decimal places.': ['Masukkan amaun lebih daripada sifar dengan sehingga dua tempat perpuluhan.', '请输入大于零且最多两位小数的金额。', 'இரண்டு தசம இடங்கள் வரை பூஜ்ஜியத்தைவிட அதிகமான தொகையை உள்ளிடவும்.'],
};
export function previewValidation(locale: Locale, english: string, fallback: string) {
  return locale === 'en' ? english : Object.hasOwn(validation, english) ? validation[english][variants[locale]] : fallback;
}
