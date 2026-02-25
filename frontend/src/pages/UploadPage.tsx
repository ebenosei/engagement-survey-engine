import { useState, useRef, useCallback, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Upload,
  FileText,
  AlertCircle,
  Clock,
  CheckCircle2,
  Loader2,
  XCircle,
} from "lucide-react";
import { uploadCSV, listSurveys } from "@/api/client";
import type { Survey } from "@/types";
import { cn } from "@/lib/utils";

export function UploadPage() {
  const [surveys, setSurveys] = useState<Survey[]>([]);
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    listSurveys().then(setSurveys).catch(() => {});
  }, []);

  const handleFile = useCallback(
    async (file: File) => {
      if (!file.name.endsWith(".csv")) {
        setError("Please upload a CSV file");
        return;
      }
      setUploading(true);
      setError(null);
      try {
        const survey = await uploadCSV(file);
        navigate(`/dashboard/${survey.id}`);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Upload failed");
        setUploading(false);
      }
    },
    [navigate]
  );

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  }, []);

  const onDragLeave = useCallback(() => setDragOver(false), []);

  const onFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const statusIcon = (status: string) => {
    switch (status) {
      case "complete":
        return <CheckCircle2 className="h-4 w-4 text-sentiment-positive" />;
      case "processing":
        return <Loader2 className="h-4 w-4 text-primary-500 animate-spin" />;
      case "failed":
        return <XCircle className="h-4 w-4 text-sentiment-negative" />;
      default:
        return <Clock className="h-4 w-4 text-amber-500" />;
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Upload Survey Data</h2>
        <p className="text-sm text-slate-500 mt-1">
          Upload a CSV with employee survey responses for analysis
        </p>
      </div>

      <div
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onClick={() => inputRef.current?.click()}
        className={cn(
          "border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-all",
          dragOver
            ? "border-primary-400 bg-primary-50"
            : "border-slate-300 hover:border-primary-300 hover:bg-slate-50"
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".csv"
          onChange={onFileChange}
          className="hidden"
        />
        {uploading ? (
          <div className="flex flex-col items-center">
            <Loader2 className="h-10 w-10 text-primary-500 animate-spin mb-3" />
            <p className="text-sm font-medium text-slate-700">Uploading...</p>
          </div>
        ) : (
          <div className="flex flex-col items-center">
            <Upload className="h-10 w-10 text-slate-400 mb-3" />
            <p className="text-sm font-medium text-slate-700">
              Drag and drop your CSV file here, or click to browse
            </p>
            <p className="text-xs text-slate-400 mt-2">
              Required column: <code className="bg-slate-100 px-1 rounded">text</code>
              {" | "}
              Optional: <code className="bg-slate-100 px-1 rounded">date</code>,{" "}
              <code className="bg-slate-100 px-1 rounded">employee_group</code>
            </p>
          </div>
        )}
      </div>

      {error && (
        <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      {surveys.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-slate-700 mb-3">
            Previous Surveys
          </h3>
          <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-100">
            {surveys.map((survey) => (
              <button
                key={survey.id}
                onClick={() => {
                  if (survey.status === "complete" || survey.status === "processing") {
                    navigate(`/dashboard/${survey.id}`);
                  }
                }}
                disabled={survey.status === "pending"}
                className="w-full flex items-center justify-between px-4 py-3 hover:bg-slate-50 transition-colors text-left disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <div className="flex items-center gap-3">
                  <FileText className="h-4 w-4 text-slate-400" />
                  <div>
                    <p className="text-sm font-medium text-slate-800">
                      {survey.name}
                    </p>
                    <p className="text-xs text-slate-400">
                      {survey.row_count} responses
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {statusIcon(survey.status)}
                  <span className="text-xs text-slate-500 capitalize">
                    {survey.status}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
