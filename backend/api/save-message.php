<?php
require_once __DIR__.'/../config/db.php'; require_once __DIR__.'/../config/auth.php'; $me=require_login(); header('Content-Type: application/json; charset=utf-8');
$other=(int)($_GET['user_id']??0); if($other<=0||$other===$me){echo json_encode(['success'=>false,'message'=>'Invalid user.']);exit;}
$stmt=$conn->prepare('SELECT id FROM conversations WHERE (user_one=? AND user_two=?) OR (user_one=? AND user_two=?) LIMIT 1');$stmt->bind_param('iiii',$me,$other,$other,$me);$stmt->execute();$row=$stmt->get_result()->fetch_assoc();$cid=(int)($row['id']??0);
if(!$cid){$stmt=$conn->prepare('INSERT INTO conversations(user_one,user_two) VALUES(?,?)');$stmt->bind_param('ii',$me,$other);$stmt->execute();$cid=$conn->insert_id;}
if($_SERVER['REQUEST_METHOD']==='GET'){
 $stmt=$conn->prepare('SELECT id,sender_id,message,is_read,created_at FROM messages WHERE conversation_id=? ORDER BY id ASC');$stmt->bind_param('i',$cid);$stmt->execute();$msgs=$stmt->get_result()->fetch_all(MYSQLI_ASSOC);$stmt=$conn->prepare('UPDATE messages SET is_read=1 WHERE conversation_id=? AND sender_id<>?');$stmt->bind_param('ii',$cid,$me);$stmt->execute();echo json_encode(['success'=>true,'conversation_id'=>$cid,'messages'=>$msgs]);exit;
}
$data=json_decode(file_get_contents('php://input'),true)??[];$text=trim($data['message']??'');if($text===''){echo json_encode(['success'=>false,'message'=>'Message cannot be empty.']);exit;}
$stmt=$conn->prepare('INSERT INTO messages(conversation_id,sender_id,message) VALUES(?,?,?)');$stmt->bind_param('iis',$cid,$me,$text);$stmt->execute();echo json_encode(['success'=>true,'conversation_id'=>$cid,'message_id'=>$conn->insert_id]);
?>