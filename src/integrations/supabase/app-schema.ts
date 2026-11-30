import type { Database as PreviewDatabase } from './types';

// Contract of the independent CLARA schema in supabase/migrations.
// These declarations do not migrate the linked preview database.
type DocumentFields = {
  file_name: string | null;
  mime_type: string | null;
  storage_path: string | null;
  document_hash: string | null;
  language_code: string | null;
  jurisdiction_scope: string | null;
  topic_scope: string | null;
  is_active: boolean;
  version_label: string | null;
  published_at: string | null;
  last_reviewed_at: string | null;
  page_count: number | null;
  text_char_count: number | null;
  summary: string | null;
  source_type: string | null;
  source_name: string | null;
  source_url: string | null;
  metadata_json: Record<string, unknown> | null;
  processed_at: string | null;
  failed_at: string | null;
  failure_reason: string | null;
  updated_at: string;
};

type PreviewDocuments = PreviewDatabase['public']['Tables']['documents'];

export type Database = Omit<PreviewDatabase, 'public'> & {
  public: Omit<PreviewDatabase['public'], 'Tables'> & {
    Tables: Omit<PreviewDatabase['public']['Tables'], 'documents'> & {
      documents: {
        Row: PreviewDocuments['Row'] & DocumentFields;
        Insert: PreviewDocuments['Insert'] & Partial<DocumentFields>;
        Update: PreviewDocuments['Update'] & Partial<DocumentFields>;
        Relationships: PreviewDocuments['Relationships'];
      };
    };
  };
};
