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
    <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-800">
      <div className="mx-auto max-w-5xl">
        <header className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">My Lab Tests</h1>
          <p className="mt-2 text-sm text-slate-600">
            Laboratory investigations requested for you by your doctor.
          </p>
        </header>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">Investigation History</h2>
            {!loading && !error && (
              <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-700">
                {requests.length} {requests.length === 1 ? "request" : "requests"}
              </span>
            )}
          </div>

          {loading ? (
            <p role="status" className="py-8 text-center text-sm text-slate-500">
              Loading your laboratory tests...
            </p>
          ) : error ? (
            <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </p>
          ) : requests.length === 0 ? (
            <p className="rounded-lg bg-slate-50 p-6 text-center text-sm text-slate-500">
              No laboratory tests have been requested for you yet.
            </p>
          ) : (
            <div className="space-y-4">
              {requests.map((request) => (
                <article
                  key={request._id}
                  className="rounded-xl border border-slate-200 p-4 sm:p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-blue-800">
                        Test ID: {request.testId || "Not assigned"}
                      </p>
                      <p className="mt-1 text-sm text-slate-700">
                        Investigation date: {formatDate(
                          request.investigationDate || request.scheduledAt
                        )}
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        Requested by {request.doctorName || "Your doctor"}
                      </p>
                    </div>
                    <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
                      {request.status || "REQUESTED"}
                    </span>
                  </div>

                  <ul className="mt-4 divide-y divide-slate-100 rounded-lg border border-slate-100">
                    {(request.investigations || []).map((investigation) => (
                      <li
                        key={investigation.id}
                        className="flex flex-wrap items-center justify-between gap-2 px-3 py-3 text-sm"
                      >
                        <span className="font-medium text-slate-800">
                          {investigation.name}
                        </span>
                        <span className="text-slate-500">
                          {investigation.category}
                          {investigation.unit ? ` · ${investigation.unit}` : ""}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-4">
                    <h3 className="text-sm font-semibold text-slate-800">
                      Documents and images
                    </h3>
                    {(request.attachments || []).length > 0 && (
                      <ul className="mt-2 space-y-1">
                        {request.attachments.map((attachment) => (
                          <li
                            key={attachment._id || attachment.publicId}
                            className="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600"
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
                      <ul className="mt-3 space-y-1 rounded-lg bg-slate-50 p-3">
                        {pendingFiles[request._id].map((file, index) => (
                          <li
                            key={`${file.name}-${file.lastModified}-${index}`}
                            className="flex items-center justify-between gap-2 text-sm text-slate-600"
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
                    <label className="mt-3 block text-sm font-medium text-slate-700">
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
                        className="mt-2 block w-full rounded-lg border border-slate-300 p-2 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-blue-50 file:px-3 file:py-2 file:font-semibold file:text-blue-700"
                      />
                    </label>
                    <p className="mt-1 text-xs text-slate-500">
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
                      className="mt-3 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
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

                  {request.notes && (
                    <p className="mt-4 whitespace-pre-wrap text-sm text-slate-600">
                      <span className="font-medium text-slate-800">Doctor&apos;s notes: </span>
                      {request.notes}
                    </p>
                  )}
                  {request.requestedAt && (
                    <p className="mt-3 text-xs text-slate-500">
                      Requested on {new Date(request.requestedAt).toLocaleString()}
                    </p>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
