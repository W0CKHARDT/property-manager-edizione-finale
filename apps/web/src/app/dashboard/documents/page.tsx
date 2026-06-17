'use client';

import { useEffect, useRef, useState } from 'react';
import {
  DocumentIcon,
  ArrowDownTrayIcon,
  TrashIcon,
  PlusIcon,
  XMarkIcon,
  MapPinIcon,
  DocumentTextIcon,
  PhotoIcon,
} from '@heroicons/react/24/outline';
import { apiFetch } from '../../../../lib/api';

interface Property {
  id: string;
  internalName: string;
  city?: string;
}

interface Document {
  id: string;
  propertyId: string;
  fileName: string;
  fileType: string;
  mimeType: string;
  size: number;
  uploadedAt: string;
}

const FILE_TYPE_LABELS: Record<string, { label: string; color: string }> = {
  planimetria: { label: 'Planimetria', color: 'bg-blue-100 text-blue-700' },
  ape:         { label: 'Certificato APE', color: 'bg-emerald-100 text-emerald-700' },
  pdf_generic: { label: 'PDF Generico', color: 'bg-slate-100 text-slate-600' },
  contratto:   { label: 'Contratto', color: 'bg-amber-100 text-amber-700' },
  foto:        { label: 'Foto', color: 'bg-violet-100 text-violet-700' },
};

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function FileIcon({ mimeType }: { mimeType: string }) {
  if (mimeType.startsWith('image/')) return <PhotoIcon className="w-8 h-8 text-violet-400" />;
  return <DocumentTextIcon className="w-8 h-8 text-slate-400" />;
}

function TypeBadge({ type }: { type: string }) {
  const meta = FILE_TYPE_LABELS[type] ?? { label: type, color: 'bg-slate-100 text-slate-600' };
  return (
    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${meta.color}`}>
      {meta.label}
    </span>
  );
}

export default function DocumentsPage() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [docs, setDocs] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [fileType, setFileType] = useState('pdf_generic');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    apiFetch<Property[]>('/properties')
      .then(data => {
        setProperties(data);
        if (data.length > 0) setSelectedId(data[0].id);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selectedId) return;
    apiFetch<Document[]>(`/documents/${selectedId}`).then(setDocs).catch(() => setDocs([]));
  }, [selectedId]);

  async function handleUpload() {
    if (!selectedFile || !selectedId) return;
    setUploading(true);
    try {
      const token = localStorage.getItem('accessToken') ?? '';
      const form = new FormData();
      form.append('file', selectedFile);
      form.append('propertyId', selectedId);
      form.append('fileType', fileType);
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000'}/api/documents`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: form,
      });
      if (!res.ok) throw new Error('Upload fallito');
      const newDoc = await res.json();
      setDocs(prev => [newDoc, ...prev]);
      setShowModal(false);
      setSelectedFile(null);
      setFileType('pdf_generic');
    } catch {
      alert('Errore durante il caricamento del file.');
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete(id: string) {
    setDeleteId(id);
    try {
      const token = localStorage.getItem('accessToken') ?? '';
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000'}/api/documents/${id}`,
        { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.ok) setDocs(prev => prev.filter(d => d.id !== id));
    } finally {
      setDeleteId(null);
    }
  }

  function handleDownload(doc: Document) {
    const token = localStorage.getItem('accessToken') ?? '';
    const url = `${process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000'}/api/documents/file/${doc.id}`;
    const a = window.document.createElement('a');
    a.href = url;
    a.download = doc.fileName;
    const headers = new Headers({ Authorization: `Bearer ${token}` });
    fetch(url, { headers })
      .then(r => r.blob())
      .then(blob => {
        a.href = URL.createObjectURL(blob);
        a.click();
        URL.revokeObjectURL(a.href);
      });
  }

  const currentProperty = properties.find(p => p.id === selectedId);

  const grouped = Object.keys(FILE_TYPE_LABELS).reduce<Record<string, Document[]>>((acc, type) => {
    acc[type] = docs.filter(d => d.fileType === type);
    return acc;
  }, {});
  const otherDocs = docs.filter(d => !FILE_TYPE_LABELS[d.fileType]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Documenti</h1>
          <p className="text-slate-500 text-sm mt-1">
            Planimetrie, certificati APE, contratti e allegati per ogni immobile
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          disabled={!selectedId}
          className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white text-sm font-medium px-4 py-2.5 rounded-xl transition-colors"
        >
          <PlusIcon className="w-4 h-4" />
          Carica documento
        </button>
      </div>

      {/* Property tabs */}
      {properties.length === 0 ? (
        <div className="text-center py-20 text-slate-400">Nessuna proprietà trovata.</div>
      ) : (
        <>
          <div className="flex gap-2 flex-wrap mb-8">
            {properties.map(p => (
              <button
                key={p.id}
                onClick={() => setSelectedId(p.id)}
                className={`flex items-center gap-1.5 text-sm font-medium px-4 py-2 rounded-xl border transition-all ${
                  selectedId === p.id
                    ? 'bg-indigo-50 border-indigo-300 text-indigo-700'
                    : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                }`}
              >
                <MapPinIcon className="w-3.5 h-3.5 shrink-0" />
                {p.internalName}
                {p.city && <span className="text-xs opacity-60">· {p.city}</span>}
              </button>
            ))}
          </div>

          {/* Document list */}
          {docs.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50">
              <DocumentIcon className="w-12 h-12 text-slate-300 mb-4" />
              <p className="text-slate-500 font-medium">Nessun documento per {currentProperty?.internalName}</p>
              <p className="text-slate-400 text-sm mt-1">Carica planimetrie, certificati APE o altri allegati</p>
              <button
                onClick={() => setShowModal(true)}
                className="mt-5 inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2.5 rounded-xl transition-colors"
              >
                <PlusIcon className="w-4 h-4" />
                Carica il primo documento
              </button>
            </div>
          ) : (
            <div className="space-y-8">
              {Object.entries(FILE_TYPE_LABELS).map(([type]) => {
                const group = grouped[type];
                if (group.length === 0) return null;
                return (
                  <section key={type}>
                    <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
                      {FILE_TYPE_LABELS[type].label}
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {group.map(doc => (
                        <DocCard
                          key={doc.id}
                          doc={doc}
                          onDownload={handleDownload}
                          onDelete={handleDelete}
                          deleting={deleteId === doc.id}
                        />
                      ))}
                    </div>
                  </section>
                );
              })}
              {otherDocs.length > 0 && (
                <section>
                  <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Altri</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {otherDocs.map(doc => (
                      <DocCard
                        key={doc.id}
                        doc={doc}
                        onDownload={handleDownload}
                        onDelete={handleDelete}
                        deleting={deleteId === doc.id}
                      />
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}
        </>
      )}

      {/* Upload modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-slate-900">Carica documento</h2>
              <button
                onClick={() => { setShowModal(false); setSelectedFile(null); }}
                className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600 transition-colors"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Tipo documento</label>
                <select
                  value={fileType}
                  onChange={e => setFileType(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {Object.entries(FILE_TYPE_LABELS).map(([value, { label }]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">File</label>
                <div
                  onClick={() => fileRef.current?.click()}
                  className={`flex flex-col items-center justify-center border-2 border-dashed rounded-xl py-8 cursor-pointer transition-colors ${
                    selectedFile
                      ? 'border-indigo-300 bg-indigo-50'
                      : 'border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/50'
                  }`}
                >
                  {selectedFile ? (
                    <>
                      <DocumentIcon className="w-8 h-8 text-indigo-500 mb-2" />
                      <p className="text-sm font-medium text-slate-700 text-center px-4">{selectedFile.name}</p>
                      <p className="text-xs text-slate-400 mt-1">{formatBytes(selectedFile.size)}</p>
                    </>
                  ) : (
                    <>
                      <ArrowDownTrayIcon className="w-8 h-8 text-slate-300 mb-2" />
                      <p className="text-sm text-slate-500">Clicca per selezionare un file</p>
                      <p className="text-xs text-slate-400 mt-1">PDF, immagini, Word · max 20 MB</p>
                    </>
                  )}
                </div>
                <input
                  ref={fileRef}
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg,.dwg,.doc,.docx"
                  className="hidden"
                  onChange={e => setSelectedFile(e.target.files?.[0] ?? null)}
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => { setShowModal(false); setSelectedFile(null); }}
                className="flex-1 py-2.5 border border-slate-200 text-slate-600 text-sm font-medium rounded-xl hover:bg-slate-50 transition-colors"
              >
                Annulla
              </button>
              <button
                onClick={handleUpload}
                disabled={!selectedFile || uploading}
                className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white text-sm font-medium rounded-xl transition-colors flex items-center justify-center gap-2"
              >
                {uploading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  'Carica'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function DocCard({
  doc,
  onDownload,
  onDelete,
  deleting,
}: {
  doc: Document;
  onDownload: (doc: Document) => void;
  onDelete: (id: string) => void;
  deleting: boolean;
}) {
  const date = new Date(doc.uploadedAt).toLocaleDateString('it-IT', {
    day: '2-digit', month: 'short', year: 'numeric',
  });

  return (
    <div className="group bg-white border border-slate-100 rounded-2xl p-4 hover:border-slate-200 hover:shadow-sm transition-all">
      <div className="flex items-start gap-3">
        <div className="p-2 bg-slate-50 rounded-xl shrink-0">
          <FileIcon mimeType={doc.mimeType} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-slate-800 truncate" title={doc.fileName}>
            {doc.fileName}
          </p>
          <div className="flex items-center gap-2 mt-1.5 flex-wrap">
            <TypeBadge type={doc.fileType} />
            <span className="text-xs text-slate-400">{formatBytes(doc.size)}</span>
          </div>
          <p className="text-xs text-slate-400 mt-1">{date}</p>
        </div>
      </div>

      <div className="flex gap-2 mt-4 pt-3 border-t border-slate-50">
        <button
          onClick={() => onDownload(doc)}
          className="flex-1 flex items-center justify-center gap-1.5 text-xs font-medium text-slate-600 hover:text-indigo-600 py-1.5 hover:bg-indigo-50 rounded-lg transition-colors"
        >
          <ArrowDownTrayIcon className="w-3.5 h-3.5" />
          Scarica
        </button>
        <button
          onClick={() => onDelete(doc.id)}
          disabled={deleting}
          className="flex-1 flex items-center justify-center gap-1.5 text-xs font-medium text-slate-600 hover:text-rose-600 py-1.5 hover:bg-rose-50 rounded-lg transition-colors disabled:opacity-40"
        >
          {deleting ? (
            <div className="w-3.5 h-3.5 border-2 border-rose-400 border-t-transparent rounded-full animate-spin" />
          ) : (
            <TrashIcon className="w-3.5 h-3.5" />
          )}
          Elimina
        </button>
      </div>
    </div>
  );
}
