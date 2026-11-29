export function canReadImportedMaterial(item: { import_status: string; content: string | null; license_url: string | null; attribution: string | null }) {
  return item.import_status === 'imported' && !!item.content?.trim() && !!item.license_url && !item.license_url.includes('/by-nc/') && !!item.attribution?.trim();
}