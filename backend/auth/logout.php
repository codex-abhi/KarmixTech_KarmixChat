<?php
require_once __DIR__.'/../config/db.php'; require_once __DIR__.'/../config/auth.php';
start_app_session(); $id=(int)($_SESSION['user_id']??0);
if($id){$stmt=$conn->prepare("UPDATE users SET status='offline',last_seen=NOW() WHERE id=?");$stmt->bind_param('i',$id);$stmt->execute();}
$_SESSION=[]; if(ini_get('session.use_cookies')){ $p=session_get_cookie_params(); setcookie(session_name(),'',['expires'=>time()-42000,'path'=>$p['path'],'domain'=>$p['domain'],'secure'=>$p['secure'],'httponly'=>$p['httponly'],'samesite'=>'Lax']); } session_destroy(); header('Location: ../../frontend/login.php'); exit;
?>