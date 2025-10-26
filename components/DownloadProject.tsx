'use client';

import { useState } from 'react';
import { toast } from 'sonner';

interface FileItem {
  path: string;
  content: string;
}

interface DownloadProjectProps {
  files: FileItem[];
  projectName?: string;
}

export default function DownloadProject({ files, projectName = 'project' }: DownloadProjectProps) {
  const [downloading, setDownloading] = useState(false);

  const downloadAsZip = async () => {
    setDownloading(true);
    try {
      const response = await fetch('/api/create-zip', {
        method: 'POST',
      });

      if (response.status === 410) {
        toast.error('Sandbox expired. Downloading individual files instead...');
        downloadIndividualFiles();
        return;
      }

      const data = await response.json();

      if (data.success && data.dataUrl) {
        const link = document.createElement('a');
        link.href = data.dataUrl;
        link.download = data.fileName || `${projectName}.zip`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        toast.success('Project downloaded successfully!');
      } else {
        throw new Error(data.error || 'Failed to create zip');
      }
    } catch (error: any) {
      console.error('Download error:', error);
      toast.error('Zip download failed. Downloading individual files...');
      downloadIndividualFiles();
    } finally {
      setDownloading(false);
    }
  };

  const downloadIndividualFiles = () => {
    if (files.length === 0) {
      toast.error('No files to download');
      return;
    }

    files.forEach((file) => {
      const blob = new Blob([file.content], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = file.path.replace(/^\//, '');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    });

    toast.success(`Downloaded ${files.length} files`);
  };

  const copyToClipboard = async () => {
    try {
      const fileContents = files
        .map((file) => `// ${file.path}\n${file.content}`)
        .join('\n\n---\n\n');

      await navigator.clipboard.writeText(fileContents);
      toast.success('Code copied to clipboard!');
    } catch (error) {
      toast.error('Failed to copy to clipboard');
    }
  };

  return (
    <div className="flex gap-2">
      <button
        onClick={downloadAsZip}
        disabled={downloading || files.length === 0}
        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        title="Download as ZIP (with fallback to individual files)"
      >
        {downloading ? (
          <>
            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
            </svg>
            <span>Downloading...</span>
          </>
        ) : (
          <>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
              <polyline points="7 10 12 15 17 10"/>
              <line x1="12" y1="15" x2="12" y2="3"/>
            </svg>
            <span>Download ZIP</span>
          </>
        )}
      </button>

      <button
        onClick={downloadIndividualFiles}
        disabled={files.length === 0}
        className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        title="Download all files individually"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/>
          <polyline points="13 2 13 9 20 9"/>
        </svg>
        <span>Files</span>
      </button>

      <button
        onClick={copyToClipboard}
        disabled={files.length === 0}
        className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors border border-gray-300"
        title="Copy all code to clipboard"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
        </svg>
        <span>Copy</span>
      </button>
    </div>
  );
}
