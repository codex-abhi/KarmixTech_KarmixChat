<?php
require_once __DIR__.'/../config/db.php'; require_once __DIR__.'/../config/auth.php';
start_app_session();
if($_SERVER['REQUEST_METHOD']!=='POST'){ header('Location: ../../frontend/login.php'); exit; }
$email=trim($_POST['email']??''); $password=$_POST['password']??'';
if(!filter_var($email,FILTER_VALIDATE_EMAIL)||$password===''){ header('Location: ../../frontend/login.php?error='.urlencode('Enter a valid email and password.')); exit; }
$stmt=$conn->prepare('SELECT id,name,email,password FROM users WHERE email=? LIMIT 1'); $stmt->bind_param('s',$email); $stmt->execute(); $user=$stmt->get_result()->fetch_assoc();
if(!$user || !password_verify($password,$user['password'])){ header('Location: ../../frontend/login.php?error='.urlencode('Invalid email or password.')); exit; }
session_regenerate_id(true); $_SESSION['user_id']=(int)$user['id']; $_SESSION['user_name']=$user['name']; $_SESSION['user_email']=$user['email'];
$stmt=$conn->prepare("UPDATE users SET status='online',last_seen=NOW() WHERE id=?"); $stmt->bind_param('i',$user['id']); $stmt->execute();
header('Location: ../../frontend/chat.php'); exit;
?>