import React, { useRef, useState } from 'react';
import { Upload, FileText, FileSpreadsheet, Image as ImageIcon, AlertCircle } from 'lucide-react';
import { UploadedFile, FileType } from '../types';
import { fileToBase64, fileToText, getFileType } from '../utils/fileHelpers';

interface FileUploadProps {
  onFileProcessed: (file: UploadedFile) => void;
  isLoading: boolean;
}

const FileUpload: React.FC<FileUploadProps> = ({ onFileProcessed, isLoading }) => {
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    setError(null);
    const type = getFileType(file.type);
    
    if (type === 'unknown') {
        setError("Unsupported file type. Please upload PDF, Image, CSV, or Text files.");
        return;
    }

    try {
      let content = '';
      if (type === 'text' || type === 'csv') {
        content = await fileToText(file);
      } else {
        content = await fileToBase64(file);
      }

      onFileProcessed({
        name: file.name,
        type,
        content,
        mimeType: file.type,
      });
    } catch (err) {
      console.error(err);
      setError("Failed to process file.");
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto mb-8">
      <div
        className={`relative group flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-xl transition-all duration-300 ease-in-out cursor-pointer
        ${dragActive ? 'border-blue-500 bg-blue-50' : 'border-slate-300 bg-white hover:bg-slate-50 hover:border-slate-400'}
        ${isLoading ? 'opacity-50 pointer-events-none' : ''}`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
      >
        <div className="flex flex-col items-center justify-center pt-5 pb-6 text-slate-500 group-hover:text-slate-600">
          <Upload className={`w-12 h-12 mb-4 ${dragActive ? 'text-blue-500 animate-bounce' : ''}`} />
          <p className="mb-2 text-lg font-medium">
            <span className="font-semibold text-slate-700">Click to upload</span> or drag and drop
          </p>
          <p className="text-sm text-slate-400">PDF, JPG, PNG, CSV, or TXT</p>
        </div>
        
        {/* Decorative Icons in Background */}
        <div className="absolute top-4 left-4 opacity-10">
            <FileText className="w-8 h-8" />
        </div>
        <div className="absolute bottom-4 right-4 opacity-10">
            <FileSpreadsheet className="w-8 h-8" />
        </div>
         <div className="absolute top-4 right-4 opacity-10">
            <ImageIcon className="w-8 h-8" />
        </div>

        <input
          ref={inputRef}
          type="file"
          className="hidden"
          accept=".pdf,.jpg,.jpeg,.png,.csv,.txt"
          onChange={handleChange}
        />
      </div>

      {error && (
        <div className="flex items-center gap-2 mt-3 text-sm text-red-500 bg-red-50 p-3 rounded-lg border border-red-100">
          <AlertCircle className="w-4 h-4" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};

export default FileUpload;
