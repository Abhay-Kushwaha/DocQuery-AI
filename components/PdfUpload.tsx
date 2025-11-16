
import React, { useCallback, useState } from 'react';
import { UploadIcon, FileIcon, LoaderIcon } from './icons';

interface PdfUploadProps {
  onPdfProcessed: (text: string, fileName: string) => void;
  isProcessing: boolean;
  setIsProcessing: (isProcessing: boolean) => void;
  setError: (error: string | null) => void;
}

// Make pdfjs typing available globally
declare const pdfjsLib: any;

const PdfUpload: React.FC<PdfUploadProps> = ({ onPdfProcessed, isProcessing, setIsProcessing, setError }) => {
  const [dragActive, setDragActive] = useState(false);

  const extractTextFromPdf = useCallback(async (file: File) => {
    setError(null);
    if (!file || file.type !== 'application/pdf') {
      setError("Please select a valid PDF file.");
      return;
    }
    setIsProcessing(true);

    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      const numPages = pdf.numPages;
      let fullText = '';

      for (let i = 1; i <= numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items.map((item: any) => item.str).join(' ');
        fullText += pageText + '\n\n';
      }
      
      onPdfProcessed(fullText, file.name);
    } catch (error) {
      console.error("Error processing PDF:", error);
      setError("Failed to process the PDF. The file might be corrupted or unsupported.");
    } finally {
      setIsProcessing(false);
    }
  }, [onPdfProcessed, setIsProcessing, setError]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      extractTextFromPdf(e.target.files[0]);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };
  
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      extractTextFromPdf(e.dataTransfer.files[0]);
    }
  };
  
  return (
    <div className="flex flex-col items-center justify-center h-full p-4 md:p-8 bg-gray-50 dark:bg-gray-900">
      <div className="w-full max-w-2xl text-center">
        <h2 className="text-3xl md:text-4xl font-bold text-gray-800 dark:text-white mb-4">Chat with Your PDF</h2>
        <p className="text-lg text-gray-600 dark:text-gray-300 mb-8">
          Upload a document to get started. Your document is processed locally in your browser and is never sent to our servers.
        </p>

        <form className="w-full" onDragEnter={handleDrag} onSubmit={(e:any) => e.preventDefault()}>
          <label
            htmlFor="pdf-upload"
            className={`relative flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-lg cursor-pointer transition-colors
              ${dragActive ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700'}`}
          >
            {isProcessing ? (
              <div className="flex flex-col items-center">
                <LoaderIcon className="w-12 h-12 text-blue-500 animate-spin" />
                <span className="mt-4 text-lg font-semibold text-gray-700 dark:text-gray-200">Processing PDF...</span>
                <span className="text-sm text-gray-500 dark:text-gray-400">This may take a moment for large documents.</span>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <UploadIcon className="w-10 h-10 mb-4 text-gray-500 dark:text-gray-400"/>
                <p className="mb-2 text-sm text-gray-500 dark:text-gray-400">
                  <span className="font-semibold">Click to upload</span> or drag and drop
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">PDF (MAX. 50MB)</p>
              </div>
            )}
            <input
              id="pdf-upload"
              type="file"
              className="hidden"
              onChange={handleFileChange}
              accept=".pdf"
              disabled={isProcessing}
            />
          </label>
           {dragActive && <div className="absolute inset-0 w-full h-full" onDragEnter={handleDrag} onDragLeave={handleDrag} onDragOver={handleDrag} onDrop={handleDrop}></div>}
        </form>
      </div>
    </div>
  );
};

export default PdfUpload;
