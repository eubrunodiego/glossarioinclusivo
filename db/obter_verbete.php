<?php

declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/conexao.php';

$id = filter_input(INPUT_GET, 'id', FILTER_VALIDATE_INT);

if (!$id || $id < 1) {
    http_response_code(400);
    echo json_encode(['erro' => 'Identificador inválido.']);
    exit;
}

try {
    $sql = 'SELECT
                conteudo_id AS id,
                Titulo_conteudo AS nome_verbete,
                Descricao_conteudo AS resumo_verbete,
                url_arquivo AS url_verbete,
                thumbnail,
                data_publicacao AS create_time
            FROM verbete
            WHERE conteudo_id = :id';

    $stmt = $conexao->prepare($sql);
    $stmt->execute([':id' => $id]);
    $verbete = $stmt->fetch();

    if (!$verbete) {
        http_response_code(404);
        echo json_encode(['erro' => 'Verbete não encontrado.']);
        exit;
    }

    echo json_encode($verbete);
} catch (PDOException $erro) {
    error_log('Erro ao obter verbete: ' . $erro->getMessage());
    http_response_code(500);
    echo json_encode(['erro' => 'Não foi possível obter o verbete.']);
}
