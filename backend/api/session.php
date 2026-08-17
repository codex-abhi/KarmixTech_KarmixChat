<?php
require_once __DIR__.'/../config/auth.php'; start_app_session(); header('Content-Type: application/json; charset=utf-8');
echo json_encode(['success'=>isset($_SESSION['user_id']),'user'=>['id'=>(int)($_SESSION['user_id']??0),'name'=>$_SESSION['user_name']??'','email'=>$_SESSION['user_email']??'']]);
?>