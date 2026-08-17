<?php
require_once __DIR__.'/../config/db.php';require_once __DIR__.'/../config/auth.php';$me=require_login();header('Content-Type: application/json; charset=utf-8');
$stmt=$conn->prepare('SELECT id,title,updated_at,created_at FROM ai_conversations WHERE user_id=? ORDER BY updated_at DESC,id DESC');$stmt->bind_param('i',$me);$stmt->execute();echo json_encode(['success'=>true,'history'=>$stmt->get_result()->fetch_all(MYSQLI_ASSOC)]);
?>