import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Download } from 'lucide-react';
import { attachmentsService } from '@/features/documents/services/documents.service';
import { AttachmentPreview } from '@/features/documents/components/AttachmentPreview';

export function AttachmentViewerPage() {
  const { id } = useParams<{ id: string }>();

  if (!id) {
    return <div className="py-20 text-center text-sm text-slate-500">Missing attachment id.</div>;
  }

  const handleDownload = async () => {
    try {
      const blob = await attachmentsService.downloadBlob(id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'attachment';
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      // Fall back to the configured URL.
      window.location.href = attachmentsService.downloadUrl(id);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      <div className="flex items-center justify-between gap-4 bg-white border-b border-slate-200 px-5 py-3">
        <Link to="/documents" className="inline-flex items-center text-xs text-slate-600 hover:text-slate-900">
          <ArrowLeft className="w-3 h-3 mr-1" />
          Back to Documents
        </Link>
        <button
          type="button"
          onClick={() => void handleDownload()}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 hover:text-slate-900"
        >
          <Download className="w-3.5 h-3.5" />
          Download
        </button>
      </div>

      <div className="flex-1 overflow-y-auto flex flex-col items-center gap-4 py-6 px-4">
        <AttachmentPreview attachmentId={id} />
      </div>
    </div>
  );
}
