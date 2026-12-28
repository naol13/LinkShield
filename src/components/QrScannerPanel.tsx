import { useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import {
  Camera,
  CameraOff,
  QrCode,
  ShieldAlert,
  Upload,
} from 'lucide-react';
import { Lang, UI_TEXT } from '../i18n/translations.ts';

interface QrScannerPanelProps {
  lang: Lang;
  onDecodedLink: (payload: string, sourceLabel: string) => void;
}

const SAMPLE_QR_PAYLOADS = [
  {
    label: 'Telegram Login QR (Hijack)',
    payload: 'tg://login?token=demo_session_qr_884',
    risk: 'High',
  },
  {
    label: 'Fake Telegram Verify QR',
    payload: 'https://te1egram-verify.example/auth',
    risk: 'Medium',
  },
  {
    label: 'Official Telegram FAQ QR',
    payload: 'https://telegram.org/faq',
    risk: 'Low',
  },
];

export function QrScannerPanel({ lang, onDecodedLink }: QrScannerPanelProps) {
  const t = UI_TEXT[lang];
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastDecoded, setLastDecoded] = useState<string | null>(null);

  const stopCamera = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const handleDecoded = (raw: string, sourceLabel: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    setLastDecoded(trimmed);
    setError(null);
    stopCamera();
    onDecodedLink(trimmed, sourceLabel);
  };

  const handleFileUpload = (file: File | undefined) => {
    if (!file) return;
    setError(null);

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = canvasRef.current || document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          setError('Could not read image canvas in this browser.');
          return;
        }
        ctx.drawImage(img, 0, 0, img.width, img.height);
        const imageData = ctx.getImageData(0, 0, img.width, img.height);
        const code = jsQR(imageData.data, imageData.width, imageData.height);
        if (code && code.data) {
          handleDecoded(code.data, 'QR Image');
        } else {
          setError(
            lang === 'am'
              ? 'በዚህ ምስል ውስጥ QR ኮድ አልተገኘም። ግልጽ የሆነ የQR ምስል ይሞክሩ።'
              : 'No QR code detected in that image. Try a clearer image or use a sample QR below.'
          );
        }
      };
      img.onerror = () => {
        setError('Could not decode the selected image file.');
      };
      if (typeof reader.result === 'string') {
        img.src = reader.result;
      }
    };
    reader.readAsDataURL(file);
  };

  const startCamera = async () => {
    setError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setError('Camera scanning is unavailable here. Upload a QR image instead.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      streamRef.current = stream;
      setCameraActive(true);

      const video = videoRef.current;
      if (video) {
        video.srcObject = stream;
        await video.play();
      }

      const scanFrame = () => {
        const v = videoRef.current;
        const c = canvasRef.current;
        if (!v || !c || !streamRef.current) return;
        if (v.readyState === v.HAVE_ENOUGH_DATA && v.videoWidth > 0) {
          c.width = v.videoWidth;
          c.height = v.videoHeight;
          const ctx = c.getContext('2d');
          if (ctx) {
            ctx.drawImage(v, 0, 0, c.width, c.height);
            const imgData = ctx.getImageData(0, 0, c.width, c.height);
            const code = jsQR(imgData.data, imgData.width, imgData.height);
            if (code && code.data) {
              handleDecoded(code.data, 'QR Camera');
              return;
            }
          }
        }
        rafRef.current = requestAnimationFrame(scanFrame);
      };

      rafRef.current = requestAnimationFrame(scanFrame);
    } catch {
      stopCamera();
      setError('Camera permission was blocked. Upload a QR image or test a sample payload below.');
    }
  };

  return (
    <div className="space-y-3 px-4 pb-4 pt-3">
      <canvas ref={canvasRef} className="hidden" aria-hidden="true" />
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          handleFileUpload(e.target.files?.[0]);
          e.target.value = '';
        }}
      />

      {/* Safety warning banner */}
      <div className="flex items-start gap-2 rounded-2xl border border-[#22D3C5]/25 bg-[#22D3C5]/10 p-3 text-[10.5px] leading-relaxed text-[#CCFBF1]">
        <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#5EEAD4]" />
        <span>{t.qrSafeNote}</span>
      </div>

      {/* Camera or Upload preview area */}
      <div className="overflow-hidden rounded-2xl border border-white/12 bg-[#071524]">
        {cameraActive ? (
          <div className="relative">
            <video
              ref={videoRef}
              playsInline
              muted
              className="h-44 w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-6 rounded-2xl border-2 border-[#22D3C5]/70" />
            <button
              type="button"
              onClick={stopCamera}
              className="absolute bottom-2.5 right-2.5 flex h-9 items-center gap-1.5 rounded-xl bg-[#040E1A]/90 px-3 text-[11px] font-semibold text-white"
            >
              <CameraOff className="h-3.5 w-3.5" />
              <span>Stop</span>
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center px-4 py-6 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#22D3C5]/30 bg-[#0D2B3D] text-[#5EEAD4]">
              <QrCode className="h-6 w-6" />
            </div>
            <p className="mt-2.5 text-xs font-semibold text-white">{t.qrTitle}</p>
            <p className="mt-1 text-[10.5px] text-[#8AA7B8]">{t.qrSubtitle}</p>
          </div>
        )}

        <div className="grid grid-cols-2 gap-2 border-t border-white/8 p-2.5">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex h-10 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0EA58A] to-[#22D3C5] px-2.5 text-[11px] font-bold text-[#021216] hover:brightness-110"
          >
            <Upload className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{t.uploadQr}</span>
          </button>
          <button
            type="button"
            onClick={cameraActive ? stopCamera : startCamera}
            className="flex h-10 items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-[#0E2438] px-2.5 text-[11px] font-semibold text-white hover:bg-[#153450]"
          >
            {cameraActive ? (
              <CameraOff className="h-3.5 w-3.5 shrink-0" />
            ) : (
              <Camera className="h-3.5 w-3.5 shrink-0" />
            )}
            <span>{cameraActive ? 'Stop Cam' : 'Use Camera'}</span>
          </button>
        </div>
      </div>

      {error && (
        <p role="alert" className="rounded-xl border border-[#EF4444]/35 bg-[#EF4444]/10 px-3 py-2 text-[10.5px] text-[#FCA5A5]">
          {error}
        </p>
      )}

      {lastDecoded && (
        <div className="rounded-xl border border-white/10 bg-[#081523] px-3 py-2">
          <div className="text-[10px] font-medium text-[#7C9CB0]">Last decoded QR payload</div>
          <p className="mt-0.5 break-all font-mono text-[10px] text-[#7CECE3]">{lastDecoded}</p>
        </div>
      )}

      {/* Sample QR payloads */}
      <div>
        <div className="mb-1.5 text-[11px] font-semibold text-white">
          {lang === 'am' ? 'የናሙና QR ኮዶችን ይፈትሹ' : 'Test Sample QR Payloads'}
        </div>
        <div className="space-y-1.5">
          {SAMPLE_QR_PAYLOADS.map((item) => {
            const color =
              item.risk === 'High'
                ? '#EF4444'
                : item.risk === 'Medium'
                  ? '#F59E0B'
                  : '#22C55E';
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => handleDecoded(item.payload, 'Sample QR')}
                className="inspo-glass-row flex min-h-[48px] w-full items-center justify-between gap-2 rounded-2xl border border-white/8 px-3 py-2 text-left transition-colors hover:border-[#22D3C5]/35"
              >
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-semibold text-white">{item.label}</div>
                  <div className="truncate font-mono text-[9.5px] text-[#7C9CB0]">{item.payload}</div>
                </div>
                <span
                  className="shrink-0 text-[10px] font-semibold"
                  style={{ color }}
                >
                  {item.risk}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
