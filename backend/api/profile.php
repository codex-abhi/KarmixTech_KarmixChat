<?php
require_once __DIR__.'/../config/db.php'; require_once __DIR__.'/../config/auth.php'; $me=require_login(); header('Content-Type: application/json; charset=utf-8');
if($_SERVER['REQUEST_METHOD']==='GET'){ $stmt=$conn->prepare('SELECT id,name,email,profile_image,status,last_seen,created_at FROM users WHERE id=?');$stmt->bind_param('i',$me);$stmt->execute();echo json_encode(['success'=>true,'user'=>$stmt->get_result()->fetch_assoc()]);exit; }
$data=json_decode(file_get_contents('php://input'),true)??$_POST; $name=trim($data['name']??''); if($name===''){echo json_encode(['success'=>false,'message'=>'Name is required.']);exit;}
$stmt=$conn->prepare('UPDATE users SET name=? WHERE id=?');$stmt->bind_param('si',$name,$me);$stmt->execute();start_app_session();$_SESSION['user_name']=$name;echo json_encode(['success'=>true,'message'=>'Profile updated.','name'=>$name]);
?>