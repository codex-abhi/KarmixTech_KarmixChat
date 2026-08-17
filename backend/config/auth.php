<?php
function start_app_session(): void {
    if (session_status() !== PHP_SESSION_ACTIVE) {
        session_name('KARMIXSESSID');
        session_start();
    }
}
function require_login(): int {
    start_app_session();
    $id=(int)($_SESSION['user_id']??0);
    if($id<=0){
        http_response_code(401);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['success'=>false,'message'=>'User not logged in.']); exit;
    }
    return $id;
}
?>