<?php

declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/conexao.php';

try {
    $sql = 'SELECT
                conteudo_id AS id,
                Titulo_conteudo AS nome_verbete
            FROM verbete
            ORDER BY data_publicacao DESC, conteudo_id DESC';

    echo json_encode($conexao->query($sql)->fetchAll());
} catch (PDOException $erro) {
    error_log('Erro ao listar verbetes: ' . $erro->getMessage());
    http_response_code(500);
    echo json_encode(['erro' => 'Não foi possível listar os verbetes.']);
}
