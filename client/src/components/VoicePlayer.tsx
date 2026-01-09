import { Volume2, VolumeX, Pause } from "lucide-react";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";

interface VoicePlayerProps {
  text: string;
  autoPlay?: boolean;
}

export function VoicePlayer({ text, autoPlay = false }: VoicePlayerProps) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    // Clean up on unmount
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  const speak = () => {
    if (!('speechSynthesis' in window)) {
      alert('Text-to-speech not supported in your browser');
      return;
    }

    // Stop if already speaking
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      setIsPaused(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    
    // Configure voice for patient-friendly delivery
    utterance.rate = 0.85; // Slower, calm pace
    utterance.pitch = 1.0;
    utterance.volume = 1.0;
    utterance.lang = 'en-US';

    // Try to select a calm, natural voice
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice = voices.find(voice => 
      voice.lang.startsWith('en') && 
      (voice.name.includes('Female') || voice.name.includes('Natural'))
    );
    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => {
      setIsSpeaking(false);
      setIsPaused(false);
    };
    utterance.onerror = () => {
      setIsSpeaking(false);
      setIsPaused(false);
    };

    window.speechSynthesis.speak(utterance);
  };

  const pause = () => {
    if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
      window.speechSynthesis.pause();
      setIsPaused(true);
    } else if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={speak}
        className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
          isSpeaking
            ? 'bg-red-50 text-red-600 border border-red-200 hover:bg-red-100'
            : 'bg-blue-50 text-blue-600 border border-blue-200 hover:bg-blue-100'
        }`}
      >
        {isSpeaking ? (
          <>
            <VolumeX className="w-4 h-4" />
            Stop Reading
          </>
        ) : (
          <>
            <Volume2 className="w-4 h-4" />
            Read Aloud
          </>
        )}
      </motion.button>

      {isSpeaking && (
        <motion.button
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={pause}
          className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100 transition-all"
        >
          <Pause className="w-4 h-4" />
          {isPaused ? 'Resume' : 'Pause'}
        </motion.button>
      )}
    </div>
  );
}
