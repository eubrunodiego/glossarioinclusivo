<?php

declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/conexao.php';

$termo = trim((string) ($_GET['q'] ?? ''));

if (mb_strlen($termo) < 3) {
    echo json_encode([]);
    exit;
}

try {
    $sql = 'SELECT
                conteudo_id AS id,
                Titulo_conteudo AS nome_verbete
            FROM verbete
            WHERE Titulo_conteudo LIKE :termo
            ORDER BY Titulo_conteudo
            LIMIT 20';

    $stmt = $conexao->prepare($sql);
    $stmt->execute([':termo' => '%' . $termo . '%']);

    echo json_encode($stmt->fetchAll());
} catch (PDOException $erro) {
    error_log('Erro ao pesquisar verbetes: ' . $erro->getMessage());
    http_response_code(500);
    echo json_encode(['erro' => 'Não foi possível pesquisar os verbetes.']);
}
