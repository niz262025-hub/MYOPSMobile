import { draftForms, validateDraft, type DraftFieldErrors, type DraftValues } from './drafts.ts';

// Field names accepted by the frozen OpsRental PR #5 write handler.
// Session, organization and created_by are outside this payload.
export type RentalPropertyPayload = {
  name: string;
  address: string;
  unit_label?: string;
  parking_spaces?: number;
};

export function prepareRentalProperty(draft: DraftValues):
  | { ok: true; payload: RentalPropertyPayload }
  | { ok: false; errors: DraftFieldErrors } {
  const validated = validateDraft(draftForms.opsrental, draft);
  if (!validated.ok) return validated;

  const { name, address, unitLabel, parkingSpaces } = validated.values;
  const payload: RentalPropertyPayload = { name, address };
  if (unitLabel) payload.unit_label = unitLabel;
  if (parkingSpaces !== undefined) {
    const quantity = Number(parkingSpaces);
    if (quantity > 2_147_483_647) {
      return { ok: false, errors: { parkingSpaces: 'Enter at most 2,147,483,647 parking spaces.' } };
    }
    payload.parking_spaces = quantity;
  }
  return { ok: true, payload };
}
