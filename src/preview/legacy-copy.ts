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
  "Posted transactions cannot be edited here.": ["Transaksi yang sudah dipos tidak boleh disunting di sini.", "已过账的交易无法在此编辑。", "பதிவான பரிவர்த்தனைகளை இங்கே திருத்த முடியாது."],
  "Choose MONEY_IN or MONEY_OUT.": ["Pilih MONEY_IN atau MONEY_OUT.", "请选择 MONEY_IN 或 MONEY_OUT。", "MONEY_IN அல்லது MONEY_OUT என்பதைத் தேர்ந்தெடுக்கவும்."],
  "Select a financial account and ledger account.": ["Pilih akaun kewangan dan akaun lejar.", "请选择财务账户和总账账户。", "நிதிக் கணக்கையும் பேரேட்டுக் கணக்கையும் தேர்ந்தெடுக்கவும்."],
  "Use 2–24 letters, numbers or hyphens.": ["Gunakan 2–24 huruf, nombor atau sempang.", "请输入 2–24 个字母、数字或连字符。", "2–24 எழுத்துகள், எண்கள் அல்லது இணைப்புக்குறிகளைப் பயன்படுத்தவும்."],
  "Use at most 100 characters.": ["Gunakan paling banyak 100 aksara.", "最多输入 100 个字符。", "அதிகபட்சம் 100 எழுத்துகளைப் பயன்படுத்தவும்."],
  "Use at most 254 characters.": ["Gunakan paling banyak 254 aksara.", "最多输入 254 个字符。", "அதிகபட்சம் 254 எழுத்துகளைப் பயன்படுத்தவும்."],
  "Choose Operasi, Kewangan, Pentadbiran or Jualan.": ["Pilih Operasi, Kewangan, Pentadbiran atau Jualan.", "请选择运营、财务、行政或销售。", "செயல்பாடுகள், நிதி, நிர்வாகம் அல்லது விற்பனையைத் தேர்ந்தெடுக்கவும்."],
  "Choose a listed status.": ["Pilih status yang disenaraikan.", "请选择列出的状态。", "பட்டியலிலுள்ள நிலையொன்றைத் தேர்ந்தெடுக்கவும்."],
  "Already used in the sample list.": ["Sudah digunakan dalam senarai contoh.", "已在示例列表中使用。", "மாதிரிப் பட்டியலில் ஏற்கெனவே பயன்படுத்தப்பட்டுள்ளது."],
  "Enter at most 2,147,483,647 parking spaces.": ["Masukkan paling banyak 2,147,483,647 ruang parkir.", "停车位数量不得超过 2,147,483,647。", "அதிகபட்சம் 2,147,483,647 வாகன நிறுத்த இடங்களை உள்ளிடவும்."],
  "Choose an existing sample property.": ["Pilih hartanah contoh yang sedia ada.", "请选择现有示例房产。", "ஏற்கெனவே உள்ள மாதிரிச் சொத்தைத் தேர்ந்தெடுக்கவும்."],
  "Choose an existing sample tenancy.": ["Pilih penyewaan contoh yang sedia ada.", "请选择现有示例租约。", "ஏற்கெனவே உள்ள மாதிரி வாடகை ஒப்பந்தத்தைத் தேர்ந்தெடுக்கவும்."],
  "Use the displayed sample tenant UUID.": ["Gunakan UUID penyewa contoh yang dipaparkan.", "请使用显示的示例租户 UUID。", "காட்டப்பட்ட மாதிரி வாடகையாளர் UUID-ஐ பயன்படுத்தவும்."],
  "End date must be on or after the start date.": ["Tarikh akhir mestilah pada atau selepas tarikh mula.", "结束日期不得早于开始日期。", "முடிவு தேதி தொடக்கத் தேதிக்குச் சமமாகவோ அதற்குப் பிறகோ இருக்க வேண்டும்."],
  "Amount exceeds the supported range.": ["Amaun melebihi julat yang disokong.", "金额超出支持范围。", "தொகை ஆதரிக்கப்படும் வரம்பை மீறுகிறது."],
  "Choose exactly one tenancy or property.": ["Pilih satu penyewaan atau satu hartanah sahaja.", "请仅选择一个租约或房产。", "ஒரு வாடகை ஒப்பந்தம் அல்லது ஒரு சொத்தை மட்டும் தேர்ந்தெடுக்கவும்."],
  "Enter a filename without directories or control characters.": ["Masukkan nama fail tanpa laluan direktori atau aksara kawalan.", "请输入不含目录或控制字符的文件名。", "அடைவு அல்லது கட்டுப்பாட்டு எழுத்துகள் இல்லாத கோப்புப் பெயரை உள்ளிடவும்."],
  "Use PDF, PNG, JPEG or plain text.": ["Gunakan PDF, PNG, JPEG atau teks biasa.", "请使用 PDF、PNG、JPEG 或纯文本。", "PDF, PNG, JPEG அல்லது எளிய உரையைப் பயன்படுத்தவும்."],
  "Sample size must be between 1 byte and 3 MB.": ["Saiz contoh mestilah antara 1 bait dan 3 MB.", "示例大小必须在 1 字节至 3 MB 之间。", "மாதிரி அளவு 1 பைட் முதல் 3 MB வரை இருக்க வேண்டும்."],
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

const captions: Record<string, readonly [string, string, string]> = {
  "Transaction draft": ["Draf transaksi", "交易草稿", "பரிவர்த்தனை வரைவு"],
  "Shopping trip draft": ["Draf trip beli-belah", "购物行程草稿", "கொள்முதல் பயண வரைவு"],
  "Employee draft": ["Draf pekerja", "员工草稿", "பணியாளர் வரைவு"],
  "Property draft": ["Draf hartanah", "房产草稿", "சொத்து வரைவு"],
  "Product draft": ["Draf produk", "商品草稿", "பொருள் வரைவு"],
  "Tenancy": ["Penyewaan", "租约", "வாடகை ஒப்பந்தம்"],
  "Rental payment": ["Bayaran sewa", "租金付款", "வாடகைக் கட்டணம்"],
  "Maintenance ticket": ["Tiket penyelenggaraan", "维护工单", "பராமரிப்புச் சீட்டு"],
  "Document metadata": ["Metadata dokumen", "文档元数据", "ஆவண விவரங்கள்"],
  "planning": ["Perancangan", "规划中", "திட்டமிடல்"],
  "open": ["Terbuka", "开放", "திறந்தது"],
  "closed": ["Ditutup", "已关闭", "மூடப்பட்டது"],
  "draft": ["Draf", "草稿", "வரைவு"],
  "active": ["Aktif", "生效", "செயலில்"],
  "ended": ["Tamat", "已结束", "முடிந்தது"],
  "pending": ["Menunggu", "待处理", "நிலுவையில்"],
  "paid": ["Dibayar", "已付", "செலுத்தப்பட்டது"],
  "overdue": ["Tertunggak", "逾期", "காலம் கடந்தது"],
  "in_progress": ["Dalam proses", "处理中", "செயலில் உள்ளது"],
  "resolved": ["Selesai", "已解决", "தீர்க்கப்பட்டது"],
  "ready": ["Sedia", "就绪", "தயார்"],
  "deleting": ["Sedang dipadam", "删除中", "நீக்கப்படுகிறது"],
  "Aktif": ["Aktif", "在职", "செயலில்"],
  "Percubaan": ["Percubaan", "试用期", "தகுதிகாண் காலம்"],
  "Tidak aktif": ["Tidak aktif", "非在职", "செயலற்றது"],
  "Operasi": ["Operasi", "运营", "செயல்பாடுகள்"],
  "Kewangan": ["Kewangan", "财务", "நிதி"],
  "Pentadbiran": ["Pentadbiran", "行政", "நிர்வாகம்"],
  "Jualan": ["Jualan", "销售", "விற்பனை"],
  "Cash": ["Tunai", "现金", "பணம்"],
  "Opening equity": ["Ekuiti pembukaan", "期初权益", "தொடக்க மூலதனம்"],
  "Sales": ["Jualan", "销售", "விற்பனை"],
  "Office supplies": ["Bekalan pejabat", "办公用品", "அலுவலகப் பொருட்கள்"],
  "MONEY_IN": ["Wang masuk", "资金流入", "பண வரவு"],
  "MONEY_OUT": ["Wang keluar", "资金流出", "பண வெளியேற்றம்"],
  "Clothing": ["Pakaian", "服装", "ஆடை"],
  "Shoes": ["Kasut", "鞋类", "காலணி"],
  "Other": ["Lain-lain", "其他", "மற்றவை"],
  "Sample sale": ["Jualan contoh", "示例销售", "மாதிரி விற்பனை"],
  "Sample trip": ["Trip contoh", "示例行程", "மாதிரிப் பயணம்"],
  "Example Mall": ["Pusat beli-belah contoh", "示例购物中心", "மாதிரி வணிக வளாகம்"],
  "Sample Employee": ["Pekerja contoh", "示例员工", "மாதிரிப் பணியாளர்"],
  "Assistant": ["Pembantu", "助理", "உதவியாளர்"],
  "Sample product": ["Produk contoh", "示例商品", "மாதிரிப் பொருள்"],
  "Sample property": ["Hartanah contoh", "示例房产", "மாதிரிச் சொத்து"],
  "Sample address": ["Alamat contoh", "示例地址", "மாதிரி முகவரி"],
};

export function previewCaption(locale: Locale, english: string): string {
  return locale === 'en' || !Object.hasOwn(captions, english) ? english : captions[english][variants[locale]];
}

const englishEnums: Record<string, string> = {
  planning: 'Planning', open: 'Open', closed: 'Closed', draft: 'Draft', active: 'Active', ended: 'Ended',
  pending: 'Pending', paid: 'Paid', overdue: 'Overdue', in_progress: 'In progress', resolved: 'Resolved',
  ready: 'Ready', deleting: 'Deleting', Aktif: 'Active', Percubaan: 'Probation', 'Tidak aktif': 'Inactive',
  Operasi: 'Operations', Kewangan: 'Finance', Pentadbiran: 'Administration', Jualan: 'Sales',
  MONEY_IN: 'Money in', MONEY_OUT: 'Money out',
};

// Translate only display captions representing a known enum or unchanged fixture.
// Free-text input remains exactly as entered, even when it matches a caption.
export function previewValue(locale: Locale, key: string, value: string, fixture?: string): string {
  if (['status', 'type', 'department'].includes(key)) {
    if (locale === 'en' && Object.hasOwn(englishEnums, value)) return englishEnums[value];
    return previewCaption(locale, value);
  }
  return value === fixture ? previewCaption(locale, value) : value;
}
