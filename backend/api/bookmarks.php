<?php
require_once __DIR__.'/../config/db.php';require_once __DIR__.'/../config/auth.php';$me=require_login();header('Content-Type: application/json; charset=utf-8');
if($_SERVER['REQUEST_METHOD']==='GET'){ $stmt=$conn->prepare('SELECT id,title,content,created_at FROM bookmarks WHERE user_id=? ORDER BY id DESC');$stmt->bind_param('i',$me);$stmt->execute();echo json_encode(['success'=>true,'bookmarks'=>$stmt->get_result()->fetch_all(MYSQLI_ASSOC)]);exit; }
$data=json_decode(file_get_contents('php://input'),true)??[];$action=$data['action']??'add';$id=(int)($data['id']??0);
if($action==='delete'){ $stmt=$conn->prepare('DELETE FROM bookmarks WHERE id=? AND user_id=?');$stmt->bind_param('ii',$id,$me);$stmt->execute();echo json_encode(['success'=>true]);exit; }
$title=trim($data['title']??'Saved message');$content=trim($data['content']??'');if($content===''){echo json_encode(['success'=>false,'message'=>'Nothing to bookmark.']);exit;}$stmt=$conn->prepare('INSERT INTO bookmarks(user_id,title,content) VALUES(?,?,?)');$stmt->bind_param('iss',$me,$title,$content);$stmt->execute();echo json_encode(['success'=>true,'id'=>$conn->insert_id]);
?>