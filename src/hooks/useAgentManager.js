import { useRef, useState } from "react";
import { createAgentManager, StreamType } from "@d-id/client-sdk";

const useAgentManager = (agentId, auth) => {
  const [agentManager, setAgentManager] = useState(null);
  const [connectionState, setConnectionState] = useState("disconnected");
  const [videoState, setVideoState] = useState("IDLE");
  const [agentActivityState, setAgentActivityState] = useState("IDLE");
  const [messages, setMessages] = useState([]);
  const [streamType, setStreamType] = useState(null);
  const [srcObject, setSrcObject] = useState(null);
  const [error, setError] = useState(null);
  const didInitRef = useRef(false);
  const callbacks = {
    onSrcObjectReady(value) {
      console.log("SrcObject Ready");
      setSrcObject(value);
      return value;
    },

    onConnectionStateChange(state) {
      console.log("Connection State: ", state);
      setConnectionState(state);
    },

    onVideoStateChange(state) {
      console.log("Video State: ", state);
      setVideoState(state);
    },

    onNewMessage(messages, type) {
      console.log("New Messages:", messages, type);
      setMessages([...messages]);
    },

    onAgentActivityStateChange(state) {
      console.log("Agent Activity State: ", state);
      setAgentActivityState(state);
    },

    onError(error, errorData) {
      console.log("Error:", error, "Error Data:", errorData);
      setError({ error, errorData });
    },
  };

  const initializeAgent = async () => {
    if (didInitRef.current) {
      console.log("Agent already initialized - skipping.");
      return;
    }
    didInitRef.current = true; // <-- prevents 2nd run in Strict Mode

    try {
      const streamOptions = { compatibilityMode: "on", fluent: true };
      const manager = await createAgentManager(agentId, {
        auth,
        callbacks,
        streamOptions,
      });

      setAgentManager(manager);
      console.log("Create Agent Manager: ", manager);

      console.log("Connecting to Agent ID: ", agentId);
      await manager.connect();

      const type = manager.getStreamType();
      setStreamType(type);
      console.log("Stream Type:", type);
    } catch (err) {
      console.error("Failed to initialize agent:", err);
      setError({ error: err, errorData: null });
    }
  };

  const speak = (text) => {
    if (agentManager && text && text.length > 2) {
      const result = agentManager.speak({
        type: "text",
        input: text,
      });
      console.log(`Speak: "${text}"`);
      return result;
    }
  };

  const chat = (text) => {
    if (agentManager && text) {
      const result = agentManager.chat(text);
      console.log(`Chat: ("${text}")`);
      return result;
    }
  };

  const interrupt = () => {
    if (agentManager) {
      const result = agentManager.interrupt({ type: "click" });
      console.log("Interrupt");
      return result;
    }
  };

  const rate = (messageID, score) => {
    if (agentManager) {
      const result = agentManager.rate(messageID, score);
      console.log(
        `Message ID: ${messageID} Rated:${score}\n`,
        "Result",
        result
      );
      return result;
    }
  };

  const reconnect = () => {
    if (agentManager) {
      const result = agentManager.reconnect();
      console.log("Reconnect");
      return result;
    }
  };

  const disconnect = () => {
    if (agentManager) {
      const result = agentManager.disconnect();
      console.log("Disconnect");
      return result;
    }
  };

  return {
    agentManager,
    connectionState,
    videoState,
    agentActivityState,
    messages,
    streamType,
    srcObject,
    error,
    StreamType,
    initializeAgent,
    speak,
    chat,
    interrupt,
    rate,
    reconnect,
    disconnect,
  };
};

export default useAgentManager;
