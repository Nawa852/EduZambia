/** Only the account named by a file's folder can share that file with others. */
export function ownerSharedFile(path: string, record: { user_id: string; is_public: boolean } | null): boolean {
  return !!record && record.is_public === true && record.user_id === path.split('/')[0];
}
