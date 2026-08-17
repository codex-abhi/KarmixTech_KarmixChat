<?php
require_once __DIR__.'/../config/db.php'; require_once __DIR__.'/../config/auth.php'; $me=require_login(); header('Content-Type: application/json; charset=utf-8');
$stmt=$conn->prepare("SELECT id,name,email,profile_image,status,last_seen FROM users WHERE id<>? ORDER BY status='online' DESC,name ASC");$stmt->bind_param('i',$me);$stmt->execute();$rows=$stmt->get_result()->fetch_all(MYSQLI_ASSOC);echo json_encode(['success'=>true,'users'=>$rows]);
?>