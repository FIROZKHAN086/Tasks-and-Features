"use client";

import { DragEvent, useRef, useState } from "react";
import { motion } from "framer-motion";
import { FileSpreadsheet, UploadCloud } from "lucide-react";
import { toast } from "sonner";
import { uploadApi } from "@/lib/api";
import type { DistributionResult } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface UploadDropzoneProps {
  onDistributed: (result: DistributionResult) => void;
}

const allowedExtensions = [".csv", ".xlsx", ".xls"];

const isAllowedFile = (file: File): boolean => {
  const fileName = file.name.toLowerCase();
  return allowedExtensions.some((extension) => fileName.endsWith(extension));
};

export const UploadDropzone = ({ onDistributed }: UploadDropzoneProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const uploadFile = async (file: File) => {
    if (!isAllowedFile(file)) {
      toast.error("Only CSV, XLSX, and XLS files are supported");
      return;
    }

    setIsUploading(true);
    try {
      const result = await uploadApi.distribute(file);
      onDistributed(result);
      toast.success("Tasks distributed fairly");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Upload failed";
      toast.error(message);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files.item(0);

    if (file) {
      void uploadFile(file);
    }
  };

  return (
    <motion.div
      onDragOver={(event) => {
        event.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      animate={{
        scale: isDragging ? 1.01 : 1,
        borderColor: isDragging ? "rgba(139,92,246,0.75)" : "rgba(255,255,255,0.08)"
      }}
      className={cn(
        "glass-panel rounded-xl border border-dashed p-8 text-center transition",
        isDragging && "shadow-neon"
      )}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".csv,.xlsx,.xls"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.item(0);
          if (file) {
            void uploadFile(file);
          }
          event.currentTarget.value = "";
        }}
      />
      <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-xl bg-violetGlow/15 text-violet-300">
        {isUploading ? <FileSpreadsheet className="size-7 animate-pulse" /> : <UploadCloud className="size-7" />}
      </div>
      <h2 className="text-lg font-semibold text-white">Upload task file</h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-400">
        Drop a CSV, XLSX, or XLS file with FirstName, Phone, and Notes columns.
      </p>
      <Button
        type="button"
        variant="outline"
        className="mt-6"
        disabled={isUploading}
        onClick={() => inputRef.current?.click()}
      >
        {isUploading ? "Distributing..." : "Choose File"}
      </Button>
    </motion.div>
  );
};
