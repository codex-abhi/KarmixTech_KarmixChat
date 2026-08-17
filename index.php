<?php
require_once __DIR__.'/backend/config/auth.php';start_app_session();header('Location: '.(isset($_SESSION['user_id'])?'frontend/chat.php':'frontend/login.php'));exit;
?>