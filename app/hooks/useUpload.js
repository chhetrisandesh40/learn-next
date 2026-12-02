"use client";

import { useState } from "react";
import { api } from "../lib/api";

export default function useUpload() {
  const [uploading, setUploading] = useState(false);

  // Returns { url, publicId }
  async function uploadImage(file) {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      return await api("/api/upload", { method: "POST", body: formData });
    } finally {
      setUploading(false);
    }
  }

  return { uploadImage, uploading };
}