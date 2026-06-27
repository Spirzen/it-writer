import { useCallback, useEffect, useState } from 'react';
import { STORAGE_KEY } from '../ecosystem/constants';
import { buildTemplateSource, createDefaultMetadata } from '../metadata/templates';
import {
  extractBody,
  mergeMetadataIntoSource,
  parseMarkdownFile,
  serializeArticle,
  updateBodyInSource,
} from '../metadata/document';
import type { ArticleMetadata, WriterDocument } from '../metadata/types';
import type { PortalId } from '../ecosystem/constants';

type LegacyDraft = {
  metadata?: ArticleMetadata;
  body?: string;
  source?: string;
  updatedAt?: string;
};

function loadDraft(): WriterDocument | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as LegacyDraft;
    if (parsed.source) {
      const doc = parseMarkdownFile(parsed.source);
      return {
        ...doc,
        metadata: {
          ...doc.metadata,
          portal: parsed.metadata?.portal ?? doc.metadata.portal,
          exportPath: parsed.metadata?.exportPath ?? doc.metadata.exportPath,
        },
        updatedAt: parsed.updatedAt ?? doc.updatedAt,
      };
    }
    if (parsed.metadata && parsed.body) {
      return {
        metadata: parsed.metadata,
        source: serializeArticle(parsed.metadata, parsed.body),
        updatedAt: parsed.updatedAt ?? new Date().toISOString(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

function createFresh(portal: PortalId = 'encyclopedia'): WriterDocument {
  const metadata = createDefaultMetadata(portal);
  return {
    metadata,
    source: buildTemplateSource(portal),
    updatedAt: new Date().toISOString(),
  };
}

function mergeEditorMetadata(prev: ArticleMetadata, parsed: ArticleMetadata): ArticleMetadata {
  return {
    ...parsed,
    portal: prev.portal,
    exportPath: prev.exportPath,
  };
}

export function useWriterDocument() {
  const [doc, setDoc] = useState<WriterDocument>(() => loadDraft() ?? createFresh());
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    const id = window.setTimeout(() => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(doc));
    }, 400);
    return () => window.clearTimeout(id);
  }, [doc]);

  const setSource = useCallback((source: string) => {
    setDirty(true);
    setDoc((prev) => {
      const parsed = parseMarkdownFile(source);
      return {
        metadata: mergeEditorMetadata(prev.metadata, parsed.metadata),
        source,
        updatedAt: new Date().toISOString(),
      };
    });
  }, []);

  const patchMetadata = useCallback((patch: Partial<ArticleMetadata>) => {
    setDirty(true);
    setDoc((prev) => {
      const metadata = { ...prev.metadata, ...patch };
      return {
        metadata,
        source: mergeMetadataIntoSource(prev.source, metadata),
        updatedAt: new Date().toISOString(),
      };
    });
  }, []);

  const updateBody = useCallback((transform: (body: string) => string) => {
    setDirty(true);
    setDoc((prev) => {
      const source = updateBodyInSource(prev.source, transform);
      const parsed = parseMarkdownFile(source);
      return {
        metadata: mergeEditorMetadata(prev.metadata, parsed.metadata),
        source,
        updatedAt: new Date().toISOString(),
      };
    });
  }, []);

  const replaceDocument = useCallback((next: WriterDocument) => {
    setDirty(false);
    setDoc({ ...next, updatedAt: new Date().toISOString() });
  }, []);

  const resetTemplate = useCallback(
    (portal: PortalId) => {
      replaceDocument(createFresh(portal));
      setDirty(false);
    },
    [replaceDocument],
  );

  const clearDraft = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    replaceDocument(createFresh());
    setDirty(false);
  }, [replaceDocument]);

  return {
    doc,
    dirty,
    setSource,
    patchMetadata,
    updateBody,
    replaceDocument,
    resetTemplate,
    clearDraft,
  };
}

export { extractBody };
