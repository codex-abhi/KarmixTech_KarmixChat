<?php
mysqli_report(MYSQLI_REPORT_OFF);
$host = getenv('KARMIX_DB_HOST') ?: 'localhost';
$username = getenv('KARMIX_DB_USER') ?: 'root';
$password = getenv('KARMIX_DB_PASSWORD') ?: '123456789';
$database = getenv('KARMIX_DB_NAME') ?: 'karmixchat';
$port = (int)(getenv('KARMIX_DB_PORT') ?: 3306);

$conn = @new mysqli($host, $username, $password, '', $port);
if ($conn->connect_errno) { http_response_code(500); die('MySQL connection failed. Check MySQL service and credentials.'); }
$conn->set_charset('utf8mb4');
$conn->query("CREATE DATABASE IF NOT EXISTS `" . $conn->real_escape_string($database) . "` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
$conn->select_db($database);

$conn->query("CREATE TABLE IF NOT EXISTS users (
 id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(100) NOT NULL, email VARCHAR(150) NOT NULL UNIQUE,
 password VARCHAR(255) NOT NULL, profile_image VARCHAR(255) DEFAULT NULL,
 status ENUM('online','offline') DEFAULT 'offline', last_seen TIMESTAMP NULL DEFAULT NULL,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");

$conn->query("CREATE TABLE IF NOT EXISTS conversations (
 id INT AUTO_INCREMENT PRIMARY KEY, user_one INT NOT NULL, user_two INT NOT NULL,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 FOREIGN KEY(user_one) REFERENCES users(id) ON DELETE CASCADE, FOREIGN KEY(user_two) REFERENCES users(id) ON DELETE CASCADE,
 INDEX idx_conv_users(user_one,user_two)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");

$col = $conn->query("SHOW COLUMNS FROM conversations LIKE 'updated_at'");
if ($col && $col->num_rows === 0) { $conn->query("ALTER TABLE conversations ADD COLUMN updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP"); }

$conn->query("CREATE TABLE IF NOT EXISTS messages (
 id INT AUTO_INCREMENT PRIMARY KEY, conversation_id INT NOT NULL, sender_id INT NOT NULL, message TEXT NOT NULL,
 is_read TINYINT(1) DEFAULT 0, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY(conversation_id) REFERENCES conversations(id) ON DELETE CASCADE, FOREIGN KEY(sender_id) REFERENCES users(id) ON DELETE CASCADE,
 INDEX idx_messages_conversation(conversation_id), INDEX idx_messages_sender(sender_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");

$conn->query("CREATE TABLE IF NOT EXISTS ai_conversations (
 id INT AUTO_INCREMENT PRIMARY KEY, user_id INT NOT NULL, title VARCHAR(255) NOT NULL,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE, INDEX idx_ai_user(user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");

$conn->query("CREATE TABLE IF NOT EXISTS ai_messages (
 id INT AUTO_INCREMENT PRIMARY KEY, conversation_id INT NOT NULL, role ENUM('user','assistant') NOT NULL,
 content MEDIUMTEXT NOT NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY(conversation_id) REFERENCES ai_conversations(id) ON DELETE CASCADE, INDEX idx_ai_conversation(conversation_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");

$conn->query("CREATE TABLE IF NOT EXISTS bookmarks (
 id INT AUTO_INCREMENT PRIMARY KEY, user_id INT NOT NULL, title VARCHAR(255) NOT NULL, content MEDIUMTEXT NOT NULL,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");

// Add demo users only when they do not already exist.
$demoHash = '$2y$12$WAt9HTc572kfuOD7Lfj9mexERU47F1anAy7uJiUEQhRowGGhl8xvC';
$stmt = $conn->prepare('INSERT IGNORE INTO users(name,email,password,status) VALUES(?,?,?,\'offline\')');
if ($stmt) {
    $n='Abhishek'; $e='abhishek@gmail.com'; $stmt->bind_param('sss',$n,$e,$demoHash); $stmt->execute();
    $n='Rahul'; $e='rahul@gmail.com'; $stmt->bind_param('sss',$n,$e,$demoHash); $stmt->execute();
    $stmt->close();
}
?>
