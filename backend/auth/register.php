<?php
require_once __DIR__.'/../config/db.php'; require_once __DIR__.'/../config/auth.php';
start_app_session();
if($_SERVER['REQUEST_METHOD']!=='POST'){header('Location: ../../frontend/register.php');exit;}
$name=trim($_POST['name']??''); $email=trim($_POST['email']??''); $password=$_POST['password']??''; $confirm=$_POST['confirm_password']??'';
if($name===''||!filter_var($email,FILTER_VALIDATE_EMAIL)||strlen($password)<6||$password!==$confirm){$msg='Enter valid details. Password must be 6+ characters and both passwords must match.';header('Location: ../../frontend/register.php?error='.urlencode($msg));exit;}
$stmt=$conn->prepare('SELECT id FROM users WHERE email=? LIMIT 1');$stmt->bind_param('s',$email);$stmt->execute();if($stmt->get_result()->num_rows){header('Location: ../../frontend/register.php?error='.urlencode('Email already registered.'));exit;}
$hash=password_hash($password,PASSWORD_DEFAULT);$stmt=$conn->prepare('INSERT INTO users(name,email,password) VALUES(?,?,?)');$stmt->bind_param('sss',$name,$email,$hash);if(!$stmt->execute()){header('Location: ../../frontend/register.php?error='.urlencode('Registration failed.'));exit;}
$id=$conn->insert_id;session_regenerate_id(true);$_SESSION['user_id']=$id;$_SESSION['user_name']=$name;$_SESSION['user_email']=$email; $stmt=$conn->prepare("UPDATE users SET status='online',last_seen=NOW() WHERE id=?");$stmt->bind_param('i',$id);$stmt->execute();header('Location: ../../frontend/chat.php');exit;
?>