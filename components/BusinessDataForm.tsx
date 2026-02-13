
import React, { useRef, useState } from 'react';
import { BusinessData } from '../types';

interface Props {
  data: BusinessData;
  onChange: (data: BusinessData) => void;
  disabled: boolean;
}

const BusinessDataForm: React.FC<Props> = ({ data, onChange, disabled }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isParsing, setIsParsing] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    onChange({ ...data, [name]: value });
  };

  const extractTextFromPDF = async (arrayBuffer: ArrayBuffer): Promise<string> => {
    const pdfjsLib = window['pdfjs-dist/build/pdf'];
    const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
    const pdf = await loadingTask.promise;
    let fullText = "";
    
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items.map((item: any) => item.str).join(" ");
      fullText += pageText + "\n";
    }
    return fullText;
  };

  const extractTextFromDocx = async (arrayBuffer: ArrayBuffer): Promise<string> => {
    const mammoth = (window as any).mammoth;
    const result = await mammoth.extractRawText({ arrayBuffer });
    return result.value;
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsParsing(true);
    const newDocs = [...data.documents];
    let addedKnowledge = "";

    try {
      for (const file of Array.from(files) as File[]) {
        let content = "";
        const arrayBuffer = await file.arrayBuffer();

        if (file.type === "application/pdf" || file.name.endsWith(".pdf")) {
          content = await extractTextFromPDF(arrayBuffer);
        } else if (file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" || file.name.endsWith(".docx")) {
          content = await extractTextFromDocx(arrayBuffer);
        } else {
          const textDecoder = new TextDecoder();
          content = textDecoder.decode(arrayBuffer);
        }

        if (content.trim()) {
          newDocs.push({ name: file.name, content });
          addedKnowledge += `\n\n[Context from ${file.name}]:\n${content}\n`;
        }
      }

      onChange({
        ...data,
        documents: newDocs,
        customData: `${data.customData}${addedKnowledge}`.trim()
      });
    } catch (error) {
      console.error("Error parsing document:", error);
      alert("Failed to parse some documents.");
    } finally {
      setIsParsing(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-8">
      {/* Hidden Upload Trigger for Parent Components */}
      <input 
        id="knowledge-upload-trigger"
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileUpload} 
        multiple 
        className="hidden" 
        accept=".txt,.md,.json,.pdf,.docx"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-2">
          <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Company Entity</label>
          <input
            type="text"
            name="companyName"
            value={data.companyName}
            onChange={handleChange}
            disabled={disabled}
            placeholder="e.g. Acme Corp"
            className="w-full px-5 py-4 rounded-2xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:ring-2 focus:ring-blue-500 outline-none transition-all disabled:opacity-50 font-semibold"
          />
        </div>
        <div className="space-y-2">
          <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Operational Window</label>
          <input
            type="text"
            name="operatingHours"
            value={data.operatingHours}
            onChange={handleChange}
            disabled={disabled}
            placeholder="e.g. Mon-Fri, 9-5"
            className="w-full px-5 py-4 rounded-2xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:ring-2 focus:ring-blue-500 outline-none transition-all disabled:opacity-50 font-semibold"
          />
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Product & Service Map</label>
        <textarea
          name="services"
          rows={3}
          value={data.services}
          onChange={handleChange}
          disabled={disabled}
          placeholder="Describe your primary offerings..."
          className="w-full px-5 py-4 rounded-2xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:ring-2 focus:ring-blue-500 outline-none transition-all disabled:opacity-50 resize-none font-medium leading-relaxed"
        />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between ml-1">
          <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Intelligence Snippets</label>
          {isParsing && (
            <div className="flex items-center gap-2 text-blue-500">
              <div className="w-3 h-3 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
              <span className="text-[10px] font-bold">Tokenizing...</span>
            </div>
          )}
        </div>
        <textarea
          name="customData"
          rows={5}
          value={data.customData}
          onChange={handleChange}
          disabled={disabled}
          placeholder="Paste direct text or upload documents to auto-populate this field..."
          className="w-full px-5 py-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:ring-2 focus:ring-blue-500 outline-none transition-all disabled:opacity-50 resize-none text-xs font-mono leading-relaxed"
        />
        <p className="text-[10px] text-slate-500 mt-2 italic px-1">
          Tip: This field provides the direct grounding context for your voice agent. Keep it accurate and concise.
        </p>
      </div>
    </div>
  );
};

export default BusinessDataForm;
