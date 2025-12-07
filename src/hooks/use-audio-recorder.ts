import { useState, useRef, useCallback } from "react";
import { toast } from "sonner";

export function useAudioRecorder() {
    // UI durumunu yönetmek için State
    const [isRecording, setIsRecording] = useState(false);

    // Kaydediciyi React render döngüsünden korumak için Ref (KASA)
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const chunksRef = useRef<Blob[]>([]);

    const startRecording = useCallback(async () => {
        try {
            // 1. İzin iste ve akışı al
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

            // 2. MediaRecorder'ı oluştur ve Ref'e kilitle (Kaybolmasını önler)
            const mediaRecorder = new MediaRecorder(stream);
            mediaRecorderRef.current = mediaRecorder;
            chunksRef.current = [];

            // 3. Veri geldikçe depola
            mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    chunksRef.current.push(event.data);
                }
            };

            // 4. Kaydı başlat ve UI'ı güncelle
            mediaRecorder.start();
            setIsRecording(true);

        } catch (error) {
            console.error("Mikrofon erişim hatası:", error);
            toast.error("Mikrofon izni gerekli.");
        }
    }, []);

    const stopRecording = useCallback((): Promise<Blob | null> => {
        return new Promise((resolve) => {
            const mediaRecorder = mediaRecorderRef.current;

            // Güvenlik Kontrolü: Kaydedici yoksa veya zaten durmuşsa işlem yapma
            if (!mediaRecorder || mediaRecorder.state === "inactive") {
                setIsRecording(false); // UI State'ini düzelt
                resolve(null);
                return;
            }

            // Durdurma emri verildiğinde çalışacak blok
            mediaRecorder.onstop = () => {
                // Tüm parçaları birleştir (WebM formatında)
                const audioBlob = new Blob(chunksRef.current, { type: "audio/webm" });

                // Temizlik: Mikrofon ışığını söndür (Memory Leak önleme)
                mediaRecorder.stream.getTracks().forEach((track) => track.stop());

                // Değişkenleri sıfırla
                chunksRef.current = [];
                setIsRecording(false);

                // Sonucu teslim et
                resolve(audioBlob);
            };

            // Asıl durdurma komutu
            mediaRecorder.stop();
        });
    }, []);

    return {
        isRecording,
        startRecording,
        stopRecording,
    };
}