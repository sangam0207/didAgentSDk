
import { useState, useEffect, useRef } from 'react';
import useAgentManager from './hooks/useAgentManager';
import useSpeechRecognition from './hooks/useSpeechRecognition';
const App = () => {
 
  const agentId = 'v2_agt_HBE0wFIO';
  const auth = {
    type: 'key',
    clientKey: 'YXV0aDB8NjZkMWRjOGE3ZGM3MzBhZTllYTYzY2E5OkVaMVNrZURKMnV6dFFvSHFwNk9vYg==',
  };

  const {
    agentManager,
    connectionState,
    videoState,
    agentActivityState,
    messages,
    streamType,
    srcObject,
    StreamType,
    initializeAgent,
    speak,
    chat,
    interrupt,
    rate,
   
  } = useAgentManager(agentId, auth);

  const { isRecognizing, startRecognition, stopRecognition } = useSpeechRecognition();

  const [textInput, setTextInput] = useState('');
  const [selectedMode, setSelectedMode] = useState('chat');
  const [isConnected, setIsConnected] = useState(false);

  const streamVideoRef = useRef(null);
  const idleVideoRef = useRef(null);
  const answersRef = useRef(null);

  // Initialize agent 
  useEffect(() => {
    if (agentId && auth.clientKey) {
      initializeAgent();
    }
  }, []);

  useEffect(() => {
    if (connectionState === 'connected') {
      setIsConnected(true);
    } else if (connectionState === 'disconnected' || connectionState === 'closed') {
      setIsConnected(false);
    }
  }, [connectionState]);

  // Handle video source object
  useEffect(() => {
    if (srcObject && streamVideoRef.current) {
      streamVideoRef.current.srcObject = srcObject;
    }
  }, [srcObject]);
  useEffect(() => {
    if (streamVideoRef.current) {
        if (videoState === 'START') {
            streamVideoRef.current.srcObject = srcObject;
            streamVideoRef.current.muted = false;
            streamVideoRef.current.play().catch(err => console.warn("Play error", err));
        } else {
            streamVideoRef.current.muted = false; 
        }
    }
}, [videoState, srcObject]);

  // Handle video state changes
  useEffect(() => {
    if (streamType === StreamType.Fluent) {
      if (videoState === 'START') {
        if (streamVideoRef.current && idleVideoRef.current) {
          streamVideoRef.current.style.opacity = '1';
          idleVideoRef.current.style.opacity = '0';
        }
      }
    } else {
      if (videoState === 'START') {
        if (streamVideoRef.current && idleVideoRef.current) {
          streamVideoRef.current.muted = false;
          streamVideoRef.current.srcObject = srcObject;
          idleVideoRef.current.style.opacity = '0';
          streamVideoRef.current.style.opacity = '1';
        }
      } else {
        if (streamVideoRef.current && idleVideoRef.current) {
          streamVideoRef.current.muted = true;
          idleVideoRef.current.style.opacity = '1';
          streamVideoRef.current.style.opacity = '0';
        }
      }
    }
  }, [videoState, streamType, srcObject]);

  // Auto-scroll messages
  useEffect(() => {
    if (answersRef.current) {
      answersRef.current.scrollTo({
        top: answersRef.current.scrollHeight + 50,
        behavior: 'smooth',
      });
    }
  }, [messages]);

  // Keyboard event handlers
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        handleAction();
      } else if (event.key === 'Tab') {
        event.preventDefault();
        switchModes();
      }
    };

    if (isConnected) {
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }
  }, [isConnected, textInput, selectedMode]);

  const handleAction = () => {
    if (!textInput.trim()) return;

    if (selectedMode === 'chat') {
      chat(textInput);
    } else if (selectedMode === 'speak') {
      speak(textInput);
    }
    setTextInput('');
  };

  const switchModes = () => {
    setSelectedMode((prev) => (prev === 'chat' ? 'speak' : 'chat'));
  };

  const handleSpeechRecognition = () => {
    if (isRecognizing) {
      stopRecognition();
    } else {
      setTextInput('');
      startRecognition(
        (transcript) => {
          setTextInput((prev) => prev + transcript);
        },
        () => {
          
        }
      );
    }
  };

  const handleRate = (messageId, score) => {
    rate(messageId, score);
  };

  const renderMessage = (message, index) => {
    if (message.role === 'assistant') {
      return (
        <div key={message.id || index} className="flex justify-start mb-4">
          <div className="max-w-3/4 bg-white border border-gray-300 rounded-tr-2xl rounded-bl-2xl rounded-br-2xl p-3 relative">
            <div className="text-left">{message.content}</div>
            {message.id && message.id !== 'greeting' && (
              <div className="flex justify-end mt-2 space-x-1">
                <button
                  onClick={() => handleRate(message.id, 1)}
                  className="p-1 hover:bg-gray-100 rounded"
                  title="Rate positive"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="none">
                    <path fill="currentcolor" d="m11.986 7.1-.41-.071.41.07Zm-.392 2.266-.41-.07.41.07Zm-7.406 2.34-.415.036.415-.036Zm-.452-5.218.416-.036-.416.036Zm4.372-3.257.411.067-.41-.067ZM7.74 5.478l.411.067-.41-.067Zm-3.685.229-.272-.316.272.316Zm.799-.69.272.317-.272-.316Zm1.323-2.03-.404-.104.404.105ZM6.44 1.97l.403.105-.403-.105Zm.93-.492-.128.397.128-.397Zm.08.026.128-.397-.128.397ZM5.812 3.921l.368.196-.368-.196Zm2.246-1.787-.403.105.403-.105ZM6.82 1.515l-.18-.375.18.375Zm-4.28 10.743-.414.036.415-.036ZM2 6.016l.415-.036a.417.417 0 0 0-.832.036H2Zm9.576 1.013-.392 2.266.82.142.393-2.266-.821-.142Zm-3.884 5.107H5.109v.833h2.583v-.833Zm-3.09-.465-.45-5.219-.83.072.45 5.218.83-.071Zm6.582-2.376c-.282 1.629-1.75 2.84-3.492 2.84v.834c2.125 0 3.958-1.483 4.313-3.532l-.821-.142ZM7.697 3.164 7.33 5.41l.822.134.368-2.247-.822-.134Zm-3.37 2.858.799-.688-.544-.632-.8.689.545.631Zm2.253-2.93.264-1.018-.806-.21-.265 1.02.807.209Zm.663-1.218.081.026.255-.794-.08-.026-.256.794ZM6.18 4.117c.173-.325.308-.668.4-1.024l-.807-.21a3.821 3.821 0 0 1-.328.841l.735.393ZM7.324 1.9c.17.054.291.186.33.34l.807-.21a1.325 1.325 0 0 0-.882-.924l-.255.794Zm-.48.174A.286.286 0 0 1 7 1.89l-.362-.75a1.119 1.119 0 0 0-.6.725l.806.209ZM7 1.89a.331.331 0 0 1 .243-.016l.255-.794a1.164 1.164 0 0 0-.86.06L7 1.89Zm1.196 4.543h2.879v-.834H8.196v.834Zm-5.241 5.79-.54-6.243-.83.072.54 6.242.83-.071Zm-.538.059V6.016h-.834v6.266h.834Zm-.292.012a.146.146 0 0 1 .145-.158v.833c.404 0 .72-.345.685-.746l-.83.071Zm6.394-8.996c.07-.422.05-.854-.058-1.268l-.806.21c.078.301.093.616.042.924l.822.134Zm-3.41 8.838a.509.509 0 0 1-.506-.465l-.83.071c.06.694.64 1.227 1.336 1.227v-.833Zm.017-6.802c.378-.326.785-.713 1.054-1.217l-.735-.393c-.193.36-.5.665-.863.978l.544.632Zm7.27 1.837a1.342 1.342 0 0 0-1.321-1.572v.834c.315 0 .555.284.5.596l.822.142ZM2.27 12.136c.082 0 .147.066.147.146h-.834c0 .379.307.687.687.687v-.833ZM7.33 5.41a.88.88 0 0 0 .867 1.022v-.834a.046.046 0 0 1-.045-.054l-.822-.134ZM4.152 6.452a.51.51 0 0 1 .175-.43l-.544-.631a1.343 1.343 0 0 0-.462 1.133l.83-.072Z"/>
                  </svg>
                </button>
                <button
                  onClick={() => handleRate(message.id, -1)}
                  className="p-1 hover:bg-gray-100 rounded transform rotate-180"
                  title="Rate negative"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="none">
                    <path fill="currentcolor" d="m11.986 7.1-.41-.071.41.07Zm-.392 2.266-.41-.07.41.07Zm-7.406 2.34-.415.036.415-.036Zm-.452-5.218.416-.036-.416.036Zm4.372-3.257.411.067-.41-.067ZM7.74 5.478l.411.067-.41-.067Zm-3.685.229-.272-.316.272.316Zm.799-.69.272.317-.272-.316Zm1.323-2.03-.404-.104.404.105ZM6.44 1.97l.403.105-.403-.105Zm.93-.492-.128.397.128-.397Zm.08.026.128-.397-.128.397ZM5.812 3.921l.368.196-.368-.196Zm2.246-1.787-.403.105.403-.105ZM6.82 1.515l-.18-.375.18.375Zm-4.28 10.743-.414.036.415-.036ZM2 6.016l.415-.036a.417.417 0 0 0-.832.036H2Zm9.576 1.013-.392 2.266.82.142.393-2.266-.821-.142Zm-3.884 5.107H5.109v.833h2.583v-.833Zm-3.09-.465-.45-5.219-.83.072.45 5.218.83-.071Zm6.582-2.376c-.282 1.629-1.75 2.84-3.492 2.84v.834c2.125 0 3.958-1.483 4.313-3.532l-.821-.142ZM7.697 3.164 7.33 5.41l.822.134.368-2.247-.822-.134Zm-3.37 2.858.799-.688-.544-.632-.8.689.545.631Zm2.253-2.93.264-1.018-.806-.21-.265 1.02.807.209Zm.663-1.218.081.026.255-.794-.08-.026-.256.794ZM6.18 4.117c.173-.325.308-.668.4-1.024l-.807-.21a3.821 3.821 0 0 1-.328.841l.735.393ZM7.324 1.9c.17.054.291.186.33.34l.807-.21a1.325 1.325 0 0 0-.882-.924l-.255.794Zm-.48.174A.286.286 0 0 1 7 1.89l-.362-.75a1.119 1.119 0 0 0-.6.725l.806.209ZM7 1.89a.331.331 0 0 1 .243-.016l.255-.794a1.164 1.164 0 0 0-.86.06L7 1.89Zm1.196 4.543h2.879v-.834H8.196v.834Zm-5.241 5.79-.54-6.243-.83.072.54 6.242.83-.071Zm-.538.059V6.016h-.834v6.266h.834Zm-.292.012a.146.146 0 0 1 .145-.158v.833c.404 0 .72-.345.685-.746l-.83.071Zm6.394-8.996c.07-.422.05-.854-.058-1.268l-.806.21c.078.301.093.616.042.924l.822.134Zm-3.41 8.838a.509.509 0 0 1-.506-.465l-.83.071c.06.694.64 1.227 1.336 1.227v-.833Zm.017-6.802c.378-.326.785-.713 1.054-1.217l-.735-.393c-.193.36-.5.665-.863.978l.544.632Zm7.27 1.837a1.342 1.342 0 0 0-1.321-1.572v.834c.315 0 .555.284.5.596l.822.142ZM2.27 12.136c.082 0 .147.066.147.146h-.834c0 .379.307.687.687.687v-.833ZM7.33 5.41a.88.88 0 0 0 .867 1.022v-.834a.046.046 0 0 1-.045-.054l-.822-.134ZM4.152 6.452a.51.51 0 0 1 .175-.43l-.544-.631a1.343 1.343 0 0 0-.462 1.133l.83-.072Z"/>
                  </svg>
                </button>
              </div>
            )}
          </div>
        </div>
      );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="flex p-8 pb-0">
        <h1 className="text-left text-gray-800 text-2xl font-bold tracking-tight flex items-center">
          <img
            src="https://studio.d-id.com/assets/did_logo_dark-17fd213e.svg"
            alt="D-ID"
            className="w-12 h-12 mr-2"
          />
          Agents SDK Demo
        </h1>
      </header>
      <div className="flex flex-col items-center mx-auto w-1/2 text-center">
        <div className="flex flex-col items-center mb-4">
          <span className="text-xl font-medium">
            {agentManager?.agent?.preview_name || 'Your Agent'}
          </span>
          {/* <span className={`text-sm ${status.color}`}>{status.text}</span> */}
        </div>
        <h3>{connectionState}</h3>
        <div
          className="relative w-full aspect-video overflow-hidden bg-center bg-no-repeat bg-contain mb-4"
          style={{
            filter: connectionState === 'connecting' ? 'blur(5px)' : 'none',
            backgroundImage: agentManager?.agent?.presenter?.thumbnail
              ? `url(${agentManager.agent.presenter.thumbnail})`
              : 'none',
          }}
        >
          <video
            ref={streamVideoRef}
            autoPlay
            loop
            className="absolute inset-0 w-full h-full object-cover"
            style={{ opacity: videoState === 'START' && streamType !== StreamType.Fluent ? 1 : 0 }}
          />
          <video
            ref={idleVideoRef}
            autoPlay
            loop
            src={agentManager?.agent?.presenter?.idle_video}
            className="absolute inset-0 w-full h-full object-cover"
            style={{
              opacity: connectionState === 'connecting' ? 1 : videoState === 'START' && streamType !== StreamType.Fluent ? 0 : 1,
            }}
          />
        </div>
        <div className="flex justify-center mb-4">
          <input
            type="radio"
            id="chatOption"
            name="option"
            value="chat"
            checked={selectedMode === 'chat'}
            onChange={() => setSelectedMode('chat')}
            className="hidden"
          />
          <label
            htmlFor="chatOption"
            className={`cursor-pointer px-6 py-2 mx-2 rounded-lg font-semibold border transition-colors ${
              selectedMode === 'chat'
                ? 'bg-gray-200 text-gray-800 border-gray-300'
                : 'bg-white text-gray-500 border-gray-300 hover:bg-gray-50'
            }`}
            title="agentManager.chat() -> Communicate with your Agent (D-ID LLM)"
          >
            Chat
          </label>
          
          <input
            type="radio"
            id="speakOption"
            name="option"
            value="speak"
            checked={selectedMode === 'speak'}
            onChange={() => setSelectedMode('speak')}
            className="hidden"
          />
          <label
            htmlFor="speakOption"
            className={`cursor-pointer px-6 py-2 mx-2 rounded-lg font-semibold border transition-colors ${
              selectedMode === 'speak'
                ? 'bg-gray-200 text-gray-800 border-gray-300'
                : 'bg-white text-gray-500 border-gray-300 hover:bg-gray-50'
            }`}
            title="agentManager.speak() -> Streaming API (Repeats the input)"
          >
            Speak
          </label>
        </div>
        <div className="w-full mb-4">
          <div className="h-13 bg-white bg-opacity-60 rounded-lg flex items-center justify-center gap-3 p-4">
            <textarea
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder="Write something – 'Chat' replies, 'Speak' repeats."
              className="flex-1 border-none outline-none resize-none bg-transparent text-base leading-5 mt-2"
              rows={1}
              autoFocus
            />
            
            <button
              onClick={handleSpeechRecognition}
              disabled={!isConnected}
              className={`h-9 aspect-square rounded-full flex items-center justify-center shadow-sm transition-colors ${
                isRecognizing ? 'bg-black text-white' : 'bg-gray-200 text-black hover:bg-gray-100'
              } ${!isConnected ? 'opacity-30 cursor-not-allowed' : 'cursor-pointer'}`}
              title="Speech to Text - Web Speech API (MDN)"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path stroke="currentColor" strokeWidth="1.5" d="M7 8a5 5 0 0 1 10 0v3a5 5 0 0 1-10 0V8Z"/>
                <path stroke="currentColor" strokeLinecap="round" strokeWidth="1.5" d="M11 8h2M10 11h4M20 10v1a8 8 0 1 1-16 0v-1M12 19v3"/>
              </svg>
            </button>

            {agentActivityState === 'TALKING' ? (
              <button
                onClick={interrupt}
                className="h-9 aspect-square bg-black text-white rounded-full flex items-center justify-center shadow-sm cursor-pointer"
                title="Interrupt"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="white" xmlns="http://www.w3.org/2000/svg">
                  <path
                    d="M2 12C2 7.28595 2 4.92893 3.46447 3.46447C4.92893 2 7.28595 2 12 2C16.714 2 19.0711 2 20.5355 3.46447C22 4.92893 22 7.28595 22 12C22 16.714 22 19.0711 20.5355 20.5355C19.0711 22 16.714 22 12 22C7.28595 22 4.92893 22 3.46447 20.5355C2 19.0711 2 16.714 2 12Z"
                    stroke="currentcolor"
                    strokeWidth="1.5"
                  />
                </svg>
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;

