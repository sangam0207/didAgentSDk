
import { useState, useEffect } from 'react';
const useSpeechRecognition = () => {
  const [isRecognizing, setIsRecognizing] = useState(false);
  const [recognition, setRecognition] = useState(null);

  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognitionInstance = new SpeechRecognition();
      recognitionInstance.lang = "en-US";
      recognitionInstance.continuous = true;
      setRecognition(recognitionInstance);
    }
  }, []);

  const startRecognition = (onResult, onEnd) => {
    if (recognition && !isRecognizing) {
      recognition.onresult = (event) => {
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            onResult(event.results[i][0].transcript);
          }
        }
      };
      
      recognition.onend = () => {
        setIsRecognizing(false);
        onEnd && onEnd();
      };
      
      recognition.start();
      setIsRecognizing(true);
    }
  };

  const stopRecognition = () => {
    if (recognition && isRecognizing) {
      recognition.stop();
      setIsRecognizing(false);
    }
  };

  return { isRecognizing, startRecognition, stopRecognition };
};

export default useSpeechRecognition;