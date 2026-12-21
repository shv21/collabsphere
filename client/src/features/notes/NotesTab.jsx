import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  Plus,
  Search,
  FileText,
  Trash2,
  Edit3,
  Save,
  Sparkles,
  Clock,
  Check,
  X,
  Eye,
  PenLine,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Badge } from '../../components/common/Badge';
import { EmptyState } from '../../components/common/EmptyState';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { MarkdownRenderer } from '../../components/common/MarkdownRenderer';
import { Modal } from '../../components/common/Modal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { Alert } from '../../components/common/Alert';
import { useToast } from '../../context/ToastContext';
import { api } from '../../services/api';
import { formatRelativeTime, formatDateTime } from '../../utils/format';

const AI_ACTIONS = [
  { id: 'explain', label: 'Explain', title: 'Explain this note with Gemini' },
  { id: 'improve', label: 'Improve', title: 'Suggest improvements to this note' },
  { id: 'summarize', label: 'Summarize', title: 'Summarize this note with Gemini' },
];

const AI_MODAL_TITLES = {
  explain: 'Gemini: Explain Note',
  improve: 'Gemini: Improvement Suggestions',
  summarize: 'Gemini: Note Summary',
};

export const NotesTab = ({ projectId, userRole, project, onProjectUpdated }) => {
  const { success, error: toastError } = useToast();

  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [selectedNote, setSelectedNote] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Editing state
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [isEditorMode, setIsEditorMode] = useState(false); // false: view, true: edit
  const [editorTab, setEditorTab] = useState('write'); // 'write' | 'preview'
  const [saving, setSaving] = useState(false);
  const [creating, setCreating] = useState(false);
  const [lastSavedTime, setLastSavedTime] = useState(null);
  const [isDirty, setIsDirty] = useState(false);
  const [pendingNote, setPendingNote] = useState(null);
  const [pendingDeleteId, setPendingDeleteId] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // AI Modal states
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [aiActionType, setAiActionType] = useState('explain');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState('');
  const [aiError, setAiError] = useState('');

  const contentTextareaRef = useRef(null);

  const canEdit = userRole === 'owner' || userRole === 'admin' || userRole === 'member';

  const selectNote = useCallback((note) => {
    setSelectedNote(note);
    setEditTitle(note.title || '');
    setEditContent(note.content || '');
    setIsEditorMode(false);
    setEditorTab('preview');
    setIsDirty(false);
    setPendingNote(null);
    setLastSavedTime(null);
  }, []);

  // Fetch project notes
  const fetchNotes = useCallback(async () => {
    try {
      setLoading(true);
      setLoadError('');
      const res = await api.get(`/projects/${projectId}/notes`);
      const list = res.notes || [];
      setNotes(list);
      if (list.length > 0) {
        selectNote(list[0]);
      } else {
        setSelectedNote(null);
      }
    } catch (err) {
      const message = err.message || 'Failed to load notes';
      setLoadError(message);
      toastError(message);
    } finally {
      setLoading(false);
    }
  }, [projectId, selectNote, toastError]);

  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  // Never silently throw away an unsaved draft when switching notes.
  const handleSelectNote = (note) => {
    if (selectedNote && isDirty && selectedNote._id !== note._id) {
      setPendingNote(note);
      return;
    }
    if (selectedNote?._id === note._id && !isEditorMode) return;
    selectNote(note);
  };

  useEffect(() => {
    if (!isDirty) return undefined;
    const warnBeforeUnload = (event) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', warnBeforeUnload);
    return () => window.removeEventListener('beforeunload', warnBeforeUnload);
  }, [isDirty]);

  const handleCreateNewNote = async () => {
    if (creating) return;
    try {
      setCreating(true);
      const res = await api.post(`/projects/${projectId}/notes`, {
        title: 'Untitled Note',
        content:
          '# Technical Notes\n\nDocument architectural decisions, API contracts, or ideas here...',
      });
      const newNote = res.note;
      setNotes((prev) => [newNote, ...prev]);
      setSearchQuery('');
      selectNote(newNote);
      setIsEditorMode(true);
      setEditorTab('write');
      setIsDirty(false);
      success('New note created');
      if (onProjectUpdated) onProjectUpdated();
      requestAnimationFrame(() => contentTextareaRef.current?.focus());
    } catch (err) {
      toastError(err.message || 'Failed to create note');
    } finally {
      setCreating(false);
    }
  };

  const handleSaveNote = async () => {
    if (!selectedNote) return;
    if (!editTitle.trim()) {
      toastError('Note title cannot be empty');
      return;
    }

    try {
      setSaving(true);
      const res = await api.patch(`/notes/${selectedNote._id}`, {
        title: editTitle.trim(),
        content: editContent,
      });

      const updated = res.note;
      setSelectedNote(updated);
      setEditTitle(updated.title || '');
      setEditContent(updated.content || '');
      setNotes((prev) => prev.map((n) => (n._id === updated._id ? updated : n)));
      setLastSavedTime(new Date());
      setIsDirty(false);
      setIsEditorMode(false);
      setEditorTab('preview');
      success('Note saved');
      if (onProjectUpdated) onProjectUpdated();
    } catch (err) {
      toastError(err.message || 'Failed to save note');
    } finally {
      setSaving(false);
    }
  };

  const handleCancelEdit = () => {
    if (!selectedNote) return;
    setEditTitle(selectedNote.title || '');
    setEditContent(selectedNote.content || '');
    setIsDirty(false);
    setIsEditorMode(false);
    setEditorTab('preview');
  };

  const handleDeleteNote = async () => {
    const noteId = pendingDeleteId;
    if (!noteId) return;

    try {
      setDeleteLoading(true);
      await api.delete(`/notes/${noteId}`);
      setNotes((prev) => prev.filter((n) => n._id !== noteId));
      if (selectedNote?._id === noteId) {
        const remaining = notes.filter((n) => n._id !== noteId);
        if (remaining.length > 0) {
          selectNote(remaining[0]);
        } else {
          setSelectedNote(null);
          setEditTitle('');
          setEditContent('');
          setIsEditorMode(false);
          setIsDirty(false);
        }
      }
      success('Note deleted');
      if (onProjectUpdated) onProjectUpdated();
      setPendingDeleteId(null);
    } catch (err) {
      toastError(err.message || 'Failed to delete note');
    } finally {
      setDeleteLoading(false);
    }
  };

  // AI Actions Trigger
  const triggerAiAction = async (type) => {
    if (!selectedNote || !editContent.trim()) {
      toastError('This note is empty. Add some content first.');
      return;
    }

    setAiActionType(type);
    setIsAiModalOpen(true);
    setAiLoading(true);
    setAiResult('');
    setAiError('');

    try {
      let endpoint = '/gemini/explain';
      let body = { code: editContent, context: `Markdown Note: ${editTitle}` };

      if (type === 'improve') {
        endpoint = '/gemini/improve';
        body = { content: editContent, title: editTitle };
      } else if (type === 'summarize') {
        endpoint = '/gemini/docs';
        body = { code: editContent, language: 'markdown' };
      }

      const res = await api.post(endpoint, body);
      setAiResult(
        res.result || res.explanation || res.documentation || res.improvedContent || ''
      );
    } catch (err) {
      setAiError(err.message || 'AI service unavailable or Gemini API key missing.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleApplyAiChanges = () => {
    if (!aiResult) return;
    setEditContent(aiResult);
    setIsDirty(true);
    setIsEditorMode(true);
    setEditorTab('write');
    setIsAiModalOpen(false);
    success('AI draft applied to note. Please review and save.');
  };

  const filteredNotes = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return notes;
    return notes.filter(
      (n) =>
        (n.title || '').toLowerCase().includes(query) ||
        (n.content || '').toLowerCase().includes(query)
    );
  }, [notes, searchQuery]);

  const activeContent = isEditorMode ? editContent : selectedNote?.content || '';
  const activeTitle = isEditorMode ? editTitle : selectedNote?.title || '';
  const wordCount = useMemo(() => {
    const text = activeContent.trim();
    return text ? text.split(/\s+/).length : 0;
  }, [activeContent]);

  return (
    <div className="flex flex-col gap-5 animate-fade-in lg:flex-row lg:items-start">
      {/* Left Column: Notes Explorer */}
      <aside className="surface-panel flex w-full shrink-0 flex-col lg:sticky lg:top-20 lg:w-[19rem]">
        <div className="flex items-center justify-between gap-2 border-b border-line/80 bg-white/[0.015] px-4 py-3.5">
          <div className="flex items-center gap-2 text-[13px] font-semibold text-slate-200">
            <FileText className="h-4 w-4 text-indigo-300" />
            <span>Notes</span>
            <Badge variant="default" size="xs" className="font-mono tabular-nums">
              {notes.length}
            </Badge>
          </div>

          {canEdit && (
            <Button
              size="sm"
              variant="primary"
              icon={Plus}
              isLoading={creating}
              onClick={handleCreateNewNote}
            >
              New
            </Button>
          )}
        </div>

        <div className="space-y-3 p-3.5">
          <div className="relative">
            <Input
              aria-label="Filter notes"
              placeholder="Search notes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              icon={Search}
              className="h-9 pr-8 text-[13px]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear note search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-500 transition-colors hover:bg-white/5 hover:text-slate-200"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>

          <div className="max-h-[380px] space-y-1 overflow-y-auto pr-0.5 lg:max-h-[calc(100vh-20rem)]">
            {loading ? (
              <LoadingSpinner size="sm" text="Loading notes..." />
            ) : loadError ? (
              <div className="px-2 py-6 text-center">
                <AlertCircle className="mx-auto mb-2 h-5 w-5 text-rose-400" />
                <p className="text-xs text-slate-400">{loadError}</p>
                <Button
                  size="sm"
                  variant="outline"
                  icon={RefreshCw}
                  className="mt-3"
                  onClick={fetchNotes}
                >
                  Retry
                </Button>
              </div>
            ) : notes.length === 0 ? (
              <div className="px-2 py-8 text-center">
                <p className="text-xs font-medium text-slate-300">No notes yet</p>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                  {canEdit
                    ? 'Create your first note to document architecture and decisions.'
                    : 'No documentation has been added to this project.'}
                </p>
              </div>
            ) : filteredNotes.length === 0 ? (
              <div className="px-2 py-6 text-center text-xs text-slate-500">
                No notes match &ldquo;{searchQuery.trim()}&rdquo;
              </div>
            ) : (
              filteredNotes.map((note) => {
                const isSelected = selectedNote?._id === note._id;
                return (
                  <div
                    key={note._id}
                    role="button"
                    tabIndex={0}
                    aria-pressed={isSelected}
                    onClick={() => handleSelectNote(note)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        handleSelectNote(note);
                      }
                    }}
                    className={`group flex cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2.5 transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400/60 ${
                      isSelected
                        ? 'border-indigo-400/35 bg-indigo-500/[0.12] text-indigo-100 shadow-subtle'
                        : 'border-transparent bg-transparent text-slate-300 hover:border-line hover:bg-white/[0.035]'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <p
                        className={`truncate text-[13px] font-medium ${
                          isSelected ? 'text-indigo-100' : 'text-slate-200'
                        }`}
                      >
                        {note.title || 'Untitled Note'}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1.5 text-[10px] font-mono text-slate-500">
                        <Clock className="h-2.5 w-2.5" aria-hidden="true" />
                        <span title={formatDateTime(note.updatedAt || note.createdAt)}>
                          {formatRelativeTime(note.updatedAt || note.createdAt)}
                        </span>
                      </p>
                    </div>

                    {canEdit && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setPendingDeleteId(note._id);
                        }}
                        title="Delete note"
                        aria-label={`Delete note ${note.title || 'Untitled'}`}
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
        </div>
      </aside>

      {/* Right Column: Note Viewer / Editor */}
      <section className="surface-panel flex min-h-[560px] min-w-0 flex-1 flex-col overflow-hidden">
        {selectedNote ? (
          <>
            {/* Header / Actions Bar */}
            <div className="border-b border-line/80 bg-white/[0.015] p-4 sm:px-5">
              <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
                <div className="min-w-0 flex-1">
                  {isEditorMode ? (
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => {
                        setEditTitle(e.target.value);
                        setIsDirty(true);
                      }}
                      aria-label="Note title"
                      placeholder="Note title..."
                      maxLength={200}
                      className="h-9 w-full rounded-lg border border-line-strong/80 bg-ink-900/80 px-3 font-display text-base font-bold text-slate-50 placeholder-slate-500 transition-colors focus:border-indigo-400/80 focus:outline-none focus:ring-4 focus:ring-indigo-500/15"
                    />
                  ) : (
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <h2 className="truncate font-display text-lg font-bold tracking-tight text-slate-50">
                        {selectedNote.title || 'Untitled Note'}
                      </h2>
                      {isDirty && (
                        <Badge variant="warning" size="xs" dot>
                          Unsaved changes
                        </Badge>
                      )}
                    </div>
                  )}

                  <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-mono text-slate-500">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3 w-3" aria-hidden="true" />
                      Updated{' '}
                      {formatRelativeTime(selectedNote.updatedAt || selectedNote.createdAt)}
                    </span>
                    {selectedNote.author?.name && (
                      <span>By {selectedNote.author.name}</span>
                    )}
                    {lastSavedTime && !isDirty && (
                      <span className="inline-flex items-center gap-1 text-emerald-400">
                        <Check className="h-3 w-3" /> Saved just now
                      </span>
                    )}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap items-center gap-2">
                  {/* AI Actions */}
                  <div className="flex items-center gap-0.5 rounded-xl border border-line-strong/70 bg-ink-900/70 p-0.5">
                    {AI_ACTIONS.map((action) => (
                      <button
                        key={action.id}
                        type="button"
                        onClick={() => triggerAiAction(action.id)}
                        title={action.title}
                        className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-medium text-indigo-200 transition-colors hover:bg-indigo-500/15 hover:text-indigo-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400/60"
                      >
                        <Sparkles className="h-3 w-3 text-indigo-300" aria-hidden="true" />
                        {action.label}
                      </button>
                    ))}
                  </div>

                  {canEdit &&
                    (isEditorMode ? (
                      <>
                        <div
                          className="flex items-center rounded-xl border border-line-strong/70 bg-ink-900/70 p-0.5 text-xs"
                          role="group"
                          aria-label="Editor mode"
                        >
                          <button
                            type="button"
                            onClick={() => setEditorTab('write')}
                            aria-pressed={editorTab === 'write'}
                            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
                              editorTab === 'write'
                                ? 'bg-indigo-500/20 text-indigo-100'
                                : 'text-slate-400 hover:text-slate-200'
                            }`}
                          >
                            <PenLine className="h-3 w-3" aria-hidden="true" />
                            Write
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditorTab('preview')}
                            aria-pressed={editorTab === 'preview'}
                            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
                              editorTab === 'preview'
                                ? 'bg-indigo-500/20 text-indigo-100'
                                : 'text-slate-400 hover:text-slate-200'
                            }`}
                          >
                            <Eye className="h-3 w-3" aria-hidden="true" />
                            Preview
                          </button>
                        </div>

                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={handleCancelEdit}
                          disabled={saving}
                        >
                          Cancel
                        </Button>
                        <Button
                          size="sm"
                          variant="primary"
                          icon={Save}
                          isLoading={saving}
                          onClick={handleSaveNote}
                        >
                          Save
                        </Button>
                      </>
                    ) : (
                      <Button
                        size="sm"
                        variant="secondary"
                        icon={Edit3}
                        onClick={() => {
                          setIsEditorMode(true);
                          setEditorTab('write');
                        }}
                      >
                        Edit Note
                      </Button>
                    ))}
                </div>
              </div>
            </div>

            {/* Note Body Area */}
            <div className="flex flex-1 flex-col overflow-hidden p-4 sm:p-5">
              {isEditorMode && editorTab === 'write' ? (
                <div className="flex flex-1 flex-col">
                  <textarea
                    ref={contentTextareaRef}
                    value={editContent}
                    onChange={(e) => {
                      setEditContent(e.target.value);
                      setIsDirty(true);
                    }}
                    aria-label="Note content"
                    placeholder="Write Markdown documentation here... Supports # Headers, `code`, **bold**, lists, and tables."
                    spellCheck="false"
                    className="min-h-[420px] w-full flex-1 resize-y rounded-xl border border-line-strong/80 bg-ink-950/80 p-4 font-mono text-[13px] leading-relaxed text-slate-100 placeholder-slate-600 transition-colors focus:border-indigo-400/80 focus:outline-none focus:ring-4 focus:ring-indigo-500/15"
                  />
                  <div className="mt-2.5 flex items-center justify-between font-mono text-[11px] text-slate-500">
                    <span>Markdown supported</span>
                    <span className="tabular-nums">
                      {editContent.length} chars · {wordCount} words
                    </span>
                  </div>
                </div>
              ) : (
                <div className="min-h-[420px] rounded-xl border border-line/70 bg-ink-950/50 p-5 sm:p-6">
                  {activeContent.trim() ? (
                    <MarkdownRenderer content={activeContent} />
                  ) : (
                    <div className="flex h-full min-h-[300px] flex-col items-center justify-center text-center">
                      <FileText className="mb-3 h-8 w-8 text-slate-700" aria-hidden="true" />
                      <p className="text-sm font-medium text-slate-300">
                        {activeTitle || 'This note'} is empty
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {canEdit
                          ? 'Switch to edit mode to start writing.'
                          : 'Nothing has been written here yet.'}
                      </p>
                      {canEdit && (
                        <Button
                          size="sm"
                          variant="secondary"
                          icon={Edit3}
                          className="mt-4"
                          onClick={() => {
                            setIsEditorMode(true);
                            setEditorTab('write');
                          }}
                        >
                          Start writing
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="flex flex-1 items-center justify-center p-6 sm:p-8">
            <EmptyState
              icon={FileText}
              title={notes.length === 0 ? 'No notes yet' : 'Select a note'}
              description={
                canEdit
                  ? 'Create a new Markdown note to capture architecture decisions, API contracts, and technical documentation.'
                  : 'Choose a note from the list to read its documentation.'
              }
              actionLabel={canEdit ? 'Create New Note' : undefined}
              actionIcon={Plus}
              onAction={canEdit ? handleCreateNewNote : undefined}
              className="w-full border-0 bg-transparent"
            />
          </div>
        )}
      </section>

      {/* AI Assistant Modal */}
      <Modal
        isOpen={isAiModalOpen}
        onClose={() => setIsAiModalOpen(false)}
        title={AI_MODAL_TITLES[aiActionType] || 'Gemini AI'}
        description="AI output is generated as a draft. Review it before applying changes to your note."
        maxWidth="max-w-2xl"
      >
        <div className="space-y-4">
          {aiLoading ? (
            <LoadingSpinner text="Consulting Gemini AI..." />
          ) : aiError ? (
            <Alert variant="danger" title="AI request failed">
              <p>{aiError}</p>
              <p className="mt-1.5 text-[11px] text-slate-400">
                Ensure your GEMINI_API_KEY is configured in the server environment.
              </p>
            </Alert>
          ) : (
            <>
              <div className="max-h-[380px] overflow-y-auto rounded-xl border border-line bg-ink-950/70 p-4">
                <MarkdownRenderer content={aiResult} />
              </div>

              <div className="flex flex-col gap-3 border-t border-line/80 pt-4 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-[11px] leading-relaxed text-slate-400">
                  {aiActionType === 'improve'
                    ? 'Applying replaces the current editor buffer with the AI draft.'
                    : 'Draft generated successfully.'}
                </span>

                <div className="flex items-center justify-end gap-2">
                  <Button variant="outline" size="sm" onClick={() => setIsAiModalOpen(false)}>
                    Close
                  </Button>
                  {aiActionType === 'improve' && aiResult && (
                    <Button
                      variant="primary"
                      size="sm"
                      icon={Check}
                      onClick={handleApplyAiChanges}
                    >
                      Apply to Note
                    </Button>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={!!pendingNote}
        onClose={() => setPendingNote(null)}
        onConfirm={() => selectNote(pendingNote)}
        title="Discard unsaved changes?"
        description={`Your edits to "${selectedNote?.title || 'this note'}" have not been saved. Switching notes will discard them.`}
        confirmLabel="Discard changes"
        cancelLabel="Keep editing"
        variant="danger"
      />

      <ConfirmDialog
        isOpen={!!pendingDeleteId}
        onClose={() => {
          if (!deleteLoading) setPendingDeleteId(null);
        }}
        onConfirm={handleDeleteNote}
        title="Delete note"
        description="This note will be permanently removed from the project and cannot be recovered."
        confirmLabel="Delete note"
        loading={deleteLoading}
      />
    </div>
  );
};

export default NotesTab;
