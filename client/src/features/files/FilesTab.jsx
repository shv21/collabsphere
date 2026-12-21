import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Upload,
  Files,
  Trash2,
  Download,
  Sparkles,
  FileCode,
  FileText,
  Image as ImageIcon,
  Copy,
  Check,
  RefreshCw,
  AlertCircle,
  CloudUpload,
} from 'lucide-react';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { Modal } from '../../components/common/Modal';
import { Alert } from '../../components/common/Alert';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { Badge } from '../../components/common/Badge';
import { MarkdownRenderer } from '../../components/common/MarkdownRenderer';
import { useToast } from '../../context/ToastContext';
import {
  api,
  downloadFile,
  fetchFileBlob,
  resolveAssetUrl,
} from '../../services/api';
import { copyText } from '../../utils/clipboard';
import { formatFileSize, formatRelativeTime, formatDateTime } from '../../utils/format';

const ACCEPT_ATTR =
  '.js,.jsx,.ts,.tsx,.json,.css,.scss,.py,.md,.markdown,.txt,.sql,.yaml,.yml,.xml,.c,.cpp,.h,.java,.go,.rs,.php,.rb,.png,.jpg,.jpeg,.gif,.webp,.pdf';

const MAX_FILE_SIZE = 10 * 1024 * 1024; // mirrors server MAX_FILE_SIZE_MB default

export const FilesTab = ({ projectId, userRole, onProjectUpdated }) => {
  const { success, error: toastError } = useToast();
  const fileInputRef = useRef(null);

  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileContent, setFileContent] = useState('');
  const [contentLoading, setContentLoading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [downloadLoading, setDownloadLoading] = useState(false);
  const [imageUrl, setImageUrl] = useState('');
  const [imageLoading, setImageLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const copiedTimerRef = useRef(null);

  // AI Explain Code Modal
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiExplanation, setAiExplanation] = useState('');
  const [aiError, setAiError] = useState('');

  const canUpload = userRole === 'owner' || userRole === 'admin' || userRole === 'member';

  const handleSelectFile = useCallback(
    async (file) => {
      setSelectedFile(file);
      setFileContent('');
      setCopied(false);

      // If it's a code/text file, fetch its raw content for preview
      if (file?.isText) {
        try {
          setContentLoading(true);
          const res = await api.get(`/files/${file._id}`);
          setFileContent(res.content || '');
        } catch (err) {
          toastError(err.message || 'Failed to read file content');
        } finally {
          setContentLoading(false);
        }
      }
    },
    [toastError]
  );

  const fetchFiles = useCallback(async () => {
    try {
      setLoading(true);
      setLoadError('');
      const res = await api.get(`/projects/${projectId}/files`);
      const list = res.files || [];
      setFiles(list);
      if (list.length > 0) {
        handleSelectFile(list[0]);
      } else {
        setSelectedFile(null);
        setFileContent('');
      }
    } catch (err) {
      const message = err.message || 'Failed to load project files';
      setLoadError(message);
      toastError(message);
    } finally {
      setLoading(false);
    }
  }, [projectId, handleSelectFile, toastError]);

  useEffect(() => {
    fetchFiles();
  }, [fetchFiles]);

  useEffect(() => () => clearTimeout(copiedTimerRef.current), []);

  // Resolve the image preview. Prefer the static /uploads URL (resolved against
  // the API origin); fall back to an authenticated blob fetch if unavailable.
  useEffect(() => {
    let objectUrl = '';
    let cancelled = false;

    if (!selectedFile || !selectedFile.isImage) {
      setImageUrl('');
      setImageLoading(false);
      return undefined;
    }

    if (selectedFile.url) {
      setImageUrl(resolveAssetUrl(selectedFile.url));
      setImageLoading(false);
      return undefined;
    }

    setImageUrl('');
    setImageLoading(true);
    fetchFileBlob(selectedFile._id)
      .then((blob) => {
        if (cancelled) return;
        objectUrl = URL.createObjectURL(blob);
        setImageUrl(objectUrl);
      })
      .catch(() => {
        if (!cancelled) {
          setImageUrl('');
          toastError('Failed to load image preview');
        }
      })
      .finally(() => {
        if (!cancelled) setImageLoading(false);
      });

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [selectedFile, toastError]);

  const uploadFileObject = async (file) => {
    if (!file) return;

    if (file.size > MAX_FILE_SIZE) {
      toastError('File size exceeds the maximum allowed limit of 10 MB');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);

    try {
      setUploading(true);
      const res = await api.upload(`/projects/${projectId}/files`, formData);
      const uploaded = res.file;
      setFiles((prev) => [uploaded, ...prev]);
      handleSelectFile(uploaded);
      success(`Uploaded ${file.name} successfully`);
      if (onProjectUpdated) onProjectUpdated();
    } catch (err) {
      toastError(err.message || 'File upload failed');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleFileUpload = (e) => uploadFileObject(e.target.files?.[0]);

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (!canUpload) return;
    uploadFileObject(e.dataTransfer?.files?.[0]);
  };

  const handleDeleteFile = async () => {
    const fileId = pendingDeleteId;
    if (!fileId) return;

    try {
      setDeleteLoading(true);
      await api.delete(`/files/${fileId}`);
      const remaining = files.filter((f) => f._id !== fileId);
      setFiles(remaining);
      if (selectedFile?._id === fileId) {
        if (remaining.length > 0) {
          handleSelectFile(remaining[0]);
        } else {
          setSelectedFile(null);
          setFileContent('');
        }
      }
      success('File deleted');
      if (onProjectUpdated) onProjectUpdated();
      setPendingDeleteId(null);
    } catch (err) {
      toastError(err.message || 'Failed to delete file');
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleDownload = async (file) => {
    if (!file) return;
    try {
      setDownloadLoading(true);
      await downloadFile(file._id, file.originalName);
    } catch (err) {
      toastError(err.message || 'Failed to download file');
    } finally {
      setDownloadLoading(false);
    }
  };

  const handleCopyContent = async () => {
    const didCopy = await copyText(fileContent);
    if (didCopy) {
      setCopied(true);
      clearTimeout(copiedTimerRef.current);
      copiedTimerRef.current = setTimeout(() => setCopied(false), 2000);
      success('Code copied to clipboard');
    } else {
      toastError('Could not copy to clipboard.');
    }
  };

  // AI Explain Code
  const handleExplainCode = async () => {
    if (!selectedFile || !fileContent) return;

    setIsAiModalOpen(true);
    setAiLoading(true);
    setAiExplanation('');
    setAiError('');

    try {
      const res = await api.post('/gemini/explain', {
        code: fileContent,
        filename: selectedFile.originalName,
        language: selectedFile.extension?.replace('.', '') || 'text',
      });
      setAiExplanation(res.explanation || res.result || '');
    } catch (err) {
      setAiError(err.message || 'Failed to generate explanation. Check Gemini API key.');
    } finally {
      setAiLoading(false);
    }
  };

  const renderFileIcon = (file) => {
    if (file.isImage) return <ImageIcon className="h-4 w-4 shrink-0 text-emerald-300" />;
    if (file.isText) return <FileCode className="h-4 w-4 shrink-0 text-indigo-300" />;
    return <FileText className="h-4 w-4 shrink-0 text-slate-400" />;
  };

  return (
    <div className="flex flex-col gap-5 animate-fade-in lg:flex-row lg:items-start">
      {/* Left Column: Files Explorer */}
      <aside
        onDragOver={(e) => {
          e.preventDefault();
          if (canUpload) setIsDragging(true);
        }}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setIsDragging(false);
        }}
        onDrop={handleDrop}
        className={`surface-panel flex w-full shrink-0 flex-col transition-colors lg:sticky lg:top-20 lg:w-[19rem] ${
          isDragging
            ? 'border-indigo-400/60 bg-indigo-500/[0.08] ring-2 ring-indigo-400/30'
            : ''
        }`}
      >
        <div className="flex items-center justify-between gap-2 border-b border-line/80 bg-white/[0.015] px-4 py-3.5">
          <div className="flex items-center gap-2 text-[13px] font-semibold text-slate-200">
            <Files className="h-4 w-4 text-indigo-300" />
            <span>Files</span>
            <Badge variant="default" size="xs" className="font-mono tabular-nums">
              {files.length}
            </Badge>
          </div>

          {canUpload && (
            <div>
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                onChange={handleFileUpload}
                aria-label="Upload project file"
                accept={ACCEPT_ATTR}
              />
              <Button
                size="sm"
                variant="primary"
                icon={Upload}
                isLoading={uploading}
                onClick={() => fileInputRef.current?.click()}
              >
                Upload
              </Button>
            </div>
          )}
        </div>

        <div className="space-y-3 p-3.5">
          <div className="max-h-[380px] space-y-1 overflow-y-auto pr-0.5 lg:max-h-[calc(100vh-22rem)]">
            {loading ? (
              <LoadingSpinner size="sm" text="Loading files..." />
            ) : loadError ? (
              <div className="px-2 py-6 text-center">
                <AlertCircle className="mx-auto mb-2 h-5 w-5 text-rose-400" />
                <p className="text-xs text-slate-400">{loadError}</p>
                <Button
                  size="sm"
                  variant="outline"
                  icon={RefreshCw}
                  className="mt-3"
                  onClick={fetchFiles}
                >
                  Retry
                </Button>
              </div>
            ) : files.length === 0 ? (
              <div className="px-2 py-8 text-center">
                <p className="text-xs font-medium text-slate-300">No files uploaded</p>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                  {canUpload
                    ? 'Upload source files, Markdown, or images to preview and analyze them.'
                    : 'This project does not contain any uploaded files.'}
                </p>
              </div>
            ) : (
              files.map((file) => {
                const isSelected = selectedFile?._id === file._id;

                return (
                  <div
                    key={file._id}
                    role="button"
                    tabIndex={0}
                    aria-pressed={isSelected}
                    onClick={() => handleSelectFile(file)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        handleSelectFile(file);
                      }
                    }}
                    className={`group flex cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2.5 transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400/60 ${
                      isSelected
                        ? 'border-indigo-400/35 bg-indigo-500/[0.12] text-indigo-100 shadow-subtle'
                        : 'border-transparent bg-transparent text-slate-300 hover:border-line hover:bg-white/[0.035]'
                    }`}
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-2.5">
                      {renderFileIcon(file)}
                      <div className="min-w-0">
                        <p
                          className={`truncate text-[13px] font-medium ${
                            isSelected ? 'text-indigo-100' : 'text-slate-200'
                          }`}
                          title={file.originalName}
                        >
                          {file.originalName}
                        </p>
                        <p className="font-mono text-[10px] text-slate-500">
                          {formatFileSize(file.size)}
                          {file.extension ? ` · ${file.extension}` : ''}
                        </p>
                      </div>
                    </div>

                    {canUpload && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setPendingDeleteId(file._id);
                        }}
                        title="Delete file"
                        aria-label={`Delete ${file.originalName}`}
                        className="rounded-lg p-1.5 text-slate-600 opacity-70 transition-colors hover:bg-rose-500/10 hover:text-rose-300 focus:opacity-100 group-hover:opacity-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {canUpload && (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className={`flex w-full flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed px-3 py-4 text-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400/60 ${
                isDragging
                  ? 'border-indigo-400/70 bg-indigo-500/10 text-indigo-100'
                  : 'border-line-strong/70 bg-ink-900/40 text-slate-500 hover:border-indigo-400/40 hover:bg-ink-900/70 hover:text-slate-300'
              }`}
            >
              <CloudUpload className="h-4 w-4" aria-hidden="true" />
              <span className="text-[11px] font-medium">
                {isDragging ? 'Drop file to upload' : 'Drag & drop or click to upload'}
              </span>
              <span className="font-mono text-[10px] text-slate-600">Max 10 MB</span>
            </button>
          )}
        </div>
      </aside>

      {/* Right Column: File Preview */}
      <section className="surface-panel flex min-h-[560px] min-w-0 flex-1 flex-col overflow-hidden">
        {selectedFile ? (
          <>
            {/* Header / Meta Bar */}
            <div className="flex flex-col gap-3 border-b border-line/80 bg-white/[0.015] p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
              <div className="min-w-0">
                <h2 className="flex items-center gap-2 truncate font-display text-base font-bold text-slate-50">
                  <span className="truncate">{selectedFile.originalName}</span>
                  <span className="shrink-0 rounded-md border border-line-strong bg-ink-800 px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wide text-slate-300">
                    {selectedFile.extension?.replace('.', '') || 'file'}
                  </span>
                </h2>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-slate-500">
                  <span>{formatFileSize(selectedFile.size)}</span>
                  <span title={formatDateTime(selectedFile.createdAt)}>
                    {formatRelativeTime(selectedFile.createdAt)}
                  </span>
                  {selectedFile.uploader?.name && <span>By {selectedFile.uploader.name}</span>}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex shrink-0 flex-wrap items-center gap-2">
                {selectedFile.isText && (
                  <Button
                    size="sm"
                    variant="secondary"
                    icon={Sparkles}
                    onClick={handleExplainCode}
                    disabled={!fileContent}
                    className="text-indigo-200"
                  >
                    Explain Code
                  </Button>
                )}

                <Button
                  size="sm"
                  variant="secondary"
                  icon={Download}
                  isLoading={downloadLoading}
                  onClick={() => handleDownload(selectedFile)}
                >
                  Download
                </Button>
              </div>
            </div>

            {/* Preview Window */}
            <div className="flex flex-1 flex-col overflow-hidden p-4 sm:p-5">
              {contentLoading ? (
                <LoadingSpinner text="Reading file contents..." />
              ) : selectedFile.isImage ? (
                <div className="flex flex-1 items-center justify-center rounded-xl border border-line/70 bg-ink-950/70 p-6 sm:p-8">
                  {imageLoading ? (
                    <LoadingSpinner text="Loading image..." />
                  ) : imageUrl ? (
                    <img
                      src={imageUrl}
                      alt={selectedFile.originalName}
                      className="max-h-[500px] max-w-full rounded-lg object-contain shadow-card"
                    />
                  ) : (
                    <div className="text-center text-xs text-slate-500">
                      <ImageIcon className="mx-auto mb-2 h-8 w-8 text-slate-700" />
                      Image preview unavailable. Use Download to inspect the file.
                    </div>
                  )}
                </div>
              ) : selectedFile.isText ? (
                <div className="flex min-h-[420px] flex-1 flex-col overflow-hidden rounded-xl border border-line bg-ink-950/80">
                  <div className="flex items-center justify-between border-b border-line/80 bg-ink-900/70 px-3.5 py-2 font-mono text-[11px] text-slate-500">
                    <span className="flex items-center gap-2">
                      <span className="flex items-center gap-1" aria-hidden="true">
                        <span className="h-2 w-2 rounded-full bg-rose-400/60" />
                        <span className="h-2 w-2 rounded-full bg-amber-400/60" />
                        <span className="h-2 w-2 rounded-full bg-emerald-400/60" />
                      </span>
                      <span className="lowercase tracking-wide text-slate-400">
                        {selectedFile.extension?.replace('.', '') || 'text'}
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyContent}
                      aria-label="Copy file contents to clipboard"
                      className="inline-flex items-center gap-1.5 rounded-md px-1.5 py-0.5 text-slate-400 transition-colors hover:bg-white/5 hover:text-slate-100"
                    >
                      {copied ? (
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      <span>{copied ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                  <pre className="max-h-[520px] flex-1 overflow-auto p-4 font-mono text-xs leading-relaxed text-slate-200">
                    <code>{fileContent || '// (empty file)'}</code>
                  </pre>
                </div>
              ) : (
                <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-line-strong/70 bg-ink-950/50 px-6 py-12 text-center">
                  <span className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-line-strong bg-ink-800 text-slate-400">
                    <FileText className="h-6 w-6" />
                  </span>
                  <p className="text-sm font-semibold text-slate-200">
                    Preview not available for this file type
                  </p>
                  <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-slate-500">
                    Download the file to inspect it on your local system.
                  </p>
                  <Button
                    size="sm"
                    variant="primary"
                    icon={Download}
                    isLoading={downloadLoading}
                    className="mt-5"
                    onClick={() => handleDownload(selectedFile)}
                  >
                    Download {selectedFile.originalName}
                  </Button>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="flex flex-1 items-center justify-center p-6 sm:p-8">
            <EmptyState
              icon={Files}
              title={files.length === 0 ? 'No files yet' : 'No file selected'}
              description={
                canUpload
                  ? 'Select a file from the explorer to preview its contents, or upload source code, Markdown, or images.'
                  : 'Select a file from the explorer to preview its contents.'
              }
              actionLabel={canUpload ? 'Upload File' : undefined}
              actionIcon={Upload}
              onAction={canUpload ? () => fileInputRef.current?.click() : undefined}
              className="w-full border-0 bg-transparent"
            />
          </div>
        )}
      </section>

      {/* AI Code Explanation Modal */}
      <Modal
        isOpen={isAiModalOpen}
        onClose={() => setIsAiModalOpen(false)}
        title={`Gemini Code Analysis: ${selectedFile?.originalName || ''}`}
        description="A clear, technically accurate explanation generated by Gemini AI."
        maxWidth="max-w-2xl"
      >
        <div className="space-y-4">
          {aiLoading ? (
            <LoadingSpinner text="Analyzing code with Gemini AI..." />
          ) : aiError ? (
            <Alert variant="danger" title="Analysis failed">
              <p>{aiError}</p>
            </Alert>
          ) : (
            <>
              <div className="max-h-[400px] overflow-y-auto rounded-xl border border-line bg-ink-950/70 p-4">
                <MarkdownRenderer content={aiExplanation} />
              </div>

              <div className="flex justify-end border-t border-line/80 pt-4">
                <Button variant="outline" size="sm" onClick={() => setIsAiModalOpen(false)}>
                  Done
                </Button>
              </div>
            </>
          )}
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={!!pendingDeleteId}
        onClose={() => {
          if (!deleteLoading) setPendingDeleteId(null);
        }}
        onConfirm={handleDeleteFile}
        title="Delete file"
        description="This file will be permanently removed from storage and the project."
        confirmLabel="Delete file"
        loading={deleteLoading}
      />
    </div>
  );
};

export default FilesTab;
