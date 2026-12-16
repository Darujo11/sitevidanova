import { useState, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Upload, Loader2 } from "lucide-react";
import { toast } from "sonner";

export type UploadBucket = "gallery" | "daily-words" | "posts" | "site" | "ministries";

// Limites iguais aos configurados nos buckets do Supabase.
const MAX_MB: Record<UploadBucket, number> = {
  gallery: 5,
  "daily-words": 5,
  posts: 5,
  site: 10,
  ministries: 50,
};

interface Props {
  bucket: UploadBucket;
  value?: string | null;
  onChange: (url: string) => void;
  kind?: "image" | "video";
  label?: string;
}

const ImageUpload = ({ bucket, value, onChange, kind = "image", label }: Props) => {
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const isVideo = kind === "video";

  const handleFile = async (file: File) => {
    const maxMb = MAX_MB[bucket];
    if (file.size > maxMb * 1024 * 1024) {
      toast.error(`Arquivo muito grande. O limite é ${maxMb} MB.`);
      return;
    }
    setUploading(true);
    const ext = (file.name.split(".").pop() || (isVideo ? "mp4" : "jpg")).toLowerCase();
    const path = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const { error } = await supabase.storage.from(bucket).upload(path, file, {
      upsert: false,
      contentType: file.type || undefined,
    });
    if (error) {
      toast.error("Erro ao enviar: " + error.message);
      setUploading(false);
      return;
    }
    const { data } = supabase.storage.from(bucket).getPublicUrl(path);
    onChange(data.publicUrl);
    setUploading(false);
    toast.success(isVideo ? "Vídeo enviado" : "Imagem enviada");
  };

  return (
    <div className="space-y-2">
      {value &&
        (isVideo ? (
          <video src={value} controls preload="metadata" className="w-full max-w-xs rounded-lg border bg-black" />
        ) : (
          <img src={value} alt="" className="w-full max-w-xs rounded-lg border" />
        ))}
      <input
        ref={inputRef}
        type="file"
        accept={isVideo ? "video/mp4,video/webm,video/quicktime" : "image/jpeg,image/png,image/webp"}
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) handleFile(file);
        }}
      />
      <Button type="button" variant="outline" onClick={() => inputRef.current?.click()} disabled={uploading}>
        {uploading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Upload className="w-4 h-4 mr-2" />}
        {uploading
          ? "Enviando..."
          : label ?? (value ? (isVideo ? "Trocar vídeo" : "Trocar imagem") : isVideo ? "Enviar vídeo" : "Enviar imagem")}
      </Button>
    </div>
  );
};

export default ImageUpload;
