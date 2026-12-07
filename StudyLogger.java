import java.io.BufferedReader;
import java.io.FileReader;
import java.io.FileWriter;
import java.io.IOException;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Scanner;

public class StudyLogger {
    private static final String LOG_FILE = "study_log.txt";

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        boolean running = true;

        while (running) {
            System.out.println("\n=== Study Logger ===");
            System.out.println("1. Log a study session");
            System.out.println("2. View all logs");
            System.out.println("3. Exit");
            System.out.print("Choose an option (1-3): ");

            String choice = scanner.nextLine().trim();

            switch (choice) {
                case "1":
                    logSession(scanner);
                    break;
                case "2":
                    viewLogs();
                    break;
                case "3":
                    running = false;
                    System.out.println("Exiting Study Logger. Keep going!");
                    break;
                default:
                    System.out.println("Invalid option. Enter 1, 2, or 3.");
            }
        }

        scanner.close();
    }

    private static void logSession(Scanner scanner) {
        System.out.print("Subject/Topic (e.g., DBMS, OS, CodeChef): ");
        String subject = scanner.nextLine().trim();

        System.out.print("Minutes spent: ");
        String minutes = scanner.nextLine().trim();

        System.out.print("Short note: ");
        String note = scanner.nextLine().trim();

        String timestamp = LocalDateTime.now()
                .format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm"));
        String entry = String.format("[%s] %s (%s mins) - %s%n",
                timestamp, subject, minutes, note);

        try (FileWriter writer = new FileWriter(LOG_FILE, true)) {
            writer.write(entry);
            System.out.println("Saved to " + LOG_FILE);
        } catch (IOException e) {
            System.out.println("Error writing to file: " + e.getMessage());
        }
    }

    private static void viewLogs() {
        System.out.println("\n--- Saved Study Logs ---");
        try (BufferedReader reader = new BufferedReader(new FileReader(LOG_FILE))) {
            String line;
            boolean hasLines = false;
            while ((line = reader.readLine()) != null) {
                System.out.println(line);
                hasLines = true;
            }
            if (!hasLines) {
                System.out.println("No logs yet.");
            }
        } catch (IOException e) {
            System.out.println("No log file found yet. Log a session first!");
        }
    }
}