export const rentalTrialLimit = 30;
export const sampleDocumentText = 'Synthetic MYOPS rental document. No customer data.';
export type SampleDocumentPhase = 'pending' | 'ready' | 'deleting';

export function sampleDocumentTransition(phase: SampleDocumentPhase, action: 'upload' | 'download' | 'delete') {
  if (action === 'upload' && phase === 'pending') return 'ready';
  if (action === 'delete') return 'deleting';
  if (action === 'download' && phase === 'ready') return 'ready';
  return null;
}

// Same wire format as the frozen Web upload. The only source is this fixed fixture.
export function sampleDocumentUpload<T extends { lease_id: string; property_id?: never } | { property_id: string; lease_id?: never }>(association: T) {
  return {
    ...association, filename: 'sample.txt', mime_type: 'text/plain',
    content_base64: 'U3ludGhldGljIE1ZT1BTIHJlbnRhbCBkb2N1bWVudC4gTm8gY3VzdG9tZXIgZGF0YS4=',
  };
}
