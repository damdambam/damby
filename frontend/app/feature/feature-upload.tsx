"use client";

import { useState, type DragEvent } from "react";
import { FileSpreadsheet, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";

// 백엔드 FeatureUploadResponse 응답 구조
interface FeatureUploadResult {
  file_name: string;
  saved_name: string;
  row_count: number;
  column_count: number;
  columns: string[];
  preview_rows: string[][];
}

export function FeatureUpload() {
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<FeatureUploadResult | null>(null);

  function selectFile(selected: File | undefined) {
    if (!selected || loading) return;
    const supported = /\.(csv|xlsx)$/i.test(selected.name);
    setFile(supported ? selected : null);
    setError(supported ? "" : "CSV 또는 엑셀(.xlsx) 파일만 올릴 수 있습니다.");
    setResult(null);
  }

  function dropFile(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setDragging(false);
    selectFile(event.dataTransfer.files[0]);
  }

  async function uploadFile() {
    if (!file) return;
    const form = new FormData();
    form.append("file", file);
    setLoading(true);
    setError("");
    setResult(null);

    try {
      setResult(await api<FeatureUploadResult>("/feature/upload", form, "launcher"));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "파일을 업로드하지 못했습니다.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-5 grid gap-4">
      <label
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={dropFile}
        className={cn(
          "flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-foreground/25 p-8 text-center transition-colors focus-within:ring-3 focus-within:ring-ring/50 hover:bg-white/40",
          dragging && "border-ring bg-white/40",
        )}
      >
        <Upload className="size-8 text-muted-foreground" aria-hidden="true" />
        <span className="font-semibold">CSV 또는 엑셀 파일을 끌어다 놓거나 눌러서 선택하세요</span>
        <span className="text-sm text-muted-foreground">.csv 또는 .xlsx 파일 1개 · 10MB 이하</span>
        <input
          type="file"
          accept=".csv,.xlsx"
          disabled={loading}
          className="sr-only"
          onChange={(event) => {
            selectFile(event.target.files?.[0]);
            event.target.value = ""; // 같은 파일을 다시 선택할 수 있게 합니다.
          }}
        />
      </label>

      <div className="flex items-center justify-end gap-4">
        {file && (
          <p className="flex min-w-0 items-center gap-2 text-sm">
            <FileSpreadsheet className="size-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{file.name}</span>
          </p>
        )}
        <Button size="lg" disabled={!file || loading} onClick={uploadFile} className="[--tint:var(--color-mint)]">
          {loading ? "업로드 중…" : "업로드"}
        </Button>
      </div>

      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}

      {result && (
        <section aria-labelledby="feature-result-title" className="grid min-w-0 gap-3">
          <header>
            <h2 id="feature-result-title" className="text-xl font-semibold">업로드 결과</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {result.file_name} · {result.row_count.toLocaleString()}행 · {result.column_count}열 · 앞{" "}
              {result.preview_rows.length}행 미리보기
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              저장 위치: backend/launcher/feature/data/{result.saved_name}
            </p>
          </header>
          <div className="max-h-[28rem] overflow-auto rounded-2xl border bg-white/40">
            <table className="w-full text-left text-sm whitespace-nowrap tabular-nums">
              <thead className="sticky top-0 bg-[#dfe1f1] text-muted-foreground">
                <tr>
                  {result.columns.map((column, index) => (
                    <th key={index} scope="col" className="px-3 py-2 font-semibold">{column}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {result.preview_rows.map((row, rowIndex) => (
                  <tr key={rowIndex} className="border-t even:bg-white/35">
                    {row.map((value, index) => (
                      <td key={index} className="px-3 py-2">{value}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
