import Image from "next/image";
import { FileText } from "lucide-react";

const formatUploadedAt = (value) => {
  if (!value) return "Upload date unavailable";

  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Upload date unavailable"
    : date.toLocaleString();
};

export default function FundusAttachmentList({
  attachments = [],
  currentUserId,
  onRemove,
  deletingAttachmentId,
  isBusy = false,
  emptyMessage = "No documents or images uploaded yet."
}) {
  return (
    <section className="mt-4 border-t border-slate-100 pt-4">
      <h4 className="mb-3 text-sm font-semibold text-slate-800">
        Documents and images
      </h4>
      {attachments.length === 0 ? (
        <p className="text-sm text-slate-500">{emptyMessage}</p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {attachments.map((attachment) => {
            const uploadedById =
              attachment.uploadedBy?._id || attachment.uploadedBy;
            const canRemove =
              currentUserId &&
              String(uploadedById) === String(currentUserId) &&
              typeof onRemove === "function";
            const isImage = attachment.mimeType?.startsWith("image/");
            const attachmentId = attachment._id || attachment.publicId;

            return (
              <li
                key={attachmentId}
                className="overflow-hidden rounded-xl border border-slate-200 bg-white"
              >
                {attachment.secureUrl ? (
                  <a
                    href={attachment.secureUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="block hover:bg-slate-50"
                  >
                    {isImage ? (
                      <Image
                        src={attachment.secureUrl}
                        alt={attachment.fileName}
                        width={480}
                        height={300}
                        unoptimized
                        className="h-40 w-full bg-slate-100 object-contain"
                      />
                    ) : (
                      <div className="flex h-24 items-center justify-center bg-slate-50 text-blue-700">
                        <FileText className="h-9 w-9" aria-hidden="true" />
                      </div>
                    )}
                    <span className="block truncate px-3 pt-3 text-sm font-medium text-blue-700">
                      {attachment.fileName}
                    </span>
                  </a>
                ) : (
                  <p className="truncate px-3 pt-3 text-sm font-medium text-slate-800">
                    {attachment.fileName}
                  </p>
                )}
                <div className="flex flex-wrap items-end justify-between gap-2 px-3 pb-3 pt-1">
                  <p className="text-xs text-slate-500">
                    Uploaded by {attachment.uploadedBy?.fullName || "Technician"}
                    <br />
                    {formatUploadedAt(attachment.uploadedAt)}
                  </p>
                  {canRemove && (
                    <button
                      type="button"
                      onClick={() => onRemove(attachment)}
                      disabled={isBusy || deletingAttachmentId === attachmentId}
                      className="text-xs font-semibold text-red-600 hover:text-red-800 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {deletingAttachmentId === attachmentId
                        ? "Removing..."
                        : "Remove"}
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
