'use client';

import { useState, useRef } from 'react';
import { Camera, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

interface ScanReceiptButtonProps {
    onScanStart: () => void;
    onScanComplete: (text: string) => void;
    onScanError: (error: string) => void;
}

export default function ScanReceiptButton({ onScanStart, onScanComplete, onScanError }: ScanReceiptButtonProps) {
    const [isScanning, setIsScanning] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Reset input so validation triggers if same file selected again (rare case but good practice)
        e.target.value = '';

        try {
            setIsScanning(true);
            onScanStart();

            const { createWorker } = await import('tesseract.js');
            const worker = await createWorker('eng+ind'); // Support English and Indonesian

            const { data: { text } } = await worker.recognize(file);
            await worker.terminate();

            onScanComplete(text);
        } catch (err) {
            console.error('OCR Error:', err);
            const errorMessage = err instanceof Error ? err.message : 'Gagal memproses gambar';
            onScanError(errorMessage);
            toast.error('Gagal membaca struk. Pastikan gambar jelas.');
        } finally {
            setIsScanning(false);
        }
    };

    const handleClick = () => {
        fileInputRef.current?.click();
    };

    return (
        <>
            <input
                type="file"
                accept="image/*"
                capture="environment" // Prefer rear camera on mobile
                className="hidden"
                ref={fileInputRef}
                onChange={handleFileChange}
            />

            <button
                onClick={handleClick}
                disabled={isScanning}
                className={`group flex w-full items-center justify-center gap-3 rounded-xl border-3 border-black bg-white py-4 px-6 font-bold text-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all hover:-translate-y-1 hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] active:translate-y-0 active:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] disabled:cursor-not-allowed disabled:opacity-70`}
            >
                {isScanning ? (
                    <>
                        <Loader2 size={24} className="animate-spin" />
                        <span>Processing...</span>
                    </>
                ) : (
                    <>
                        <Camera size={24} strokeWidth={3} />
                        <span className="text-lg uppercase tracking-wide">Scan Struk</span>
                    </>
                )}
            </button>
        </>
    );
}
