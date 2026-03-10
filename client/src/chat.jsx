import { useState, useEffect, useRef } from "react";
import SockJS from "sockjs-client";
import { Client } from "@stomp/stompjs";

const Chat = () => {
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState("");
    const clientRef = useRef(null);

    useEffect(() => {
        const client = new Client({
            webSocketFactory: () => new SockJS("http://localhost:8080/ws"),
            reconnectDelay: 5000,

            onConnect: () => {
                console.log("Connected to WebSocket");

                client.subscribe("/topic/channel1", (message) => {
                    const body = JSON.parse(message.body);
                    setMessages((prev) => [...prev, body]);
                });
            },

            onStompError: (frame) => {
                console.error("Broker error:", frame.headers["message"]);
            }
        });

        client.activate();
        clientRef.current = client;

        return () => {
            client.deactivate();
        };
    }, []);

    const sendMessage = () => {
        if (!input.trim() || !clientRef.current) return;

        const msg = {
            content: input,
            sender: "CLIENT"
        };

        clientRef.current.publish({
            destination: "/app/send", // matches @MessageMapping("/send")
            body: JSON.stringify(msg),
        });

        setInput("");
    };

    return (
        <div style={{ padding: "20px", maxWidth: "400px" }}>
            <h3>WebSocket Chat</h3>

            <div
                style={{
                    border: "1px solid #ccc",
                    height: "200px",
                    overflowY: "auto",
                    marginBottom: "10px",
                    padding: "10px"
                }}
            >
                {messages.length === 0 ? (
                    <p>No messages yet...</p>
                ) : (
                    messages.map((m, i) => (
                        <p key={i}>
                            <strong>{m.sender}:</strong> {m.content}
                        </p>
                    ))
                )}
            </div>

            <div style={{ display: "flex", gap: "8px" }}>
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Type a message..."
                    style={{ flex: 1, padding: "8px" }}
                />
                <button onClick={sendMessage}>Send</button>
            </div>
        </div>
    );
};

export default Chat;