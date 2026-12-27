"use client";

import { useEffect, useRef, useState } from "react";

interface Message {
  role: "user" | "assistant";
  content: string;
  image?: string;
}

const SUGGESTIONS = [
  "Why is my moisture dropping fast?",
  "Best time to water today?",
  "Signs of overwatering?",
  "How to improve water retention?",
];

export default function AssistantPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Hi, I'm Soilify AI.\n\nI can help with irrigation timing, plant health, soil questions, and more.\n\nYou can also send me a photo of your plants or soil and I'll analyze what I see.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [image, setImage] = useState<{ base64: string; mediaType: string; preview: string } | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const textRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (messages.length > 1) bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      const [meta, base64] = dataUrl.split(",");
      const mediaType = meta.match(/:(.*?);/)?.[1] ?? "image/jpeg";
      setImage({ base64, mediaType, preview: dataUrl });
    };
    reader.readAsDataURL(file);
  };

  const send = async (text?: string) => {
    const content = text ?? input.trim();
    if (!content && !image) return;

    const userMessage: Message = {
      role: "user",
      content: content || "What do you see in this image?",
      image: image?.preview,
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput("");
    setLoading(true);
    const sentImage = image;
    setImage(null);
    if (fileRef.current) fileRef.current.value = "";

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: newMessages.map((m) => ({ role: m.role, content: m.content })),
          image: sentImage ? { base64: sentImage.base64, mediaType: sentImage.mediaType } : undefined,
        }),
      });
      const json = await res.json();
      setMessages((prev) => [...prev, {
        role: "assistant",
        content: json.reply ?? "Sorry, something went wrong.",
      }]);
    } catch {
      setMessages((prev) => [...prev, {
        role: "assistant",
        content: "Network error. Please try again.",
      }]);
    }
    setLoading(false);
  };

  return (
    <main className="d-wrap d-chat">
      <div className="d-chat-log">
        {messages.length === 1 && (
          <div className="d-chat-intro">
            <h1>Ask about your farm</h1>
            <p>
              Ask about watering, soil or a plant that looks off. You can add a photo too. Answers come from AI, so
              double-check anything that would cost you a crop.
            </p>
            <ul>
              {SUGGESTIONS.map((s) => <li key={s}><button onClick={() => send(s)} disabled={loading}>{s}</button></li>)}
            </ul>
          </div>
        )}

        {messages.slice(1).map((m, i) => (
          <div key={i} className={`d-msgrow is-${m.role}`}>
            {/* eslint-disable-next-line @next/next/no-img-element -- local preview of the user's own photo */}
            {m.image && <img src={m.image} alt="Photo you sent" />}
            <p>{m.content}</p>
          </div>
        ))}
        {loading && <p className="d-fine" role="status">Working on an answer…</p>}
        <div ref={bottomRef} />
      </div>

      <form className="d-ask" onSubmit={(e) => { e.preventDefault(); send(); }}>
        {image && (
          <div className="d-attached">
            {/* eslint-disable-next-line @next/next/no-img-element -- local preview */}
            <img src={image.preview} alt="Photo to send" />
            <button type="button" className="d-textbtn" onClick={() => setImage(null)}>Remove photo</button>
          </div>
        )}
        <div className="d-ask-row">
          <textarea
            ref={textRef}
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              e.target.style.height = "auto";
              e.target.style.height = Math.min(e.target.scrollHeight, 140) + "px";
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); }
            }}
            placeholder="Type your question"
            aria-label="Your question"
            rows={1}
          />
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleImage} />
          <button type="button" className="btn-secondary" onClick={() => fileRef.current?.click()}>Add photo</button>
          <button type="submit" className="btn-primary" disabled={loading || (!input.trim() && !image)}>Send</button>
        </div>
      </form>
    </main>
  );
}
