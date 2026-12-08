import type { Locale } from '../messages';

const labels = {
  search: ['Search sample records', 'Cari rekod contoh', '搜索示例记录', 'மாதிரிப் பதிவுகளைத் தேடு'],
  noMatches: ['No matching sample records.', 'Tiada rekod contoh yang sepadan.', '没有匹配的示例记录。', 'பொருந்தும் மாதிரிப் பதிவுகள் இல்லை.'],
  department: ['Department', 'Jabatan', '部门', 'துறை'],
  status: ['Status', 'Status', '状态', 'நிலை'],
  all: ['All', 'Semua', '全部', 'அனைத்தும்'],
  archive: ['Archive sample product', 'Arkibkan produk contoh', '归档示例商品', 'மாதிரிப் பொருளைக் காப்பகப்படுத்து'],
  archiveConfirm: ['Confirm archive', 'Sahkan arkib', '确认归档', 'காப்பகப்படுத்தலை உறுதிசெய்'],
  cancel: ['Cancel', 'Batal', '取消', 'ரத்துசெய்'],
  simulateFailure: ['Simulate interrupted upload', 'Simulasikan muat naik terputus', '模拟上传中断', 'பதிவேற்றத் தடையை உருவகப்படுத்து'],
  checkBeforeRetry: ['Upload interrupted. Check the pending document before retrying.', 'Muat naik terputus. Semak dokumen yang belum siap sebelum mencuba lagi.', '上传中断。请检查待处理文档后重试。', 'பதிவேற்றம் தடைப்பட்டது. மீண்டும் முயல்வதற்கு முன் நிலுவை ஆவணத்தைச் சரிபார்க்கவும்.'],
  retry: ['Retry', 'Cuba lagi', '重试', 'மீண்டும் முயலவும்'],
  statement: ['Sample cash account statement', 'Penyata akaun tunai contoh', '示例现金账户对账单', 'மாதிரிப் பணக் கணக்கு அறிக்கை'],
  netPayroll: ['Sample net payroll', 'Gaji bersih contoh', '示例实发工资', 'மாதிரி நிகர ஊதியம்'],
  packing: ['Sample order packing', 'Pembungkusan pesanan contoh', '示例订单打包', 'மாதிரி ஆர்டரைப் பொதி செய்தல்'],
  startPacking: ['Start packing', 'Mula bungkus', '开始打包', 'பொதி செய்யத் தொடங்கு'],
  item: ['Item', 'Item', '商品', 'பொருள்'],
  finishPacking: ['Finish packing', 'Selesai bungkus', '完成打包', 'பொதி செய்தலை முடி'],
  ready: ['Ready to ship', 'Sedia dihantar', '待发货', 'அனுப்பத் தயார்'],
} as const;
const index: Record<Locale, number> = { en: 0, ms: 1, zh: 2, ta: 3 };

export function workspaceCopy(locale: Locale, key: keyof typeof labels) {
  return labels[key][index[locale]];
}
