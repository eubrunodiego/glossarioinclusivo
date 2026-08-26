<?php

declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/conexao.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['erro' => 'Método não permitido.']);
    exit;
}

$dados = json_decode(file_get_contents('php://input'), true);

if (!is_array($dados)) {
    http_response_code(400);
    echo json_encode(['erro' => 'Dados inválidos.']);
    exit;
}

$nome = trim((string) ($dados['nome_verbete'] ?? ''));
$resumo = trim((string) ($dados['resumo_verbete'] ?? ''));
$url = trim((string) ($dados['url_verbete'] ?? ''));
$thumbnail = trim((string) ($dados['thumbnail'] ?? ''));

if ($nome === '' || $resumo === '') {
    http_response_code(422);
    echo json_encode(['erro' => 'Nome e resumo são obrigatórios.']);
    exit;
}

try {
    $sql = 'INSERT INTO verbete
        (Titulo_conteudo, Descricao_conteudo, url_arquivo, thumbnail, data_publicacao)
        VALUES (:nome, :resumo, :url, :thumbnail, NOW())';

    $stmt = $conexao->prepare($sql);
    $stmt->execute([
        ':nome' => $nome,
        ':resumo' => $resumo,
        ':url' => $url !== '' ? $url : null,
        ':thumbnail' => $thumbnail !== '' ? $thumbnail : null,
    ]);

    echo json_encode(['mensagem' => 'Verbete salvo com sucesso.']);
} catch (PDOException $erro) {
    error_log('Erro ao salvar verbete: ' . $erro->getMessage());
    http_response_code(500);
    echo json_encode(['erro' => 'Não foi possível salvar o verbete.']);
}
