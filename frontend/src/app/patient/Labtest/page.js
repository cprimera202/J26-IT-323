"use client";

import { useEffect, useState } from "react";
import {
  deleteLaboratoryInvestigationAttachment,
  getMyLaboratoryInvestigationRequests,
  uploadLaboratoryInvestigationAttachments
} from "@/services/patientApi";

const formatDate = (value) => {
  if (!value) return "Not recorded";
  const dateOnly = String(value).slice(0, 10);
  return new Date(`${dateOnly}T00:00:00`).toLocaleDateString();
};

export default function PatientLabTestsPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pendingFiles, setPendingFiles] = useState({});
  const [uploadingRequestId, setUploadingRequestId] = useState(null);
  const [deletingAttachmentId, setDeletingAttachmentId] = useState(null);
  const [attachmentErrors, setAttachmentErrors] = useState({});

  const handleFileSelection = (request, event) => {
    const input = event.currentTarget;
    const files = Array.from(input.files || []);
    if (files.length === 0) return;

    const selectedFiles = [...(pendingFiles[request._id] || []), ...files];
    if (selectedFiles.length > 5) {
      setAttachmentErrors((current) => ({
        ...current,
        [request._id]: "Select no more than 5 files per submission."
      }));
      input.value = "";
      return;
    }

    setPendingFiles((current) => ({
      ...current,
      [request._id]: selectedFiles
    }));
    setAttachmentErrors((current) => ({ ...current, [request._id]: "" }));
    input.value = "";
  };

  const submitAttachments = async (request) => {
    const files = pendingFiles[request._id] || [];
    if (files.length === 0) return;

    const formData = new FormData();
    files.forEach((file) => formData.append("files", file));
    setUploadingRequestId(request._id);
    setAttachmentErrors((current) => ({ ...current, [request._id]: "" }));

    try {
      const response = await uploadLaboratoryInvestigationAttachments(
        request._id,
        formData
      );
      setRequests((currentRequests) =>
        currentRequests.map((currentRequest) =>
          currentRequest._id === request._id
            ? {
                ...currentRequest,
                attachments: [
                  ...(currentRequest.attachments || []),
                  ...(response.attachments || [])
                ]
              }
            : currentRequest
        )
      );
      setPendingFiles((current) => ({ ...current, [request._id]: [] }));
    } catch (uploadError) {
      setAttachmentErrors((current) => ({
        ...current,
        [request._id]:
          uploadError.response?.data?.message ||
          "Unable to upload the selected files."
      }));
    } finally {
      setUploadingRequestId(null);
    }
  };

  const deleteAttachment = async (request, attachment) => {
    if (!window.confirm(`Delete "${attachment.fileName}"?`)) return;

    setDeletingAttachmentId(attachment._id);
    setAttachmentErrors((current) => ({ ...current, [request._id]: "" }));
    try {
      await deleteLaboratoryInvestigationAttachment(
        request._id,
        attachment._id
      );
      setRequests((currentRequests) =>
        currentRequests.map((currentRequest) =>
          currentRequest._id === request._id
            ? {
                ...currentRequest,
                attachments: currentRequest.attachments.filter(
                  (currentAttachment) =>
                    currentAttachment._id !== attachment._id
                )
              }
            : currentRequest
        )
      );
    } catch (deleteError) {
      setAttachmentErrors((current) => ({
        ...current,
        [request._id]:
          deleteError.response?.data?.message ||
          "Unable to delete the submitted file."
      }));
    } finally {
      setDeletingAttachmentId(null);
    }
  };

  useEffect(() => {
    let active = true;

    const loadRequests = async () => {
      try {
        const response = await getMyLaboratoryInvestigationRequests();
        if (active) setRequests(response.requests || []);
      } catch (requestError) {
        if (active) {
          setError(
            requestError.response?.data?.message ||
              "Unable to load your laboratory tests."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadRequests();
    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="min-h-screen bg-[#F6F9FC] px-4 py-8 text-[#10243E]">
      <div className="mx-auto max-w-5xl">
        <header className="mb-6">
          <h1 className="text-2xl font-bold text-[#0B2E59]">My Lab Tests</h1>
          <p className="mt-2 text-sm text-[#4A607A]">
            Laboratory investigations requested for you by your doctor.
          </p>
        </header>

        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-[#0B2E59]">
            Investigation History
          </h2>
          {!loading && !error && (
            <span className="rounded-full bg-[#EBF3FC] px-3 py-1 text-sm font-semibold text-[#0F52BA]">
              {requests.length} {requests.length === 1 ? "request" : "requests"}
            </span>
          )}
        </div>

        {loading ? (
          <p
            role="status"
            className="rounded-2xl border border-[#D5E2F0] bg-white py-10 text-center text-sm text-[#4A607A]"
          >
            Loading your laboratory tests...
          </p>
        ) : error ? (
          <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </p>
        ) : requests.length === 0 ? (
          <p className="rounded-2xl border border-[#D5E2F0] bg-white p-8 text-center text-sm text-[#4A607A]">
            No laboratory tests have been requested for you yet.
          </p>
        ) : (
          <div className="space-y-6">
            {requests.map((request) => (
              <article
                key={request._id}
                className="overflow-hidden rounded-2xl border border-[#D5E2F0] bg-white shadow-sm"
              >
                {/* Card header */}
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#D5E2F0] border-l-4 border-l-[#0F52BA] bg-[#EBF3FC] px-5 py-4">
                  <div>
                    <p className="font-bold text-[#0B2E59]">
                      Test ID: {request.testId || "Not assigned"}
                    </p>
                    <p className="mt-1 text-sm text-[#10243E]">
                      Investigation date: {formatDate(
                        request.investigationDate || request.scheduledAt
                      )}
                    </p>
                    <p className="mt-1 text-sm text-[#4A607A]">
                      Requested by {request.doctorName || "Your doctor"}
                    </p>
                  </div>
                  <span className="rounded-full bg-[#0F52BA] px-3 py-1 text-xs font-semibold text-white">
                    {request.status || "REQUESTED"}
                  </span>
                </div>

                {/* Requested tests */}
                <div className="border-b border-[#D5E2F0] px-5 py-4">
                  <h3 className="mb-3 text-xs font-bold uppercase tracking-wide text-[#4A607A]">
                    Requested tests
                  </h3>
                  <ul className="divide-y divide-[#D5E2F0] rounded-lg border border-[#D5E2F0]">
                    {(request.investigations || []).map((investigation) => (
                      <li
                        key={investigation.id}
                        className="flex flex-wrap items-center justify-between gap-2 px-3 py-3 text-sm"
                      >
                        <span className="font-medium text-[#10243E]">
                          {investigation.name}
                        </span>
                        <span className="text-[#4A607A]">
                          {investigation.category}
                          {investigation.unit ? ` · ${investigation.unit}` : ""}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Documents and images */}
                <div className="border-b border-[#D5E2F0] bg-[#F6F9FC] px-5 py-4">
                  <h3 className="text-xs font-bold uppercase tracking-wide text-[#4A607A]">
                    Documents and images
                  </h3>
                  {(request.attachments || []).length > 0 && (
                    <ul className="mt-3 divide-y divide-[#D5E2F0] rounded-lg border border-[#D5E2F0] bg-white">
                      {request.attachments.map((attachment) => (
                        <li
                          key={attachment._id || attachment.publicId}
                          className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 text-sm text-[#10243E]"
                        >
                          <span>{attachment.fileName}</span>
                          <button
                            type="button"
                            onClick={() => deleteAttachment(request, attachment)}
                            disabled={
                              uploadingRequestId !== null ||
                              deletingAttachmentId !== null
                            }
                            className="font-medium text-red-600 hover:text-red-800 disabled:opacity-50"
                          >
                            {deletingAttachmentId === attachment._id
                              ? "Deleting..."
                              : "Delete"}
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                  {(pendingFiles[request._id] || []).length > 0 && (
                    <ul className="mt-3 space-y-1 rounded-lg border border-[#D5E2F0] bg-[#EBF3FC] p-3">
                      {pendingFiles[request._id].map((file, index) => (
                        <li
                          key={`${file.name}-${file.lastModified}-${index}`}
                          className="flex items-center justify-between gap-2 text-sm text-[#10243E]"
                        >
                          <span className="truncate">{file.name}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setPendingFiles((current) => ({
                                ...current,
                                [request._id]: current[request._id].filter(
                                  (_, fileIndex) => fileIndex !== index
                                )
                              }))
                            }
                            className="font-medium text-red-600 hover:text-red-800"
                          >
                            Remove
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                  <label className="mt-3 block text-sm font-medium text-[#10243E]">
                    {uploadingRequestId === request._id
                      ? "Uploading files..."
                      : "Select PDF or image"}
                    <input
                      type="file"
                      multiple
                      accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp"
                      disabled={
                        uploadingRequestId !== null ||
                        deletingAttachmentId !== null
                      }
                      onChange={(event) => handleFileSelection(request, event)}
                      className="mt-2 block w-full rounded-lg border border-[#D5E2F0] bg-white p-2 text-sm text-[#4A607A] file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-[#EBF3FC] file:px-3 file:py-2 file:font-semibold file:text-[#0F52BA] hover:file:bg-[#D5E2F0]"
                    />
                  </label>
                  <p className="mt-1 text-xs text-[#4A607A]">
                    PDF, JPG, PNG, or WEBP; up to 5 files, 10 MB each.
                  </p>
                  <button
                    type="button"
                    onClick={() => submitAttachments(request)}
                    disabled={
                      !(pendingFiles[request._id] || []).length ||
                      uploadingRequestId !== null ||
                      deletingAttachmentId !== null
                    }
                    className="mt-3 rounded-lg bg-[#0F52BA] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#2B7DE9] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {uploadingRequestId === request._id
                      ? "Submitting..."
                      : "Submit selected files"}
                  </button>
                  {attachmentErrors[request._id] && (
                    <p role="alert" className="mt-2 text-sm text-red-700">
                      {attachmentErrors[request._id]}
                    </p>
                  )}
                </div>

                {/* Notes + footer */}
                {(request.notes || request.requestedAt) && (
                  <div className="px-5 py-4">
                    {request.notes && (
                      <>
                        <h3 className="mb-1 text-xs font-bold uppercase tracking-wide text-[#4A607A]">
                          Doctor&apos;s notes
                        </h3>
                        <p className="whitespace-pre-wrap text-sm text-[#10243E]">
                          {request.notes}
                        </p>
                      </>
                    )}
                    {request.requestedAt && (
                      <p className={`text-xs text-[#4A607A] ${request.notes ? "mt-3" : ""}`}>
                        Requested on {new Date(request.requestedAt).toLocaleString()}
                      </p>
                    )}
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}