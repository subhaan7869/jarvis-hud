import React, { useState, useEffect } from "react";
import "./App.css";
import SpeechRecognition, { useSpeechRecognition } from "react-speech-recognition";
import { useSpeechSynthesis } from "react-speech-kit";

function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const { speak } = useSpeechSynthesis();
  const { transcript, listening, resetTranscript } = useSpeechRecognition();

  const API_KEY = import.meta.env.VITE_OPENAI_API_KEY;

  useEffect(() => {
    if (transcript && !listening) {
      handleSend(transcript);
      resetTranscript();
    }
  }, [transcript, listening]);

  async function handleSend(customInput) {
    const userInput = customInput || input;
    if (!userInput.trim()) return;
    const newMessages = [...messages, { role: "user", content: userInput }];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${API_KEY}`,
        },
        body: JSON.stringify({
          model: "gpt-4o",
          messages: newMessages,
        }),
      });

      const data = await response.json();
      const reply = data.choices?.[0]?.message?.content || "Error: no response.";
      setMessages([...newMessages, { role: "assistant", content: reply }]);
      speak({ text: reply });
    } catch (err) {
      console.error("OpenAI error:", err);
      setMessages([...newMessages, { role: "assistant", content: "Error connecting to OpenAI." }]);
      speak({ text: "I encountered an error connecting to OpenAI, sir." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="hud-container">
      <div className="hud-overlay"></div>
      <h1 className="hud-title">J.A.R.V.I.S ONLINE</h1>

      <div className="radar"></div>

      <div className="chat-box">
        {messages.map((msg, i) => (
          <div key={i} className={`msg ${msg.role}`}>
            <strong>{msg.role === "user" ? "You" : "Jarvis"}:</strong> {msg.content}
          </div>
        ))}
        {loading && <div className="msg assistant">Jarvis is thinking...</div>}
      </div>

      <div className="input-box">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Speak or type your command, sir..."
        />
        <button onClick={() => handleSend()}>Send</button>
        <button onClick={() => SpeechRecognition.startListening({ continuous: false })}>
          🎤 {listening ? "Listening..." : "Speak"}
        </button>
      </div>
    </div>
  );
}

export default App;
