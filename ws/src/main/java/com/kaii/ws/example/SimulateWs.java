package com.kaii.ws.example;

import java.util.Scanner;
import org.springframework.boot.CommandLineRunner;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Component; // ← ADD THIS

import com.kaii.ws.dto.Message;

@Component // ← ADD THIS
public class SimulateWs implements CommandLineRunner { 
    private final SimpMessagingTemplate messagingTemplate;

    public SimulateWs(SimpMessagingTemplate messagingTemplate) {
        this.messagingTemplate = messagingTemplate;
    }

    @Override
    public void run(String... args) throws Exception {
        try (Scanner sc = new Scanner(System.in)) {
            System.out.println("WebSocket Simulator************************"); 
            System.out.println("Type a message and press Enter to sent.....");

            while (sc.hasNextLine()) {
                String input = sc.nextLine().trim();
                if (input.isBlank()) continue;

                Message msg = new Message(input, "SERVER");
                messagingTemplate.convertAndSend("/topic/channel1", msg);
                System.out.println("*************************server sent a message:" + input);
            }
        }
    }
}